import { Noto_Sans_Sinhala, Quicksand } from 'next/font/google';
import localFont from 'next/font/local';

// The storefront's one Latin typeface: rounded and friendly, readable at
// small sizes. Headings, prices and body text all use it (tailwind.config.ts).
export const quicksand = Quicksand({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-quicksand',
  display: 'swap',
});

// Quicksand has no Sinhala letters. Only Sinhala pages add this font's
// variable (app/[locale]/layout.tsx), and it is never preloaded, so English
// pages never download it. In the font stack it comes after Quicksand: Latin
// text keeps Quicksand and Sinhala letters use Noto.
export const notoSansSinhala = Noto_Sans_Sinhala({
  subsets: ['sinhala'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sinhala',
  display: 'swap',
  preload: false,
});

// Just the three glyphs of the language switcher's "සිං" label (Noto Sans
// Sinhala Bold, SIL Open Font License; ~1 KB), so English pages can show the
// label without downloading the whole Sinhala font. Rebuild it with
// fontTools if the label changes:
//   fonttools varLib.instancer NotoSansSinhala[wght].ttf wght=700 -o b.ttf
//   pyftsubset b.ttf --text="සිං" --layout-features='*' --flavor=woff2
export const sinhalaLabel = localFont({
  src: '../assets/fonts/noto-sans-sinhala-label.woff2',
  weight: '700',
  display: 'block',
  preload: false,
  fallback: ['sans-serif'],
});
