import { SHARE_NETWORKS, shareHref } from '@/features/products/share';

const page = {
  url: 'https://kokokids.lk/si/product/cloud-felt-pillows',
  text: 'Cloud Felt Pillows, Rs 2,500.00 at kokokids',
  image: 'https://kokokids.lk/api/files/products/a.png',
};

const params = (href: string) => new URL(href).searchParams;

describe('shareHref', () => {
  it('puts the message and the link in one WhatsApp text', () => {
    const href = shareHref('WhatsApp', page);
    expect(href.startsWith('https://wa.me/?')).toBe(true);
    expect(params(href).get('text')).toBe(`${page.text}\n${page.url}`);
  });

  it('gives Facebook only the link (it reads the preview from the page)', () => {
    const href = shareHref('Facebook', page);
    expect(params(href).get('u')).toBe(page.url);
    expect([...params(href).keys()]).toEqual(['u']);
  });

  it('gives Pinterest the photo when there is one', () => {
    expect(params(shareHref('Pinterest', page)).get('media')).toBe(page.image);
    expect(
      params(shareHref('Pinterest', { ...page, image: undefined })).has('media')
    ).toBe(false);
  });

  it('uses the current X intent URL', () => {
    const href = shareHref('X', page);
    expect(href.startsWith('https://x.com/intent/post?')).toBe(true);
    expect(params(href).get('url')).toBe(page.url);
  });

  it('lists WhatsApp first', () => {
    expect(SHARE_NETWORKS[0]).toBe('WhatsApp');
  });
});
