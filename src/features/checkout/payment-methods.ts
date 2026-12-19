// The payment methods the store takes. This list is fixed in code, not read
// from env: a payment method only works if the order flow handles it.
//   CashOnDelivery  the customer pays the courier
//   BankTransfer    the customer transfers the total to one of the store's
//                   bank accounts (BankAccount, /admin/bank-accounts) and
//                   proves it with a slip (uploaded on the order page and/or
//                   sent on WhatsApp). Bank details are only shown on the
//                   customer's own order page, after the order is placed. Offered only while an account is active:
//                   see getAvailablePaymentMethods (features/checkout/queries.ts)
// Either way an admin records the payment with "Mark as paid".
export const CASH_ON_DELIVERY = 'CashOnDelivery';
export const BANK_TRANSFER = 'BankTransfer';

export const PAYMENT_METHODS: string[] = [CASH_ON_DELIVERY, BANK_TRANSFER];

export const DEFAULT_PAYMENT_METHOD = CASH_ON_DELIVERY;

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  [CASH_ON_DELIVERY]: 'Cash on delivery',
  [BANK_TRANSFER]: 'Bank transfer',
};

// One line under each choice on the payment step
export const PAYMENT_METHOD_HINTS: Record<string, string> = {
  [CASH_ON_DELIVERY]: 'Pay when your order arrives',
  [BANK_TRANSFER]: 'Transfer to our bank account and send us the slip',
};

// Older orders may have been placed with a method the store no longer offers,
// so fall back to the stored value.
export const paymentMethodLabel = (method: string) =>
  PAYMENT_METHOD_LABELS[method] ?? method;

// The methods offered today, by name; older ones show as stored
export type OfferedPaymentMethod = 'CashOnDelivery' | 'BankTransfer';
export const isOfferedPaymentMethod = (
  method: string
): method is OfferedPaymentMethod => method in PAYMENT_METHOD_LABELS;

export const isBankTransfer = (method: string | null | undefined) =>
  method === BANK_TRANSFER;
