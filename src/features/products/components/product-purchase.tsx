'use client';

import { useTranslations } from 'next-intl';
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react';
import Image from 'next/image';
import { Ruler } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import ProductImages from '@/features/products/components/product-images';
import AddToBag from '@/features/bag/components/add-to-bag';
import { Bag, BagItem } from '@/features/bag/types';
import {
  colorForImage,
  imagesForColor,
  ProductColor,
  ProductOptions,
} from '@/features/products/options';
import { gallerySlides, ProductVideo } from '@/features/products/videos';
import { cn } from '@/lib/utils';

// The product page's colour / size choice, shared by the gallery (a colour
// shows its own photos), the pickers and both Add to bag buttons (details
// column and the phone buy bar). Products without options render exactly as
// before: no pickers, the main photos, and Add to bag adds the product.

type Selection = {
  options: ProductOptions;
  color: ProductColor | null;
  size: string | null;
  setColor: (color: ProductColor | null) => void;
  setSize: (size: string | null) => void;
  // What is still to pick ("Choose a size"), or null
  missing: string | null;
  // Set when Add to bag was pressed with a pick missing: the pickers say so
  showMissing: boolean;
  askForMissing: () => void;
  pickerRef: React.MutableRefObject<HTMLDivElement | null>;
};

const SelectionContext = createContext<Selection | null>(null);

function useSelection() {
  const value = useContext(SelectionContext);
  if (!value) throw new Error('Wrap product options in ProductSelection');
  return value;
}

