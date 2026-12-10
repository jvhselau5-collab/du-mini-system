
import { redirect } from 'next/navigation'
import { createClient } from '../../../lib/supabase/server'
import { Construction } from 'lucide-react'

export default async function ModulePage() {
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
    !["admin","cashier","barber"].includes(profile.role)
  ) redirect('/dashboard')

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold">Notificações</h2>

      <div className="bg-[#141414] border border-neutral-800 rounded-2xl p-12 text-center">

        <Construction
          size={42}
          className="mx-auto text-[#D4AF37] mb-4"
        />

        <h3 className="text-xl font-bold">
          Módulo em desenvolvimento
        </h3>

        <p className="text-neutral-400 mt-2">
          Este módulo será implementado nas próximas etapas.
        </p>

      </div>
    </div>
  )
}
