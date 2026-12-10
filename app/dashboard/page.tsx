import { redirect } from 'next/navigation'
import { createClient } from '../../lib/supabase/server'
import {
  Wallet,
  CalendarDays,
  Scissors,
  HandCoins,
  Clock,
  ShieldCheck
} from 'lucide-react'

export default async function DashboardPage() {
  const supabase = await createClient()

  const { data: { user } } =
    await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, role, active')
    .eq('id', user.id)
    .single()

  if (
    !profile?.active ||
    !['admin', 'cashier', 'barber'].includes(profile.role)
  ) redirect('/login')

  const cards = [
    {
      title: 'Faturamento de hoje',
      value: '—',
      icon: Wallet,
      roles: ['admin', 'cashier']
    },
    {
      title: profile.role === 'barber'
        ? 'Meus agendamentos'
        : 'Agendamentos de hoje',
      value: '—',
      icon: CalendarDays,
      roles: ['admin', 'cashier', 'barber']
    },
    {
      title: profile.role === 'barber'
        ? 'Meus cortes'
        : 'Cortes realizados',
      value: '—',
      icon: Scissors,
      roles: ['admin', 'cashier', 'barber']
    },
    {
      title: profile.role === 'barber'
        ? 'Minhas comissões'
        : 'Comissões geradas',
      value: '—',
      icon: HandCoins,
      roles: ['admin', 'barber']
    }
  ].filter(card => card.roles.includes(profile.role))

  const today = new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'full',
    timeZone: 'America/Sao_Paulo'
  }).format(new Date())

  return (
    <div className="space-y-8">

      <section>
        <p className="text-sm text-[#D4AF37] capitalize">
          {today}
        </p>

        <h2 className="text-2xl lg:text-3xl font-bold mt-2">
          Olá, {profile.full_name.split(' ')[0]}!
        </h2>

        <p className="text-neutral-400 mt-2">
          Acompanhe as atividades da barbearia.
        </p>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

        {cards.map(card => {
          const Icon = card.icon

          return (
            <div
              key={card.title}
              className="bg-[#141414] border border-neutral-800 rounded-2xl p-5"
            >
              <div className="w-11 h-11 rounded-xl bg-[#D4AF37]/10 flex items-center justify-center mb-5">
                <Icon size={22} className="text-[#D4AF37]" />
              </div>

              <p className="text-sm text-neutral-400">
                {card.title}
              </p>

              <h3 className="text-2xl font-bold mt-2">
                {card.value}
              </h3>

              <p className="text-xs text-neutral-500 mt-3">
                Aguardando integração
              </p>
            </div>
          )
        })}

      </section>

      <section className="grid grid-cols-1 xl:grid-cols-2 gap-5">

        <div className="bg-[#141414] border border-neutral-800 rounded-2xl p-6">

          <div className="flex items-center gap-3">
            <CalendarDays className="text-[#D4AF37]" />
            <h3 className="font-bold">
              Próximos agendamentos
            </h3>
          </div>

          <div className="py-12 text-center text-neutral-500">
            <Clock className="mx-auto mb-3" size={32} />
            <p className="text-sm">
              Aguardando integração com a agenda.
            </p>
          </div>

        </div>

        <div className="bg-[#141414] border border-neutral-800 rounded-2xl p-6">

          <div className="flex items-center gap-3">
            <Scissors className="text-[#D4AF37]" />
            <h3 className="font-bold">
              {profile.role === 'barber'
                ? 'Meu desempenho'
                : 'Equipe de barbeiros'}
            </h3>
          </div>

          <div className="py-12 text-center text-neutral-500">
            <p className="text-sm">
              Aguardando integração com os dados.
            </p>
          </div>

        </div>

      </section>

      <div className="flex items-center gap-2 text-xs text-neutral-500">
        <ShieldCheck size={16} className="text-green-500" />
        Sessão autenticada
      </div>

    </div>
  )
}
