import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import type { Servicio } from '@/types'

function serializeEmpresa(e: Record<string, unknown>) {
  return {
    ...e,
    servicios: JSON.parse((e.servicios as string) || '[]') as Servicio[],
    createdAt: (e.createdAt as Date).toISOString(),
    updatedAt: (e.updatedAt as Date).toISOString(),
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const q = searchParams.get('q') ?? ''
  const tipo = searchParams.get('tipo') ?? ''
  const servicio = searchParams.get('servicio') ?? ''
  const estado = searchParams.get('estado') ?? ''

  const empresas = await prisma.empresa.findMany({
    where: {
      AND: [
        q
          ? {
              OR: [
                { nombre: { contains: q } },
                { cif: { contains: q } },
                { email: { contains: q } },
              ],
            }
          : {},
        tipo ? { tipo } : {},
        estado ? { estado } : {},
        servicio ? { servicios: { contains: servicio } } : {},
      ],
    },
    orderBy: { nombre: 'asc' },
  })

  return NextResponse.json(empresas.map(serializeEmpresa))
}

export async function POST(request: Request) {
  const body = await request.json()
  const { servicios, ...rest } = body

  const empresa = await prisma.empresa.create({
    data: {
      ...rest,
      servicios: JSON.stringify(servicios ?? []),
    },
  })

  return NextResponse.json(serializeEmpresa(empresa as Record<string, unknown>), { status: 201 })
}
