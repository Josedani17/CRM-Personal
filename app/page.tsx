import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import StatusBadge from '@/components/StatusBadge'
import ServiceBadge from '@/components/ServiceBadge'
import { AlertCircle, Clock, Building2, ChevronRight } from 'lucide-react'
import type { EstadoEmpresa, Servicio } from '@/types'

const ACTIVE_ESTADOS: EstadoEmpresa[] = [
  'prospecto', 'contactado', 'propuesta', 'negociando', 'cliente_activo',
]

function todayStr() {
  return new Date().toISOString().split('T')[0]
}

export default async function DashboardPage() {
  const today = todayStr()

  const [totalActivas, pendientes] = await Promise.all([
    prisma.empresa.count({
      where: { estado: { in: ACTIVE_ESTADOS } },
    }),
    prisma.empresa.findMany({
      where: {
        fechaProximaAccion: { not: null },
        estado: { in: ACTIVE_ESTADOS },
      },
      orderBy: { fechaProximaAccion: 'asc' },
    }),
  ])

  const vencidas = pendientes.filter(
    (e) => e.fechaProximaAccion! < today,
  )
  const paraHoy = pendientes.filter(
    (e) => e.fechaProximaAccion === today,
  )

  const urgentes = [
    ...vencidas.map((e) => ({ ...e, urgencia: 'vencida' as const })),
    ...paraHoy.map((e) => ({ ...e, urgencia: 'hoy' as const })),
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#1F1B16]">Dashboard</h1>
        <p className="text-[#6B6358] text-sm mt-1">
          {new Date().toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Clientes activos"
          value={totalActivas}
          icon={<Building2 size={20} className="text-[#6B6358]" />}
        />
        <StatCard
          label="Acciones vencidas"
          value={vencidas.length}
          icon={<AlertCircle size={20} className="text-red-500" />}
          accent="red"
        />
        <StatCard
          label="Acciones para hoy"
          value={paraHoy.length}
          icon={<Clock size={20} className="text-amber-600" />}
          accent="amber"
        />
      </div>

      {/* Pending actions */}
      {urgentes.length > 0 && (
        <div>
          <h2 className="font-display text-xl font-semibold text-[#1F1B16] mb-3">
            Acciones pendientes
          </h2>
          <div className="bg-white border border-[#E8E1D4] rounded-[10px] divide-y divide-[#E8E1D4]">
            {urgentes.map((e) => (
              <Link
                key={e.id}
                href={`/empresas/${e.id}`}
                className="flex items-center gap-4 px-5 py-4 hover:bg-[#FAF7F2] transition-colors group"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-[#1F1B16] truncate">{e.nombre}</span>
                    <StatusBadge estado={e.estado as EstadoEmpresa} />
                    {(JSON.parse(e.servicios || '[]') as Servicio[]).map((s) => (
                      <ServiceBadge key={s} servicio={s} />
                    ))}
                  </div>
                  <p className="text-sm text-[#6B6358] mt-0.5 truncate">{e.proximaAccion}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      e.urgencia === 'vencida'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {e.urgencia === 'vencida'
                      ? `Vencida ${formatDate(e.fechaProximaAccion!)}`
                      : 'Hoy'}
                  </span>
                  <ChevronRight size={16} className="text-[#6B6358] group-hover:text-[#1F1B16] transition-colors" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {urgentes.length === 0 && (
        <div className="bg-white border border-[#E8E1D4] rounded-[10px] px-6 py-12 text-center">
          <p className="text-[#6B6358]">No hay acciones pendientes para hoy. ¡Todo al día!</p>
        </div>
      )}
    </div>
  )
}

function StatCard({
  label,
  value,
  icon,
  accent,
}: {
  label: string
  value: number
  icon: React.ReactNode
  accent?: 'red' | 'amber'
}) {
  return (
    <div className="bg-white border border-[#E8E1D4] rounded-[10px] px-5 py-4 flex items-center gap-4">
      <div className="shrink-0">{icon}</div>
      <div>
        <p className="text-2xl font-semibold text-[#1F1B16]">{value}</p>
        <p className="text-sm text-[#6B6358]">{label}</p>
      </div>
    </div>
  )
}

function formatDate(dateStr: string) {
  const [y, m, d] = dateStr.split('-')
  return `${d}/${m}/${y}`
}
