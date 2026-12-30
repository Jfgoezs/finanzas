/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        grafito: '#2a2a2a',
        plata: '#c0c0c0',
        papel: '#f3f3f2',
        humo: '#505050', // texto secundario sobre plata y papel
        niebla: '#b4b4b4', // texto secundario sobre grafito
      },
      fontFamily: {
        sans: ['var(--fuente)', 'system-ui', 'sans-serif'],
        serif: ['var(--fuente-titulos)', 'Didot', 'serif'],
      },
    },
  },
  plugins: [],
}
