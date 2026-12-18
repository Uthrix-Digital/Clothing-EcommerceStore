import { Link } from '@/i18n/navigation';
import type { LegalDocument } from '@/features/legal/types';
import { emailHref, siteConfig } from '@/config/site';
import CookieSettingsButton from '@/features/analytics/components/cookie-settings-button';

// Keep this in sync with what the app actually stores and the services it
// uses (prisma/schema.prisma, lib/email, proxy.ts cookies, features/analytics),
// and with the Sinhala twin (si.tsx).
const PRIVACY: LegalDocument = {
  metaTitle: 'Privacy policy: how we protect your information',
  metaDescription: `How ${siteConfig.name} collects, uses and protects your personal information when you shop for toys and gifts online, including cookies and your choices.`,
  title: 'Privacy Policy',
  updated: '2026-12-18',
  intro: (
    <p>
      This policy explains what personal information {siteConfig.name}{' '}
      (&quot;we&quot;, &quot;us&quot;) collects when you use our online store,
      how we use it, and the choices you have. We are an online-only store.
    </p>
  ),
  sections: [
    {
      id: 'information-we-collect',
      title: 'Information we collect',
      content: (
        <>
          <p>We only collect what we need to run the shop:</p>
          <ul>
            <li>
              <strong>Account details:</strong> your name, email address and
              password when you register. Passwords are stored as a secure hash,
              never in plain text.
            </li>
            <li>
              <strong>Google or Facebook sign-in:</strong> if you choose
              &quot;Continue with Google&quot; or &quot;Continue with
              Facebook&quot;, that service shares your name, email address and
              profile photo with us, and an ID that links your account to it. We
              never see your Google or Facebook password, and we never post
              anything on your behalf.
            </li>
            <li>
              <strong>Delivery details:</strong> the full name and address you
              enter at checkout (street, city, postal code and country).
            </li>
            <li>
              <strong>Phone number:</strong> the mobile number you add to your
              account or at checkout, and whether you have verified it. Our
              courier calls this number to arrange the delivery (and, for cash
              on delivery, the payment). Each order keeps the number it was
              placed with.
            </li>
            <li>
              <strong>Bank transfer slips:</strong> if you pay by bank transfer
              and upload your payment slip on your order page, we keep it
              privately with your order. It may show your name, bank and account
              number. Only you and our staff can open it, and we use it only to
              confirm your payment. Slips you send on WhatsApp are handled the
              same way.
            </li>
            <li>
              <strong>Orders and bag:</strong> the products in your bag, the
              orders you place, your chosen payment method, and payment and
              delivery status.
            </li>
            <li>
              <strong>Reviews:</strong> the rating, title and text of any
              product review you post, shown publicly with your name.
            </li>
            <li>
              <strong>Messages:</strong> if you email us (including through the
              contact form, which opens your own email app), we receive what you
              choose to send.
            </li>
          </ul>
          <p>
            We do <strong>not</strong> collect card details or online banking
            logins: orders are paid in cash on delivery or by bank transfer.
          </p>
        </>
      ),
    },
    {
      id: 'how-we-use-it',
      title: 'How we use your information',
      content: (
        <ul>
          <li>To create and manage your account and keep you signed in.</li>
          <li>To process, deliver and support your orders.</li>
          <li>
            To call you about a delivery, and to text you a one-time code that
            confirms your phone number is yours. We do not send marketing texts.
          </li>
          <li>To send order-related emails, such as your purchase receipt.</li>
          <li>To show your product reviews on the shop.</li>
          <li>To answer your questions and requests.</li>
          <li>To keep the shop secure and prevent fraud or misuse.</li>
        </ul>
      ),
    },
    {
      id: 'payments',
      title: 'Payments',
      content: (
        <p>
          We accept cash on delivery and bank transfer. With cash on delivery
          you pay when your order arrives. With bank transfer you pay into our
          bank account yourself and send us the payment slip; we keep the slip
          only to confirm your payment. We never collect or store card or online
          banking details.
        </p>
      ),
    },
    {
      id: 'sharing',
      title: 'Who we share it with',
      content: (
        <>
          <p>
            We do not sell or rent your personal information. We share data only
            with service providers that help us run the shop, and only as
            needed:
          </p>
          <ul>
            <li>
              <strong>Email provider</strong> (Resend) to send order emails.
            </li>
            <li>
              <strong>Hosting and database providers</strong> that store the
              shop&apos;s data securely.
            </li>
            <li>
              <strong>SMS provider</strong> (Text.lk) to text you phone
              verification codes. It receives your phone number and the message.
            </li>
            <li>
              <strong>Delivery partners</strong>, who receive your name,
              delivery address and phone number to bring your order to you.
            </li>
            <li>
              <strong>Meta (Facebook)</strong> and{' '}
              <strong>Google (Google Analytics)</strong>, only if you accept
              optional cookies: the pages you visit and the products you view,
              add to your bag or order, with prices. Never your name, email,
              phone number or address. See <a href='#cookies'>Cookies</a>.
            </li>
          </ul>
          <p>
            We may also disclose information if the law requires it or to
            protect our customers and the shop.
          </p>
        </>
      ),
    },
    {
      id: 'cookies',
      title: 'Cookies',
      content: (
        <>
          <p>We use essential cookies, which the shop needs to work:</p>
          <ul>
            <li>
              a <strong>bag cookie</strong> that remembers your shopping bag,
              even before you sign in; and
            </li>
            <li>
              a <strong>sign-in cookie</strong> that keeps you logged in for up
              to 30 days.
            </li>
          </ul>
          <p>
            If you block these, the bag and sign-in will not work. We also keep
            a<strong> cookie choice</strong> cookie for a year to remember your
            answer below, and a <strong>language</strong> cookie that remembers
            whether you chose English or Sinhala.
          </p>
          <p>
            With your permission only, we also use the{' '}
            <strong>Meta (Facebook) Pixel</strong>, an advertising cookie that
            tells us which of our Facebook and Instagram ads bring visitors to
            the shop and lead to orders. It records the pages you visit and the
            products you view, add to your bag or order, with their prices. Meta
            may link this to your Facebook account under{' '}
            <a
              href='https://www.facebook.com/privacy/policy'
              target='_blank'
              rel='noopener noreferrer'
            >
              Meta&apos;s privacy policy
            </a>
            .
          </p>
          <p>
            With your permission only, we also use{' '}
            <strong>Google Analytics</strong> (loaded directly or through Google
            Tag Manager), an analytics cookie that tells us how visitors use the
            shop: which pages and products they look at and what they buy. We
            turn off Google&apos;s advertising features and its link to Google
            accounts. Google processes this data under{' '}
            <a
              href='https://policies.google.com/privacy'
              target='_blank'
              rel='noopener noreferrer'
            >
              Google&apos;s privacy policy
            </a>
            .
          </p>
          <p>
            Neither loads until you choose Accept on the cookie banner, and you
            can change your mind at any time:
          </p>
          <CookieSettingsButton />
        </>
      ),
    },
    {
      id: 'retention',
      title: 'How long we keep it',
      content: (
        <p>
          We keep your account information for as long as your account is open.
          We keep order records for as long as we need them for customer service
          and to meet tax and accounting obligations. When data is no longer
          needed, we delete it.
        </p>
      ),
    },
    {
      id: 'security',
      title: 'Security',
      content: (
        <p>
          We use encrypted connections (HTTPS), hashed passwords and trusted
          providers to protect your information. No system is completely secure,
          so please use a strong password that you do not use elsewhere, and
          contact us straight away if you think your account has been misused.
        </p>
      ),
    },
    {
      id: 'your-rights',
      title: 'Your choices and rights',
      content: (
        <>
          <p>
            You can view and update your name in{' '}
            <Link href='/user/profile'>your profile</Link>, update your delivery
            address at checkout, and see your orders in{' '}
            <Link href='/user/orders'>My orders</Link>.
          </p>
          <p>
            To request a copy of your data or ask us to correct it, email{' '}
            <a href={emailHref}>{siteConfig.contact.email}</a>. To delete your
            account, see <a href='#delete-account'>Deleting your account</a>.
          </p>
        </>
      ),
    },
    {
      id: 'delete-account',
      title: 'Deleting your account and data',
      content: (
        <>
          <p>
            You can delete your account yourself, including an account you
            created with Google or Facebook:
          </p>
          <ol>
            <li>
              Sign in and open{' '}
              <Link href='/user/profile?tab=delete'>
                My account › Delete account
              </Link>
              .
            </li>
            <li>Type your email address to confirm, and delete the account.</li>
          </ol>
          <p>
            This removes your profile, saved address, bag, reviews and every
            sign-in method linked to the account (password, Google and
            Facebook). Orders that are still on their way must be delivered or
            cancelled first. We keep the records of past orders where tax and
            accounting law requires it, without a link to an account.
          </p>
          <p>
            If you can no longer sign in, email{' '}
            <a href={emailHref}>{siteConfig.contact.email}</a> from the address
            on your account and ask us to delete it; we do so within 30 days.
          </p>
          <p>
            You can also remove our access in Facebook under Settings &amp;
            privacy › Settings › Apps and websites, or in your Google Account
            under Security › Third-party apps. That stops the sign-in but does
            not delete your account with us.
          </p>
        </>
      ),
    },
    {
      id: 'children',
      title: "Children's privacy",
      content: (
        <p>
          We sell products for children, but our shop is meant to be used by
          parents and other adults. We do not knowingly collect personal
          information from children. If you believe a child has created an
          account, please contact us and we will delete it.
        </p>
      ),
    },
    {
      id: 'changes',
      title: 'Changes to this policy',
      content: (
        <p>
          We may update this policy from time to time. When we do, we will
          change the &quot;Last updated&quot; date at the top of this page.
          Significant changes will be highlighted on the site.
        </p>
      ),
    },
    {
      id: 'contact',
      title: 'Contact us',
      content: (
        <p>
          Questions about your privacy? Email{' '}
          <a href={emailHref}>{siteConfig.contact.email}</a>, call{' '}
          {siteConfig.contact.phone} ({siteConfig.contact.hours.days},{' '}
          {siteConfig.contact.hours.time}), or use our{' '}
          <Link href='/contact'>contact page</Link>.
        </p>
      ),
    },
  ],
};

export default PRIVACY;
