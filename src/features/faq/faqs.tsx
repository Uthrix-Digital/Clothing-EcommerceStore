import { Link } from '@/i18n/navigation';
import { emailHref, siteConfig } from '@/config/site';
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from '@/features/bag/pricing';
import { RETURN_WINDOW_DAYS } from '@/lib/structured-data';
import { formatCurrency } from '@/lib/utils';

// `home` also shows the question on the home page ("About" section)
export type Faq = {
  q: string;
  a: React.ReactNode;
  text: string;
  home?: boolean;
};

export const linkClass = 'font-semibold text-brand-teal hover:underline';

// Answers describe how the store currently works (see features/bag/pricing.ts,
// config PAYMENT_METHODS and the orders flow). Update them if that changes.
// `text` is the same answer in plain words for search engines and AI
// assistants (FAQPage structured data): keep the two saying the same thing.
const free = formatCurrency(FREE_SHIPPING_THRESHOLD, { cents: false });
const fee = formatCurrency(SHIPPING_FEE, { cents: false });

export const FAQS: Faq[] = [
  {
    q: 'How will my order be delivered to me?',
    home: true,
    text: `We are an online-only store and ship every order to the delivery address you enter at checkout. Shipping is free on orders over ${free}; smaller orders have a flat ${fee} shipping fee. You will see the exact shipping cost in your bag before you pay.`,
    a: (
      <>
        We are an online-only store and ship every order to the delivery address
        you enter at checkout. Shipping is free on orders over{' '}
        {formatCurrency(FREE_SHIPPING_THRESHOLD, { cents: false })}; smaller
        orders have a flat {formatCurrency(SHIPPING_FEE, { cents: false })}{' '}
        shipping fee. You will see the exact shipping cost in your bag before
        you pay.
      </>
    ),
  },
  {
    q: 'How do I pay for my order?',
    home: true,
    text: `You need an account to check out, so register or log in first (anything already in your bag is kept). We accept cash on delivery (you pay in cash when your order arrives) and bank transfer (after you place your order, your order page shows our bank details and the amount; you transfer it and upload the slip there or send it to us on WhatsApp).`,
    a: (
      <>
        You need an account to check out, so{' '}
        <Link href='/sign-up' className={linkClass}>
          register
        </Link>{' '}
        or{' '}
        <Link href='/sign-in' className={linkClass}>
          log in
        </Link>{' '}
        first (anything already in your bag is kept). We accept cash on delivery
        (you pay in cash when your order arrives) and bank transfer (after you
        place your order, your order page shows our bank details and the amount;
        you transfer it and upload the slip there or send it to us on WhatsApp).
      </>
    ),
  },
  {
    q: 'How will I know if order is placed successfully?',
    text: 'After you click Place order you are taken to your order page, which shows your order number, items, delivery address and payment status. Once your payment is confirmed, we also send a receipt to the email address on your account.',
    a: (
      <>
        After you click <strong>Place order</strong> you are taken to your order
        page, which shows your order number, items, delivery address and payment
        status. Once your payment is confirmed, we also send a receipt to the
        email address on your account.
      </>
    ),
  },
  {
    q: 'How do I check the status of my order?',
    home: true,
    text: 'Log in and open My orders. Each order shows whether it has been paid and whether it has been delivered, with the date of each.',
    a: (
      <>
        Log in and open{' '}
        <Link href='/user/orders' className={linkClass}>
          My orders
        </Link>
        . Each order shows whether it has been paid and whether it has been
        delivered, with the date of each.
      </>
    ),
  },
  {
    q: 'Can I cancel my order?',
    text: `Orders can't be cancelled from your account yet. Please contact us or email ${siteConfig.contact.email} as soon as possible with your order number and we'll help.`,
    a: (
      <>
        Orders can&apos;t be cancelled from your account yet. Please{' '}
        <Link href='/contact' className={linkClass}>
          contact us
        </Link>{' '}
        or email{' '}
        <a href={emailHref} className={linkClass}>
          {siteConfig.contact.email}
        </a>{' '}
        as soon as possible with your order number and we&apos;ll help.
      </>
    ),
  },
  {
    q: 'Can I return an item?',
    home: true,
    text: `Yes. If you are not happy with your purchase, contact us within ${RETURN_WINDOW_DAYS} days of delivery to arrange a return. Items should be unused and in their original packaging, unless they arrived damaged or faulty.`,
    a: (
      <>
        Yes. If you are not happy with your purchase, contact us within{' '}
        {RETURN_WINDOW_DAYS} days of delivery to arrange a return. Items should
        be unused and in their original packaging, unless they arrived damaged
        or faulty. See{' '}
        <Link href='/terms-and-conditions#returns' className={linkClass}>
          returns and refunds
        </Link>{' '}
        for the details.
      </>
    ),
  },
];
