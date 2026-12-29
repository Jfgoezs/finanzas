import { NextResponse } from 'next/server'
import { prisma } from '../../../../lib/prisma'
import { restaurarDemo } from '../../../../lib/demo.mjs'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

// Restaura los datos ficticios (cron diario de Vercel)
export async function GET(request) {
  const secret = process.env.CRON_SECRET
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  try {
    return NextResponse.json(await restaurarDemo(prisma))
  } catch (error) {
    console.error('Error restoring demo:', error)
    return NextResponse.json({ error: 'Error restoring demo' }, { status: 500 })
  }
}
