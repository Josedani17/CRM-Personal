'use client'

import { useState } from 'react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
} from '@dnd-kit/core'
import { useDroppable } from '@dnd-kit/core'
import { useDraggable } from '@dnd-kit/core'
import { Calendar } from 'lucide-react'
import ServiceBadge from '@/components/ServiceBadge'
import type { Empresa, EstadoEmpresa, TipoCliente } from '@/types'
import { ESTADOS } from '@/types'

// ── Column config ─────────────────────────────────────────────────────────────

const COLUMN_CONFIG: Record<EstadoEmpresa, { label: string; headerBg: string; headerText: string; border: string }> = {
  prospecto:      { label: 'Prospecto',      headerBg: '#F3F4F6', headerText: '#374151', border: '#D1D5DB' },
  contactado:     { label: 'Contactado',     headerBg: '#F3E8FF', headerText: '#7E22CE', border: '#DDD6FE' },
  propuesta:      { label: 'Propuesta',      headerBg: '#DBEAFE', headerText: '#1D4ED8', border: '#BFDBFE' },
  negociando:     { label: 'Negociando',     headerBg: '#FEF3C7', headerText: '#B45309', border: '#FDE68A' },
  cliente_activo: { label: 'Cliente activo', headerBg: '#DCFCE7', headerText: '#15803D', border: '#A7F3D0' },
  perdido:        { label: 'Perdido',        headerBg: '#FEE2E2', headerText: '#B91C1C', border: '#FCA5A5' },
  pausado:        { label: 'Pausado',        headerBg: '#E0E7FF', headerText: '#4338CA', border: '#C7D2FE' },
}

const TIPO_CHIP: Record<TipoCliente, { label: string; className: string } | null> = {
  empresa:    null,
  autonomo:   { label: 'Autónomo',  className: 'bg-violet-50 text-violet-700 border border-violet-200' },
  particular: { label: 'Particular', className: 'bg-teal-50 text-teal-700 border border-teal-200' },
}

function todayStr() {
  return new Date().toISOString().split('T')[0]
}

function formatDate(d: string) {
  const [y, m, day] = d.split('-')
  return `${day}/${m}/${y}`
}

// ── Card ──────────────────────────────────────────────────────────────────────

function KanbanCard({ empresa, isDragging }: { empresa: Empresa; isDragging?: boolean }) {
  const today = todayStr()
  const isVencida = empresa.fechaProximaAccion && empresa.fechaProximaAccion < today
  const isHoy = empresa.fechaProximaAccion === today
  const tipoChip = TIPO_CHIP[empresa.tipo]

  return (
    <div
      className={`bg-white border border-[#E8E1D4] rounded-lg p-3 space-y-2 select-none ${
        isDragging ? 'shadow-lg opacity-90 rotate-1' : 'shadow-sm'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="font-medium text-sm text-[#1F1B16] leading-snug">{empresa.nombre}</span>
        {tipoChip && (
          <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium shrink-0 ${tipoChip.className}`}>
            {tipoChip.label}
          </span>
        )}
      </div>

      {empresa.servicios.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {empresa.servicios.map((s) => (
            <ServiceBadge key={s} servicio={s} />
          ))}
        </div>
      )}

      {empresa.proximaAccion && (
        <div className="flex items-start gap-1.5">
          <Calendar size={11} className="text-[#6B6358] mt-0.5 shrink-0" />
          <div className="min-w-0">
            <p className="text-xs text-[#6B6358] truncate">{empresa.proximaAccion}</p>
            {empresa.fechaProximaAccion && (
              <span
                className={`text-xs font-medium px-1.5 py-0.5 rounded-full inline-block mt-0.5 ${
                  isVencida
                    ? 'bg-red-100 text-red-700'
                    : isHoy
                    ? 'bg-amber-100 text-amber-700'
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                {formatDate(empresa.fechaProximaAccion)}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

// ── Draggable card wrapper ─────────────────────────────────────────────────────

function DraggableCard({ empresa }: { empresa: Empresa }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: empresa.id,
    data: { empresa },
  })

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={`cursor-grab active:cursor-grabbing ${isDragging ? 'opacity-40' : ''}`}
    >
      <KanbanCard empresa={empresa} />
    </div>
  )
}

// ── Droppable column ──────────────────────────────────────────────────────────

function KanbanColumn({
  estado,
  empresas,
}: {
  estado: EstadoEmpresa
  empresas: Empresa[]
}) {
  const config = COLUMN_CONFIG[estado]
  const { setNodeRef, isOver } = useDroppable({ id: estado })

  return (
    <div className="flex flex-col w-64 shrink-0">
      {/* Header */}
      <div
        className="flex items-center justify-between px-3 py-2 rounded-t-lg border border-b-0"
        style={{
          backgroundColor: config.headerBg,
          color: config.headerText,
          borderColor: config.border,
        }}
      >
        <span className="text-xs font-semibold uppercase tracking-wide">{config.label}</span>
        <span
          className="text-xs font-bold px-1.5 py-0.5 rounded-full"
          style={{ backgroundColor: 'rgba(0,0,0,0.08)' }}
        >
          {empresas.length}
        </span>
      </div>

      {/* Cards area */}
      <div
        ref={setNodeRef}
        className={`flex-1 min-h-[120px] p-2 space-y-2 border rounded-b-lg transition-colors ${
          isOver ? 'bg-[#F0EDE8]' : 'bg-[#FAF7F2]'
        }`}
        style={{ borderColor: config.border, borderTopColor: config.border }}
      >
        {empresas.map((e) => (
          <DraggableCard key={e.id} empresa={e} />
        ))}
      </div>
    </div>
  )
}

// ── Main KanbanView ───────────────────────────────────────────────────────────

interface Props {
  empresas: Empresa[]
  onEstadoChange: (id: string, nuevoEstado: EstadoEmpresa) => void
}

export default function KanbanView({ empresas, onEstadoChange }: Props) {
  const [activeEmpresa, setActiveEmpresa] = useState<Empresa | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  )

  const byEstado = ESTADOS.reduce<Record<EstadoEmpresa, Empresa[]>>((acc, estado) => {
    acc[estado] = empresas.filter((e) => e.estado === estado)
    return acc
  }, {} as Record<EstadoEmpresa, Empresa[]>)

  function handleDragStart(event: DragStartEvent) {
    const e = event.active.data.current?.empresa as Empresa | undefined
    setActiveEmpresa(e ?? null)
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveEmpresa(null)
    const { active, over } = event
    if (!over) return
    const nuevoEstado = over.id as EstadoEmpresa
    const empresa = active.data.current?.empresa as Empresa | undefined
    if (!empresa || empresa.estado === nuevoEstado) return
    onEstadoChange(empresa.id, nuevoEstado)
  }

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="overflow-x-auto pb-4">
        <div className="flex gap-3 min-w-max">
          {ESTADOS.map((estado) => (
            <KanbanColumn key={estado} estado={estado} empresas={byEstado[estado]} />
          ))}
        </div>
      </div>

      <DragOverlay>
        {activeEmpresa && <KanbanCard empresa={activeEmpresa} isDragging />}
      </DragOverlay>
    </DndContext>
  )
}
