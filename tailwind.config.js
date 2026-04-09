/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        safe: '#22c55e',
        warning: '#facc15',
        danger: '#ef4444'
      },
      boxShadow: {
        glass: '0 10px 40px rgba(15,23,42,0.7)'
      },
      backdropBlur: {
        xs: '2px'
      }
    }
  },
  plugins: []
};
