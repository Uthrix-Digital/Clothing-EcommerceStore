import { Resend } from 'resend';
import { siteConfig } from '@/config/site';
import { ReceiptOrder } from '@/features/orders/types';
import dotenv from 'dotenv';
dotenv.config();

import PurchaseReceiptEmail from './purchase-receipt';
import AuthLinkEmail from './auth-link-email';
import { receiptImages } from './receipt-images';
import { formatOrderRef } from '@/features/orders/reference';
import { getLocale } from 'next-intl/server';
import { emailTranslator } from './translator';

const SENDER_EMAIL = process.env.SENDER_EMAIL || 'onboarding@resend.dev';

const resend = new Resend(process.env.RESEND_API_KEY as string);

type EmailUser = { name: string; email: string };

// Auth emails go out while the customer uses the store (sign-up, sign-in,
// forgot password), so they follow the page's language. Outside a store
// request (e.g. Better Auth's own routes) that is English.
async function requestLocale() {
  try {
    return await getLocale();
  } catch {
    return 'en';
  }
}

async function sendAuthLink(
  user: EmailUser,
  subject: string,
  props: Omit<Parameters<typeof AuthLinkEmail>[0], 'name'>
) {
  // Resend's test sender only delivers to the account owner, so print the
  // link locally to make sign-up and reset testable with any address.
  if (process.env.NODE_ENV === 'development') {
    console.log(`[auth email] ${subject} → ${user.email}\n${props.url}`);
  }

  const { error } = await resend.emails.send({
    from: `${siteConfig.name} <${SENDER_EMAIL}>`,
    to: user.email,
    subject,
    react: <AuthLinkEmail name={user.name} {...props} />,
  });

  if (error) {
    // Locally the link above is enough to carry on testing
    if (process.env.NODE_ENV === 'development') {
      console.warn(`[auth email] not sent: ${error.message}`);
      return;
    }
    throw new Error(`Could not send email: ${error.message}`);
  }
}

async function sendAuthLinkFor(
  kind: 'verify' | 'reset',
  user: EmailUser,
  url: string
) {
  const locale = await requestLocale();
  const t = emailTranslator(locale);
  const name = siteConfig.name;
  await sendAuthLink(user, t(`${kind}.subject`, { name }), {
    locale,
    heading: t(`${kind}.heading`),
    message: t(`${kind}.message`, { name }),
    buttonLabel: t(`${kind}.button`),
    url,
    footer: t(`${kind}.footer`),
  });
}

export const sendVerifyEmail = (user: EmailUser, url: string) =>
  sendAuthLinkFor('verify', user, url);

export const sendResetPasswordEmail = (user: EmailUser, url: string) =>
  sendAuthLinkFor('reset', user, url);

export const sendPurchaseReceipt = async ({
  order,
}: {
  order: ReceiptOrder;
}) => {
  const { attachments, imageSrc } = await receiptImages(order.orderitems);

  const { error } = await resend.emails.send({
    from: `${siteConfig.name} <${SENDER_EMAIL}>`,
    to: order.user.email,
    // In the language the customer ordered in
    subject: emailTranslator(order.locale)('receipt.subject', {
      name: siteConfig.name,
      ref: formatOrderRef(order.id),
    }),
    react: <PurchaseReceiptEmail order={order} imageSrc={imageSrc} />,
    attachments,
  });

  if (error) {
    throw new Error(`Could not send receipt: ${error.message}`);
  }
};
