'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { Check, Loader2, RotateCcw } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { uploadRailImage } from '@/features/products/actions';
import Hanger, {
  HANGER_LAYOUT,
} from '@/features/home/components/hanging-rail/hanger';
import {
  DEFAULT_RAIL_ADJUST,
  RAIL_IMAGE_WIDTH,
  RAIL_SCALE_MIN,
  RailAdjust,
  clampRailAdjust,
  placeRailGarment,
  railMaxScale,
} from '@/features/products/rail-image-spec';
import {
  cutOutGarment,
  loadPhoto,
  renderHangerPhoto,
} from '@/features/products/components/admin/hanger-photo/hanger-canvas';
import { preloadBackgroundRemoval } from '@/features/products/components/admin/hanger-photo/remove-background';

// Width of the on-screen frame; the rail piece is the same shape
// (HANGER_LAYOUT: hanger on top, the 4:5 frame just below its neck)
const STAGE_W = 280;
const K = STAGE_W / RAIL_IMAGE_WIDTH;
const KEY_STEP = 10;

type State =
  | { step: 'working'; label: string }
  | { step: 'error'; message: string }
  | { step: 'ready'; garment: HTMLCanvasElement; url: string };

// Turns any photo into a hanger photo: removes the background in the
// browser, fits the garment under the hanger, lets the admin drag it and
// resize it, then uploads the placed 1000 × 1250 image
const HangerPhotoEditor = ({
  source,
  onClose,
  onSaved,
}: {
  // A picked file or a stored image URL; null keeps the editor closed
  source: File | string | null;
  onClose: () => void;
  onSaved: (url: string) => void;
}) => {
  const [state, setState] = useState<State>({
    step: 'working',
    label: 'Loading photo…',
  });
  const [adjust, setAdjust] = useState<RailAdjust>(DEFAULT_RAIL_ADJUST);
  const [isSaving, startSaving] = useTransition();
  const { toast } = useToast();
  const drag = useRef<{ x: number; y: number; start: RailAdjust } | null>(null);

  useEffect(() => {
    if (!source) return;
    let cancelled = false;
    let url: string | null = null;
    setAdjust(DEFAULT_RAIL_ADJUST);
    setState({ step: 'working', label: 'Loading photo…' });
    preloadBackgroundRemoval();

    (async () => {
      try {
        const photo = await loadPhoto(source);
        if (cancelled) return;
        setState({ step: 'working', label: 'Removing the background…' });
        const { garment } = await cutOutGarment(photo);
        const blob = await new Promise<Blob | null>((resolve) =>
          garment.toBlob(resolve, 'image/png')
        );
        if (cancelled || !blob) return;
        url = URL.createObjectURL(blob);
        setState({ step: 'ready', garment, url });
      } catch (error) {
        if (cancelled) return;
        setState({
          step: 'error',
          message:
            error instanceof Error ? error.message : 'Could not read the photo',
        });
      }
    })();

    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [source]);

  const place =
    state.step === 'ready'
      ? placeRailGarment(state.garment.width, state.garment.height, adjust)
      : null;
  // Scaled up more than 1.5×: it will look soft on big screens
  const soft =
    state.step === 'ready' && place && place.width > state.garment.width * 1.5;

  const size =
    state.step === 'ready'
      ? { width: state.garment.width, height: state.garment.height }
      : null;
  const maxScale = size ? railMaxScale(size.width, size.height) : 1;

  const change = (next: RailAdjust) => {
    if (size) setAdjust(clampRailAdjust(next, size.width, size.height));
  };
  const move = (dx: number, dy: number, from = adjust) =>
    change({ ...from, x: from.x + dx, y: from.y + dy });

  const save = () => {
    if (state.step !== 'ready') return;
    startSaving(async () => {
      try {
        const blob = await renderHangerPhoto(state.garment, adjust);
        const ext = blob.type === 'image/webp' ? 'webp' : 'png';
        const formData = new FormData();
        formData.append(
          'file',
          new File([blob], `hanger.${ext}`, { type: blob.type })
        );
        formData.append('placed', '1');
        const res = await uploadRailImage(formData);
        if (!res.success || !res.url) {
          toast({ variant: 'destructive', description: res.message });
          return;
        }
        toast({ description: res.message });
        onSaved(res.url);
        onClose();
      } catch (error) {
        toast({
          variant: 'destructive',
          description:
            error instanceof Error ? error.message : 'Could not save it',
        });
      }
    });
  };

  return (
    <Dialog
      open={source !== null}
      onOpenChange={(open) => {
        if (!open && !isSaving) onClose();
      }}
    >
      <DialogContent className='sm:max-w-[26rem]'>
        <DialogHeader>
          <DialogTitle>Hanger photo</DialogTitle>
          <DialogDescription>
            Drag the garment to move it. Its collar should sit under the hook.
          </DialogDescription>
        </DialogHeader>

        <div
          className='relative mx-auto touch-none select-none overflow-hidden rounded-md border bg-[repeating-conic-gradient(#ececec_0%_25%,#fff_0%_50%)] bg-[length:16px_16px] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50'
          style={{
            width: STAGE_W,
            height: STAGE_W * (HANGER_LAYOUT.garmentTop + 1.25),
          }}
          tabIndex={state.step === 'ready' ? 0 : -1}
          role='group'
          aria-label='Garment position. Use the arrow keys to move it.'
          onKeyDown={(event) => {
            const step = event.shiftKey ? KEY_STEP * 5 : KEY_STEP;
            const moves: Record<string, [number, number]> = {
              ArrowLeft: [-step, 0],
              ArrowRight: [step, 0],
              ArrowUp: [0, -step],
              ArrowDown: [0, step],
            };
            const delta = moves[event.key];
            if (!delta || state.step !== 'ready') return;
            event.preventDefault();
            move(...delta);
          }}
        >
          <div
            className='absolute inset-x-0 h-[2px] bg-neutral-400'
            style={{ top: STAGE_W * HANGER_LAYOUT.rodTop }}
          />
          <Hanger
            className='absolute top-0'
            style={{
              left: STAGE_W * HANGER_LAYOUT.inset,
              right: STAGE_W * HANGER_LAYOUT.inset,
            }}
          />
          {/* The frame the garment hangs in */}
          <div
            className='absolute inset-x-0 border-t border-dashed border-neutral-300'
            style={{
              top: STAGE_W * HANGER_LAYOUT.garmentTop,
              height: STAGE_W * 1.25,
            }}
          >
            {state.step === 'ready' && place ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={state.url}
                alt='Garment'
                draggable={false}
                className='absolute max-w-none cursor-grab active:cursor-grabbing [filter:drop-shadow(0_10px_10px_rgba(0,0,0,0.16))]'
                style={{
                  left: place.left * K,
                  top: place.top * K,
                  width: place.width * K,
                  height: place.height * K,
                }}
                onPointerDown={(event) => {
                  event.currentTarget.setPointerCapture(event.pointerId);
                  drag.current = {
                    x: event.clientX,
                    y: event.clientY,
                    start: adjust,
                  };
                }}
                onPointerMove={(event) => {
                  if (!drag.current) return;
                  const { x, y, start } = drag.current;
                  move((event.clientX - x) / K, (event.clientY - y) / K, start);
                }}
                onPointerUp={() => (drag.current = null)}
                onPointerCancel={() => (drag.current = null)}
              />
            ) : null}
          </div>
          {state.step === 'working' ? (
            <div className='absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/70 text-sm text-neutral-600'>
              <Loader2 className='size-5 animate-spin' />
              {state.label}
            </div>
          ) : null}
          {state.step === 'error' ? (
            <div className='absolute inset-0 flex items-center justify-center bg-white/80 p-6 text-center text-sm text-destructive'>
              {state.message}
            </div>
          ) : null}
        </div>

        <div className='flex items-center gap-3'>
          <label htmlFor='hanger-size' className='text-sm font-medium'>
            Size
          </label>
          <input
            id='hanger-size'
            type='range'
            min={RAIL_SCALE_MIN}
            max={maxScale}
            step={0.01}
            value={adjust.scale}
            disabled={state.step !== 'ready'}
            onChange={(event) =>
              change({ ...adjust, scale: Number(event.target.value) })
            }
            className='h-2 flex-1 cursor-pointer accent-neutral-900'
          />
          <span className='w-11 text-right text-sm tabular-nums text-muted-foreground'>
            {Math.round(adjust.scale * 100)}%
          </span>
        </div>
        {soft ? (
          <p className='-mt-3 text-xs text-amber-700'>
            This photo is small, so it may look soft on big screens.
          </p>
        ) : null}

        <DialogFooter className='sm:justify-between'>
          <Button
            type='button'
            variant='ghost'
            disabled={state.step !== 'ready' || isSaving}
            onClick={() => setAdjust(DEFAULT_RAIL_ADJUST)}
          >
            <RotateCcw />
            Reset
          </Button>
          <div className='flex flex-col-reverse gap-2 sm:flex-row'>
            <Button
              type='button'
              variant='outline'
              disabled={isSaving}
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              type='button'
              disabled={state.step !== 'ready' || isSaving}
              onClick={save}
            >
              {isSaving ? <Loader2 className='animate-spin' /> : <Check />}
              {isSaving ? 'Saving…' : 'Save'}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default HangerPhotoEditor;
