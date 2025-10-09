// AGREGAR ESTA LÍNEA AL INICIO
require('dotenv').config();

const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting seed...')
  console.log('Database URL:', process.env.DATABASE_URL ? 'Found' : 'Not found')

  try {
    // Clean existing data
    await prisma.transaction.deleteMany()
    console.log('✅ Existing data cleaned')

    const transactions = [
      {
        descripcion: 'Salario Mensual',
        monto: 3500000,
        tipo: 'ingreso',
        categoria: 'Salario',
        fecha: new Date('2024-01-15'),
        nota: 'Pago mensual'
      },
      {
        descripcion: 'Arriendo',
        monto: 1200000,
        tipo: 'gasto',
        categoria: 'Vivienda',
        fecha: new Date('2024-01-05'),
        nota: 'Pago de arriendo'
      },
      {
        descripcion: 'Supermercado',
        monto: 450000,
        tipo: 'gasto',
        categoria: 'Alimentación',
        fecha: new Date('2024-01-08'),
        nota: 'Compra mensual'
      },
      {
        descripcion: 'Transporte',
        monto: 200000,
        tipo: 'gasto',
        categoria: 'Transporte',
        fecha: new Date('2024-01-10'),
      },
      {
        descripcion: 'Freelance',
        monto: 800000,
        tipo: 'ingreso',
        categoria: 'Trabajo Extra',
        fecha: new Date('2024-01-20'),
        nota: 'Proyecto freelance'
      },
      {
        descripcion: 'Restaurante',
        monto: 150000,
        tipo: 'gasto',
        categoria: 'Alimentación',
        fecha: new Date('2024-01-12'),
      },
      {
        descripcion: 'Gimnasio',
        monto: 80000,
        tipo: 'gasto',
        categoria: 'Salud',
        fecha: new Date('2024-01-03'),
      },
      {
        descripcion: 'Netflix',
        monto: 25000,
        tipo: 'gasto',
        categoria: 'Entretenimiento',
        fecha: new Date('2024-01-01'),
      }
    ]

    for (const transaction of transactions) {
      await prisma.transaction.create({
        data: transaction,
      })
    }

    console.log(`✅ Seed completed! Created ${transactions.length} transactions`)
  } catch (error) {
    console.error('❌ Error during seeding:', error)
    throw error
  }
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })