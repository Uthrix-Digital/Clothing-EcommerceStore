import 'dotenv/config';
import {
  Body,
  Button,
  Column,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Row,
  Section,
  Tailwind,
  Text,
} from '@react-email/components';
import { ReceiptOrder } from '@/features/orders/types';
import { formatOrderRef } from '@/features/orders/reference';
import {
  isOfferedPaymentMethod,
  paymentMethodLabel,
} from '@/features/checkout/payment-methods';
import { emailTranslator } from '@/lib/email/translator';
import { localePath } from '@/i18n/locales';
import { siteConfig, emailHref } from '@/config/site';
import { describeSelection } from '@/features/products/options';
import { formatCurrency } from '@/lib/utils';

// Sample order for `npm run email` previews only.
PurchaseReceiptEmail.PreviewProps = {
  order: {
    id: '875f87b7-c657-4c47-8187-78f4836e5ebe',
    userId: '123',
    locale: 'en',
    user: {
      name: 'John Doe',
      email: 'test@test.com',
    },
    paymentMethod: 'CashOnDelivery',
    paymentSlip: null,
    slipSentOnWhatsApp: false,
    shippingAddress: {
      fullName: 'John Doe',
      streetAddress: '12 Galle Road',
      city: 'Colombo',
      postalCode: '00300',
      country: 'Sri Lanka',
      phone: '0771234567',
    },
    createdAt: new Date(),
    totalPrice: '4350.00',
    taxPrice: '0.00',
    shippingPrice: '500.00',
    itemsPrice: '3850.00',
    orderitems: [
      {
        name: 'Felt Cot Mobile',
        productId: '1',
        slug: 'felt-cot-mobile',
        qty: 1,
        image: '/icons/icon-192.png',
        price: '2850.00',
      },
      {
        name: 'Felt Finger Puppets – 3 Animal Pack',
        productId: '2',
        slug: 'felt-finger-puppets-3-pack',
        qty: 2,
        image: '/icons/icon-192.png',
        price: '500.00',
      },
    ],
    status: 'PAID',
    cancelledAt: null,
    deliveredAt: null,
    paidAt: new Date(),
  },
} satisfies PurchaseReceiptEmailProps;

const dateFormatter = (locale: string) =>
  new Intl.DateTimeFormat(locale, { dateStyle: 'medium' });

// Brand colours (tailwind.config.ts / globals.css), written out because mail
// clients don't get the site's CSS variables.
const BRAND = '#0F83B2';
const ACCENT = '#F8EDF8';

type PurchaseReceiptEmailProps = {
  order: ReceiptOrder;
  // Image URL → src to use, filled by sendPurchaseReceipt with `cid:` inline
  // attachments (lib/email/receipt-images.ts). An item missing from the map
  // gets a placeholder. Without the map (previews), images link to the site.
  imageSrc?: Record<string, string>;
};

function itemImageSrc(
  image: string,
  imageSrc: PurchaseReceiptEmailProps['imageSrc']
) {
  if (imageSrc) return imageSrc[image];
  return image.startsWith('/') ? `${siteConfig.url}${image}` : image;
}

