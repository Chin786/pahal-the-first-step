/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // Brand
        brand: {
          50: '#fef2f2',
          100: '#fee2e2',
          200: '#fecaca',
          300: '#fca5a5',
          400: '#f87171',
          500: '#ef4444',
          600: '#dc2626',
          700: '#b91c1c',
          800: '#991b1b',
          900: '#7f1d1d',
        },
        // Emergency / SOS
        emergency: {
          DEFAULT: '#E53E3E',
          light: '#FC8181',
          dark: '#C53030',
          muted: '#FED7D7',
        },
        // Safe / Success
        safe: {
          DEFAULT: '#38A169',
          light: '#68D391',
          dark: '#276749',
          muted: '#C6F6D5',
        },
        // Warning
        warning: {
          DEFAULT: '#D69E2E',
          light: '#F6E05E',
          dark: '#B7791F',
          muted: '#FEFCBF',
        },
        // Civic Blue
        civic: {
          50: '#EBF8FF',
          100: '#BEE3F8',
          200: '#90CDF4',
          300: '#63B3ED',
          400: '#4299E1',
          500: '#3182CE',
          600: '#2B6CB0',
          700: '#2C5282',
          800: '#2A4365',
          900: '#1A365D',
        },
        // Dark theme surfaces
        surface: {
          primary: '#0A0F1E',
          secondary: '#111827',
          tertiary: '#1F2937',
          elevated: '#374151',
          overlay: 'rgba(0,0,0,0.6)',
        },
        // Text
        content: {
          primary: '#F9FAFB',
          secondary: '#D1D5DB',
          tertiary: '#9CA3AF',
          disabled: '#6B7280',
          inverse: '#111827',
        },
        // Roles
        role: {
          citizen: '#3182CE',
          volunteer: '#38A169',
          ngo: '#D69E2E',
          admin: '#7C3AED',
        },
      },
      fontFamily: {
        sans: ['Inter-Regular', 'System'],
        'sans-medium': ['Inter-Medium', 'System'],
        'sans-semibold': ['Inter-SemiBold', 'System'],
        'sans-bold': ['Inter-Bold', 'System'],
        mono: ['SpaceMono-Regular', 'Courier'],
      },
      spacing: {
        '4.5': '18px',
        '13': '52px',
        '15': '60px',
        '18': '72px',
        '22': '88px',
        '88': '352px',
        '100': '400px',
        '120': '480px',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
    },
  },
  plugins: [],
};
