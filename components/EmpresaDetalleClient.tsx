'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Pencil, Trash2, Plus, Save, X, Loader2,
  Phone, Mail, MapPin, Globe, Star, ChevronLeft,
} from 'lucide-react'
import StatusBadge from '@/components/StatusBadge'
import ServiceBadge from '@/components/ServiceBadge'
import type { Empresa, Contacto, Actividad, TipoActividad, EstadoEmpresa } from '@/types'
import { TIPOS_ACTIVIDAD } from '@/types'

const TIPO_LABELS: Record<TipoActividad, string> = {
  llamada: '📞 Llamada',
  email: '✉️ Email',
  reunion: '🤝 Reunión',
  propuesta: '📄 Propuesta',
  contrato: '✅ Contrato',
  nota: '📝 Nota',
}

function formatDate(d: string) {
  const [y, m, day] = d.split('-')
  return `${day}/${m}/${y}`
}

function todayStr() {
  return new Date().toISOString().split('T')[0]
}

export default function EmpresaDetalleClient({ empresa: initial }: { empresa: Empresa }) {
  const router = useRouter()
  const [empresa, setEmpresa] = useState(initial)
  const [contactos, setContactos] = useState<Contacto[]>(initial.contactos ?? [])
  const [actividades, setActividades] = useState<Actividad[]>(initial.actividades ?? [])

  // ── Delete empresa ──────────────────────────────────────────────────────────
  const [deletingEmpresa, setDeletingEmpresa] = useState(false)
  async function handleDeleteEmpresa() {
    if (!confirm(`¿Eliminar "${empresa.nombre}"? Esta acción no se puede deshacer.`)) return
    setDeletingEmpresa(true)
    await fetch(`/api/empresas/${empresa.id}`, { method: 'DELETE' })
    router.push('/empresas')
    router.refresh()
  }

  // ── Patch helper ─────────────────────────────────────────────────────────────
  async function patchEmpresa(data: Partial<Empresa>) {
    const res = await fetch(`/api/empresas/${empresa.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    const updated = await res.json()
    setEmpresa((e) => ({ ...e, ...updated }))
    router.refresh()
  }

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Back + breadcrumb */}
      <Link
        href="/empresas"
        className="inline-flex items-center gap-1.5 text-sm text-[#6B6358] hover:text-[#1F1B16] transition-colors"
      >
        <ChevronLeft size={16} />
        Empresas
      </Link>

      {/* Header card */}
      <div className="bg-white border border-[#E8E1D4] rounded-[10px] p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-semibold text-[#1F1B16]">{empresa.nombre}</h1>
            {empresa.cif && <p className="text-sm text-[#6B6358]">CIF: {empresa.cif}</p>}
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge estado={empresa.estado as EstadoEmpresa} />
              {empresa.servicios.map((s) => (
                <ServiceBadge key={s} servicio={s} />
              ))}
              {empresa.valorEstimado != null && (
                <span className="text-sm text-[#6B6358]">
                  {empresa.valorEstimado.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })}
                </span>
              )}
            </div>
          </div>
          <div className="flex gap-2 shrink-0">
            <Link
              href={`/empresas/${empresa.id}/editar`}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#E8E1D4] rounded-lg text-sm text-[#6B6358] hover:bg-[#FAF7F2] transition-colors"
            >
              <Pencil size={14} />
              Editar
            </Link>
            <button
              onClick={handleDeleteEmpresa}
              disabled={deletingEmpresa}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-red-200 rounded-lg text-sm text-red-600 hover:bg-red-50 disabled:opacity-50 transition-colors"
            >
              {deletingEmpresa ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
              Eliminar
            </button>
          </div>
        </div>
      </div>

      {/* Info de contacto */}
      <InfoContacto empresa={empresa} onSave={patchEmpresa} />

      {/* Próxima acción */}
      <ProximaAccion empresa={empresa} onSave={patchEmpresa} />

      {/* Observaciones */}
      <Observaciones empresa={empresa} onSave={patchEmpresa} />

      {/* Contactos */}
      <ContactosSection
        empresaId={empresa.id}
        contactos={contactos}
        setContactos={setContactos}
      />

      {/* Actividades */}
      <ActividadesSection
        empresaId={empresa.id}
        actividades={actividades}
        setActividades={setActividades}
      />
    </div>
  )
}

// ── Info de contacto ─────────────────────────────────────────────────────────

function InfoContacto({
  empresa,
  onSave,
}: {
  empresa: Empresa
  onSave: (data: Partial<Empresa>) => Promise<void>
}) {
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    telefono: empresa.telefono ?? '',
    email: empresa.email ?? '',
    direccion: empresa.direccion ?? '',
    web: empresa.web ?? '',
    sector: empresa.sector ?? '',
  })

  async function save() {
    setSaving(true)
    await onSave({
      telefono: form.telefono || null,
      email: form.email || null,
      direccion: form.direccion || null,
      web: form.web || null,
      sector: form.sector || null,
    })
    setSaving(false)
    setEditing(false)
  }

  return (
    <SectionCard
      title="Información de contacto"
      editing={editing}
      saving={saving}
      onEdit={() => setEditing(true)}
      onSave={save}
      onCancel={() => setEditing(false)}
    >
      {editing ? (
        <div className="space-y-3">
          {[
            { label: 'Teléfono', key: 'telefono', type: 'tel' },
            { label: 'Email', key: 'email', type: 'email' },
            { label: 'Dirección', key: 'direccion', type: 'text' },
            { label: 'Web', key: 'web', type: 'url' },
            { label: 'Sector', key: 'sector', type: 'text' },
          ].map(({ label, key, type }) => (
            <div key={key} className="grid grid-cols-3 gap-2 items-center">
              <label className="text-xs text-[#6B6358] uppercase tracking-wide">{label}</label>
              <input
                type={type}
                value={(form as Record<string, string>)[key]}
                onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                className="input col-span-2"
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          <InfoRow icon={<Phone size={14} />} value={empresa.telefono} href={`tel:${empresa.telefono}`} />
          <InfoRow icon={<Mail size={14} />} value={empresa.email} href={`mailto:${empresa.email}`} />
          <InfoRow icon={<MapPin size={14} />} value={empresa.direccion} />
          <InfoRow icon={<Globe size={14} />} value={empresa.web} href={empresa.web ?? undefined} external />
          {empresa.sector && (
            <p className="text-sm text-[#6B6358]">Sector: {empresa.sector}</p>
          )}
        </div>
      )}
    </SectionCard>
  )
}

function InfoRow({
  icon,
  value,
  href,
  external,
}: {
  icon: React.ReactNode
  value: string | null
  href?: string
  external?: boolean
}) {
  if (!value) return null
  return (
    <div className="flex items-center gap-2 text-sm text-[#6B6358]">
      <span className="shrink-0">{icon}</span>
      {href ? (
        <a
          href={href}
          target={external ? '_blank' : undefined}
          rel={external ? 'noopener noreferrer' : undefined}
          className="hover:text-[#1F1B16] underline underline-offset-2 transition-colors"
        >
          {value}
        </a>
      ) : (
        <span>{value}</span>
      )}
    </div>
  )
}

// ── Próxima acción ────────────────────────────────────────────────────────────

function ProximaAccion({
  empresa,
  onSave,
}: {
  empresa: Empresa
  onSave: (data: Partial<Empresa>) => Promise<void>
}) {
  const [saving, setSaving] = useState(false)
  const [accion, setAccion] = useState(empresa.proximaAccion ?? '')
  const [fecha, setFecha] = useState(empresa.fechaProximaAccion ?? '')

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    await onSave({
      proximaAccion: accion || null,
      fechaProximaAccion: fecha || null,
    })
    setSaving(false)
  }

  return (
    <div className="bg-white border border-[#E8E1D4] rounded-[10px] p-5 space-y-3">
      <h2 className="font-display text-base font-semibold text-[#1F1B16]">Próxima acción</h2>
      <form onSubmit={save} className="space-y-3">
        <input
          value={accion}
          onChange={(e) => setAccion(e.target.value)}
          className="input"
          placeholder="Descripción de la acción…"
        />
        <div className="flex items-center gap-3">
          <input
            type="date"
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
            className="input"
          />
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 bg-[#1F1B16] text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50 whitespace-nowrap hover:bg-[#1F1B16]/80 transition-colors"
          >
            {saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
            Guardar
          </button>
        </div>
      </form>
    </div>
  )
}

// ── Observaciones ─────────────────────────────────────────────────────────────

function Observaciones({
  empresa,
  onSave,
}: {
  empresa: Empresa
  onSave: (data: Partial<Empresa>) => Promise<void>
}) {
  const [notas, setNotas] = useState(empresa.notas ?? '')
  const [saving, setSaving] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  async function save(value: string) {
    setSaving(true)
    await onSave({ notas: value || null })
    setSaving(false)
  }

  function handleChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const val = e.target.value
    setNotas(val)
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => save(val), 1200)
  }

  async function handleBlur() {
    if (timerRef.current) clearTimeout(timerRef.current)
    await save(notas)
  }

  return (
    <div className="bg-white border border-[#E8E1D4] rounded-[10px] p-5 space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-base font-semibold text-[#1F1B16]">Observaciones</h2>
        {saving && <Loader2 size={14} className="animate-spin text-[#6B6358]" />}
      </div>
      <textarea
        value={notas}
        onChange={handleChange}
        onBlur={handleBlur}
        className="input min-h-[140px] resize-y"
        placeholder="Notas libres sobre la empresa…"
      />
    </div>
  )
}

// ── Contactos ─────────────────────────────────────────────────────────────────

function ContactosSection({
  empresaId,
  contactos,
  setContactos,
}: {
  empresaId: string
  contactos: Contacto[]
  setContactos: React.Dispatch<React.SetStateAction<Contacto[]>>
}) {
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  async function handleCreate(data: Omit<Contacto, 'id' | 'empresaId' | 'createdAt'>) {
    const res = await fetch(`/api/empresas/${empresaId}/contactos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    const c = await res.json()
    if (data.esPrincipal) {
      setContactos((prev) => prev.map((x) => ({ ...x, esPrincipal: false })).concat(c))
    } else {
      setContactos((prev) => [...prev, c])
    }
    setShowForm(false)
  }

  async function handleUpdate(id: string, data: Omit<Contacto, 'id' | 'empresaId' | 'createdAt'>) {
    const res = await fetch(`/api/empresas/${empresaId}/contactos/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    const c = await res.json()
    if (data.esPrincipal) {
      setContactos((prev) =>
        prev.map((x) => (x.id === id ? { ...c } : { ...x, esPrincipal: false })),
      )
    } else {
      setContactos((prev) => prev.map((x) => (x.id === id ? c : x)))
    }
    setEditingId(null)
  }

  async function handleDelete(id: string) {
    if (!confirm('¿Eliminar este contacto?')) return
    await fetch(`/api/empresas/${empresaId}/contactos/${id}`, { method: 'DELETE' })
    setContactos((prev) => prev.filter((c) => c.id !== id))
  }

  return (
    <div className="bg-white border border-[#E8E1D4] rounded-[10px] p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-base font-semibold text-[#1F1B16]">
          Contactos {contactos.length > 0 && <span className="text-[#6B6358] font-normal text-sm">({contactos.length})</span>}
        </h2>
        <button
          onClick={() => { setShowForm(true); setEditingId(null) }}
          className="inline-flex items-center gap-1.5 text-sm text-[#6B6358] hover:text-[#1F1B16] transition-colors"
        >
          <Plus size={16} />
          Añadir
        </button>
      </div>

      {showForm && (
        <ContactoForm
          onSave={handleCreate}
          onCancel={() => setShowForm(false)}
        />
      )}

      {contactos.length === 0 && !showForm && (
        <p className="text-sm text-[#6B6358]">No hay contactos registrados.</p>
      )}

      <div className="space-y-3">
        {contactos.map((c) =>
          editingId === c.id ? (
            <ContactoForm
              key={c.id}
              contacto={c}
              onSave={(data) => handleUpdate(c.id, data)}
              onCancel={() => setEditingId(null)}
            />
          ) : (
            <div key={c.id} className="flex items-start gap-3 p-3 border border-[#E8E1D4] rounded-lg">
              <div className="flex-1 min-w-0 space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm text-[#1F1B16]">{c.nombre}</span>
                  {c.esPrincipal && (
                    <span className="inline-flex items-center gap-0.5 text-xs text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-full">
                      <Star size={10} fill="currentColor" /> Principal
                    </span>
                  )}
                </div>
                {c.cargo && <p className="text-xs text-[#6B6358]">{c.cargo}</p>}
                <div className="flex flex-wrap gap-3 mt-1">
                  {c.telefono && (
                    <a href={`tel:${c.telefono}`} className="text-xs text-[#6B6358] hover:text-[#1F1B16]">
                      📞 {c.telefono}
                    </a>
                  )}
                  {c.email && (
                    <a href={`mailto:${c.email}`} className="text-xs text-[#6B6358] hover:text-[#1F1B16]">
                      ✉️ {c.email}
                    </a>
                  )}
                </div>
                {c.notas && <p className="text-xs text-[#6B6358] mt-1 italic">{c.notas}</p>}
              </div>
              <div className="flex gap-1 shrink-0">
                <button
                  onClick={() => setEditingId(c.id)}
                  className="p-1.5 rounded hover:bg-[#FAF7F2] text-[#6B6358] hover:text-[#1F1B16] transition-colors"
                >
                  <Pencil size={13} />
                </button>
                <button
                  onClick={() => handleDelete(c.id)}
                  className="p-1.5 rounded hover:bg-red-50 text-[#6B6358] hover:text-red-600 transition-colors"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ),
        )}
      </div>
    </div>
  )
}

function ContactoForm({
  contacto,
  onSave,
  onCancel,
}: {
  contacto?: Contacto
  onSave: (data: Omit<Contacto, 'id' | 'empresaId' | 'createdAt'>) => Promise<void>
  onCancel: () => void
}) {
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    nombre: contacto?.nombre ?? '',
    cargo: contacto?.cargo ?? '',
    telefono: contacto?.telefono ?? '',
    email: contacto?.email ?? '',
    esPrincipal: contacto?.esPrincipal ?? false,
    notas: contacto?.notas ?? '',
  })

  function set(field: string, value: unknown) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    await onSave({
      nombre: form.nombre,
      cargo: form.cargo || null,
      telefono: form.telefono || null,
      email: form.email || null,
      esPrincipal: form.esPrincipal,
      notas: form.notas || null,
    })
    setSaving(false)
  }

  return (
    <form onSubmit={handleSubmit} className="border border-[#E8E1D4] rounded-lg p-4 space-y-3 bg-[#FAF7F2]">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-[#6B6358] mb-1">Nombre *</label>
          <input required value={form.nombre} onChange={(e) => set('nombre', e.target.value)} className="input" />
        </div>
        <div>
          <label className="block text-xs text-[#6B6358] mb-1">Cargo</label>
          <input value={form.cargo} onChange={(e) => set('cargo', e.target.value)} className="input" />
        </div>
        <div>
          <label className="block text-xs text-[#6B6358] mb-1">Teléfono</label>
          <input value={form.telefono} onChange={(e) => set('telefono', e.target.value)} className="input" />
        </div>
        <div>
          <label className="block text-xs text-[#6B6358] mb-1">Email</label>
          <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} className="input" />
        </div>
      </div>
      <div>
        <label className="block text-xs text-[#6B6358] mb-1">Notas</label>
        <input value={form.notas} onChange={(e) => set('notas', e.target.value)} className="input" />
      </div>
      <label className="flex items-center gap-2 text-sm cursor-pointer">
        <input
          type="checkbox"
          checked={form.esPrincipal}
          onChange={(e) => set('esPrincipal', e.target.checked)}
          className="rounded border-[#E8E1D4]"
        />
        Contacto principal
      </label>
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 bg-[#1F1B16] text-white px-3 py-1.5 rounded-lg text-xs font-medium disabled:opacity-50"
        >
          {saving ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />}
          {contacto ? 'Guardar' : 'Añadir'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-3 py-1.5 rounded-lg text-xs font-medium border border-[#E8E1D4] text-[#6B6358] hover:bg-white transition-colors"
        >
          Cancelar
        </button>
      </div>
    </form>
  )
}

// ── Actividades ───────────────────────────────────────────────────────────────

function ActividadesSection({
  empresaId,
  actividades,
  setActividades,
}: {
  empresaId: string
  actividades: Actividad[]
  setActividades: React.Dispatch<React.SetStateAction<Actividad[]>>
}) {
  const [form, setForm] = useState({ tipo: 'llamada' as TipoActividad, descripcion: '', fecha: todayStr() })
  const [saving, setSaving] = useState(false)

  function setField(field: string, value: unknown) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    const res = await fetch(`/api/empresas/${empresaId}/actividades`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    const a = await res.json()
    setActividades((prev) => [a, ...prev])
    setForm({ tipo: 'llamada', descripcion: '', fecha: todayStr() })
    setSaving(false)
  }

  async function handleDelete(id: string) {
    if (!confirm('¿Eliminar esta entrada?')) return
    await fetch(`/api/empresas/${empresaId}/actividades/${id}`, { method: 'DELETE' })
    setActividades((prev) => prev.filter((a) => a.id !== id))
  }

  return (
    <div className="bg-white border border-[#E8E1D4] rounded-[10px] p-5 space-y-5">
      <h2 className="font-display text-base font-semibold text-[#1F1B16]">
        Historial de actividad
      </h2>

      {/* Quick add form */}
      <form onSubmit={handleAdd} className="border border-[#E8E1D4] rounded-lg p-4 space-y-3 bg-[#FAF7F2]">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-[#6B6358] mb-1">Tipo</label>
            <select
              value={form.tipo}
              onChange={(e) => setField('tipo', e.target.value)}
              className="input"
            >
              {TIPOS_ACTIVIDAD.map((t) => (
                <option key={t} value={t}>{TIPO_LABELS[t]}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-[#6B6358] mb-1">Fecha</label>
            <input
              type="date"
              value={form.fecha}
              onChange={(e) => setField('fecha', e.target.value)}
              className="input"
              required
            />
          </div>
        </div>
        <div>
          <label className="block text-xs text-[#6B6358] mb-1">Descripción *</label>
          <input
            required
            value={form.descripcion}
            onChange={(e) => setField('descripcion', e.target.value)}
            className="input"
            placeholder="Qué ocurrió o se acordó…"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 bg-[#1F1B16] text-white px-3 py-1.5 rounded-lg text-xs font-medium disabled:opacity-50"
        >
          {saving ? <Loader2 size={12} className="animate-spin" /> : <Plus size={12} />}
          Añadir entrada
        </button>
      </form>

      {/* History list */}
      {actividades.length === 0 ? (
        <p className="text-sm text-[#6B6358]">Sin actividad registrada todavía.</p>
      ) : (
        <div className="space-y-2">
          {actividades.map((a) => (
            <div key={a.id} className="flex gap-3 group">
              <div className="flex flex-col items-center">
                <div className="w-2 h-2 rounded-full bg-[#E8E1D4] mt-1.5 shrink-0" />
                <div className="w-px flex-1 bg-[#E8E1D4] mt-1" />
              </div>
              <div className="flex-1 min-w-0 pb-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-[#6B6358]">{TIPO_LABELS[a.tipo as TipoActividad]}</span>
                    <span className="text-xs text-[#6B6358]">·</span>
                    <span className="text-xs text-[#6B6358]">{formatDate(a.fecha)}</span>
                  </div>
                  <button
                    onClick={() => handleDelete(a.id)}
                    className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-50 text-[#6B6358] hover:text-red-600 transition-all"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
                <p className="text-sm text-[#1F1B16] mt-0.5">{a.descripcion}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Generic section card with edit/save ──────────────────────────────────────

function SectionCard({
  title,
  editing,
  saving,
  onEdit,
  onSave,
  onCancel,
  children,
}: {
  title: string
  editing: boolean
  saving: boolean
  onEdit: () => void
  onSave: () => void
  onCancel: () => void
  children: React.ReactNode
}) {
  return (
    <div className="bg-white border border-[#E8E1D4] rounded-[10px] p-5 space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-base font-semibold text-[#1F1B16]">{title}</h2>
        {editing ? (
          <div className="flex gap-2">
            <button
              onClick={onSave}
              disabled={saving}
              className="inline-flex items-center gap-1.5 bg-[#1F1B16] text-white px-3 py-1.5 rounded-lg text-xs font-medium disabled:opacity-50"
            >
              {saving ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />}
              Guardar
            </button>
            <button
              onClick={onCancel}
              className="p-1.5 rounded text-[#6B6358] hover:bg-[#FAF7F2] transition-colors"
            >
              <X size={14} />
            </button>
          </div>
        ) : (
          <button
            onClick={onEdit}
            className="p-1.5 rounded text-[#6B6358] hover:bg-[#FAF7F2] hover:text-[#1F1B16] transition-colors"
          >
            <Pencil size={14} />
          </button>
        )}
      </div>
      {children}
    </div>
  )
}
