import { Bodoni_Moda, Instrument_Sans } from 'next/font/google'
import Tema from './components/Tema'
import './globals.css'

const titulos = Bodoni_Moda({ subsets: ['latin'], axes: ['opsz'], variable: '--fuente-titulos' })
const texto = Instrument_Sans({ subsets: ['latin'], variable: '--fuente' })

export const metadata = {
  title: 'Finanzas Mini',
  description: 'Cuánto te queda este mes y en qué se fue el resto.',
}

export const viewport = { themeColor: '#dededd' }

export default function RootLayout({ children }) {
  return (
    <html lang="es" className={`${titulos.variable} ${texto.variable}`}>
      <body><Tema>{children}</Tema></body>
    </html>
  )
}
