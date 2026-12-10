import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '../../../lib/supabase/server'
import BarberForm from '../../../components/dashboard/barber-form'
import { toggleBarber } from './actions'
import { Users, UserCheck, UserRound, Phone } from 'lucide-react'

export default async function BarbersPage() {
  const supabase = await createClient()

  const { data: { user } } =
    await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, active')
    .eq('id', user.id)
    .single()

  if (!profile?.active || profile.role !== 'admin') {
    redirect('/dashboard')
  }

  const { data: barbers, error } = await supabase
    .from('barbers')
    .select('id, name, phone, calendar_color, active')
    .order('name')

  if (error) {
    return (
      <div className="rounded-xl border border-red-500/30 p-6 text-red-400">
        Não foi possível carregar os barbeiros.
      </div>
    )
  }

  const list = barbers || []
  const activeCount = list.filter(b => b.active).length

  return (
    <div className="space-y-6">

      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold">Barbeiros</h2>
          <p className="mt-2 text-neutral-400">
            Gerencie os profissionais da barbearia.
          </p>
        </div>

        <BarberForm />
      </header>

      <div className="grid grid-cols-2 gap-4">

        <div className="rounded-2xl border border-neutral-800 bg-[#141414] p-5">
          <Users className="text-[#D4AF37] mb-3" />
          <p className="text-sm text-neutral-400">
            Total de profissionais
          </p>
          <p className="mt-2 text-3xl font-bold">
            {list.length}
          </p>
        </div>

        <div className="rounded-2xl border border-neutral-800 bg-[#141414] p-5">
          <UserCheck className="text-green-400 mb-3" />
          <p className="text-sm text-neutral-400">
            Profissionais ativos
          </p>
          <p className="mt-2 text-3xl font-bold text-green-400">
            {activeCount}
          </p>
        </div>

      </div>

      {list.length === 0 && (
        <div className="rounded-2xl border border-neutral-800 bg-[#141414] p-10 text-center text-neutral-400">
          Nenhum barbeiro cadastrado.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">

        {list.map(barber => (
          <article
            key={barber.id}
            className="rounded-2xl border border-neutral-800 bg-[#141414] p-6"
          >

            <div className="flex items-center gap-4">

              <div
                className="flex h-16 w-16 items-center justify-center rounded-full bg-neutral-800"
                style={{ color: barber.calendar_color }}
              >
                <UserRound size={32} />
              </div>

              <div>
                <h3 className="text-xl font-bold">
                  {barber.name}
                </h3>

                <span className={`text-xs ${
                  barber.active
                    ? 'text-green-400'
                    : 'text-red-400'
                }`}>
                  {barber.active ? '● Ativo' : '● Inativo'}
                </span>
              </div>

            </div>

            <div className="my-5 space-y-3 border-y border-neutral-800 py-5">

              <div className="flex items-center gap-2 text-sm text-neutral-400">
                <Phone size={16} />
                {barber.phone || 'Telefone não cadastrado'}
              </div>

              <div className="flex items-center gap-2 text-sm text-neutral-400">
                <span
                  className="h-4 w-4 rounded-full"
                  style={{ backgroundColor: barber.calendar_color }}
                />
                Cor na agenda
              </div>

            </div>

            <div className="flex flex-wrap gap-2">

              <BarberForm barber={barber} />
              <Link
                href={`/dashboard/barbeiros/${barber.id}`}
                className="flex items-center justify-center rounded-xl bg-[#D4AF37] px-4 py-3 text-sm font-bold text-black"
              >
                Configurar
              </Link>


              <form action={toggleBarber}>
                <input
                  type="hidden"
                  name="id"
                  value={barber.id}
                />

                <input
                  type="hidden"
                  name="active"
                  value={String(!barber.active)}
                />

                <button className={`rounded-xl border border-neutral-700 px-4 py-3 text-sm ${
                  barber.active
                    ? 'text-red-400'
                    : 'text-green-400'
                }`}>
                  {barber.active ? 'Desativar' : 'Ativar'}
                </button>
              </form>

            </div>

          </article>
        ))}

      </div>

    </div>
  )
}
