'use client'

import { useState, useMemo, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { Search, ChevronRight, Calendar, LayoutList, Columns } from 'lucide-react'
import StatusBadge from '@/components/StatusBadge'
import ServiceBadge from '@/components/ServiceBadge'
import KanbanView from '@/components/KanbanView'
import type { Empresa, EstadoEmpresa, Servicio, TipoCliente } from '@/types'
import { SERVICIOS, ESTADOS, TIPOS_CLIENTE } from '@/types'

const STORAGE_KEY = 'crm-view-mode'

function todayStr() {
  return new Date().toISOString().split('T')[0]
}

function formatDate(d: string) {
  const [y, m, day] = d.split('-')
  return `${day}/${m}/${y}`
}

const tipoChip: Record<TipoCliente, { label: string; className: string } | null> = {
  empresa:    null,
  autonomo:   { label: 'Autónomo',  className: 'bg-violet-50 text-violet-700 border border-violet-200' },
  particular: { label: 'Particular', className: 'bg-teal-50 text-teal-700 border border-teal-200' },
}

export default function EmpresasClient({ empresas: initial }: { empresas: Empresa[] }) {
  const [empresas, setEmpresas] = useState(initial)
  const [q, setQ] = useState('')
  const [tipo, setTipo] = useState<TipoCliente | ''>('')
  const [servicio, setServicio] = useState<Servicio | ''>('')
  const [estado, setEstado] = useState<EstadoEmpresa | ''>('')
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list')
  const today = todayStr()

  // Restore view mode from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'kanban' || saved === 'list') setViewMode(saved)
  }, [])

  function toggleView(mode: 'list' | 'kanban') {
    setViewMode(mode)
    localStorage.setItem(STORAGE_KEY, mode)
  }

  const filtered = useMemo(() => {
    const lq = q.toLowerCase()
    return empresas.filter((e) => {
      const matchQ = !q ||
        e.nombre.toLowerCase().includes(lq) ||
        (e.cif ?? '').toLowerCase().includes(lq) ||
        (e.email ?? '').toLowerCase().includes(lq)
      const matchTipo = !tipo || e.tipo === tipo
      const matchServicio = !servicio || e.servicios.includes(servicio)
      const matchEstado = !estado || e.estado === estado
      return matchQ && matchTipo && matchServicio && matchEstado
    })
  }, [empresas, q, tipo, servicio, estado])

  const handleEstadoChange = useCallback(async (id: string, nuevoEstado: EstadoEmpresa) => {
    // Optimistic update
    setEmpresas((prev) =>
      prev.map((e) => (e.id === id ? { ...e, estado: nuevoEstado } : e)),
    )
    try {
      await fetch(`/api/empresas/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: nuevoEstado }),
      })
    } catch {
      // Revert on error
      setEmpresas(initial)
    }
  }, [initial])

  return (
    <div className="space-y-4">
      {/* Filters + toggle */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6B6358]" />
          <input
            type="text"
            placeholder="Buscar por nombre, CIF/NIF o email…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-[#E8E1D4] rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1F1B16]/20"
          />
        </div>
        <select
          value={tipo}
          onChange={(e) => setTipo(e.target.value as TipoCliente | '')}
          className="border border-[#E8E1D4] rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1F1B16]/20"
        >
          <option value="">Todos los tipos</option>
          {TIPOS_CLIENTE.map((t) => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>
        <select
          value={servicio}
          onChange={(e) => setServicio(e.target.value as Servicio | '')}
          className="border border-[#E8E1D4] rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1F1B16]/20"
        >
          <option value="">Todos los servicios</option>
          {SERVICIOS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select
          value={estado}
          onChange={(e) => setEstado(e.target.value as EstadoEmpresa | '')}
          className="border border-[#E8E1D4] rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1F1B16]/20"
        >
          <option value="">Todos los estados</option>
          {ESTADOS.map((s) => (
            <option key={s} value={s}>{s.replace('_', ' ')}</option>
          ))}
        </select>

        {/* View toggle */}
        <div className="flex items-center border border-[#E8E1D4] rounded-lg overflow-hidden bg-white shrink-0">
          <button
            onClick={() => toggleView('list')}
            title="Vista lista"
            className={`p-2 transition-colors ${
              viewMode === 'list'
                ? 'bg-[#1F1B16] text-white'
                : 'text-[#6B6358] hover:bg-[#FAF7F2]'
            }`}
          >
            <LayoutList size={16} />
          </button>
          <button
            onClick={() => toggleView('kanban')}
            title="Vista Kanban"
            className={`p-2 transition-colors ${
              viewMode === 'kanban'
                ? 'bg-[#1F1B16] text-white'
                : 'text-[#6B6358] hover:bg-[#FAF7F2]'
            }`}
          >
            <Columns size={16} />
          </button>
        </div>
      </div>

      {/* Views */}
      {viewMode === 'kanban' ? (
        <KanbanView empresas={filtered} onEstadoChange={handleEstadoChange} />
      ) : (
        <>
          <div className="bg-white border border-[#E8E1D4] rounded-[10px] overflow-hidden">
            {filtered.length === 0 ? (
              <p className="text-center text-[#6B6358] py-12 text-sm">No se encontraron clientes.</p>
            ) : (
              <div className="divide-y divide-[#E8E1D4]">
                {filtered.map((e) => {
                  const accionVencida = e.fechaProximaAccion && e.fechaProximaAccion < today
                  const accionHoy = e.fechaProximaAccion === today
                  const chip = tipoChip[e.tipo]
                  return (
                    <Link
                      key={e.id}
                      href={`/empresas/${e.id}`}
                      className="flex items-center gap-4 px-5 py-4 hover:bg-[#FAF7F2] transition-colors group"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium text-[#1F1B16]">{e.nombre}</span>
                          {chip && (
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${chip.className}`}>
                              {chip.label}
                            </span>
                          )}
                          {e.cif && <span className="text-xs text-[#6B6358]">{e.cif}</span>}
                          <StatusBadge estado={e.estado as EstadoEmpresa} />
                          {e.servicios.map((s) => (
                            <ServiceBadge key={s} servicio={s} />
                          ))}
                        </div>
                        {e.proximaAccion && (
                          <div className="flex items-center gap-1.5 mt-1">
                            <Calendar size={12} className="text-[#6B6358]" />
                            <span className="text-xs text-[#6B6358] truncate">{e.proximaAccion}</span>
                            {e.fechaProximaAccion && (
                              <span
                                className={`text-xs font-medium px-1.5 py-0.5 rounded-full ${
                                  accionVencida
                                    ? 'bg-red-100 text-red-700'
                                    : accionHoy
                                    ? 'bg-amber-100 text-amber-700'
                                    : 'bg-gray-100 text-gray-600'
                                }`}
                              >
                                {formatDate(e.fechaProximaAccion)}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                      <ChevronRight
                        size={16}
                        className="text-[#6B6358] shrink-0 group-hover:text-[#1F1B16] transition-colors"
                      />
                    </Link>
                  )
                })}
              </div>
            )}
          </div>

          <p className="text-xs text-[#6B6358] text-right">
            {filtered.length} de {empresas.length} clientes
          </p>
        </>
      )}
    </div>
  )
}
