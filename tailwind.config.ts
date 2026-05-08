import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#6c63ff',
          dark: '#5a52d5',
          light: '#8b84ff',
        },
        surface: {
          DEFAULT: '#1a1a2e',
          raised: '#16213e',
          card: '#0f3460',
        },
        bg: '#0d0d1a',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
