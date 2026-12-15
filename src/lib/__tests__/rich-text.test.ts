import {
  isRichTextEmpty,
  richTextToPlain,
  sanitizeRichText,
} from '@/lib/rich-text';

describe('sanitizeRichText', () => {
  it('keeps the formatting the editor makes', () => {
    const html =
      '<h2>Care</h2><p dir="auto"><strong>Bold</strong> <em>it</em> <u>u</u> <s>s</s> <code>c</code></p>' +
      '<ul><li><p>One</p></li></ul><ol start="3"><li><p>Two</p></li></ol>' +
      '<blockquote><p>Quote</p></blockquote><hr>';
    expect(sanitizeRichText(html)).toBe(html.replace('<hr>', '<hr />'));
  });

  it('drops scripts, handlers, styles and unknown tags', () => {
    expect(
      sanitizeRichText(
        '<p onclick="x()" style="color:red">Hi<script>alert(1)</script><img src=x onerror=alert(1)><iframe src="//x"></iframe></p>'
      )
    ).toBe('<p>Hi</p>');
  });

  it('allows only ltr, rtl and auto directions', () => {
    expect(sanitizeRichText('<p dir="rtl">שנב</p>')).toBe(
      '<p dir="rtl">שנב</p>'
    );
    expect(sanitizeRichText('<p dir="evil">x</p>')).toBe('<p>x</p>');
    expect(sanitizeRichText('<a dir="evil" href="/x">x</a>')).toBe(
      '<a href="/x">x</a>'
    );
  });

  it('blocks javascript links and opens web links in a new tab', () => {
    expect(sanitizeRichText('<a href="javascript:alert(1)">x</a>')).toBe(
      '<a>x</a>'
    );
    expect(
      sanitizeRichText('<a href="https://example.com" target="_self">x</a>')
    ).toBe(
      '<a href="https://example.com" target="_blank" rel="noopener noreferrer nofollow">x</a>'
    );
    expect(sanitizeRichText('<a href="mailto:a@b.lk">x</a>')).toBe(
      '<a href="mailto:a@b.lk">x</a>'
    );
  });

  it('turns links to this store into internal paths', () => {
    // siteConfig.url is http://localhost:3000 in tests
    expect(
      sanitizeRichText('<a href="http://localhost:3000/search?q=car#top">x</a>')
    ).toBe('<a href="/search?q=car#top">x</a>');
    expect(sanitizeRichText('<a href="https://www.localhost/blog">x</a>')).toBe(
      '<a href="/blog">x</a>'
    );
  });

  it('drops empty paragraphs at the start and end only', () => {
    expect(
      sanitizeRichText(
        '<p></p><p>A</p><p dir="auto"></p><p>B</p><p dir="auto"><br></p>'
      )
    ).toBe('<p>A</p><p dir="auto"></p><p>B</p>');
  });

  it('turns h1 into h2', () => {
    expect(sanitizeRichText('<h1>Title</h1>')).toBe('<h2>Title</h2>');
  });
});

describe('richTextToPlain / isRichTextEmpty', () => {
  it('reads blocks as lines', () => {
    expect(richTextToPlain('<p>A &amp; B</p><p>C<br>D</p>')).toBe(
      'A & B\nC\nD'
    );
  });

  it('treats a cleared editor as empty', () => {
    expect(isRichTextEmpty('<p></p>')).toBe(true);
    expect(isRichTextEmpty('')).toBe(true);
    expect(isRichTextEmpty('<p>x</p>')).toBe(false);
  });
});
