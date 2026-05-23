'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import type { Empresa, Servicio, EstadoEmpresa, TipoCliente } from '@/types'
import { SERVICIOS, ESTADOS, TIPOS_CLIENTE } from '@/types'

interface Props {
  empresa?: Empresa
}

const emptyForm = {
  tipo: 'empresa' as TipoCliente,
  nombre: '',
  cif: '',
  telefono: '',
  email: '',
  direccion: '',
  web: '',
  sector: '',
  servicios: [] as Servicio[],
  estado: 'prospecto' as EstadoEmpresa,
  valorEstimado: '',
  proximaAccion: '',
  fechaProximaAccion: '',
  notas: '',
}

const cifLabel: Record<TipoCliente, string> = {
  empresa: 'CIF',
  autonomo: 'NIF',
  particular: 'DNI',
}

const cifPlaceholder: Record<TipoCliente, string> = {
  empresa: 'B12345678',
  autonomo: '12345678A',
  particular: '12345678A',
}

export default function EmpresaForm({ empresa }: Props) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    tipo: (empresa?.tipo ?? 'empresa') as TipoCliente,
    nombre: empresa?.nombre ?? '',
    cif: empresa?.cif ?? '',
    telefono: empresa?.telefono ?? '',
    email: empresa?.email ?? '',
    direccion: empresa?.direccion ?? '',
    web: empresa?.web ?? '',
    sector: empresa?.sector ?? '',
    servicios: empresa?.servicios ?? ([] as Servicio[]),
    estado: empresa?.estado ?? ('prospecto' as EstadoEmpresa),
    valorEstimado: empresa?.valorEstimado != null ? String(empresa.valorEstimado) : '',
    proximaAccion: empresa?.proximaAccion ?? '',
    fechaProximaAccion: empresa?.fechaProximaAccion ?? '',
    notas: empresa?.notas ?? '',
  })

  function set(field: string, value: unknown) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  function toggleServicio(s: Servicio) {
    setForm((f) => ({
      ...f,
      servicios: f.servicios.includes(s)
        ? f.servicios.filter((x) => x !== s)
        : [...f.servicios, s],
    }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        ...form,
        valorEstimado: form.valorEstimado ? parseFloat(form.valorEstimado) : null,
        cif: form.cif || null,
        telefono: form.telefono || null,
        email: form.email || null,
        direccion: form.direccion || null,
        web: form.web || null,
        sector: form.sector || null,
        proximaAccion: form.proximaAccion || null,
        fechaProximaAccion: form.fechaProximaAccion || null,
        notas: form.notas || null,
      }

      if (empresa) {
        await fetch(`/api/empresas/${empresa.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
        router.push(`/empresas/${empresa.id}`)
      } else {
        const res = await fetch('/api/empresas', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
        const data = await res.json()
        router.push(`/empresas/${data.id}`)
      }
      router.refresh()
    } finally {
      setSaving(false)
    }
  }

  const tipoLabel = TIPOS_CLIENTE.find((t) => t.value === form.tipo)?.label ?? 'cliente'
  const isEmpresa = form.tipo === 'empresa'

  const pageTitle = empresa
    ? `Editar ${tipoLabel.toLowerCase()} — ${empresa.nombre}`
    : `Nuevo${form.tipo === 'empresa' ? 'a' : ''} ${tipoLabel.toLowerCase()}`

  return (
    <div className="space-y-6">
    <h1 className="font-display text-3xl font-semibold text-[#1F1B16]">{pageTitle}</h1>
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Tipo */}
      <Section title="Tipo de cliente">
        <div className="flex gap-3 flex-wrap">
          {TIPOS_CLIENTE.map((t) => (
            <label
              key={t.value}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg border cursor-pointer text-sm font-medium transition-colors ${
                form.tipo === t.value
                  ? 'border-[#1F1B16] bg-[#1F1B16] text-white'
                  : 'border-[#E8E1D4] bg-white text-[#6B6358] hover:border-[#1F1B16]/30'
              }`}
            >
              <input
                type="radio"
                name="tipo"
                value={t.value}
                checked={form.tipo === t.value}
                onChange={() => set('tipo', t.value)}
                className="sr-only"
              />
              {t.label}
            </label>
          ))}
        </div>
      </Section>

      {/* Datos principales */}
      <Section title={isEmpresa ? 'Datos de la empresa' : 'Datos personales'}>
        <Field label={isEmpresa ? 'Razón social *' : 'Nombre completo *'}>
          <input
            required
            value={form.nombre}
            onChange={(e) => set('nombre', e.target.value)}
            className="input"
            placeholder={isEmpresa ? 'Nombre de la empresa' : 'Nombre y apellidos'}
          />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label={cifLabel[form.tipo]}>
            <input
              value={form.cif}
              onChange={(e) => set('cif', e.target.value)}
              className="input"
              placeholder={cifPlaceholder[form.tipo]}
            />
          </Field>
          <Field label={isEmpresa ? 'Sector' : 'Actividad / Profesión'}>
            <input
              value={form.sector}
              onChange={(e) => set('sector', e.target.value)}
              className="input"
              placeholder={isEmpresa ? 'Sector' : 'Actividad'}
            />
          </Field>
        </div>
        <Field label="Estado">
          <select
            value={form.estado}
            onChange={(e) => set('estado', e.target.value as EstadoEmpresa)}
            className="input"
          >
            {ESTADOS.map((s) => (
              <option key={s} value={s}>{s.replace('_', ' ')}</option>
            ))}
          </select>
        </Field>
        <Field label="Servicios">
          <div className="flex flex-wrap gap-2 pt-1">
            {SERVICIOS.map((s) => (
              <label key={s} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.servicios.includes(s)}
                  onChange={() => toggleServicio(s)}
                  className="rounded border-[#E8E1D4]"
                />
                <span className="text-sm">{s}</span>
              </label>
            ))}
          </div>
        </Field>
        <Field label="Valor estimado (€)">
          <input
            type="number"
            value={form.valorEstimado}
            onChange={(e) => set('valorEstimado', e.target.value)}
            className="input"
            placeholder="0"
            min="0"
            step="0.01"
          />
        </Field>
      </Section>

      {/* Contacto */}
      <Section title="Información de contacto">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Teléfono">
            <input value={form.telefono} onChange={(e) => set('telefono', e.target.value)} className="input" placeholder="+34 600 000 000" />
          </Field>
          <Field label="Email">
            <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} className="input" placeholder="contacto@ejemplo.com" />
          </Field>
        </div>
        <Field label="Dirección">
          <input value={form.direccion} onChange={(e) => set('direccion', e.target.value)} className="input" placeholder="Calle, número, ciudad" />
        </Field>
        {isEmpresa && (
          <Field label="Web">
            <input value={form.web} onChange={(e) => set('web', e.target.value)} className="input" placeholder="https://..." />
          </Field>
        )}
      </Section>

      {/* Próxima acción */}
      <Section title="Próxima acción">
        <Field label="Descripción">
          <input
            value={form.proximaAccion}
            onChange={(e) => set('proximaAccion', e.target.value)}
            className="input"
            placeholder="Qué hay que hacer…"
          />
        </Field>
        <Field label="Fecha">
          <input
            type="date"
            value={form.fechaProximaAccion}
            onChange={(e) => set('fechaProximaAccion', e.target.value)}
            className="input"
          />
        </Field>
      </Section>

      {/* Observaciones */}
      <Section title="Observaciones">
        <textarea
          value={form.notas}
          onChange={(e) => set('notas', e.target.value)}
          className="input min-h-[120px] resize-y"
          placeholder="Notas libres…"
        />
      </Section>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 bg-[#1F1B16] text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-[#1F1B16]/80 disabled:opacity-50 transition-colors"
        >
          {saving && <Loader2 size={14} className="animate-spin" />}
          {empresa ? 'Guardar cambios' : `Crear ${tipoLabel.toLowerCase()}`}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="px-5 py-2.5 rounded-lg text-sm font-medium border border-[#E8E1D4] text-[#6B6358] hover:bg-[#FAF7F2] transition-colors"
        >
          Cancelar
        </button>
      </div>
    </form>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white border border-[#E8E1D4] rounded-[10px] p-5 space-y-4">
      <h2 className="font-display text-base font-semibold text-[#1F1B16]">{title}</h2>
      {children}
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <label className="block text-xs font-medium text-[#6B6358] uppercase tracking-wide">{label}</label>
      {children}
    </div>
  )
}
