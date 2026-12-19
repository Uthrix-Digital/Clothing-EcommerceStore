import FAQS from '@/features/faq/content/en';

// `home` also shows the question on the home page ("About" section).
// `text` is the answer in plain words for FAQPage structured data.
export type Faq = {
  q: string;
  a: React.ReactNode;
  text: string;
  home?: boolean;
};

export function getFaqs(): Faq[] {
  return FAQS;
}
