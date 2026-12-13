import { insertProductSchema } from '@/features/products/schemas';
import { insertAgeRangeSchema } from '@/features/age-ranges/schemas';
import { insertSubcategorySchema } from '@/features/categories/schemas';
import { ageRangeName } from '@/features/age-ranges/format';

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

describe('product subcategory and age ranges', () => {
  it('defaults to no subcategory and no ages (existing products)', () => {
    const parsed = insertProductSchema.parse(product);
    expect(parsed.subcategoryId).toBeNull();
    expect(parsed.ageRangeIds).toEqual([]);
  });

  it('treats an empty subcategory as none', () => {
    expect(
      insertProductSchema.parse({ ...product, subcategoryId: '' }).subcategoryId
    ).toBeNull();
  });

  it('keeps a subcategory and age ranges given as ids', () => {
    const sub = '0b7f7b9e-1c1d-4e0a-9b9a-2f9d8c7b6a51';
    const age = 'c7a8b6e5-4d3c-4b2a-8f1e-0d9c8b7a6f52';
    const parsed = insertProductSchema.parse({
      ...product,
      subcategoryId: sub,
      ageRangeIds: [age],
    });
    expect(parsed.subcategoryId).toBe(sub);
    expect(parsed.ageRangeIds).toEqual([age]);
  });

  it('rejects ids that are not uuids', () => {
    expect(
      insertProductSchema.safeParse({ ...product, subcategoryId: 'x' }).success
    ).toBe(false);
    expect(
      insertProductSchema.safeParse({ ...product, ageRangeIds: ['x'] }).success
    ).toBe(false);
  });
});

describe('subcategory and age range schemas', () => {
  it('needs a slug of lower-case words and dashes', () => {
    const sub = {
      categoryId: product.categoryId,
      name: 'Cot mobiles',
      slug: 'cot-mobiles',
      position: 0,
      isActive: true,
    };
    expect(insertSubcategorySchema.safeParse(sub).success).toBe(true);
    expect(
      insertSubcategorySchema.safeParse({ ...sub, slug: 'Cot Mobiles' }).success
    ).toBe(false);

    const range = {
      label: '0 - 2',
      unit: 'Years',
      slug: '0-2-years',
      image: null,
      position: 0,
      isActive: true,
    };
    expect(insertAgeRangeSchema.safeParse(range).success).toBe(true);
    expect(
      insertAgeRangeSchema.safeParse({ ...range, slug: '0 - 2' }).success
    ).toBe(false);
  });

  it('names a range on one line', () => {
    expect(ageRangeName({ label: '0 - 2', unit: 'Years' })).toBe('0 - 2 Years');
    expect(ageRangeName({ label: 'Newborn', unit: '' })).toBe('Newborn');
  });
});
