import { redirect } from 'next/navigation'
import { createClient } from '../../../lib/supabase/server'
import CustomerForm from '../../../components/dashboard/customer-form'
import CustomerList from '../../../components/dashboard/customer-list'
import { Users, UserCheck, Wallet, UserX } from 'lucide-react'

export default async function CustomersPage() {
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
    !['admin', 'cashier'].includes(profile.role)
  ) {
    redirect('/dashboard')
  }

  const { data, error } = await supabase
    .from('customers')
    .select('id, name, phone, birth_date, notes, active, credit_enabled, credit_limit')
    .order('name')

  if (error) {
    return (
      <p className="text-red-400">
        Não foi possível carregar os clientes.
      </p>
    )
  }

  const customers = data || []

  const stats = [
    {
      label: 'Total de clientes',
      value: customers.length,
      icon: Users,
      color: 'text-white'
    },
    {
      label: 'Clientes ativos',
      value: customers.filter(c => c.active).length,
      icon: UserCheck,
      color: 'text-green-400'
    },
    {
      label: 'Crédito liberado',
      value: customers.filter(c =>
        c.active && c.credit_enabled
      ).length,
      icon: Wallet,
      color: 'text-[#D4AF37]'
    },
    {
      label: 'Clientes inativos',
      value: customers.filter(c => !c.active).length,
      icon: UserX,
      color: 'text-red-400'
    }
  ]

  return (
    <div className="space-y-6">

      <header className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h2 className="text-3xl font-bold">
            Clientes
          </h2>

          <p className="mt-2 text-neutral-400">
            Gerencie os clientes da Barbearia Du Mini.
          </p>
        </div>

        <CustomerForm />

      </header>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">

        {stats.map(stat => (
          <div
            key={stat.label}
            className="rounded-2xl border border-neutral-800 bg-[#141414] p-5"
          >

            <stat.icon
              size={24}
              className={stat.color}
            />

            <p className="mt-3 text-sm text-neutral-400">
              {stat.label}
            </p>

            <p className={`mt-2 text-3xl font-bold ${stat.color}`}>
              {stat.value}
            </p>

          </div>
        ))}

      </div>

      <CustomerList customers={customers} />

    </div>
  )
}
