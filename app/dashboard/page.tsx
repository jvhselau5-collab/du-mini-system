import BrandLogo from '../../components/brand-logo'
import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { createClient } from '../../lib/supabase/server'
import { ShieldCheck, LogOut } from 'lucide-react'

async function DashboardContent() {
  const supabase = await createClient()

  const { data: { user }, error } =
    await supabase.auth.getUser()

  if (error || !user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, role, active')
    .eq('id', user.id)
    .single()

  if (
    !profile ||
    !profile.active ||
    !['admin', 'cashier', 'barber'].includes(profile.role)
  ) {
    redirect('/login')
  }

  const roles: Record<string, string> = {
    admin: 'Administrador',
    cashier: 'Recepção / Caixa',
    barber: 'Barbeiro'
  }

  async function logout() {
    'use server'

    const supabase = await createClient()
    const { error } = await supabase.auth.signOut()

    if (error) {
      throw new Error('Não foi possível encerrar a sessão.')
    }

    redirect('/login')
  }

  return (
    <main className="min-h-screen bg-[#080808] text-white p-6">

      <header className="flex items-center justify-between border-b border-neutral-800 pb-5">

        <div className="flex items-center gap-3">
          <BrandLogo size={48} />

          <div>
            <h1 className="font-black text-[#D4AF37] text-xl">
              DU MINI SYSTEM
            </h1>
            <p className="text-neutral-500 text-xs">
              Painel de gerenciamento
            </p>
          </div>
        </div>

        <form action={logout}>
          <button className="flex items-center gap-2 text-neutral-400 hover:text-white">
            <LogOut size={18} />
            Sair
          </button>
        </form>

      </header>

      <section className="mt-10 max-w-2xl">

        <h2 className="text-3xl font-bold">
          Olá, {profile.full_name}!
        </h2>

        <p className="text-neutral-400 mt-2">
          Bem-vindo ao Du Mini System.
        </p>

        <div className="mt-6 bg-[#141414] border border-[#D4AF37]/20 rounded-2xl p-6">

          <ShieldCheck className="text-[#D4AF37] mb-3" size={32} />

          <p className="text-neutral-400 text-sm">
            Seu nível de acesso
          </p>

          <h3 className="text-[#D4AF37] text-xl font-bold mt-1">
            {roles[profile.role]}
          </h3>

          <p className="text-green-400 text-sm mt-4">
            Autenticação realizada com sucesso.
          </p>

        </div>

      </section>

    </main>
  )
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-black text-white p-6">Carregando...</div>}>
      <DashboardContent />
    </Suspense>
  )
}
