import { Zap, Sun, Radio } from 'lucide-react'
import type { Servicio } from '@/types'

const config: Record<Servicio, { label: string; icon: React.ReactNode; bg: string; text: string }> = {
  O3energy: {
    label: 'O3energy',
    icon: <Zap size={12} />,
    bg: '#EEF2FF',
    text: '#1E3A8A',
  },
  emsolar: {
    label: 'emsolar',
    icon: <Sun size={12} />,
    bg: '#FEF3C7',
    text: '#B45309',
  },
  Onetelecom: {
    label: 'Onetelecom',
    icon: <Radio size={12} />,
    bg: '#FFEDD5',
    text: '#C2410C',
  },
}

export default function ServiceBadge({ servicio }: { servicio: Servicio }) {
  const { label, icon, bg, text } = config[servicio]
  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium"
      style={{ backgroundColor: bg, color: text }}
    >
      {icon}
      {label}
    </span>
  )
}
