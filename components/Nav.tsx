import Link from 'next/link'
import { LayoutDashboard, Building2 } from 'lucide-react'

export default function Nav() {
  return (
    <header className="border-b border-[#E8E1D4] bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-6 h-14">
        <span className="font-display text-lg font-semibold text-[#1F1B16] tracking-tight">
          CRM
        </span>
        <nav className="flex items-center gap-1">
          <NavLink href="/" icon={<LayoutDashboard size={16} />} label="Dashboard" />
          <NavLink href="/empresas" icon={<Building2 size={16} />} label="Clientes" />
        </nav>
      </div>
    </header>
  )
}

function NavLink({
  href,
  icon,
  label,
}: {
  href: string
  icon: React.ReactNode
  label: string
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-[#6B6358] hover:text-[#1F1B16] hover:bg-[#FAF7F2] transition-colors"
    >
      {icon}
      {label}
    </Link>
  )
}
