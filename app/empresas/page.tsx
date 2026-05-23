import Link from 'next/link'
import { Plus } from 'lucide-react'
import { prisma } from '@/lib/prisma'
import EmpresasClient from '@/components/EmpresasClient'
import type { Empresa, Servicio } from '@/types'

export default async function EmpresasPage() {
  const raw = await prisma.empresa.findMany({ orderBy: { nombre: 'asc' } })

  const empresas: Empresa[] = raw.map((e) => ({
    ...e,
    tipo: e.tipo as Empresa['tipo'],
    servicios: JSON.parse(e.servicios || '[]') as Servicio[],
    estado: e.estado as Empresa['estado'],
    createdAt: e.createdAt.toISOString(),
    updatedAt: e.updatedAt.toISOString(),
  }))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-semibold text-[#1F1B16]">Clientes</h1>
        <Link
          href="/empresas/nueva"
          className="inline-flex items-center gap-2 bg-[#1F1B16] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#1F1B16]/80 transition-colors"
        >
          <Plus size={16} />
          Nuevo cliente
        </Link>
      </div>
      <EmpresasClient empresas={empresas} />
    </div>
  )
}
