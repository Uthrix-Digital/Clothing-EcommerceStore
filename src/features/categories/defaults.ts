import { CategoryInput, SubcategoryInput } from '@/features/categories/types';

export const categoryDefaultValues: CategoryInput = {
  name: '',
  slug: '',
  icon: null,
  position: 0,
  isActive: true,
};

export const subcategoryDefaultValues = (
  categoryId: string
): SubcategoryInput => ({
  categoryId,
  name: '',
  slug: '',
  position: 0,
  isActive: true,
});
