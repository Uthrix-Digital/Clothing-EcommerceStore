import type { Locale } from '../locales';
import type en from './en';

// The English messages define the shape; every other language must match it
// (si/index.ts is typed as Messages, so a missing key fails typecheck).
export type Messages = typeof en;

const loaders: Record<Locale, () => Promise<{ default: Messages }>> = {
  en: () => import('./en'),
  si: () => import('./si'),
};

export async function loadMessages(locale: Locale): Promise<Messages> {
  return (await loaders[locale]()).default;
}