export function ProductSelection({
  options,
  children,
}: {
  options: ProductOptions;
  children: React.ReactNode;
}) {
  // One choice needs no picking: it is chosen from the start
  const [color, setColorState] = useState<ProductColor | null>(
    options.colors.length === 1 ? options.colors[0] : null
  );
  const [size, setSizeState] = useState<string | null>(
    options.sizes.length === 1 ? options.sizes[0] : null
  );
  const t = useTranslations('product');
  const [showMissing, setShowMissing] = useState(false);
  const pickerRef = useRef<HTMLDivElement | null>(null);

  const missing =
    options.sizes.length > 0 && !size
      ? t('chooseSize')
      : options.colors.length > 0 && !color
        ? t('chooseColor')
        : null;

  const askForMissing = useCallback(() => {
    setShowMissing(true);
    pickerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, []);

  const value = useMemo<Selection>(
    () => ({
      options,
      color,
      size,
      setColor: setColorState,
      setSize: setSizeState,
      missing,
      showMissing: showMissing && !!missing,
      askForMissing,
      pickerRef,
    }),
    [options, color, size, missing, showMissing, askForMissing]
  );

  return (
    <SelectionContext.Provider value={value}>
      {children}
    </SelectionContext.Provider>
  );
}

// The gallery: every photo (main ones, then each colour's) plus any video
// clips after the first photo, with thumbnails under the main view. Picking
// a colour shows its first photo; picking a colour's photo picks that
// colour. A clip leaves the colour pick as it is.
export function ProductGallery({
  images,
  videos = [],
  name,
  action,
}: {
  images: string[];
  videos?: ProductVideo[];
  name: string;
  action?: React.ReactNode;
}) {
  const { options, color, setColor } = useSelection();
  const slides = useMemo(
    () => gallerySlides(images, options.colors, videos),
    [images, options.colors, videos]
  );
  const photoAt = (i: number) =>
    slides[i]?.type === 'image' ? slides[i].src : undefined;
  const firstOf = (c: ProductColor | null) =>
    c && c.images.length > 0
      ? Math.max(
          slides.findIndex((s) => s.type === 'image' && s.src === c.images[0]),
          0
        )
      : 0;

  const [index, setIndex] = useState(() => firstOf(color));
  const [shownFor, setShownFor] = useState(color);

  // The colour changed: show its first photo, unless one of its photos is
  // already showing (it was picked by clicking that photo)
  if (color !== shownFor) {
    setShownFor(color);
    const shown = photoAt(index);
    if (
      color &&
      color.images.length > 0 &&
      !(shown && color.images.includes(shown))
    )
      setIndex(firstOf(color));
  }

  const select = (next: number) => {
    setIndex(next);
    const photo = photoAt(next);
    if (!photo) return;
    const owner = colorForImage(options.colors, photo);
    if (owner) {
      if (owner !== color) setColor(owner);
    } else if (color && options.colors.length > 1) {
      // A main photo shows no particular colour: drop the pick so the label
      // never names a colour the photo doesn't show (a lone colour stays)
      setColor(null);
    }
  };

  return (
    <ProductImages
      slides={slides}
      name={name}
      action={action}
      index={index}
      onIndexChange={select}
      swatches={slides.map((s) =>
        s.type === 'image' ? colorForImage(options.colors, s.src) : undefined
      )}
    />
  );
}

const optionLabelClass = 'text-sm font-bold text-brand-navy';

// Size pills, colour dots and the size chart link, as in the design
export function ProductOptionPicker() {
  const {
    options,
    color,
    size,
    setColor,
    setSize,
    missing,
    showMissing,
    pickerRef,
  } = useSelection();
  const { colors, sizes, sizeChart } = options;
  const t = useTranslations('product');

  if (colors.length === 0 && sizes.length === 0 && !sizeChart) return null;

  const sizeMissing = showMissing && sizes.length > 0 && !size;
  const colorMissing = showMissing && colors.length > 0 && !color;

  return (
    <div
      ref={pickerRef}
      className='flex scroll-mt-24 flex-col gap-4'
      data-testid='product-options'
    >
      <div className='flex flex-wrap items-start gap-x-10 gap-y-4'>
        {sizes.length > 0 && (
          <div className='flex flex-wrap items-center gap-3'>
            <span id='size-label' className={optionLabelClass}>
              {t('sizeLabel')}
            </span>
            <div
              role='radiogroup'
              aria-labelledby='size-label'
              aria-invalid={sizeMissing || undefined}
              className='flex flex-wrap gap-2'
            >
              {sizes.map((option) => {
                const selected = option === size;
                return (
                  <button
                    key={option}
                    type='button'
                    role='radio'
                    aria-checked={selected}
                    onClick={() => setSize(selected ? null : option)}
                    className={cn(
                      'flex h-9 min-w-9 items-center justify-center rounded-lg border px-2.5 text-xs font-semibold uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                      selected
                        ? 'border-brand-teal bg-brand-teal-soft text-brand-teal'
                        : 'border-brand-line text-brand-body hover:border-brand-teal hover:text-brand-teal',
                      sizeMissing && 'border-brand-rose'
                    )}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {colors.length > 0 && (
          <div className='flex flex-wrap items-center gap-3'>
            <span id='color-label' className={optionLabelClass}>
              {t('colorLabel')}
              {color && (
                <span className='ml-1.5 font-semibold text-brand-body'>
                  {color.name}
                </span>
              )}
            </span>
            <div
              role='radiogroup'
              aria-labelledby='color-label'
              aria-invalid={colorMissing || undefined}
              className='flex flex-wrap gap-1.5'
            >
              {colors.map((option) => {
                const selected = option.name === color?.name;
                return (
                  <button
                    key={option.name}
                    type='button'
                    role='radio'
                    aria-checked={selected}
                    aria-label={option.name}
                    title={option.name}
                    onClick={() => setColor(selected ? null : option)}
                    // 36px touch target around a small dot
                    className='group flex size-9 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
                  >
                    <span
                      className={cn(
                        'block size-5 rounded-full border border-black/10 transition-shadow',
                        selected
                          ? 'ring-2 ring-brand-teal ring-offset-2'
                          : 'group-hover:ring-2 group-hover:ring-brand-line group-hover:ring-offset-2',
                        colorMissing &&
                          !selected &&
                          'ring-2 ring-brand-rose/60 ring-offset-1'
                      )}
                      style={{ backgroundColor: option.hex }}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {sizeChart && (
        <Dialog>
          <DialogTrigger className='flex w-fit items-center gap-1.5 text-sm font-semibold text-brand-teal underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'>
            <Ruler className='size-4' aria-hidden='true' />
            {t('sizeChart')}
          </DialogTrigger>
          <DialogContent className='max-w-3xl p-3'>
            <DialogTitle className='px-1 text-lg font-bold text-brand-navy'>
              {t('sizeChart')}
            </DialogTitle>
            <div className='relative max-h-[75vh] w-full overflow-auto'>
              <Image
                src={sizeChart}
                alt={t('sizeChart')}
                width={1200}
                height={900}
                sizes='768px'
                className='h-auto w-full rounded-lg object-contain'
              />
            </div>
          </DialogContent>
        </Dialog>
      )}

      {showMissing && missing && (
        <p role='alert' className='text-sm font-semibold text-brand-rose'>
          {missing}
        </p>
      )}
    </div>
  );
}

// Add to bag for the product page: adds the product in the picked size and
// colour, or asks for what is missing
export function ProductAddToBag({
  bag,
  item,
  size,
}: {
  bag?: Bag;
  item: BagItem;
  size?: 'default' | 'lg';
}) {
  const { color, size: pickedSize, missing, askForMissing } = useSelection();

  const line: BagItem = {
    ...item,
    size: pickedSize,
    color: color?.name ?? null,
    image: imagesForColor([item.image], color)[0],
  };

  return (
    <AddToBag
      bag={bag}
      item={line}
      size={size}
      missing={missing}
      onMissing={askForMissing}
    />
  );
}
