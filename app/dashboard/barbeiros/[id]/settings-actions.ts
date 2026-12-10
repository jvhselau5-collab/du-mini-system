'use server'

import { createClient } from '../../../../lib/supabase/server'
import { revalidatePath } from 'next/cache'

async function requireAdmin() {
  const supabase = await createClient()

  const { data: { user } } =
    await supabase.auth.getUser()

  if (!user) {
    throw new Error('Sessão inválida.')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, active')
    .eq('id', user.id)
    .single()

  if (!profile?.active || profile.role !== 'admin') {
    throw new Error('Acesso não autorizado.')
  }

  return supabase
}

export async function saveHours(formData: FormData) {
  const supabase = await requireAdmin()

  const barberId = String(formData.get('barber_id') || '')

  const hours = []

  for (let day = 0; day < 7; day++) {
    for (let period = 0; period < 2; period++) {

      if (formData.get(`enabled_${day}_${period}`) !== 'on') {
        continue
      }

      const start = String(
        formData.get(`start_${day}_${period}`) || ''
      )

      const end = String(
        formData.get(`end_${day}_${period}`) || ''
      )

      if (
        !/^\d{2}:\d{2}$/.test(start) ||
        !/^\d{2}:\d{2}$/.test(end) ||
        start >= end
      ) {
        throw new Error('Confira os horários.')
      }

      hours.push({
        weekday: day,
        start_time: start,
        end_time: end
      })
    }
  }

  const { error } = await supabase.rpc(
    'save_barber_hours',
    {
      p_barber_id: barberId,
      p_hours: hours
    }
  )

  if (error) {
    throw new Error('Não foi possível salvar os horários.')
  }

  revalidatePath(`/dashboard/barbeiros/${barberId}`)
  revalidatePath('/dashboard/agenda')
}

export async function savePhoto(
  barberId: string,
  objectPath: string
) {
  const supabase = await requireAdmin()

  if (
    !objectPath.startsWith(`${barberId}/`) ||
    !/^[a-f0-9-]+\/[a-f0-9-]+\.(jpg|png|webp)$/i.test(objectPath)
  ) {
    throw new Error('Caminho da imagem inválido.')
  }

  const { data } = supabase.storage
    .from('barber-photos')
    .getPublicUrl(objectPath)

  const { error } = await supabase
    .from('barbers')
    .update({ photo_url: data.publicUrl })
    .eq('id', barberId)
    .select('id')
    .single()

  if (error) {
    throw new Error('Não foi possível salvar a foto.')
  }

  revalidatePath(`/dashboard/barbeiros/${barberId}`)
  revalidatePath('/dashboard/barbeiros')
}
