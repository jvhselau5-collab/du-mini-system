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

export async function saveService(formData: FormData) {
  const supabase = await requireAdmin()

  const id = String(formData.get('id') || '')
  const name = String(formData.get('name') || '').trim()
  const category_id = String(formData.get('category_id') || '')
  const description = String(formData.get('description') || '').trim()
  const priceText = String(formData.get('price') || '').trim()
  const price = Number(priceText)
  const duration_minutes = Number(formData.get('duration_minutes'))

  if (
    !name ||
    !category_id ||
    !priceText ||
    !Number.isFinite(price) ||
    price < 0 ||
    !Number.isInteger(duration_minutes) ||
    duration_minutes <= 0
  ) {
    throw new Error('Dados do serviço inválidos.')
  }

  const { data: category } = await supabase
    .from('categories')
    .select('id')
    .eq('id', category_id)
    .eq('type', 'service')
    .eq('active', true)
    .single()

  if (!category) {
    throw new Error('Categoria inválida.')
  }

  const values = {
    name,
    category_id,
    description: description || null,
    price,
    duration_minutes
  }

  const query = id
    ? supabase.from('services').update(values).eq('id', id)
    : supabase.from('services').insert({
        ...values,
        active: true
      })

  const { error } = await query.select('id').single()

  if (error) {
    throw new Error('Não foi possível salvar o serviço.')
  }

  revalidatePath('/dashboard/servicos')
}

export async function toggleService(formData: FormData) {
  const supabase = await requireAdmin()

  const id = String(formData.get('id') || '')
  const active = formData.get('active') === 'true'

  const { error } = await supabase
    .from('services')
    .update({ active })
    .eq('id', id)
    .select('id')
    .single()

  if (error) {
    throw new Error('Não foi possível alterar o serviço.')
  }

  revalidatePath('/dashboard/servicos')
}
