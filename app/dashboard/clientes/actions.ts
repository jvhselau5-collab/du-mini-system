'use server'

import { createClient } from '../../../lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

async function requireStaff() {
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
    throw new Error('Acesso não autorizado.')
  }

  return supabase
}

export async function saveCustomer(formData: FormData) {
  const supabase = await requireStaff()

  const id = String(formData.get('id') || '')
  const name = String(formData.get('name') || '').trim()

  let phone = String(
    formData.get('phone') || ''
  ).replace(/\D/g, '')

  if (
    phone.startsWith('55') &&
    [12, 13].includes(phone.length)
  ) {
    phone = phone.slice(2)
  }

  const birth_date =
    String(formData.get('birth_date') || '') || null

  const notes =
    String(formData.get('notes') || '').trim() || null

  const credit_enabled =
    formData.get('credit_enabled') === 'on'

  const credit_limit = credit_enabled
    ? Number(formData.get('credit_limit') || 0)
    : 0

  if (
    name.length < 2 ||
    name.length > 150 ||
    ![10, 11].includes(phone.length) ||
    !Number.isFinite(credit_limit) ||
    credit_limit < 0 ||
    credit_limit > 9999999999.99 ||
    (notes && notes.length > 2000)
  ) {
    throw new Error('Confira os dados do cliente.')
  }

  const values = {
    name,
    phone,
    birth_date,
    notes,
    credit_enabled,
    credit_limit
  }

  const query = id
    ? supabase
        .from('customers')
        .update(values)
        .eq('id', id)
    : supabase
        .from('customers')
        .insert({
          ...values,
          active: true
        })

  const { error } = await query
    .select('id')
    .single()

  if (error) {
    if (error.code === '23505') {
      throw new Error('Telefone já cadastrado.')
    }

    throw new Error('Não foi possível salvar o cliente.')
  }

  revalidatePath('/dashboard/clientes')
}

export async function toggleCustomer(formData: FormData) {
  const supabase = await requireStaff()

  const id = String(formData.get('id') || '')
  const active = formData.get('active') === 'true'

  const { error } = await supabase
    .from('customers')
    .update({ active })
    .eq('id', id)
    .select('id')
    .single()

  if (error) {
    throw new Error('Não foi possível alterar o cliente.')
  }

  revalidatePath('/dashboard/clientes')
}
