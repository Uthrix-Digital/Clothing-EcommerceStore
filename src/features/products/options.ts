import { z } from 'zod';

// Product options: colours (each with its own photos), sizes and a size
// chart. Every list has an on/off switch on the product (hasColors,
// hasSizes, hasSizeChart): off hides it in the store but keeps what the admin
// entered, so it can be switched back on. Client-safe.

export const MAX_COLORS = 20;
export const MAX_SIZES = 20;
export const MAX_OPTION_LENGTH = 40;
export const MAX_COLOR_IMAGES = 8;

const HEX_COLOR = /^#[0-9a-f]{6}$/i;

export const productColorSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Name the colour')
    .max(MAX_OPTION_LENGTH, `${MAX_OPTION_LENGTH} characters at most`),
  hex: z.string().regex(HEX_COLOR, 'Pick a colour'),
  // Photos of the product in this colour. Empty: the main photos show.
  images: z
    .array(z.string().min(1))
    .max(MAX_COLOR_IMAGES, `${MAX_COLOR_IMAGES} photos at most`)
    .default([]),
});

export type ProductColor = z.infer<typeof productColorSchema>;

// Lists hold no duplicates: the customer's pick is stored by name
const isUnique = (values: string[]) =>
  new Set(values.map((v) => v.trim().toLowerCase())).size === values.length;

export const productColorsSchema = z
  .array(productColorSchema)
  .max(MAX_COLORS, `${MAX_COLORS} colours at most`)
  .refine((colors) => isUnique(colors.map((c) => c.name)), {
    message: 'Each colour needs a different name',
  });

export const productSizesSchema = z
  .array(
    z
      .string()
      .trim()
      .min(1, 'Enter a size')
      .max(MAX_OPTION_LENGTH, `${MAX_OPTION_LENGTH} characters at most`)
  )
  .max(MAX_SIZES, `${MAX_SIZES} sizes at most`)
  .refine(isUnique, { message: 'Each size must be different' });

// Product.colors is a JSON column: read it defensively, so one bad row can
// never break a page. Anything that doesn't parse counts as no colours.
export function parseProductColors(value: unknown): ProductColor[] {
  const parsed = z.array(productColorSchema).safeParse(value);
  return parsed.success ? parsed.data : [];
}

export type ProductOptionFields = {
  images: string[];
  hasColors: boolean;
  colors: unknown;
  hasSizes: boolean;
  sizes: string[];
  hasSizeChart: boolean;
  sizeChart: string | null;
};

export type ProductOptions = {
  colors: ProductColor[];
  sizes: string[];
  sizeChart: string | null;
};

// What the store offers right now: a list switched off, or switched on with
// nothing in it, is no choice at all.
export function productOptions(product: ProductOptionFields): ProductOptions {
  return {
    colors: product.hasColors ? parseProductColors(product.colors) : [],
    sizes: product.hasSizes ? product.sizes : [],
    sizeChart: (product.hasSizeChart && product.sizeChart) || null,
  };
}

// True when the customer must pick something before adding to the bag, so
// listing cards send them to the product page instead.
export function requiresOptions(product: ProductOptionFields) {
  const { colors, sizes } = productOptions(product);
  return colors.length > 0 || sizes.length > 0;
}

export function findColor(colors: ProductColor[], name?: string | null) {
  if (!name) return undefined;
  const key = name.trim().toLowerCase();
  return colors.find((c) => c.name.toLowerCase() === key);
}

export function findSize(sizes: string[], name?: string | null) {
  if (!name) return undefined;
  const key = name.trim().toLowerCase();
  return sizes.find((s) => s.toLowerCase() === key);
}

// The photos to show for a colour: its own, else the main ones
export function imagesForColor(
  images: string[],
  color?: ProductColor | null
): string[] {
  return color && color.images.length > 0 ? color.images : images;
}

// Every photo of the product for the gallery: the main ones, then each
// colour's, without repeats. A colour's photos sit with the rest, so the
// thumbnails show them all.
export function galleryImages(
  images: string[],
  colors: ProductColor[]
): string[] {
  return [...new Set([...images, ...colors.flatMap((c) => c.images)])];
}

// The colour a photo belongs to (the first that holds it), if any
export function colorForImage(
  colors: ProductColor[],
  image: string
): ProductColor | undefined {
  return colors.find((c) => c.images.includes(image));
}

// Why a pick was refused; also a message key (bag.errors.<code>)
export type SelectionError =
  | 'chooseSize'
  | 'sizeUnavailable'
  | 'chooseColor'
  | 'colorUnavailable';

// Checks a customer's pick against what the product offers and returns it in
// the product's own spelling. Options the product doesn't offer are dropped,
// so an old bag line keeps working after a list is switched off.
export function resolveSelection(
  options: ProductOptions,
  pick: { size?: string | null; color?: string | null }
):
  | { ok: true; size: string | null; color: ProductColor | null }
  | { ok: false; code: SelectionError; message: string } {
  let size: string | null = null;
  if (options.sizes.length > 0) {
    const found = findSize(options.sizes, pick.size);
    if (!found) {
      return pick.size
        ? {
            ok: false,
            code: 'sizeUnavailable',
            message: 'That size is not available',
          }
        : { ok: false, code: 'chooseSize', message: 'Choose a size' };
    }
    size = found;
  }

  let color: ProductColor | null = null;
  if (options.colors.length > 0) {
    const found = findColor(options.colors, pick.color);
    if (!found) {
      return pick.color
        ? {
            ok: false,
            code: 'colorUnavailable',
            message: 'That colour is not available',
          }
        : { ok: false, code: 'chooseColor', message: 'Choose a colour' };
    }
    color = found;
  }

  return { ok: true, size, color };
}

// Every image URL held in a product's colours (for storage cleanup)
export function colorImageUrls(colors: unknown): string[] {
  return parseProductColors(colors).flatMap((c) => c.images);
}

// "Size: M · Colour: Pink" for bag lines, orders and receipts. Pass
// `labels` to word it in the shopper's language (bag.selection messages).
export type SelectionLabels = {
  size: (size: string) => string;
  color: (color: string) => string;
};

const ENGLISH_SELECTION: SelectionLabels = {
  size: (size) => `Size: ${size}`,
  color: (color) => `Colour: ${color}`,
};

export function describeSelection(
  item: { size?: string | null; color?: string | null },
  labels: SelectionLabels = ENGLISH_SELECTION
): string {
  return [
    item.size ? labels.size(item.size) : null,
    item.color ? labels.color(item.color) : null,
  ]
    .filter(Boolean)
    .join(' · ');
}
