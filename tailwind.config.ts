import type { Config } from 'tailwindcss';
import plugin from 'tailwindcss/plugin';

export default {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      fontFamily: {
        // One variable family for the whole storefront (Archivo, with a
        // width axis). Body text is normal width; display headings use the
        // expanded cut (font-display / .display-title). heading and price
        // stay as aliases so existing classes keep working.
        sans: [
          'var(--font-archivo)',
          'var(--font-sinhala, ui-sans-serif)',
          'ui-sans-serif',
          'system-ui',
          'sans-serif',
        ],
        heading: [
          'var(--font-archivo)',
          'var(--font-sinhala, ui-sans-serif)',
          'ui-sans-serif',
          'system-ui',
          'sans-serif',
        ],
        display: [
          'var(--font-archivo)',
          'var(--font-sinhala, ui-sans-serif)',
          'ui-sans-serif',
          'system-ui',
          'sans-serif',
        ],
        price: [
          'var(--font-archivo)',
          'var(--font-sinhala, ui-sans-serif)',
          'ui-sans-serif',
          'system-ui',
          'sans-serif',
        ],
      },
      colors: {
        // Monochrome fashion palette (Figma redesign, Dec 2026). The token
        // names come from the earlier design and are kept so every
        // component picks up the new look: `teal` is now the action colour
        // (near-black ink; white text on it passes AAA), `teal-soft` a light
        // grey surface, `navy`/`ink` the text colour. `accent` is the deep
        // indigo used sparingly for counts, as in the design.
        brand: {
          teal: {
            DEFAULT: '#111111',
            deep: '#000000',
            bright: '#5C5C5C',
            soft: '#E7E7E5',
          },
          navy: '#111111',
          yellow: {
            DEFAULT: '#C9C9C6',
            light: '#FFFFFF',
          },
          orange: '#111111',
          rose: '#B3261E',
          red: '#B3261E',
          green: '#2E6B3A',
          ink: '#111111',
          ink2: '#262626',
          accent: '#1F2AA6',
          // Secondary text: both pass WCAG AA (4.5:1) on the page and tiles
          body: '#555555',
          gray: '#606060',
          line: '#D6D6D4',
          // Page background and the photo backdrop of product cards
          paper: '#F1F1EF',
          photo: '#ECEDF1',
          blush: '#EFEFED',
          // Neutral tiles (feature boxes, categories, promo cards)
          sky: '#E9E9E7',
          lilac: '#E4E4E2',
          mint: '#EBEBE9',
          peach: '#E6E6E4',
          lemon: '#EDEDEB',
        },
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        chart: {
          '1': 'hsl(var(--chart-1))',
          '2': 'hsl(var(--chart-2))',
          '3': 'hsl(var(--chart-3))',
          '4': 'hsl(var(--chart-4))',
          '5': 'hsl(var(--chart-5))',
        },
      },
      boxShadow: {
        card: '0 12px 32px -16px rgba(0, 0, 0, 0.22)',
        soft: '0 4px 18px rgba(0, 0, 0, 0.05)',
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
    },
  },
  plugins: [
    // `standalone:` applies only when running as the installed app (PWA)
    plugin(({ addVariant }) => {
      addVariant('standalone', '@media (display-mode: standalone)');
    }),
  ],
} satisfies Config;
