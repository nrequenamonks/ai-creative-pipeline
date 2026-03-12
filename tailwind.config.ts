import type { Config } from 'tailwindcss'

export default {
    content: ['./index.html', './src/**/*.{ts,tsx}'],
    theme: {
        extend: {
            fontFamily: {
                sans: ['"Google Sans"', 'Roboto', 'ui-sans-serif', 'system-ui', 'sans-serif'],
                body: ['Roboto', 'ui-sans-serif', 'sans-serif'],
            },
            colors: {
                google: {
                    blue: '#1A73E8',
                    'blue-dark': '#1558B0',
                    'blue-light': '#E8F0FE',
                    green: '#34A853',
                    yellow: '#FBBC04',
                    red: '#EA4335',
                    'red-light': '#FCE8E6',
                },
                surface: '#F8F9FA',
                card: '#FFFFFF',
                border: '#DADCE0',
                text: {
                    primary: '#202124',
                    secondary: '#5F6368',
                    disabled: '#BDC1C6',
                },
            },
            borderRadius: {
                card: '12px',
                modal: '16px',
                pill: '24px',
            },
            boxShadow: {
                card: '0 1px 3px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.08)',
                modal: '0 8px 40px rgba(0,0,0,0.20)',
                hover: '0 4px 12px rgba(26,115,232,0.20)',
                lift: '0 8px 24px rgba(0,0,0,0.14)',
            },
            keyframes: {
                shimmer: {
                    '0%': { backgroundPosition: '-200% 0' },
                    '100%': { backgroundPosition: '200% 0' },
                },
                fadeInUp: {
                    from: { opacity: '0', transform: 'translateY(20px)' },
                    to: { opacity: '1', transform: 'translateY(0)' },
                },
                fadeIn: {
                    from: { opacity: '0' },
                    to: { opacity: '1' },
                },
                scaleIn: {
                    from: { opacity: '0', transform: 'scale(0.95)' },
                    to: { opacity: '1', transform: 'scale(1)' },
                },
                spinSlot: {
                    to: { transform: 'rotate(360deg)' },
                },
                pulseGlow: {
                    '0%, 100%': { boxShadow: '0 0 0 0 rgba(26,115,232,0.35)' },
                    '50%': { boxShadow: '0 0 0 8px rgba(26,115,232,0)' },
                },
                equalizer: {
                    '0%, 100%': { height: '8px' },
                    '50%': { height: '24px' },
                },
            },
            animation: {
                shimmer: 'shimmer 1.5s ease-in-out infinite',
                fadeInUp: 'fadeInUp 0.6s ease-out both',
                fadeIn: 'fadeIn 0.4s ease-out both',
                scaleIn: 'scaleIn 0.25s cubic-bezier(0.34,1.56,0.64,1) both',
                spinSlot: 'spinSlot 1s linear infinite',
                pulseGlow: 'pulseGlow 2s ease-in-out infinite',
                equalizer: 'equalizer 0.8s ease-in-out infinite',
            },
        },
    },
    plugins: [],
} satisfies Config
