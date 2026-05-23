import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import type { Servicio } from '@/types'

function serializeEmpresa(e: Record<string, unknown>) {
  return {
    ...e,
    servicios: JSON.parse((e.servicios as string) || '[]') as Servicio[],
    createdAt: (e.createdAt as Date).toISOString(),
    updatedAt: (e.updatedAt as Date).toISOString(),
    contactos: (e.contactos as Record<string, unknown>[] | undefined)?.map((c) => ({
      ...c,
      createdAt: (c.createdAt as Date).toISOString(),
    })),
    actividades: (e.actividades as Record<string, unknown>[] | undefined)?.map((a) => ({
      ...a,
      createdAt: (a.createdAt as Date).toISOString(),
    })),
  }
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const empresa = await prisma.empresa.findUnique({
    where: { id },
    include: {
      contactos: { orderBy: [{ esPrincipal: 'desc' }, { createdAt: 'asc' }] },
      actividades: { orderBy: { fecha: 'desc' } },
    },
  })

  if (!empresa) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  return NextResponse.json(serializeEmpresa(empresa as unknown as Record<string, unknown>))
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const body = await request.json()
  const { servicios, contactos: _c, actividades: _a, createdAt: _ca, updatedAt: _ua, ...rest } = body

  const empresa = await prisma.empresa.update({
    where: { id },
    data: {
      ...rest,
      ...(servicios !== undefined ? { servicios: JSON.stringify(servicios) } : {}),
    },
  })

  return NextResponse.json(serializeEmpresa(empresa as unknown as Record<string, unknown>))
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  await prisma.empresa.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
