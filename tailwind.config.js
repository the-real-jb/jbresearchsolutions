/** @type {import('tailwindcss').Config} */
module.exports = {
	darkMode: ['class'],
	content: [
		'./pages/**/*.{js,jsx}',
		'./components/**/*.{js,jsx}',
		'./app/**/*.{js,jsx}',
		'./src/**/*.{js,jsx}',
	],
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px',
			},
		},
		extend: {
			fontFamily: { display: 'var(--font-display)', body: 'var(--font-body)', code: 'var(--font-code)' },
			colors: {
				surface: { 0: 'var(--surface-0)', 1: 'var(--surface-1)', 2: 'var(--surface-2)', 3: 'var(--surface-3)', inset: 'var(--surface-inset)' },
				signal: 'var(--accent)',
				status: { pass: 'var(--status-pass)', fail: 'var(--status-fail)', unverified: 'var(--status-unverified)' },
				border: 'var(--separator)',
				input: 'var(--control-edge)',
				ring: 'var(--focus-ring)',
				background: 'var(--surface-1)',
				foreground: 'var(--text-1)',
				primary: {
					DEFAULT: 'var(--accent)',
					foreground: 'var(--on-accent)',
				},
				secondary: {
					DEFAULT: 'var(--surface-2)',
					foreground: 'var(--text-1)',
				},
				destructive: {
					DEFAULT: 'var(--status-fail-bg)',
					foreground: 'var(--text-1)',
				},
				muted: {
					DEFAULT: 'var(--surface-2)',
					foreground: 'var(--text-2)',
				},
				accent: {
					DEFAULT: 'var(--surface-3)',
					foreground: 'var(--text-1)',
				},
				popover: {
					DEFAULT: 'var(--surface-2)',
					foreground: 'var(--text-1)',
				},
				card: {
					DEFAULT: 'var(--surface-2)',
					foreground: 'var(--text-1)',
				},
			},
			borderRadius: {
				lg: 'var(--radius-record)',
				md: 'var(--radius-control)',
				sm: 'var(--radius-input)',
			},
			keyframes: {
				'accordion-down': {
					from: { height: 0 },
					to: { height: 'var(--radix-accordion-content-height)' },
				},
				'accordion-up': {
					from: { height: 'var(--radix-accordion-content-height)' },
					to: { height: 0 },
				},
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
			},
		},
	},
	plugins: [require('tailwindcss-animate')],
};