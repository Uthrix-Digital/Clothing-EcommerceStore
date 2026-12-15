import { Metadata } from 'next';
import { getLocale } from 'next-intl/server';
import LegalPage from '@/features/legal/components/legal-page';
import { getLegalDocument } from '@/features/legal/documents';
import type { Locale } from '@/i18n/locales';
import { pageAlternates } from '@/i18n/metadata';

// The text lives in features/legal/content/privacy/<locale>.tsx
const document = async () =>
  getLegalDocument('privacy', (await getLocale()) as Locale);

export async function generateMetadata(): Promise<Metadata> {
  const { metaTitle, metaDescription } = await document();
  return {
    title: metaTitle,
    description: metaDescription,
    alternates: await pageAlternates('/privacy-policy'),
  };
}

const PrivacyPolicyPage = async () => <LegalPage document={await document()} />;

export default PrivacyPolicyPage;
