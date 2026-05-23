import type { EstadoEmpresa } from '@/types'

const config: Record<EstadoEmpresa, { label: string; bg: string; text: string }> = {
  prospecto:      { label: 'Prospecto',        bg: '#F3F4F6', text: '#374151' },
  contactado:     { label: 'Contactado',       bg: '#F3E8FF', text: '#7E22CE' },
  propuesta:      { label: 'Propuesta',        bg: '#DBEAFE', text: '#1D4ED8' },
  negociando:     { label: 'Negociando',       bg: '#FEF3C7', text: '#B45309' },
  cliente_activo: { label: 'Cliente activo',   bg: '#DCFCE7', text: '#15803D' },
  perdido:        { label: 'Perdido',          bg: '#FEE2E2', text: '#B91C1C' },
  pausado:        { label: 'Pausado',          bg: '#E0E7FF', text: '#4338CA' },
}

export default function StatusBadge({ estado }: { estado: EstadoEmpresa }) {
  const { label, bg, text } = config[estado] ?? config.prospecto
  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
      style={{ backgroundColor: bg, color: text }}
    >
      {label}
    </span>
  )
}
