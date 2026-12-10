import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { createClient } from '../../lib/supabase/server'
import DashboardShell from '../../components/dashboard/dashboard-shell'

async function ProtectedLayout({
  children
}: {
  children: React.ReactNode
}) {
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
    <DashboardShell profile={profile} logout={logout}>
      {children}
    </DashboardShell>
  )
}

export default function DashboardLayout({
  children
}: {
  children: React.ReactNode
}) {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#080808] text-white flex items-center justify-center">
        Carregando sistema...
      </div>
    }>
      <ProtectedLayout>
        {children}
      </ProtectedLayout>
    </Suspense>
  )
}
