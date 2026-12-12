import { redirect } from 'next/navigation'
import { createClient } from '../../../lib/supabase/server'
import AgendaCalendar from '../../../components/dashboard/agenda-calendar'

export default async function AgendaPage() {
  const supabase = await createClient()

  const { data: { user } } =
    await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, active')
    .eq('id', user.id)
    .single()

  if (
    !profile?.active ||
    !['admin', 'cashier', 'barber'].includes(profile.role)
  ) {
    redirect('/dashboard')
  }

  const { data: barbers, error } = await supabase
    .from('barbers')
    .select('id, name, photo_url, calendar_color')
    .eq('active', true)
    .order('name')

  if (error) {
    return (
      <p className="text-red-400">
        Não foi possível carregar os barbeiros.
      </p>
    )
  }

  return (
    <AgendaCalendar
      barbers={barbers || []}
      role={profile.role}
    />
  )
}
