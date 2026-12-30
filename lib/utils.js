import dayjs from 'dayjs'

export const CATEGORIAS = {
  gasto: ['Alimentación', 'Transporte', 'Vivienda', 'Salud', 'Entretenimiento', 'Educación', 'Ropa', 'Tecnología', 'Viajes', 'Otros'],
  ingreso: ['Nómina', 'Trabajo Extra', 'Otros'],
}

const pesos = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 })

export const formatCurrency = (monto) => `${monto < 0 ? '−' : ''}$${pesos.format(Math.abs(monto))}`

// Guarda la fecha a mediodía UTC para que el día no cambie con la zona horaria
export function parseFecha(fecha) {
  return new Date(`${String(fecha).slice(0, 10)}T12:00:00Z`)
}

export const sumar = (movimientos, tipo) => movimientos.reduce((total, m) => (m.tipo === tipo ? total + m.monto : total), 0)

/** Ingresos y gastos de los últimos doce meses, incluido el actual. */
export function ultimosMeses(movimientos) {
  return Array.from({ length: 12 }, (_, i) => {
    const clave = dayjs().startOf('month').subtract(11 - i, 'month').format('YYYY-MM')
    const suyos = movimientos.filter((m) => m.dia.startsWith(clave))
    return { clave, ingresos: sumar(suyos, 'ingreso'), gastos: sumar(suyos, 'gasto') }
  })
}

/** Gastos por categoría, del mayor al menor. */
export function gastosPorCategoria(movimientos) {
  const totales = {}
  for (const m of movimientos) if (m.tipo === 'gasto') totales[m.categoria] = (totales[m.categoria] || 0) + m.monto
  return Object.entries(totales).sort((a, b) => b[1] - a[1])
}
