export type LegalSection = {
  id: string;
  title: string;
  content: React.ReactNode;
};

// One legal page (terms, privacy): features/legal/content/<page>/en.tsx
export type LegalDocument = {
  metaTitle: string;
  metaDescription: string;
  title: string;
  // ISO date (YYYY-MM-DD)
  updated: string;
  intro: React.ReactNode;
  sections: LegalSection[];
};
