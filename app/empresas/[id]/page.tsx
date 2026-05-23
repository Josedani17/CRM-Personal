import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import EmpresaDetalleClient from '@/components/EmpresaDetalleClient'
import type { Empresa, Servicio, Actividad } from '@/types'

export default async function EmpresaDetallePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const raw = await prisma.empresa.findUnique({
    where: { id },
    include: {
      contactos: { orderBy: [{ esPrincipal: 'desc' }, { createdAt: 'asc' }] },
      actividades: { orderBy: { fecha: 'desc' } },
    },
  })

  if (!raw) notFound()

  const empresa: Empresa = {
    ...raw,
    tipo: raw.tipo as Empresa['tipo'],
    servicios: JSON.parse(raw.servicios || '[]') as Servicio[],
    estado: raw.estado as Empresa['estado'],
    createdAt: raw.createdAt.toISOString(),
    updatedAt: raw.updatedAt.toISOString(),
    contactos: raw.contactos.map((c) => ({
      ...c,
      createdAt: c.createdAt.toISOString(),
    })),
    actividades: raw.actividades.map((a) => ({
      ...a,
      tipo: a.tipo as Actividad['tipo'],
      createdAt: a.createdAt.toISOString(),
    })),
  }

  return <EmpresaDetalleClient empresa={empresa} />
}
