import { Archivo } from 'next/font/google';

// The storefront's one Latin typeface: a clean grotesque with a width
// axis. Body text uses the normal width; the big editorial headings use the
// expanded cut (font-stretch 125%, `.display-title` in globals.css), as in
// the Figma design. Variable, so every weight and width is one file.
export const archivo = Archivo({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-archivo',
  display: 'swap',
});
