/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#2563EB',      // Azul financiero
        secondary: '#10B981',    // Verde éxito
        background: '#F9FAFB',   // Fondo principal
        card: '#FFFFFF',         // Fondo tarjetas
        text: {
          primary: '#111827',    // Texto principal
          secondary: '#6B7280',  // Texto secundario
        },
        border: '#E5E7EB',       // Bordes
        error: '#EF4444',        // Error
        success: '#22C55E',      // Éxito
      },
    },
  },
  plugins: [],
}