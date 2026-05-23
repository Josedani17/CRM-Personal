import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

function serialize(a: Record<string, unknown>) {
  return { ...a, createdAt: (a.createdAt as Date).toISOString() }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: empresaId } = await params
  const body = await request.json()

  const actividad = await prisma.actividad.create({
    data: { ...body, empresaId },
  })

  return NextResponse.json(serialize(actividad as unknown as Record<string, unknown>), { status: 201 })
}
