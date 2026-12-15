import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";

export default {
    content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
  	extend: {
  		fontFamily: {
  			// One rounded, friendly family for the whole storefront (Quicksand).
  			// heading/display/price stay as aliases so existing classes work.
  			sans: ['var(--font-quicksand)', 'var(--font-sinhala, ui-sans-serif)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
  			heading: ['var(--font-quicksand)', 'var(--font-sinhala, ui-sans-serif)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
  			display: ['var(--font-quicksand)', 'var(--font-sinhala, ui-sans-serif)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
  			price: ['var(--font-quicksand)', 'var(--font-sinhala, ui-sans-serif)', 'ui-sans-serif', 'system-ui', 'sans-serif']
  		},
  		colors: {
  			// KOKOKIDS storefront palette. Teal comes from the logo's accent;
  			// `teal` (DEFAULT) passes WCAG AA for small white text, `bright` is
  			// for decoration without text, `soft` for tinted surfaces.
  			brand: {
  				teal: {
  					DEFAULT: '#00857C',
  					deep: '#006F68',
  					bright: '#01BBAE',
  					soft: '#E6F7F5'
  				},
  				navy: '#113742',
  				// light: large text on teal (AA large, 3.65:1); DEFAULT fails there
  				yellow: {
  					DEFAULT: '#F0CD08',
  					light: '#FFE926'
  				},
  				orange: '#FD800A',
  				rose: '#FD5A85',
  				red: '#E5484D',
  				green: '#1F9D3A',
  				ink: '#113742',
  				ink2: '#1E4752',
  				// body/gray darkened Dec 2026 to pass WCAG AA (4.5:1) on white and the pastel tiles
  				body: '#52666C',
  				gray: '#5E7176',
  				line: '#E3EBED',
  				blush: '#FFF1F4',
  				// Pastel tiles (feature boxes, categories, promo cards)
  				sky: '#E6F5FA',
  				lilac: '#F7E6F9',
  				mint: '#E1FBDE',
  				peach: '#FFEEE2',
  				lemon: '#FFF8D9'
  			},
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
  			primary: {
  				DEFAULT: 'hsl(var(--primary))',
  				foreground: 'hsl(var(--primary-foreground))'
  			},
  			secondary: {
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			chart: {
  				'1': 'hsl(var(--chart-1))',
  				'2': 'hsl(var(--chart-2))',
  				'3': 'hsl(var(--chart-3))',
  				'4': 'hsl(var(--chart-4))',
  				'5': 'hsl(var(--chart-5))'
  			}
  		},
  		boxShadow: {
  			card: '0 10px 30px -12px rgba(17, 55, 66, 0.18)',
  			soft: '0 4px 20px rgba(17, 55, 66, 0.06)'
  		},
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		}
  	}
  },
	plugins: [
		// `standalone:` applies only when running as the installed app (PWA)
		plugin(({ addVariant }) => {
			addVariant('standalone', '@media (display-mode: standalone)');
		}),
	],
} satisfies Config;
