// Pure: which products hang on the best sellers rail, in order (tested).
// Hand-picked products come first in the admin's order; with automatic fill
// on, the best sellers of the sales window follow, then the top-up
// (featured, then best rated). Each product shows once; at most `max`.
import { BEST_SELLERS_MIN } from '@/features/best-sellers/constants';
import type { RailSource } from '@/features/best-sellers/types';

export function resolveRail<T extends { id: string }>({
  picked,
  sold,
  topUp,
  autoFill,
  max,
}: {
  picked: T[];
  sold: T[];
  topUp: T[];
  autoFill: boolean;
  max: number;
}): (T & { source: RailSource })[] {
  const seen = new Set<string>();
  const out: (T & { source: RailSource })[] = [];
  const add = (items: T[], source: RailSource) => {
    for (const item of items) {
      if (out.length >= max) return;
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      out.push({ ...item, source });
    }
  };

  add(picked, 'picked');
  if (autoFill) {
    add(sold, 'sold');
    add(topUp, 'top-up');
  }
  return out;
}

// The rail shows only with enough products to fill the rod
export function railIsShown(count: number) {
  return count >= BEST_SELLERS_MIN;
}

export const RAIL_SOURCE_LABELS: Record<RailSource, string> = {
  picked: 'Hand-picked',
  sold: 'Best seller',
  'top-up': 'Top-up',
};
