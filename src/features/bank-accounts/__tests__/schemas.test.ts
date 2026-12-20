import { describe, expect, it } from '@jest/globals';
import {
  insertBankAccountSchema,
  updateBankAccountSchema,
} from '@/features/bank-accounts/schemas';

const valid = {
  bankName: '  Commercial Bank  ',
  branch: '',
  accountName: 'Ritazzo',
  accountNumber: ' 8001  234-567 ',
  position: '2',
  isActive: true,
};

describe('insertBankAccountSchema', () => {
  it('trims fields, empties the branch and tidies the number', () => {
    expect(insertBankAccountSchema.parse(valid)).toEqual({
      bankName: 'Commercial Bank',
      branch: null,
      accountName: 'Ritazzo',
      accountNumber: '8001 234-567',
      position: 2,
      isActive: true,
    });
    expect(
      insertBankAccountSchema.parse({ ...valid, branch: ' Colombo ' }).branch
    ).toBe('Colombo');
    expect(
      insertBankAccountSchema.parse({ ...valid, branch: null }).branch
    ).toBeNull();
  });

  it.each([
    ['bankName', 'A'],
    ['accountName', ' '],
    ['accountNumber', '12'],
    ['accountNumber', '1'.repeat(35)],
    ['accountNumber', '8001<script>'],
    ['accountNumber', '-8001234'],
    ['position', '-1'],
    ['position', '1.5'],
  ])('refuses %s = %p', (field, value) => {
    expect(
      insertBankAccountSchema.safeParse({ ...valid, [field]: value }).success
    ).toBe(false);
  });

  it('needs a real id to update', () => {
    expect(
      updateBankAccountSchema.safeParse({ ...valid, id: 'abc' }).success
    ).toBe(false);
    expect(
      updateBankAccountSchema.safeParse({
        ...valid,
        id: '0b7f8c2e-4a7d-4a39-9d55-3c1f2b6a8e10',
      }).success
    ).toBe(true);
  });
});
