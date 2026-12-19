'use client';

import { useCallback, useEffect, useState } from 'react';
import type { CarouselApi } from '@/components/ui/carousel';

// State for a carousel driven by our own square arrow buttons: hand
// `setApi` to <Carousel>, then wire `prev`/`next` and their disabled state.
export function useRail() {
  const [api, setApi] = useState<CarouselApi>();
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  useEffect(() => {
    if (!api) return;
    const update = () => {
      setCanPrev(api.canScrollPrev());
      setCanNext(api.canScrollNext());
    };
    update();
    api.on('select', update);
    api.on('reInit', update);
    return () => {
      api.off('select', update);
      api.off('reInit', update);
    };
  }, [api]);

  const prev = useCallback(() => api?.scrollPrev(), [api]);
  const next = useCallback(() => api?.scrollNext(), [api]);

  return { setApi, canPrev, canNext, prev, next };
}
