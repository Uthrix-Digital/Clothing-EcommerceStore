import { describe, expect, it } from '@jest/globals';
import {
  colorForImage,
  describeSelection,
  galleryImages,
  imagesForColor,
  parseProductColors,
  productOptions,
  requiresOptions,
  resolveSelection,
} from '@/features/products/options';
import {
  insertProductSchema,
  updateProductSchema,
} from '@/features/products/schemas';

const pink = { name: 'Pink', hex: '#ff66aa', images: ['/p1.png'] };
const blue = { name: 'Blue', hex: '#3366ff', images: [] };

const base = {
  images: ['/main.png'],
  hasColors: false,
  colors: [pink, blue],
  hasSizes: false,
  sizes: ['S', 'M'],
  hasSizeChart: false,
  sizeChart: '/chart.png',
};

describe('productOptions', () => {
  it('offers nothing while every switch is off', () => {
    expect(productOptions(base)).toEqual({
      colors: [],
      sizes: [],
      sizeChart: null,
    });
    expect(requiresOptions(base)).toBe(false);
  });

  it('offers each list once switched on', () => {
    const options = productOptions({
      ...base,
      hasColors: true,
      hasSizes: true,
      hasSizeChart: true,
    });
    expect(options.colors.map((c) => c.name)).toEqual(['Pink', 'Blue']);
    expect(options.sizes).toEqual(['S', 'M']);
    expect(options.sizeChart).toBe('/chart.png');
  });

  it('needs a pick only for colours or sizes, not the size chart', () => {
    expect(requiresOptions({ ...base, hasSizeChart: true })).toBe(false);
    expect(requiresOptions({ ...base, hasSizes: true })).toBe(true);
    expect(requiresOptions({ ...base, hasColors: true })).toBe(true);
    // Switched on but empty is no choice
    expect(requiresOptions({ ...base, hasSizes: true, sizes: [] })).toBe(false);
  });
});

describe('parseProductColors', () => {
  it('reads bad JSON as no colours', () => {
    expect(parseProductColors(null)).toEqual([]);
    expect(parseProductColors('pink')).toEqual([]);
    expect(parseProductColors([{ name: 'Pink' }])).toEqual([]);
  });

  it('fills in a missing photo list', () => {
    expect(parseProductColors([{ name: 'Pink', hex: '#ff66aa' }])).toEqual([
      { name: 'Pink', hex: '#ff66aa', images: [] },
    ]);
  });
});

describe('imagesForColor', () => {
  it("shows the colour's photos, else the main ones", () => {
    expect(imagesForColor(['/main.png'], pink)).toEqual(['/p1.png']);
    expect(imagesForColor(['/main.png'], blue)).toEqual(['/main.png']);
    expect(imagesForColor(['/main.png'], null)).toEqual(['/main.png']);
  });
});

describe('resolveSelection', () => {
  const options = productOptions({ ...base, hasColors: true, hasSizes: true });

  it('asks for what is missing', () => {
    expect(resolveSelection(options, {})).toEqual({
      ok: false,
      code: 'chooseSize',
      message: 'Choose a size',
    });
    expect(resolveSelection(options, { size: 'S' })).toEqual({
      ok: false,
      code: 'chooseColor',
      message: 'Choose a colour',
    });
  });

  it('refuses options the product does not offer', () => {
    expect(resolveSelection(options, { size: 'XL', color: 'Pink' })).toEqual({
      ok: false,
      code: 'sizeUnavailable',
      message: 'That size is not available',
    });
    expect(resolveSelection(options, { size: 'S', color: 'Red' })).toEqual({
      ok: false,
      code: 'colorUnavailable',
      message: 'That colour is not available',
    });
  });

  it("returns the pick in the product's spelling", () => {
    expect(resolveSelection(options, { size: ' m ', color: 'pink' })).toEqual({
      ok: true,
      size: 'M',
      color: pink,
    });
  });

  it('drops options of a product that has none', () => {
    expect(
      resolveSelection(productOptions(base), { size: 'S', color: 'Pink' })
    ).toEqual({ ok: true, size: null, color: null });
  });
});

describe('describeSelection', () => {
  it('lists what was picked', () => {
    expect(describeSelection({ size: 'M', color: 'Pink' })).toBe(
      'Size: M · Colour: Pink'
    );
    expect(describeSelection({ color: 'Pink' })).toBe('Colour: Pink');
    expect(describeSelection({})).toBe('');
  });
});

describe('product schema options', () => {
  const product = {
    name: 'Felt mobile',
    slug: 'felt-mobile',
    categoryId: '6f1c1f43-2a7e-4a52-9a0e-6c1d1c2b3a4d',
    brand: 'TinyFelts',
    description: 'A felt cot mobile',
    stock: 3,
    images: ['/main.png'],
    isFeatured: false,
    banner: null,
    price: '2500',
  };

  it('accepts a product without options (as before)', () => {
    const parsed = insertProductSchema.parse(product);
    expect(parsed.hasColors).toBe(false);
    expect(parsed.colors).toEqual([]);
    expect(parsed.sizes).toEqual([]);
    expect(parsed.sizeChart).toBeNull();
  });

  it('needs something in a list that is switched on', () => {
    const result = insertProductSchema.safeParse({
      ...product,
      hasColors: true,
      hasSizes: true,
      hasSizeChart: true,
    });
    expect(result.success).toBe(false);
    const paths = result.error!.issues.map((i) => i.path.join('.'));
    expect(paths).toEqual(['colors', 'sizes', 'sizeChart']);
  });

  it('keeps lists while their switch is off', () => {
    const parsed = updateProductSchema.parse({
      ...product,
      id: 'x',
      colors: [pink],
      sizes: ['S'],
    });
    expect(parsed.colors).toEqual([pink]);
    expect(parsed.sizes).toEqual(['S']);
  });

  it('refuses duplicate names and bad swatches', () => {
    expect(
      insertProductSchema.safeParse({ ...product, sizes: ['M', 'm'] }).success
    ).toBe(false);
    expect(
      insertProductSchema.safeParse({
        ...product,
        colors: [pink, { ...blue, name: 'PINK' }],
      }).success
    ).toBe(false);
    expect(
      insertProductSchema.safeParse({
        ...product,
        colors: [{ ...pink, hex: 'pink' }],
      }).success
    ).toBe(false);
  });
});

describe('galleryImages', () => {
  it("lists the main photos, then each colour's, without repeats", () => {
    const red = {
      name: 'Red',
      hex: '#ff0000',
      images: ['/r1.png', '/main.png'],
    };
    expect(galleryImages(['/main.png'], [pink, blue, red])).toEqual([
      '/main.png',
      '/p1.png',
      '/r1.png',
    ]);
  });

  it('finds the colour a photo belongs to', () => {
    expect(colorForImage([pink, blue], '/p1.png')).toBe(pink);
    expect(colorForImage([pink, blue], '/main.png')).toBeUndefined();
  });
});
