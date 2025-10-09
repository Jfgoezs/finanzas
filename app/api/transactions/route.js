import { NextResponse } from 'next/server'
import { prisma } from '../../../lib/prisma'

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

    const where = {}
    
    if (tipo && tipo !== 'todos') where.tipo = tipo
    if (categoria && categoria !== 'todas') where.categoria = categoria
    if (search) {
      where.OR = [
        { descripcion: { contains: search, mode: 'insensitive' } },
        { nota: { contains: search, mode: 'insensitive' } }
      ]
    }
    if (mes) {
      const [year, month] = mes.split('-')
      const startDate = new Date(parseInt(year), parseInt(month) - 1, 1)
      const endDate = new Date(parseInt(year), parseInt(month), 1)
      
      where.fecha = {
        gte: startDate,
        lt: endDate
      }
    }

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        orderBy: { fecha: 'desc' },
        skip,
        take: limit,
      }),
      prisma.transaction.count({ where })
    ])

    return NextResponse.json({
      transactions,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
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

    if (!descripcion || !monto || !tipo || !categoria || !fecha) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const transaction = await prisma.transaction.create({
      data: {
        descripcion,
        monto: parseFloat(monto),
        tipo,
        categoria,
        fecha: new Date(fecha),
        nota: nota || null,
      },
    })

    return NextResponse.json(transaction)
  } catch (error) {
    return NextResponse.json(
      { error: 'Error creating transaction' },
      { status: 500 }
    )
  }
}