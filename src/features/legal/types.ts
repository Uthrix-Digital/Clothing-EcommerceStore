export type LegalSection = {
  id: string;
  title: string;
  content: React.ReactNode;
};

// One legal page (terms, privacy) in one language:
// features/legal/content/<page>/<locale>.tsx
export type LegalDocument = {
  metaTitle: string;
  metaDescription: string;
  title: string;
  // ISO date (YYYY-MM-DD), shown in the shopper's language
  updated: string;
  intro: React.ReactNode;
  sections: LegalSection[];
};
