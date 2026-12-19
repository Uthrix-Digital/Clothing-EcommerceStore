import { beforeEach, describe, expect, it, jest } from '@jest/globals';

jest.mock('server-only', () => ({}));

const mockUpload = jest.fn<(...args: unknown[]) => Promise<object>>(
  async () => ({})
);
const mockDelete = jest.fn<(...args: unknown[]) => Promise<void>>(
  async () => {}
);
jest.mock('@/lib/storage', () => ({
  PAYMENT_SLIP_PREFIX: 'payment-slips/',
  files: {
    upload: (...args: unknown[]) => mockUpload(...args),
    delete: (...args: unknown[]) => mockDelete(...args),
  },
}));

import {
  deletePaymentSlip,
  isPaymentSlipKey,
  paymentSlipContentType,
  uploadPaymentSlip,
} from '@/features/orders/payment-slips';

const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0];
const PDF = [...'%PDF-1.7 abc'].map((c) => c.charCodeAt(0));
const JPEG = [0xff, 0xd8, 0xff, 0xe0, 0, 0];
const WEBP = [...'RIFF\0\0\0\0WEBPVP8 '].map((c) => c.charCodeAt(0));

const slip = (bytes: number[], type: string, name = 'slip') =>
  new File([new Uint8Array(bytes)], name, { type });

describe('uploadPaymentSlip', () => {
  beforeEach(() => {
    mockUpload.mockClear();
  });

  it.each([
    [PNG, 'image/png', 'png'],
    [PDF, 'application/pdf', 'pdf'],
    [JPEG, 'image/jpeg', 'jpg'],
    [WEBP, 'image/webp', 'webp'],
  ])('stores a real %s slip privately', async (bytes, type, ext) => {
    const key = await uploadPaymentSlip(slip(bytes, type));
    expect(key).toMatch(new RegExp(`^payment-slips/[0-9a-f-]{36}\\.${ext}$`));
    expect(mockUpload).toHaveBeenCalledWith(key, expect.any(File), {
      contentType: type,
      cacheControl: 'private, no-store',
    });
  });

  it('refuses a file whose bytes do not match its type', async () => {
    const html = [...'<html><script>'].map((c) => c.charCodeAt(0));
    await expect(uploadPaymentSlip(slip(html, 'image/png'))).rejects.toThrow(
      /damaged/
    );
    expect(mockUpload).not.toHaveBeenCalled();
  });

  it('refuses types that are not allowed', async () => {
    await expect(
      uploadPaymentSlip(slip([1, 2, 3], 'image/svg+xml'))
    ).rejects.toThrow('The slip must be a JPG, PNG, WebP image or a PDF');
    expect(mockUpload).not.toHaveBeenCalled();
  });
});

describe('slip keys', () => {
  it('serves only payment-slips/ keys with an allowed extension', () => {
    expect(isPaymentSlipKey('payment-slips/abc.png')).toBe(true);
    expect(isPaymentSlipKey('payment-slips/abc.pdf')).toBe(true);
    expect(isPaymentSlipKey('products/abc.png')).toBe(false);
    expect(isPaymentSlipKey('payment-slips/../products/abc.png')).toBe(false);
    expect(isPaymentSlipKey('payment-slips/abc.html')).toBe(false);
    expect(paymentSlipContentType('payment-slips/abc.jpg')).toBe('image/jpeg');
    expect(paymentSlipContentType('payment-slips/abc.svg')).toBeUndefined();
  });

  it('deletes only slip keys and never throws', async () => {
    mockDelete.mockClear();
    await deletePaymentSlip(null);
    await deletePaymentSlip('products/abc.png');
    expect(mockDelete).not.toHaveBeenCalled();

    mockDelete.mockRejectedValueOnce(new Error('storage down'));
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    await expect(
      deletePaymentSlip('payment-slips/abc.png')
    ).resolves.toBeUndefined();
    expect(mockDelete).toHaveBeenCalledWith('payment-slips/abc.png');
    spy.mockRestore();
  });
});
