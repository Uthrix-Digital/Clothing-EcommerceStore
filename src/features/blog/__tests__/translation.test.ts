import {
  hasSinhalaVersion,
  localizePostSummary,
  postLanguage,
} from '@/features/blog/translation';

const post = {
  slug: 'play',
  title: 'Why play matters',
  excerpt: 'Children learn by playing.',
  titleSi: 'සෙල්ලම වැදගත් ඇයි',
  excerptSi: 'දරුවන් සෙල්ලමෙන් ඉගෙන ගනී.',
  hasSinhala: true,
};

describe('hasSinhalaVersion', () => {
  it('needs both the Sinhala title and content', () => {
    expect(hasSinhalaVersion({ titleSi: 'x', contentSi: '<p>y</p>' })).toBe(
      true
    );
    expect(hasSinhalaVersion({ titleSi: 'x', contentSi: null })).toBe(false);
    expect(hasSinhalaVersion({ titleSi: ' ', contentSi: '<p>y</p>' })).toBe(
      false
    );
    expect(hasSinhalaVersion({})).toBe(false);
  });
});

describe('postLanguage', () => {
  const translated = { titleSi: 'x', contentSi: 'y' };
  it('shows Sinhala only on the Sinhala store and only when translated', () => {
    expect(postLanguage('si', translated)).toBe('si');
    expect(postLanguage('en', translated)).toBe('en');
    expect(postLanguage('si', {})).toBe('en');
  });
});

describe('localizePostSummary', () => {
  it('uses the Sinhala title and summary on the Sinhala store', () => {
    expect(localizePostSummary('si', post)).toEqual({
      slug: 'play',
      title: 'සෙල්ලම වැදගත් ඇයි',
      excerpt: 'දරුවන් සෙල්ලමෙන් ඉගෙන ගනී.',
      lang: 'si',
      hasSinhala: true,
    });
  });

  it('keeps English on the English store', () => {
    expect(localizePostSummary('en', post)).toMatchObject({
      title: 'Why play matters',
      lang: 'en',
    });
  });

  it('falls back to the English summary when the Sinhala one is missing', () => {
    expect(
      localizePostSummary('si', { ...post, excerptSi: null })
    ).toMatchObject({ title: 'සෙල්ලම වැදගත් ඇයි', excerpt: post.excerpt });
  });

  it('keeps an untranslated post in English, even with a Sinhala title', () => {
    expect(
      localizePostSummary('si', { ...post, hasSinhala: false })
    ).toMatchObject({ title: 'Why play matters', lang: 'en' });
  });
});
