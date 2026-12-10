import { redirect } from 'next/navigation'
import { createClient } from '../../../lib/supabase/server'
import ServiceForm from '../../../components/dashboard/service-form'
import { toggleService } from './actions'
import { Scissors, Clock, Wallet } from 'lucide-react'

export default async function ServicesPage() {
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

  const [servicesResult, categoriesResult] = await Promise.all([
    supabase
      .from('services')
      .select('*')
      .order('name'),

    supabase
      .from('categories')
      .select('id, name')
      .eq('type', 'service')
      .eq('active', true)
      .order('name')
  ])

  if (servicesResult.error || categoriesResult.error) {
    return (
      <div className="rounded-xl border border-red-500/30 p-6 text-red-400">
        Não foi possível carregar os serviços.
      </div>
    )
  }

  const services = servicesResult.data || []
  const categories = categoriesResult.data || []

  const money = (value: number) =>
    Number(value).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    })

  return (
    <div className="space-y-6">

      <header className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h2 className="text-3xl font-bold">Serviços</h2>
          <p className="mt-2 text-neutral-400">
            Gerencie os serviços oferecidos pela barbearia.
          </p>
        </div>

        <ServiceForm categories={categories} />

      </header>

      <div className="grid grid-cols-2 gap-4">

        <div className="rounded-2xl border border-neutral-800 bg-[#141414] p-5">
          <p className="text-sm text-neutral-400">
            Total de serviços
          </p>
          <p className="mt-2 text-3xl font-bold">
            {services.length}
          </p>
        </div>

        <div className="rounded-2xl border border-neutral-800 bg-[#141414] p-5">
          <p className="text-sm text-neutral-400">
            Serviços ativos
          </p>
          <p className="mt-2 text-3xl font-bold text-green-400">
            {services.filter(s => s.active).length}
          </p>
        </div>

      </div>

      {services.length === 0 && (
        <div className="rounded-2xl border border-neutral-800 bg-[#141414] p-12 text-center">
          <Scissors
            size={40}
            className="mx-auto mb-4 text-[#D4AF37]"
          />
          <h3 className="font-bold">
            Nenhum serviço cadastrado
          </h3>
          <p className="mt-2 text-sm text-neutral-400">
            Clique em Novo serviço para começar.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">

        {services.map(service => (
          <article
            key={service.id}
            className="rounded-2xl border border-neutral-800 bg-[#141414] p-6"
          >

            <div className="flex items-center gap-4">

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#D4AF37]/10">
                <Scissors className="text-[#D4AF37]" />
              </div>

              <div>
                <h3 className="font-bold text-lg">
                  {service.name}
                </h3>
                <p className="text-xs text-neutral-400">
                  {categories.find(c => c.id === service.category_id)?.name || 'Categoria indisponível'}
                </p>
              </div>

            </div>

            <div className="my-5 space-y-3 border-y border-neutral-800 py-5">

              <div className="flex items-center gap-3">
                <Wallet size={18} className="text-[#D4AF37]" />
                <span className="text-xl font-bold">
                  {money(service.price)}
                </span>
              </div>

              <div className="flex items-center gap-3 text-sm text-neutral-400">
                <Clock size={18} />
                {service.duration_minutes} minutos
              </div>

              <p className={`text-sm ${
                service.active
                  ? 'text-green-400'
                  : 'text-red-400'
              }`}>
                {service.active ? '● Ativo' : '● Inativo'}
              </p>

            </div>

            <div className="flex flex-wrap gap-2">

              <ServiceForm
                categories={categories}
                service={service}
              />

              <form action={toggleService}>
                <input type="hidden" name="id" value={service.id} />
                <input
                  type="hidden"
                  name="active"
                  value={String(!service.active)}
                />

                <button className={`rounded-xl border border-neutral-700 px-4 py-3 text-sm ${
                  service.active
                    ? 'text-red-400'
                    : 'text-green-400'
                }`}>
                  {service.active ? 'Desativar' : 'Ativar'}
                </button>
              </form>

            </div>

          </article>
        ))}

      </div>

    </div>
  )
}
