import { Metadata } from 'next';
import LegalPage from '@/features/legal/components/legal-page';
import { getLegalDocument } from '@/features/legal/documents';
import { pageAlternates } from '@/lib/metadata';

// The text lives in features/legal/content/privacy/en.tsx
const document = () => getLegalDocument('privacy');

export async function generateMetadata(): Promise<Metadata> {
  const { metaTitle, metaDescription } = document();
  return {
    title: metaTitle,
    description: metaDescription,
    alternates: pageAlternates('/privacy-policy'),
  };
}

const PrivacyPolicyPage = async () => <LegalPage document={document()} />;

export default PrivacyPolicyPage;
