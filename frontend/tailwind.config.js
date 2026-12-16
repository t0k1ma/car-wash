/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1565C0',
          hover: '#0D47A1',
          light: '#E3F0FC',
        },
        accent: {
          DEFAULT: '#00B8D9',
          hover: '#0097B5',
        },
        navy: '#0B1F3A',
        background: '#F4F8FB',
        surface: '#FFFFFF',
        border: '#DCE6EF',
        text: {
          primary: '#0F1F33',
          secondary: '#5B6B7F',
          onDark: '#FFFFFF',
        },
        rating: '#FFB020',
        success: {
          DEFAULT: '#1FA971',
          bg: '#E3F6EE',
        },
        warning: {
          DEFAULT: '#F5A524',
          bg: '#FFF3DD',
        },
        error: {
          DEFAULT: '#E5484D',
          bg: '#FDE8E9',
        },
        info: {
          DEFAULT: '#3B82F6',
          bg: '#E6F0FF',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        heading: ['Manrope', 'system-ui', 'sans-serif'],
      },
      maxWidth: {
        container: '1200px',
      },
      borderRadius: {
        card: '16px',
        control: '10px',
      },
      boxShadow: {
        card: '0 1px 4px rgba(11, 31, 58, 0.06)',
        'card-hover': '0 8px 20px rgba(11, 31, 58, 0.1)',
      },
    },
  },
  plugins: [],
}
