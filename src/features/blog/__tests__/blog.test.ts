import {
  blogContentHtml,
  contentText,
  formatPostDate,
  fromDbDate,
  parseTags,
  toDbDate,
  toParagraphs,
} from '@/features/blog/content';
import {
  blogDraftSchema,
  blogPostPatchSchema,
  insertBlogPostSchema,
} from '@/features/blog/schemas';

describe('toParagraphs', () => {
  it('splits on blank lines and keeps single line breaks', () => {
    expect(toParagraphs('One\nstill one\n\n\nTwo\r\n\r\nThree  ')).toEqual([
      'One\nstill one',
      'Two',
      'Three',
    ]);
  });

  it('ignores empty content', () => {
    expect(toParagraphs('  \n\n ')).toEqual([]);
  });
});

describe('blogContentHtml', () => {
  it('turns plain text into escaped paragraphs', () => {
    expect(blogContentHtml('Tips & <tricks>\nline two\n\nNext')).toBe(
      '<p>Tips &amp; &lt;tricks&gt;<br>line two</p><p>Next</p>'
    );
  });

  it('leaves rich content alone', () => {
    const html = '<h2>Why</h2><p>Because</p>';
    expect(blogContentHtml(html)).toBe(html);
    expect(blogContentHtml('  <p>x</p>')).toBe('  <p>x</p>');
  });

  it('does not mistake text that starts with < for HTML', () => {
    expect(blogContentHtml('<3 toys')).toBe('<p>&lt;3 toys</p>');
  });
});

describe('contentText', () => {
  it('drops tags and squeezes spaces', () => {
    expect(contentText('<h2>A</h2><p>B&nbsp; C</p>')).toBe('A B C');
  });
});

describe('content rule', () => {
  it('counts words, not tags', () => {
    const content = insertBlogPostSchema.shape.content;
    expect(content.safeParse('<p><strong></strong></p>').success).toBe(false);
    expect(
      content.safeParse('<h2>Why</h2><p>Because play matters.</p>').success
    ).toBe(true);
  });
});

describe('parseTags', () => {
  it('trims, drops blanks and case-insensitive duplicates', () => {
    expect(parseTags(' Top Toy ,, tips  &  tricks, top toy,')).toEqual([
      'Top Toy',
      'tips & tricks',
    ]);
  });
});

describe('dates', () => {
  it('round-trips a calendar date through the DATE column', () => {
    expect(fromDbDate(toDbDate('2024-03-24'))).toBe('2024-03-24');
  });

  it('formats without shifting the day', () => {
    expect(formatPostDate('2024-03-24')).toBe('March 24, 2024');
  });
});

describe('insertBlogPostSchema', () => {
  const valid = {
    title: 'Toy trends this season',
    slug: 'toy-trends-this-season',
    excerpt: 'What families are loving right now.',
    content: 'Wooden toys are leading the way this season.',
    image: '/images/home/photo-4.jpg',
    category: 'Toy Trends',
    tags: 'Toy Trends, Top Toy',
    publishedAt: '2023-04-10',
    isPublished: true,
  };

  it('turns the tags line into a list', () => {
    expect(insertBlogPostSchema.parse(valid).tags).toEqual([
      'Toy Trends',
      'Top Toy',
    ]);
  });

  it('allows no tags', () => {
    expect(insertBlogPostSchema.parse({ ...valid, tags: '' }).tags).toEqual([]);
  });

  it.each([
    ['slug', 'Toy Trends!'],
    ['image', ''],
    ['publishedAt', '10/04/2023'],
    ['publishedAt', '2023-13-45'],
  ])('rejects a bad %s', (field, value) => {
    expect(
      insertBlogPostSchema.safeParse({ ...valid, [field]: value }).success
    ).toBe(false);
  });

  it('rejects more than 10 tags', () => {
    const tags = Array.from({ length: 11 }, (_, i) => `tag ${i}`).join(',');
    expect(insertBlogPostSchema.safeParse({ ...valid, tags }).success).toBe(
      false
    );
  });
});

describe('blogDraftSchema', () => {
  const draft = {
    title: 'Christmas Gift Ideas for Kids in Sri Lanka',
    slug: 'christmas-gift-ideas-for-kids-sri-lanka',
    excerpt: 'Gift ideas sorted by age, from babies to 12-year-olds.',
    content: 'Christmas is only days away.\n\nHere is our guide.',
    category: 'Events and Promotions',
    tags: 'christmas gifts, kids toys',
  };

  it('ignores Sinhala fields sent with it', () => {
    const parsed = blogDraftSchema.parse({
      ...draft,
      titleSi: 'නත්තල් තෑගි',
      contentSi: '<p>නත්තල</p>',
    });
    expect(parsed).not.toHaveProperty('titleSi');
    expect(parsed).not.toHaveProperty('contentSi');
  });

  it('accepts a draft without image, status or date', () => {
    const parsed = blogDraftSchema.parse(draft);
    expect(parsed.tags).toEqual(['christmas gifts', 'kids toys']);
    expect(parsed.publishedAt).toBeUndefined();
  });

  it('drops any image or publish flag sent with it', () => {
    const parsed = blogDraftSchema.parse({
      ...draft,
      image: '/x.jpg',
      isPublished: true,
    });
    expect(parsed).not.toHaveProperty('image');
    expect(parsed).not.toHaveProperty('isPublished');
  });

  it('checks the slug and date like the admin form', () => {
    expect(
      blogDraftSchema.safeParse({ ...draft, slug: 'Bad Slug' }).success
    ).toBe(false);
    expect(
      blogDraftSchema.safeParse({ ...draft, publishedAt: '15/12/2026' }).success
    ).toBe(false);
  });
});

describe('blogPostPatchSchema', () => {
  it('accepts a partial rewrite', () => {
    const parsed = blogPostPatchSchema.parse({
      content: '<h2>Why play matters</h2><p>Children learn by playing.</p>',
      tags: 'play, sri lanka',
    });
    expect(parsed.tags).toEqual(['play', 'sri lanka']);
  });

  it('never takes the slug, image, date or published state', () => {
    const parsed = blogPostPatchSchema.parse({
      title: 'A new title',
      slug: 'new-slug',
      image: '/x.jpg',
      publishedAt: '2026-01-01',
      isPublished: false,
    });
    expect(Object.keys(parsed)).toEqual(['title']);
  });

  it('ignores Sinhala fields', () => {
    expect(
      blogPostPatchSchema.safeParse({ titleSi: 'සෙල්ලම', excerptSi: '' })
        .success
    ).toBe(false);
  });

  it('rejects an empty patch', () => {
    expect(blogPostPatchSchema.safeParse({}).success).toBe(false);
  });
});
