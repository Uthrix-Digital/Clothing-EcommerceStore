import { describe, expect, it } from '@jest/globals';
import {
  PAYMENT_SLIP_MAX_BYTES,
  MAX_UNPAID_BANK_TRANSFERS,
  paymentSlipError,
  slipWhatsAppHref,
} from '@/features/checkout/bank-transfer';
import {
  BANK_TRANSFER,
  CASH_ON_DELIVERY,
  isBankTransfer,
  PAYMENT_METHODS,
  paymentMethodLabel,
} from '@/features/checkout/payment-methods';
import { whatsappHref } from '@/lib/phone';

const file = (type: string, size = 1000) => ({ type, size });

describe('payment methods', () => {
  it('offers cash on delivery and bank transfer', () => {
    expect(PAYMENT_METHODS).toEqual([CASH_ON_DELIVERY, BANK_TRANSFER]);
    expect(paymentMethodLabel(BANK_TRANSFER)).toBe('Bank transfer');
    expect(isBankTransfer(BANK_TRANSFER)).toBe(true);
    expect(isBankTransfer(CASH_ON_DELIVERY)).toBe(false);
    expect(isBankTransfer(null)).toBe(false);
  });
});

describe('paymentSlipError', () => {
  it('accepts images and PDFs up to the limit', () => {
    for (const type of [
      'image/jpeg',
      'image/png',
      'image/webp',
      'application/pdf',
    ]) {
      expect(paymentSlipError(file(type))).toBeNull();
    }
    expect(
      paymentSlipError(file('image/png', PAYMENT_SLIP_MAX_BYTES))
    ).toBeNull();
  });

  it('refuses other types, empty and oversized files', () => {
    expect(paymentSlipError(file('image/svg+xml'))).toBe('type');
    expect(paymentSlipError(file('text/html'))).toBe('type');
    expect(paymentSlipError(file(''))).toBe('type');
    expect(paymentSlipError(file('image/png', 0))).toBe('empty');
    expect(
      paymentSlipError(file('image/png', PAYMENT_SLIP_MAX_BYTES + 1))
    ).toBe('size');
  });
});

describe('MAX_UNPAID_BANK_TRANSFERS', () => {
  it('allows a few unpaid bank transfer orders, not unlimited', () => {
    expect(MAX_UNPAID_BANK_TRANSFERS).toBeGreaterThanOrEqual(1);
    expect(MAX_UNPAID_BANK_TRANSFERS).toBeLessThanOrEqual(5);
  });
});

describe('WhatsApp links', () => {
  it('builds a wa.me link with digits only and an encoded message', () => {
    expect(whatsappHref('+94771234567')).toBe('https://wa.me/94771234567');
    expect(whatsappHref('+94771234567', 'Hi & bye')).toBe(
      'https://wa.me/94771234567?text=Hi%20%26%20bye'
    );
  });

  it('points the slip link at the store number with the amount', () => {
    const href = slipWhatsAppHref({ amount: '4927.50', orderRef: '#AB12CD' });
    expect(href).toMatch(/^https:\/\/wa\.me\/94\d{9}\?text=/);
    const text = decodeURIComponent(href!.split('?text=')[1]);
    expect(text).toContain('order #AB12CD');
    expect(text).toContain('4,927.50');
  });
});
