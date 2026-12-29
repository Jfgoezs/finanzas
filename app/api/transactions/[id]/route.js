import { NextResponse } from 'next/server'
import { prisma } from '../../../../lib/prisma'
import { parseFecha } from '../../../../lib/utils'

export async function PUT(request, { params }) {
  try {
    const { id } = params
    const body = await request.json()
    
    const { descripcion, monto, tipo, categoria, fecha, nota } = body

    const transaction = await prisma.transaction.update({
      where: { id },
      data: {
        descripcion,
        monto: parseFloat(monto),
        tipo,
        categoria,
        fecha: parseFecha(fecha),
        nota: nota || null,
      },
    })

    return NextResponse.json(transaction)
  } catch (error) {
    return NextResponse.json(
      { error: 'Error updating transaction' },
      { status: 500 }
    )
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = params

    await prisma.transaction.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json(
      { error: 'Error deleting transaction' },
      { status: 500 }
    )
  }
}