import { siteConfig } from '@/config/site';
import { normalizePhone, whatsappHref } from '@/lib/phone';
// Not the @/lib/utils barrel: it pulls in an ESM-only package Jest can't load
import { formatCurrency } from '@/lib/utils/format';

// Bank transfer rules shared by the order page (client) and the slip upload
// action (server), so both accept and refuse exactly the same slips.

export const PAYMENT_SLIP_MAX_BYTES = 4 * 1024 * 1024;

// Photos and bank e-receipts. SVG and HTML are left out on purpose: they can
// carry scripts.
export const PAYMENT_SLIP_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'application/pdf': 'pdf',
};

// For <input accept>
export const PAYMENT_SLIP_ACCEPT = Object.keys(PAYMENT_SLIP_TYPES).join(',');

// Why a chosen file can't be used as a slip, or null when it can. The code
// is for tests and logic; PAYMENT_SLIP_ERRORS has what the customer reads.
export type PaymentSlipError = 'type' | 'empty' | 'size';

export const PAYMENT_SLIP_ERRORS: Record<PaymentSlipError, string> = {
  type: 'The slip must be a JPG, PNG, WebP image or a PDF',
  empty: 'The slip file is empty',
  size: 'The slip must be 4 MB or smaller',
};

export function paymentSlipError(file: {
  type: string;
  size: number;
}): PaymentSlipError | null {
  if (!PAYMENT_SLIP_TYPES[file.type]) return 'type';
  if (file.size === 0) return 'empty';
  if (file.size > PAYMENT_SLIP_MAX_BYTES) return 'size';
  return null;
}

// How many unpaid bank transfer orders one customer may have open. Bank
// details are only shown on an order page, so this stops them being reached
// through a pile of throwaway orders.
export const MAX_UNPAID_BANK_TRANSFERS = 3;

// The store's WhatsApp chat (the customer service number), with a message
// ready to send alongside the slip. It carries the order number, which is how
// the admin finds the order (/admin/orders search, "Awaiting transfer" tab),
// so it is only offered once the order exists (the order page).
export function slipWhatsAppHref({
  amount,
  orderRef,
}: {
  amount: string;
  orderRef: string;
}) {
  const phone = normalizePhone(siteConfig.contact.phone);
  if (!phone) return null;

  return whatsappHref(
    phone,
    `Hi ${siteConfig.name}, here is my bank transfer slip for order ${orderRef} (${formatCurrency(amount)}).`
  );
}
