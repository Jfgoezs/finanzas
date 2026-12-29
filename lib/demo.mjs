// Datos ficticios de la demo pública. Las fechas se calculan a partir de hoy
// para que siempre haya un año de historial, incluido el mes actual.
const MESES_HISTORIAL = 12

const FIJOS = [
  { dia: 1, descripcion: 'Salario', monto: 5200000, tipo: 'ingreso', categoria: 'Nómina', nota: 'Pago mensual' },
  { dia: 1, descripcion: 'Arriendo', monto: 1350000, tipo: 'gasto', categoria: 'Vivienda', nota: 'Apartamento' },
  { dia: 1, descripcion: 'Gimnasio', monto: 95000, tipo: 'gasto', categoria: 'Salud' },
  { dia: 2, descripcion: 'Suscripción de streaming', monto: 38000, tipo: 'gasto', categoria: 'Entretenimiento' },
  { dia: 6, descripcion: 'Internet y celular', monto: 125000, tipo: 'gasto', categoria: 'Tecnología' },
]

// Montos por mes calendario, de enero a diciembre
const VARIABLES = [
  { dia: 3, descripcion: 'Supermercado', tipo: 'gasto', categoria: 'Alimentación', nota: 'Primera compra del mes',
    montos: [310000, 295000, 325000, 305000, 330000, 315000, 340000, 320000, 310000, 335000, 345000, 420000] },
  { dia: 4, descripcion: 'Transporte público', tipo: 'gasto', categoria: 'Transporte',
    montos: [110000, 125000, 130000, 120000, 135000, 115000, 105000, 130000, 128000, 132000, 126000, 98000] },
  { dia: 10, descripcion: 'Servicios públicos', tipo: 'gasto', categoria: 'Vivienda', nota: 'Energía, agua y gas',
    montos: [245000, 238000, 252000, 260000, 248000, 255000, 270000, 262000, 249000, 258000, 266000, 285000] },
  { dia: 13, descripcion: 'Restaurante', tipo: 'gasto', categoria: 'Alimentación',
    montos: [95000, 160000, 88000, 105000, 140000, 98000, 125000, 110000, 150000, 118000, 102000, 230000] },
  { dia: 17, descripcion: 'Supermercado', tipo: 'gasto', categoria: 'Alimentación', nota: 'Segunda compra del mes',
    montos: [225000, 240000, 218000, 232000, 245000, 228000, 236000, 250000, 222000, 241000, 238000, 310000] },
  { dia: 20, descripcion: 'Proyecto freelance', tipo: 'ingreso', categoria: 'Trabajo Extra', nota: 'Desarrollo web',
    montos: [600000, 850000, 1200000, 700000, 950000, 1400000, 650000, 1100000, 900000, 1300000, 1000000, 1500000] },
  { dia: 24, descripcion: 'Taxi y aplicaciones', tipo: 'gasto', categoria: 'Transporte',
    montos: [55000, 72000, 48000, 63000, 80000, 58000, 67000, 75000, 52000, 69000, 61000, 110000] },
]

// Uno o dos gastos propios de cada mes, de enero a diciembre
const ESPECIALES = [
  [{ dia: 15, descripcion: 'Curso en línea', monto: 280000, categoria: 'Educación', nota: 'Meta del año' }],
  [{ dia: 14, descripcion: 'Concierto', monto: 260000, categoria: 'Entretenimiento' }],
  [{ dia: 18, descripcion: 'Chequeo médico', monto: 180000, categoria: 'Salud' }],
  [{ dia: 12, descripcion: 'Viaje de Semana Santa', monto: 890000, categoria: 'Viajes', nota: 'Transporte y hospedaje' }],
  [{ dia: 11, descripcion: 'Regalo del Día de la Madre', monto: 220000, categoria: 'Otros' }],
  [
    { dia: 15, descripcion: 'Prima de servicios', monto: 2600000, tipo: 'ingreso', categoria: 'Nómina', nota: 'Primer semestre' },
    { dia: 22, descripcion: 'Audífonos', monto: 420000, categoria: 'Tecnología' },
  ],
  [{ dia: 16, descripcion: 'Vacaciones', monto: 1650000, categoria: 'Viajes', nota: 'Una semana en la costa' }],
  [{ dia: 19, descripcion: 'Zapatos', monto: 310000, categoria: 'Ropa' }],
  [{ dia: 21, descripcion: 'Libros', monto: 145000, categoria: 'Educación' }],
  [{ dia: 28, descripcion: 'Disfraz y fiesta', monto: 190000, categoria: 'Entretenimiento' }],
  [{ dia: 27, descripcion: 'Monitor', monto: 780000, categoria: 'Tecnología', nota: 'Oferta de noviembre' }],
  [
    { dia: 15, descripcion: 'Prima de servicios', monto: 2600000, tipo: 'ingreso', categoria: 'Nómina', nota: 'Segundo semestre' },
    { dia: 18, descripcion: 'Regalos de Navidad', monto: 640000, categoria: 'Otros' },
    { dia: 22, descripcion: 'Ropa', monto: 350000, categoria: 'Ropa' },
  ],
]

export function crearTransaccionesDemo(ahora = new Date()) {
  const hoy = new Date(ahora.getTime() - 5 * 60 * 60 * 1000) // hora de Colombia
  const limite = hoy.toISOString().slice(0, 10)
  const transacciones = []

  for (let atras = MESES_HISTORIAL - 1; atras >= 0; atras--) {
    const mes = new Date(Date.UTC(hoy.getUTCFullYear(), hoy.getUTCMonth() - atras, 1))
    const m = mes.getUTCMonth()
    const delMes = [
      ...FIJOS,
      ...VARIABLES.map(({ montos, ...resto }) => ({ ...resto, monto: montos[m] })),
      ...ESPECIALES[m],
    ]

    delMes.forEach(({ dia, tipo = 'gasto', nota = null, ...resto }, i) => {
      const prefijo = mes.toISOString().slice(0, 7)
      const fecha = `${prefijo}-${String(dia).padStart(2, '0')}`
      if (fecha > limite) return // el mes actual solo llega hasta hoy
      transacciones.push({
        id: `demo-${prefijo}-${i + 1}`,
        ...resto,
        tipo,
        nota,
        // Mediodía UTC: el día es el mismo en Colombia y en el servidor
        fecha: new Date(`${fecha}T12:00:00Z`),
      })
    })
  }

  return transacciones
}

// Borra todo y vuelve a cargar los datos ficticios. Solo funciona con DEMO_MODE=true y una
// base propia en DEMO_DATABASE_URL, para no tocar nunca la de DATABASE_URL.
export async function restaurarDemo(prisma) {
  if (process.env.DEMO_MODE !== 'true' || !process.env.DEMO_DATABASE_URL) {
    throw new Error('Falta DEMO_MODE=true o DEMO_DATABASE_URL: no se modificó la base de datos')
  }

  const data = crearTransaccionesDemo()
  await prisma.$transaction([
    prisma.transaction.deleteMany(),
    prisma.transaction.createMany({ data }),
  ])

  return { transacciones: data.length }
}
