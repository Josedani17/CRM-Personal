import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

function serialize(c: Record<string, unknown>) {
  return { ...c, createdAt: (c.createdAt as Date).toISOString() }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: empresaId } = await params
  const body = await request.json()

  if (body.esPrincipal) {
    await prisma.contacto.updateMany({
      where: { empresaId },
      data: { esPrincipal: false },
    })
  }

  const contacto = await prisma.contacto.create({
    data: { ...body, empresaId },
  })

  return NextResponse.json(serialize(contacto as unknown as Record<string, unknown>), { status: 201 })
}
