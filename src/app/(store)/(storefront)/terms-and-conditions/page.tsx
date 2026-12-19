import { Metadata } from 'next';
import LegalPage from '@/features/legal/components/legal-page';
import { getLegalDocument } from '@/features/legal/documents';
import { pageAlternates } from '@/lib/metadata';

// The text lives in features/legal/content/terms/en.tsx
const document = () => getLegalDocument('terms');

export async function generateMetadata(): Promise<Metadata> {
  const { metaTitle, metaDescription } = document();
  return {
    title: metaTitle,
    description: metaDescription,
    alternates: pageAlternates('/terms-and-conditions'),
  };
}

const TermsPage = async () => <LegalPage document={document()} />;

export default TermsPage;
