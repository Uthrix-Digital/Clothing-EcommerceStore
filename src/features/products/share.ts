import type { SocialName } from '@/components/shared/social-icons';

// Share links for the product page (ProductShare). Pure, so it is tested.
export type ShareNetwork = Extract<
  SocialName,
  'WhatsApp' | 'Facebook' | 'Pinterest' | 'X'
>;

export function shareHref(
  network: ShareNetwork,
  { url, text, image }: { url: string; text: string; image?: string }
) {
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(text);
  switch (network) {
    case 'WhatsApp':
      // wa.me opens the app on phones and WhatsApp Web on computers
      return `https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`;
    case 'Facebook':
      return `https://www.facebook.com/sharer/sharer.php?u=${u}`;
    case 'Pinterest':
      return `https://www.pinterest.com/pin/create/button/?url=${u}&description=${t}${
        image ? `&media=${encodeURIComponent(image)}` : ''
      }`;
    case 'X':
      return `https://x.com/intent/post?url=${u}&text=${t}`;
  }
}

export const SHARE_NETWORKS: ShareNetwork[] = [
  'WhatsApp',
  'Facebook',
  'Pinterest',
  'X',
];
