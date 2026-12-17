import type { IconType } from 'react-icons';
import {
  FaFacebookF,
  FaInstagram,
  FaPinterestP,
  FaTwitter,
  FaWhatsapp,
  FaXTwitter,
} from 'react-icons/fa6';

// Brand icons (Font Awesome, via react-icons). They use currentColor, so
// colour them with text-* classes.
export const socialIcons = {
  Facebook: FaFacebookF,
  Instagram: FaInstagram,
  Pinterest: FaPinterestP,
  Twitter: FaTwitter,
  WhatsApp: FaWhatsapp,
  X: FaXTwitter,
} satisfies Record<string, IconType>;

export type SocialName = keyof typeof socialIcons;
