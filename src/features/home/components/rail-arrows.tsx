'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

// The design's pair of square outlined arrows under a carousel
const RailArrows = ({
  canPrev,
  canNext,
  prev,
  next,
  previousLabel,
  nextLabel,
  className,
}: {
  canPrev: boolean;
  canNext: boolean;
  prev: () => void;
  next: () => void;
  previousLabel: string;
  nextLabel: string;
  className?: string;
}) => (
  <div className={cn('flex items-center gap-3', className)}>
    <button
      type='button'
      onClick={prev}
      disabled={!canPrev}
      aria-label={previousLabel}
      className='arrow-square'
    >
      <ChevronLeft className='size-4' strokeWidth={1.5} />
    </button>
    <button
      type='button'
      onClick={next}
      disabled={!canNext}
      aria-label={nextLabel}
      className='arrow-square'
    >
      <ChevronRight className='size-4' strokeWidth={1.5} />
    </button>
  </div>
);

export default RailArrows;
