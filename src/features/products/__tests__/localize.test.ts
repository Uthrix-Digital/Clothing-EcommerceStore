import { localizeProduct } from '@/features/products/localize';

const product = {
  id: 'p1',
  name: 'Teddy bear',
  nameSi: 'ටෙඩි වලහා',
  description: 'Soft and cuddly',
  descriptionSi: null,
  fullDescription: '<p>Soft and cuddly</p>',
  fullDescriptionSi: '<p>මෘදුයි</p>',
  slug: 'teddy-bear',
  category: { name: 'Soft toys', nameSi: 'මෘදු සෙල්ලම් බඩු', slug: 'soft' },
  subcategory: null,
};

describe('localizeProduct', () => {
  it('leaves the English store as it is', () => {
    expect(localizeProduct(product, 'en')).toBe(product);
  });

  it('swaps in the Sinhala text that exists, keeping the rest', () => {
    const si = localizeProduct(product, 'si');
    expect(si.name).toBe('ටෙඩි වලහා');
    expect(si.description).toBe('Soft and cuddly');
    expect(si.fullDescription).toBe('<p>මෘදුයි</p>');
    expect(si.category.name).toBe('මෘදු සෙල්ලම් බඩු');
    expect(si.slug).toBe('teddy-bear');
    expect(si.subcategory).toBeNull();
  });
});
