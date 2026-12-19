import type { LegalDocument } from '@/features/legal/types';
import terms from '@/features/legal/content/terms/en';
import privacy from '@/features/legal/content/privacy/en';

const DOCUMENTS = { terms, privacy } satisfies Record<string, LegalDocument>;

export type LegalPageKind = keyof typeof DOCUMENTS;

export function getLegalDocument(kind: LegalPageKind): LegalDocument {
  return DOCUMENTS[kind];
}
