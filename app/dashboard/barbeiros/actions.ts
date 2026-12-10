'use server'

import { createClient } from '../../../lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

async function requireAdmin() {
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

  return supabase
}

export async function saveBarber(formData: FormData) {
  const supabase = await requireAdmin()

  const id = String(formData.get('id') || '')
  const name = String(formData.get('name') || '').trim()
  const phone = String(formData.get('phone') || '').trim()
  const color = String(
    formData.get('calendar_color') || '#D4AF37'
  )

  if (!name || name.length > 100) {
    throw new Error('Informe um nome válido.')
  }

  if (!/^#[0-9a-fA-F]{6}$/.test(color)) {
    throw new Error('Cor inválida.')
  }

  const values = {
    name,
    phone: phone || null,
    calendar_color: color
  }

  const query = id
    ? supabase.from('barbers').update(values).eq('id', id)
    : supabase.from('barbers').insert({
        ...values,
        active: true
      })

  const { error } = await query.select('id').single()

  if (error) {
    throw new Error('Não foi possível salvar o barbeiro.')
  }

  revalidatePath('/dashboard/barbeiros')
  redirect('/dashboard/barbeiros')
}

export async function toggleBarber(formData: FormData) {
  const supabase = await requireAdmin()

  const id = String(formData.get('id') || '')
  const active = formData.get('active') === 'true'

  const { error } = await supabase
    .from('barbers')
    .update({ active })
    .eq('id', id)
    .select('id')
    .single()

  if (error) {
    throw new Error('Não foi possível alterar a situação.')
  }

  revalidatePath('/dashboard/barbeiros')
}
