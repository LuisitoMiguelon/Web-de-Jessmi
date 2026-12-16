/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        jessmi: {
          yellow: '#FDB913',
          yellowDark: '#E5A50A',
          yellowLight: '#FFF7E6',
          black: '#1E1E1E',
          darkGray: '#333333',
          textGray: '#757575',
          border: '#E5E7EB',
          surface: '#F9FAFB',
          debe: '#D32F2F',
          debeBg: '#FFEBEE',
          parcial: '#E65100',
          parcialBg: '#FFF3E0',
          pagado: '#2E7D32',
          pagadoBg: '#E8F5E9',
          yape: '#7B1FA2',
        },
      },
    },
  },
  plugins: [],
};
