import './globals.css'

export const metadata = {
  title: 'Finanzas Mini - Dashboard Personal',
  description: 'Controla tus ingresos y gastos personales',
}

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  )
}