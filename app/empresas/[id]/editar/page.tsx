import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import EmpresaForm from '@/components/EmpresaForm'
import type { Empresa, Servicio } from '@/types'

export default async function EditarEmpresaPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const raw = await prisma.empresa.findUnique({ where: { id } })
  if (!raw) notFound()

  const empresa: Empresa = {
    ...raw,
    tipo: raw.tipo as Empresa['tipo'],
    servicios: JSON.parse(raw.servicios || '[]') as Servicio[],
    estado: raw.estado as Empresa['estado'],
    createdAt: raw.createdAt.toISOString(),
    updatedAt: raw.updatedAt.toISOString(),
  }

  return (
    <div className="max-w-2xl">
      <EmpresaForm empresa={empresa} />
    </div>
  )
}
