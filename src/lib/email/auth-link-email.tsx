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

// One template for both auth emails (verify email, reset password): a short
// message and a single button. The link expires after an hour.
type AuthLinkEmailProps = {
  name: string;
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
  heading,
  message,
  buttonLabel,
  url,
  footer,
}: AuthLinkEmailProps) {
  return (
    <Html lang='en'>
      <Preview>{heading}</Preview>
      <Tailwind>
        <Head />
        <Body className='font-sans bg-white'>
          <Container className='max-w-xl'>
            <Heading>{heading}</Heading>
            <Text>Hi {name},</Text>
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
              {
                "This link expires in 1 hour. If the button doesn't work, paste this address into your browser:"
              }
            </Text>
            <Text className='text-sm break-all text-gray-600'>{url}</Text>
            <Text className='text-sm text-gray-600'>{footer}</Text>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
}
