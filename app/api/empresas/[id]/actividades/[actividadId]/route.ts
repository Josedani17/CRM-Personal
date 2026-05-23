import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ actividadId: string }> },
) {
  const { actividadId } = await params
  await prisma.actividad.delete({ where: { id: actividadId } })
  return NextResponse.json({ ok: true })
}
