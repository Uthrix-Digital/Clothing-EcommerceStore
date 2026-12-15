import 'server-only';

import { TranslatableError } from '@/i18n/translatable-error';
import {
  PAYMENT_SLIP_TYPES,
  paymentSlipError,
} from '@/features/checkout/bank-transfer';
import { files, PAYMENT_SLIP_PREFIX } from '@/lib/storage';

// Bank transfer slips live in the private bucket under payment-slips/ and
// are never public: Order.paymentSlip holds the bucket key, and
// app/api/orders/[id]/payment-slip serves the file to the order's owner and
// to admins only.

// The first bytes of each accepted type. The browser's content type is only
// the customer's word, so the file has to look like what it claims to be.
const SIGNATURES: Record<string, (bytes: Uint8Array) => boolean> = {
  'image/jpeg': (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  'image/png': (b) =>
    [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every(
      (byte, i) => b[i] === byte
    ),
  'image/webp': (b) => ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 12) === 'WEBP',
  'application/pdf': (b) => ascii(b, 0, 5) === '%PDF-',
};

function ascii(bytes: Uint8Array, start: number, end: number) {
  return String.fromCharCode(...bytes.subarray(start, end));
}

// The content type to serve a stored slip with, from its key's extension.
// Never the type stored with the upload: only the types we allow get served.
export function paymentSlipContentType(key: string) {
  const extension = key.slice(key.lastIndexOf('.') + 1);
  return Object.entries(PAYMENT_SLIP_TYPES).find(
    ([, ext]) => ext === extension
  )?.[0];
}

export function isPaymentSlipKey(key: string) {
  return (
    key.startsWith(PAYMENT_SLIP_PREFIX) &&
    !key
      .split('/')
      .some((part) => part === '' || part === '.' || part === '..') &&
    !!paymentSlipContentType(key)
  );
}

// Validates a slip and stores it under payment-slips/<uuid>.<ext>. Returns
// the bucket key to save on the order. Throws a readable message.
export async function uploadPaymentSlip(file: File) {
  const error = paymentSlipError(file);
  if (error) throw new TranslatableError(`orders.slip.errors.${error}`);

  const head = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  if (!SIGNATURES[file.type]?.(head)) {
    throw new TranslatableError('orders.slip.errors.damaged');
  }

  const key = `${PAYMENT_SLIP_PREFIX}${crypto.randomUUID()}.${PAYMENT_SLIP_TYPES[file.type]}`;
  await files.upload(key, file, {
    contentType: file.type,
    cacheControl: 'private, no-store',
  });

  return key;
}

// Removes a slip that is no longer needed (failed order, deleted order).
// Never fails the caller: a leftover file only costs storage.
export async function deletePaymentSlip(key: string | null | undefined) {
  if (!key || !isPaymentSlipKey(key)) return;
  try {
    await files.delete(key);
  } catch (error) {
    console.error(`Failed to delete payment slip ${key}`, error);
  }
}
