import { useTranslations } from 'next-intl';
import type { SelectionLabels } from '@/features/products/options';

// "Size: M · Colour: Pink" labels in the shopper's language, for
// describeSelection() in client components
export function useSelectionLabels(): SelectionLabels {
  const t = useTranslations('bag.selection');
  return {
    size: (size) => t('size', { size }),
    color: (color) => t('color', { color }),
  };
}
