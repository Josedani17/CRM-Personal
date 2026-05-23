import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

function serialize(c: Record<string, unknown>) {
  return { ...c, createdAt: (c.createdAt as Date).toISOString() }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string; contactoId: string }> },
) {
  const { id: empresaId, contactoId } = await params
  const body = await request.json()
  const { id: _id, empresaId: _eid, createdAt: _ca, ...data } = body

  if (data.esPrincipal) {
    await prisma.contacto.updateMany({
      where: { empresaId },
      data: { esPrincipal: false },
    })
  }

  const contacto = await prisma.contacto.update({
    where: { id: contactoId },
    data,
  })

  return NextResponse.json(serialize(contacto as unknown as Record<string, unknown>))
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ contactoId: string }> },
) {
  const { contactoId } = await params
  await prisma.contacto.delete({ where: { id: contactoId } })
  return NextResponse.json({ ok: true })
}