export default function PurchaseReceiptEmail({
  order,
  imageSrc,
}: PurchaseReceiptEmailProps) {
  const t = emailTranslator(order.locale);
  const selectionLabels = {
    size: (size: string) => t('receipt.size', { size }),
    color: (color: string) => t('receipt.color', { color }),
  };
  const lang = order.locale === 'si' ? 'si' : 'en';
  const ref = formatOrderRef(order.id);
  const firstName = order.user.name.split(' ')[0] || order.user.name;
  const address = order.shippingAddress;
  const totals = [
    { name: t('receipt.subtotal'), price: order.itemsPrice },
    // No tax is charged now; only older orders carry one
    ...(Number(order.taxPrice) > 0
      ? [{ name: t('receipt.tax'), price: order.taxPrice }]
      : []),
    {
      name: t('receipt.shipping'),
      price: order.shippingPrice,
      free: Number(order.shippingPrice) === 0,
    },
  ];

  return (
    <Html lang={lang}>
      <Head />
      <Preview>
        {t('receipt.preview', {
          name: siteConfig.name,
          ref,
          total: formatCurrency(order.totalPrice),
        })}
      </Preview>
      <Tailwind>
        <Body
          className='m-0 py-8 font-sans'
          style={{ backgroundColor: '#f4f6f8' }}
        >
          <Container className='mx-auto w-full max-w-[600px] overflow-hidden rounded-xl bg-white'>
            {/* Header */}
            <Section
              className='px-8 py-6 text-center'
              style={{ backgroundColor: BRAND }}
            >
              <Link href={siteConfig.url} className='no-underline'>
                <Text className='m-0 text-2xl font-bold tracking-wide text-white'>
                  {siteConfig.name}
                </Text>
              </Link>
              <Text className='m-0 mt-1 text-sm text-white opacity-80'>
                {t('receipt.tagline')}
              </Text>
            </Section>

            {/* Thanks + order number */}
            <Section className='px-8 pt-8 text-center'>
              <Heading
                as='h1'
                className='m-0 text-2xl font-bold'
                style={{ color: '#1f2937' }}
              >
                {t('receipt.thanks', { name: firstName })}
              </Heading>
              <Text className='mx-auto mb-0 mt-3 max-w-[440px] text-[15px] leading-6 text-gray-600'>
                {t('receipt.received')}
              </Text>
              <Section
                className='mx-auto mt-6 w-auto rounded-lg px-6 py-3'
                style={{ backgroundColor: ACCENT }}
              >
                <Text className='m-0 text-xs font-semibold uppercase tracking-widest text-gray-500'>
                  {t('receipt.orderNumber')}
                </Text>
                <Text
                  className='m-0 mt-1 text-[28px] font-bold leading-9 tracking-wider'
                  style={{ color: BRAND }}
                >
                  {ref}
                </Text>
              </Section>
            </Section>

            {/* Order details */}
            <Section className='px-8 pt-8'>
              <Row>
                <Column className='w-1/3 align-top'>
                  <Text className='m-0 text-xs uppercase tracking-wide text-gray-500'>
                    {t('receipt.orderDate')}
                  </Text>
                  <Text className='m-0 mt-1 text-sm font-semibold text-gray-800'>
                    {dateFormatter(lang).format(order.createdAt)}
                  </Text>
                </Column>
                <Column className='w-1/3 align-top'>
                  <Text className='m-0 text-xs uppercase tracking-wide text-gray-500'>
                    {t('receipt.payment')}
                  </Text>
                  <Text className='m-0 mt-1 text-sm font-semibold text-gray-800'>
                    {isOfferedPaymentMethod(order.paymentMethod)
                      ? t(`methods.${order.paymentMethod}`)
                      : paymentMethodLabel(order.paymentMethod)}
                  </Text>
                </Column>
                <Column className='w-1/3 align-top' align='right'>
                  <Text className='m-0 text-xs uppercase tracking-wide text-gray-500'>
                    {t('receipt.amountPaid')}
                  </Text>
                  <Text className='m-0 mt-1 text-sm font-semibold text-gray-800'>
                    {formatCurrency(order.totalPrice)}
                  </Text>
                </Column>
              </Row>
            </Section>

            {/* Items */}
            <Section className='px-8 pt-6'>
              <Text className='m-0 mb-2 text-base font-bold text-gray-800'>
                {t('receipt.itemsOrdered')}
              </Text>
              <Hr className='m-0 border-gray-200' />
              {order.orderitems.map((item) => {
                const src = itemImageSrc(item.image, imageSrc);
                return (
                  <Section key={item.id ?? item.productId}>
                    <Row className='py-4'>
                      <Column className='w-[80px] align-middle'>
                        {src ? (
                          <Img
                            src={src}
                            width='64'
                            height='64'
                            alt={item.name}
                            className='rounded-lg border border-solid border-gray-200'
                            style={{ objectFit: 'cover' }}
                          />
                        ) : (
                          <Section
                            className='h-[64px] w-[64px] rounded-lg text-center'
                            style={{ backgroundColor: ACCENT }}
                          >
                            <Text
                              className='m-0 text-xl font-bold leading-[64px]'
                              style={{ color: BRAND }}
                            >
                              {item.name.charAt(0)}
                            </Text>
                          </Section>
                        )}
                      </Column>
                      <Column className='align-middle'>
                        <Link
                          href={`${siteConfig.url}${localePath(lang, `/product/${item.slug}`)}`}
                          className='text-sm font-semibold text-gray-800 no-underline'
                        >
                          {item.name}
                        </Link>
                        {describeSelection(item, selectionLabels) && (
                          <Text className='m-0 mt-1 text-[13px] text-gray-500'>
                            {describeSelection(item, selectionLabels)}
                          </Text>
                        )}
                        <Text className='m-0 mt-1 text-[13px] text-gray-500'>
                          {t('receipt.qty', {
                            qty: item.qty,
                            price: formatCurrency(item.price),
                          })}
                        </Text>
                      </Column>
                      <Column
                        align='right'
                        className='w-[110px] align-middle text-sm font-semibold text-gray-800'
                      >
                        {formatCurrency(
                          (Number(item.price) * item.qty).toFixed(2)
                        )}
                      </Column>
                    </Row>
                    <Hr className='m-0 border-gray-200' />
                  </Section>
                );
              })}
            </Section>

            {/* Totals */}
            <Section className='px-8 pt-4'>
              {totals.map(({ name, price, free }) => (
                <Row key={name}>
                  <Column>
                    <Text className='m-0 py-1 text-sm text-gray-600'>
                      {name}
                    </Text>
                  </Column>
                  <Column align='right'>
                    <Text className='m-0 py-1 text-sm text-gray-800'>
                      {free ? t('receipt.free') : formatCurrency(price)}
                    </Text>
                  </Column>
                </Row>
              ))}
              <Hr className='my-3 border-gray-200' />
              <Row>
                <Column>
                  <Text className='m-0 text-base font-bold text-gray-800'>
                    {t('receipt.total')}
                  </Text>
                </Column>
                <Column align='right'>
                  <Text
                    className='m-0 text-lg font-bold'
                    style={{ color: BRAND }}
                  >
                    {formatCurrency(order.totalPrice)}
                  </Text>
                </Column>
              </Row>
            </Section>

            {/* Shipping address */}
            <Section className='px-8 pt-8'>
              <Section className='rounded-lg border border-solid border-gray-200 px-5 py-4'>
                <Text className='m-0 text-xs uppercase tracking-wide text-gray-500'>
                  {t('receipt.shippingTo')}
                </Text>
                <Text className='m-0 mt-2 text-sm leading-6 text-gray-800'>
                  <strong>{address.fullName}</strong>
                  <br />
                  {address.streetAddress}
                  <br />
                  {address.city} {address.postalCode}
                  <br />
                  {address.country}
                  {address.phone ? (
                    <>
                      <br />
                      {address.phone}
                    </>
                  ) : null}
                </Text>
              </Section>
            </Section>

            {/* Call to action */}
            <Section className='px-8 py-8 text-center'>
              <Button
                href={`${siteConfig.url}${localePath(lang, `/order/${order.id}`)}`}
                className='rounded-lg px-6 py-3 text-sm font-semibold text-white'
                style={{ backgroundColor: BRAND }}
              >
                {t('receipt.viewOrder')}
              </Button>
            </Section>

            {/* Footer */}
            <Section
              className='px-8 py-6 text-center'
              style={{ backgroundColor: '#f9fafb' }}
            >
              <Text className='m-0 text-[13px] leading-5 text-gray-500'>
                {t('receipt.questions')}{' '}
                <Link href={emailHref} style={{ color: BRAND }}>
                  {siteConfig.contact.email}
                </Link>{' '}
                · {siteConfig.contact.phone}
                <br />
                {t('receipt.mentionRef')} <strong>{ref}</strong>
              </Text>
              <Text className='m-0 mt-4 text-xs text-gray-400'>
                © {new Date().getFullYear()} {siteConfig.name}.{' '}
                {t('receipt.country')}.
              </Text>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
}
