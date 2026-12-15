import { useTranslations } from 'next-intl';

// Schemas of customer forms use keys of the `validation` messages as their
// error messages. This turns one into text; anything else (Zod's own
// defaults) shows as it is.
export function useValidationMessage() {
  const t = useTranslations('validation');
  return (message: string | undefined) => {
    if (!message) return message;
    const key = message as Parameters<typeof t>[0];
    return t.has(key) ? t(key) : message;
  };
}
