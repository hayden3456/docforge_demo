/** @type {import('tailwindcss').Config} */
export default {
	content: ['./src/**/*.{html,js,svelte,ts}'],
	theme: {
		extend: {
			colors: {
				wiki: {
					sidebar: '#104C35',
					'sidebar-dark': '#0B3A27',
					'sidebar-light': '#166C4B',
					'sidebar-hover': '#1C7A57',
					content: '#F8FAFC',
					text: '#1E293B',
					'text-light': '#64748B',
					'text-muted': '#94A3B8',
					border: '#E2E8F0',
					white: '#FFFFFF',
					accent: '#EF4444',
					'accent-light': '#FEF2F2'
				}
			},
			fontFamily: {
				sans: ['Inter', 'system-ui', 'sans-serif']
			},
			fontSize: {
				'xs': '0.75rem',
				'sm': '0.875rem',
				'base': '1rem',
				'lg': '1.125rem',
				'xl': '1.25rem',
				'2xl': '1.5rem',
				'3xl': '1.875rem'
			}
		}
	},
	plugins: []
};
