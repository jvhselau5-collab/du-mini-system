'use server'

import { createClient } from '../../../../lib/supabase/server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

export async function saveBarberService(formData: FormData) {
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
    throw new Error('Acesso não autorizado.')
  }

  const barber_id = String(formData.get('barber_id') || '')
  const service_id = String(formData.get('service_id') || '')

  const priceText = String(
    formData.get('custom_price') || ''
  ).trim()

  const custom_price =
    priceText === '' ? null : Number(priceText)

  const commission_type = String(
    formData.get('commission_type') || ''
  )

  const commissionText = String(
    formData.get('commission_value') || ''
  ).trim()

  const commission_value = Number(commissionText)

  const active = formData.get('active') === 'on'

  if (
    !barber_id ||
    !service_id ||
    !commissionText ||
    !['fixed', 'percentage'].includes(commission_type) ||
    !Number.isFinite(commission_value) ||
    commission_value < 0 ||
    (commission_type === 'percentage' && commission_value > 100) ||
    (custom_price !== null &&
      (!Number.isFinite(custom_price) || custom_price < 0))
  ) {
    throw new Error('Confira os valores informados.')
  }

  const [barberResult, serviceResult] = await Promise.all([
    supabase
      .from('barbers')
      .select('id, active')
      .eq('id', barber_id)
      .single(),

    supabase
      .from('services')
      .select('id, price, active')
      .eq('id', service_id)
      .single()
  ])

  if (
    barberResult.error ||
    serviceResult.error ||
    !barberResult.data ||
    !serviceResult.data
  ) {
    throw new Error('Barbeiro ou serviço inválido.')
  }

  if (
    active &&
    (!barberResult.data.active || !serviceResult.data.active)
  ) {
    throw new Error('O barbeiro e o serviço precisam estar ativos.')
  }

  const finalPrice =
    custom_price ?? Number(serviceResult.data.price)

  if (
    commission_type === 'fixed' &&
    commission_value > finalPrice
  ) {
    throw new Error('A comissão não pode superar o preço do serviço.')
  }

  const { error } = await supabase
    .from('barber_services')
    .upsert({
      barber_id,
      service_id,
      custom_price,
      commission_type,
      commission_value,
      active
    }, {
      onConflict: 'barber_id,service_id'
    })

  if (error) {
    throw new Error('Não foi possível salvar a configuração.')
  }

  revalidatePath(`/dashboard/barbeiros/${barber_id}`)
  revalidatePath('/dashboard/barbeiros')
}
