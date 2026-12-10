import BarberHoursForm from '../../../../components/dashboard/barber-hours-form'
import BarberPhoto from '../../../../components/dashboard/barber-photo'
import Link from 'next/link'
import { redirect, notFound } from 'next/navigation'
import { createClient } from '../../../../lib/supabase/server'
import BarberServiceForm from '../../../../components/dashboard/barber-service-form'
import { ArrowLeft, UserRound, Scissors } from 'lucide-react'

export default async function BarberDetailsPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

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

  const [barberResult, servicesResult, configResult] =
    await Promise.all([

      supabase
        .from('barbers')
        .select('id, name, phone, active, calendar_color, photo_url')
        .eq('id', id)
        .maybeSingle(),

      supabase
        .from('services')
        .select('id, name, price, duration_minutes, active')
        .eq('active', true)
        .order('name'),

      supabase
        .from('barber_services')
        .select('*')
        .eq('barber_id', id)

    ])

  if (
    barberResult.error ||
    servicesResult.error ||
    configResult.error
  ) {
    return (
      <p className="text-red-400">
        Não foi possível carregar as configurações.
      </p>
    )
  }

  if (!barberResult.data) notFound()


  const hoursResult = await supabase
    .from('working_hours')
    .select('weekday, start_time, end_time, active')
    .eq('barber_id', id)
    .order('weekday')
    .order('start_time')

  if (hoursResult.error) {
    return (
      <p className="text-red-400">
        Não foi possível carregar os horários.
      </p>
    )
  }

  const hours = hoursResult.data || []

  const barber = barberResult.data
  const services = servicesResult.data || []
  const configurations = configResult.data || []

  return (
    <div className="space-y-6">

      <Link
        href="/dashboard/barbeiros"
        className="flex items-center gap-2 text-sm text-[#D4AF37]"
      >
        <ArrowLeft size={18} />
        Voltar para barbeiros
      </Link>

      <header className="flex items-center gap-5 rounded-2xl border border-neutral-800 bg-[#141414] p-6">

        <div
          className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-neutral-800"
          style={{ color: barber.calendar_color }}
        >
          <UserRound size={40} />
        </div>

        <div>
          <h2 className="text-3xl font-bold">
            {barber.name}
          </h2>

          <p className="mt-1 text-neutral-400">
            Configurações individuais
          </p>

          <p className={`mt-2 text-sm ${
            barber.active ? 'text-green-400' : 'text-red-400'
          }`}>
            {barber.active ? '● Ativo' : '● Inativo'}
          </p>
        </div>

      </header>

      <BarberPhoto
        barberId={barber.id}
        name={barber.name}
        photoUrl={barber.photo_url}
        color={barber.calendar_color}
      />

      <BarberHoursForm
        barberId={barber.id}
        hours={hours}
      />



      <section>

        <div className="mb-5 flex items-center gap-3">
          <Scissors className="text-[#D4AF37]" />
          <h3 className="text-xl font-bold">
            Serviços, preços e comissões
          </h3>
        </div>

        {services.length === 0 && (
          <div className="rounded-2xl border border-neutral-800 bg-[#141414] p-10 text-center">

            <p className="text-neutral-400">
              Nenhum serviço ativo cadastrado.
            </p>

            <Link
              href="/dashboard/servicos"
              className="mt-4 inline-block text-[#D4AF37]"
            >
              Cadastrar serviços
            </Link>

          </div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

          {services.map(service => (
            <BarberServiceForm
              key={service.id}
              barberId={barber.id}
              service={service}
              configuration={configurations.find(
                item => item.service_id === service.id
              )}
            />
          ))}

        </div>

      </section>

    </div>
  )
}
