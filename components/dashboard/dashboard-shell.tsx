'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import BrandLogo from '../brand-logo'

import {
  LayoutDashboard,
  CalendarDays,
  Scissors,
  Users,
  Wallet,
  Package,
  Truck,
  HandCoins,
  ChartNoAxesCombined,
  FileText,
  Settings,
  Bell,
  Menu,
  X,
  LogOut,
  ChevronLeft,
  ChevronRight,
  CircleUserRound,
  ClipboardList
} from 'lucide-react'

const navigation = [
  { name: 'Visão geral', href: '/dashboard', icon: LayoutDashboard, roles: ['admin', 'cashier', 'barber'] },
  { name: 'Agenda', href: '/dashboard/agenda', icon: CalendarDays, roles: ['admin', 'cashier', 'barber'] },
  { name: 'Barbeiros', href: '/dashboard/barbeiros', icon: Scissors, roles: ['admin'] },
  { name: 'Clientes', href: '/dashboard/clientes', icon: Users, roles: ['admin', 'cashier'] },
  { name: 'Serviços', href: '/dashboard/servicos', icon: ClipboardList, roles: ['admin'] },
  { name: 'Caixa', href: '/dashboard/caixa', icon: Wallet, roles: ['admin', 'cashier'] },
  { name: 'Estoque', href: '/dashboard/estoque', icon: Package, roles: ['admin', 'cashier'] },
  { name: 'Fornecedores', href: '/dashboard/fornecedores', icon: Truck, roles: ['admin'] },
  { name: 'Comissões', href: '/dashboard/comissoes', icon: HandCoins, roles: ['admin', 'barber'] },
  { name: 'Financeiro', href: '/dashboard/financeiro', icon: ChartNoAxesCombined, roles: ['admin'] },
  { name: 'Relatórios', href: '/dashboard/relatorios', icon: FileText, roles: ['admin'] },
  { name: 'Notificações', href: '/dashboard/notificacoes', icon: Bell, roles: ['admin', 'cashier', 'barber'] },
  { name: 'Configurações', href: '/dashboard/configuracoes', icon: Settings, roles: ['admin'] },
]

const roleNames: Record<string, string> = {
  admin: 'Administrador',
  cashier: 'Recepção / Caixa',
  barber: 'Barbeiro'
}

export default function DashboardShell({
  children,
  profile,
  logout
}: {
  children: React.ReactNode
  profile: { full_name: string; role: string }
  logout: () => Promise<void>
}) {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const items = navigation.filter(
    item => item.roles.includes(profile.role)
  )

  const currentPage = items.find(
    item => item.href === pathname
  )?.name || 'Painel'

  return (
    <div className="min-h-screen bg-[#080808] text-white">

      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/70 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside className={`
        fixed left-0 top-0 bottom-0 z-50
        flex flex-col bg-[#111111]
        border-r border-neutral-800
        transition-all duration-300
        ${collapsed ? 'lg:w-20' : 'lg:w-64'}
        w-64
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0
      `}>

        <div className="relative flex flex-col items-center justify-center py-6 border-b border-neutral-800">

          <BrandLogo size={collapsed ? 48 : 85} />

          {!collapsed && (
            <p className="mt-3 text-xs tracking-widest text-[#D4AF37] font-bold">
              DU MINI SYSTEM
            </p>
          )}

          <button
            onClick={() => setMobileOpen(false)}
            aria-label="Fechar menu"
            className="absolute right-3 top-3 lg:hidden"
          >
            <X size={20} />
          </button>

        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">

          {items.map(item => {
            const Icon = item.icon
            const active = pathname === item.href

            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.name}
                onClick={() => setMobileOpen(false)}
                className={`
                  flex items-center gap-3
                  rounded-xl px-3 py-3
                  text-sm transition-colors
                  ${active
                    ? 'bg-[#D4AF37]/15 text-[#D4AF37]'
                    : 'text-neutral-400 hover:bg-neutral-800 hover:text-white'}
                  ${collapsed ? 'lg:justify-center' : ''}
                `}
              >
                <Icon size={20} className="shrink-0" />
                <span className={collapsed ? 'lg:hidden' : ''}>
                  {item.name}
                </span>
              </Link>
            )
          })}

        </nav>

        <div className="border-t border-neutral-800 p-4">

          <form action={logout}>
            <button
              title="Sair"
              className="flex items-center justify-center gap-3 w-full rounded-xl py-3 text-neutral-400 hover:bg-red-500/10 hover:text-red-400"
            >
              <LogOut size={20} />
              <span className={collapsed ? 'lg:hidden' : ''}>
                Sair do sistema
              </span>
            </button>
          </form>

          {!collapsed && (
            <p className="text-center text-[10px] text-neutral-500 mt-4">
              Desenvolvido por
              <span className="text-[#D4AF37]"> JV Systems</span>
            </p>
          )}

        </div>

      </aside>

      <div className={`
        transition-all duration-300
        ${collapsed ? 'lg:ml-20' : 'lg:ml-64'}
      `}>

        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 bg-[#111111] border-b border-neutral-800 px-4 lg:px-6 h-20">

          <div className="flex items-center gap-4">

            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Abrir menu"
              className="lg:hidden text-[#D4AF37]"
            >
              <Menu size={24} />
            </button>

            <button
              onClick={() => setCollapsed(!collapsed)}
              aria-label="Recolher ou expandir menu"
              className="hidden lg:block text-neutral-400 hover:text-[#D4AF37]"
            >
              {collapsed
                ? <ChevronRight size={22} />
                : <ChevronLeft size={22} />}
            </button>

            <h1 className="text-base lg:text-xl font-bold">
              {currentPage}
            </h1>

          </div>

          <div className="flex items-center gap-4">

            <Link
              href="/dashboard/notificacoes"
              aria-label="Notificações"
              className="text-neutral-400 hover:text-[#D4AF37]"
            >
              <Bell size={22} />
            </Link>

            <div className="h-8 w-px bg-neutral-800" />

            <CircleUserRound
              size={30}
              className="text-[#D4AF37]"
            />

            <div className="hidden sm:block">
              <p className="text-sm font-semibold">
                {profile.full_name}
              </p>
              <p className="text-xs text-[#D4AF37]">
                {roleNames[profile.role]}
              </p>
            </div>

          </div>

        </header>

        <main className="p-4 lg:p-8">
          {children}
        </main>

      </div>

    </div>
  )
}
