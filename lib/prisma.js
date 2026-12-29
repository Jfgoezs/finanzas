import { PrismaClient } from '@prisma/client'

const globalForPrisma = global

// La demo pública usa su propia base, separada de DATABASE_URL
const demoUrl = process.env.DEMO_MODE === 'true' ? process.env.DEMO_DATABASE_URL : undefined

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: ['query'],
    ...(demoUrl && { datasources: { db: { url: demoUrl } } }),
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma