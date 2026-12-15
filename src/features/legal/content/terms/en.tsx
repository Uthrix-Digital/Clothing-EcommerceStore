import { Link } from '@/i18n/navigation';
import type { LegalDocument } from '@/features/legal/types';
import { emailHref, siteConfig } from '@/config/site';
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from '@/features/bag/pricing';
import { formatCurrency } from '@/lib/utils';

// Prices, shipping and payment methods below mirror
// features/bag/pricing.ts and config PAYMENT_METHODS. Update both together,
// and the Sinhala twin (si.tsx).
const TERMS: LegalDocument = {
  metaTitle: 'Terms and conditions for orders and returns',
  metaDescription: `The terms that apply when you shop with ${siteConfig.name}: ordering, prices, island-wide delivery in ${siteConfig.country.name}, payment, returns and refunds.`,
  title: 'Terms & Conditions',
  updated: '2026-11-30',
  intro: (
    <p>
      Thank you for shopping with {siteConfig.name}. Please read these terms
      carefully before placing an order.
    </p>
  ),
  sections: [
    {
      id: 'about',
      title: 'About these terms',
      content: (
        <p>
          These terms apply to your use of the {siteConfig.name} online store
          and to every order you place with us. By using the site or placing an
          order, you agree to them. Please also read our{' '}
          <Link href='/privacy-policy'>Privacy Policy</Link>, which explains how
          we handle your personal information.
        </p>
      ),
    },
    {
      id: 'eligibility',
      title: 'Who can buy',
      content: (
        <p>
          You must be at least 18 years old, or have permission from a parent or
          guardian, to create an account and place orders. The information you
          give us, including your name, email and delivery address, must be
          accurate and up to date.
        </p>
      ),
    },
    {
      id: 'account',
      title: 'Your account',
      content: (
        <p>
          You need an account to check out. You are responsible for keeping your
          password private and for activity on your account. Tell us straight
          away if you think someone else has used it. We may suspend accounts
          that are used fraudulently or break these terms.
        </p>
      ),
    },
    {
      id: 'products-prices',
      title: 'Products and prices',
      content: (
        <>
          <p>
            We do our best to describe and photograph products accurately, but
            colours may look slightly different on your screen, and packaging
            can change. Please follow the age guidance and safety warnings on
            each product, and supervise young children during play.
          </p>
          <p>
            Prices are shown in Sri Lankan rupees (LKR). No tax is added at
            checkout: you pay the product prices plus shipping. If a product is
            listed at an obviously wrong price, we may cancel the order and
            refund you in full.
          </p>
        </>
      ),
    },
    {
      id: 'orders',
      title: 'Placing an order',
      content: (
        <p>
          When you click <strong>Place order</strong>, you make an offer to buy
          the items in your bag. Your order page confirms that we have received
          it. We may decline or cancel an order, for example if an item is out
          of stock, the price was wrong, or we suspect fraud. If that happens,
          we will let you know and refund anything you have paid.
        </p>
      ),
    },
    {
      id: 'payment',
      title: 'Payment',
      content: (
        <p>
          We accept cash on delivery and bank transfer. With cash on delivery
          you pay the order total in cash when your order arrives, so please
          have the exact amount ready. With bank transfer you transfer the exact
          order total to the account shown on your order page after you place
          the order, and send us the payment slip (upload it on that page or
          send it on WhatsApp with your order number); we ship the order once we
          have confirmed the payment. We do not take card payments.
        </p>
      ),
    },
    {
      id: 'delivery',
      title: 'Shipping and delivery',
      content: (
        <>
          <p>
            We are an online-only store and deliver to the address you give at
            checkout. Shipping is free on orders over{' '}
            {formatCurrency(FREE_SHIPPING_THRESHOLD, { cents: false })}; smaller
            orders have a flat {formatCurrency(SHIPPING_FEE, { cents: false })}{' '}
            shipping fee, shown in your bag before you pay.
          </p>
          <p>
            Delivery times are estimates. We are not responsible for delays
            caused by events outside our control, or by an incorrect address
            entered at checkout. You can follow your order&apos;s status in{' '}
            <Link href='/user/orders'>My orders</Link>.
          </p>
        </>
      ),
    },
    {
      id: 'cancellations',
      title: 'Cancellations',
      content: (
        <p>
          Orders can&apos;t be cancelled from your account. If you need to
          cancel, contact us as soon as possible with your order number. We can
          cancel orders that have not yet been shipped and will refund any
          payment in full.
        </p>
      ),
    },
    {
      id: 'returns',
      title: 'Returns and refunds',
      content: (
        <>
          <p>
            If you are not happy with your purchase, contact us within{' '}
            <strong>7 days of delivery</strong> to arrange a return.
          </p>
          <ul>
            <li>
              Items should be unused and in their original packaging, unless
              they arrived damaged or faulty.
            </li>
            <li>
              For hygiene reasons, opened items that go in the mouth (such as
              teethers and pacifiers) can only be returned if they are faulty.
            </li>
            <li>
              If an item arrives damaged, faulty or not as described, we will
              replace it or refund it in full, including shipping.
            </li>
          </ul>
          <p>
            Refunds are made to your original payment method once we have
            received and checked the returned item.
          </p>
        </>
      ),
    },
    {
      id: 'reviews',
      title: 'Reviews and content you post',
      content: (
        <p>
          You are welcome to review products you have bought. Reviews must be
          honest and must not be offensive, misleading or infringe anyone
          else&apos;s rights. By posting a review, you allow us to show it on
          our site. We may remove reviews that break these rules.
        </p>
      ),
    },
    {
      id: 'acceptable-use',
      title: 'Using the site',
      content: (
        <p>
          Please do not misuse the site: for example, by trying to access other
          people&apos;s accounts, interfering with how the site works, or using
          it for anything unlawful. All content on the site, including text,
          images and logos, belongs to us or our licensors and may not be copied
          for commercial use without permission.
        </p>
      ),
    },
    {
      id: 'liability',
      title: 'Our responsibility to you',
      content: (
        <p>
          We are responsible for losses you suffer that are a foreseeable result
          of us breaking these terms. We are not responsible for losses that
          were not foreseeable, or for indirect losses such as lost profits.
          Nothing in these terms limits any rights you have by law as a
          consumer, or our liability where it cannot legally be limited.
        </p>
      ),
    },
    {
      id: 'changes',
      title: 'Changes to these terms',
      content: (
        <p>
          We may update these terms from time to time, and will change the
          &quot;Last updated&quot; date when we do. The terms that apply to an
          order are the ones shown on the site when you placed it.
        </p>
      ),
    },
    {
      id: 'contact',
      title: 'Contact us',
      content: (
        <p>
          Questions about these terms or an order? Email{' '}
          <a href={emailHref}>{siteConfig.contact.email}</a>, call{' '}
          {siteConfig.contact.phone} ({siteConfig.contact.hours.days},{' '}
          {siteConfig.contact.hours.time}), or use our{' '}
          <Link href='/contact'>contact page</Link>.
        </p>
      ),
    },
  ],
};

export default TERMS;
