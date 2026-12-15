import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Tailwind,
  Text,
} from '@react-email/components';
import { siteConfig } from '@/config/site';
import { emailTranslator } from '@/lib/email/translator';

// One template for both auth emails (verify email, reset password): a short
// message and a single button. The link expires after an hour.
type AuthLinkEmailProps = {
  name: string;
  // 'en' | 'si': the greeting and link note
  locale?: string;
  heading: string;
  message: string;
  buttonLabel: string;
  url: string;
  footer: string;
};

AuthLinkEmail.PreviewProps = {
  name: 'John',
  heading: 'Verify your email',
  message: `Confirm your email address to finish creating your ${siteConfig.name} account.`,
  buttonLabel: 'Verify email',
  url: 'http://localhost:3000/api/auth/verify-email?token=example',
  footer: "If you didn't create an account, you can ignore this email.",
} satisfies AuthLinkEmailProps;

export default function AuthLinkEmail({
  name,
  locale = 'en',
  heading,
  message,
  buttonLabel,
  url,
  footer,
}: AuthLinkEmailProps) {
  const t = emailTranslator(locale);
  return (
    <Html lang={locale === 'si' ? 'si' : 'en'}>
      <Preview>{heading}</Preview>
      <Tailwind>
        <Head />
        <Body className='font-sans bg-white'>
          <Container className='max-w-xl'>
            <Heading>{heading}</Heading>
            <Text>{t('greeting', { name })}</Text>
            <Text>{message}</Text>
            <Section className='my-6'>
              <Button
                href={url}
                className='rounded-md bg-black px-5 py-3 text-white'
              >
                {buttonLabel}
              </Button>
            </Section>
            <Text className='text-sm text-gray-600'>
              {t('linkExpires')}
            </Text>
            <Text className='text-sm break-all text-gray-600'>{url}</Text>
            <Text className='text-sm text-gray-600'>{footer}</Text>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
}
