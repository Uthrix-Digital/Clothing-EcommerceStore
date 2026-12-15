import {
  localized,
  localizedOptional,
  missingSinhala,
} from '@/i18n/localized';

describe('localized', () => {
  it('shows Sinhala on the Sinhala store when there is some', () => {
    expect(localized('si', 'Teddy bear', 'ටෙඩි වලහා')).toBe('ටෙඩි වලහා');
  });

  it('falls back to English when Sinhala is missing or blank', () => {
    expect(localized('si', 'Teddy bear', null)).toBe('Teddy bear');
    expect(localized('si', 'Teddy bear', undefined)).toBe('Teddy bear');
    expect(localized('si', 'Teddy bear', '   ')).toBe('Teddy bear');
  });

  it('always shows English on the English store', () => {
    expect(localized('en', 'Teddy bear', 'ටෙඩි වලහා')).toBe('Teddy bear');
  });
});

describe('localizedOptional', () => {
  it('keeps a missing English value missing', () => {
    expect(localizedOptional('si', null, null)).toBeNull();
    expect(localizedOptional('en', null, 'යමක්')).toBeNull();
  });

  it('prefers Sinhala on the Sinhala store', () => {
    expect(localizedOptional('si', 'Shop now', 'දැන් මිලදී ගන්න')).toBe(
      'දැන් මිලදී ගන්න'
    );
  });
});

describe('missingSinhala', () => {
  it('lists fields with English but no Sinhala', () => {
    expect(
      missingSinhala({
        name: ['Teddy bear', 'ටෙඩි වලහා'],
        description: ['Soft and cuddly', ''],
        fullDescription: ['', null],
      })
    ).toEqual(['description']);
  });
});
