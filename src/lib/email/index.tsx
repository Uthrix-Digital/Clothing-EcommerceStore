import { Resend } from 'resend';
import { siteConfig } from '@/config/site';
import { ReceiptOrder } from '@/features/orders/types';
import dotenv from 'dotenv';
dotenv.config();

import PurchaseReceiptEmail from './purchase-receipt';
import AuthLinkEmail from './auth-link-email';
import { receiptImages } from './receipt-images';
import { formatOrderRef } from '@/features/orders/reference';

const SENDER_EMAIL = process.env.SENDER_EMAIL || 'onboarding@resend.dev';

const resend = new Resend(process.env.RESEND_API_KEY as string);

type EmailUser = { name: string; email: string };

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

export const sendVerifyEmail = (user: EmailUser, url: string) =>
  sendAuthLink(user, `Verify your ${siteConfig.name} email`, {
    heading: 'Verify your email',
    message: `Confirm your email address to finish creating your ${siteConfig.name} account.`,
    buttonLabel: 'Verify email',
    url,
    footer: "If you didn't create an account, you can ignore this email.",
  });

export const sendResetPasswordEmail = (user: EmailUser, url: string) =>
  sendAuthLink(user, `Reset your ${siteConfig.name} password`, {
    heading: 'Reset your password',
    message: 'Someone asked to reset the password for your account.',
    buttonLabel: 'Choose a new password',
    url,
    footer:
      "If you didn't ask for this, ignore this email: your password stays the same.",
  });

export const sendPurchaseReceipt = async ({
  order,
}: {
  order: ReceiptOrder;
}) => {
  const { attachments, imageSrc } = await receiptImages(order.orderitems);

  const { error } = await resend.emails.send({
    from: `${siteConfig.name} <${SENDER_EMAIL}>`,
    to: order.user.email,
    subject: `Your ${siteConfig.name} receipt for order ${formatOrderRef(order.id)}`,
    react: <PurchaseReceiptEmail order={order} imageSrc={imageSrc} />,
    attachments,
  });

  if (error) {
    throw new Error(`Could not send receipt: ${error.message}`);
  }
};
