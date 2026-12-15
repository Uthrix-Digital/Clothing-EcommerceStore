import 'server-only';

import { getTranslations } from 'next-intl/server';
import { formatError } from '@/lib/utils';
import { TranslatableError } from '@/i18n/translatable-error';

// formatError() for customer-facing server actions: Zod messages that are
// keys of the `validation` namespace (see schemas) come back translated.
// A TranslatableError is looked up by its key. Errors thrown with an already
// translated message pass through as they are.
export async function localizedError(error: unknown): Promise<string> {
  if (error instanceof TranslatableError) {
    const t = await getTranslations();
    const key = error.key as Parameters<typeof t>[0];
    return t.has(key) ? t(key, error.values) : error.key;
  }
  if (error instanceof Error && error.name === 'ZodError') {
    const t = await getTranslations('validation');
    const issues = (error as Error & { errors: { message: string }[] })
      .errors;
    return issues
      .map(({ message }) => {
        const key = message as Parameters<typeof t>[0];
        return t.has(key) ? t(key) : message;
      })
      .join('. ');
  }
  return formatError(error);
}
