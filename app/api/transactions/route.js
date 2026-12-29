import { NextResponse } from 'next/server'
import { prisma } from '../../../lib/prisma'
import { parseFecha } from '../../../lib/utils'

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const tipo = searchParams.get('tipo')
    const categoria = searchParams.get('categoria')
    const mes = searchParams.get('mes')
    const search = searchParams.get('search')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const skip = (page - 1) * limit

    // Construir el where dinámico
    let where = {}

    if (tipo && tipo !== 'todos') {
      where.tipo = tipo
    }

    if (categoria && categoria !== 'todas') {
      where.categoria = categoria
    }

    if (mes && mes !== 'todos') {
      const [year, month] = mes.split('-')
      const startDate = new Date(Date.UTC(parseInt(year), parseInt(month) - 1, 1))
      const endDate = new Date(Date.UTC(parseInt(year), parseInt(month), 1))
      where.fecha = {
        gte: startDate,
        lt: endDate,
      }
    }

    if (search) {
      where.descripcion = {
        contains: search,
        mode: 'insensitive',
      }
    }

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        orderBy: { fecha: 'desc' },
        skip,
        take: limit,
      }),
      prisma.transaction.count({ where }),
    ])

    return NextResponse.json({
      transactions,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Error fetching transactions:', error)
    return NextResponse.json(
      { error: 'Error fetching transactions' },
      { status: 500 }
    )
  }
}

export async function POST(request) {
  try {
    const body = await request.json()
    const { descripcion, monto, tipo, categoria, fecha, nota } = body

    const transaction = await prisma.transaction.create({
      data: {
        id: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        descripcion,
        monto: parseFloat(monto),
        tipo,
        categoria,
        fecha: parseFecha(fecha),
        nota: nota || null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    })

    return NextResponse.json(transaction)
  } catch (error) {
    console.error('Error creating transaction:', error)
    return NextResponse.json(
      { error: 'Error creating transaction' },
      { status: 500 }
    )
  }
}