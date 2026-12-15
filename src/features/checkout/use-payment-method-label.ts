import { useTranslations } from 'next-intl';
import {
  isOfferedPaymentMethod,
  paymentMethodLabel,
} from '@/features/checkout/payment-methods';

// Payment method name in the shopper's language. Methods no longer offered
// (older PayPal/Stripe orders) keep their English label.
export function usePaymentMethodLabel() {
  const t = useTranslations('checkout.methods');
  return (method: string) =>
    isOfferedPaymentMethod(method)
      ? t(`${method}.label`)
      : paymentMethodLabel(method);
}
