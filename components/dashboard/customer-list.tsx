'use client'

import { useState } from 'react'
import { Search, UserRound, MessageCircle } from 'lucide-react'
import CustomerForm, { type Customer } from './customer-form'
import { toggleCustomer } from '../../app/dashboard/clientes/actions'

export default function CustomerList({
  customers
}: {
  customers: Customer[]
}) {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

  const normalize = (value: string) =>
    value.normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()

  const filtered = customers.filter(customer => {
    const term = normalize(search.trim())
    const digits = search.replace(/\D/g, '')

    const matchesSearch =
      normalize(customer.name).includes(term) ||
      (digits.length > 0 &&
        customer.phone.replace(/\D/g, '').includes(digits))

    const matchesFilter =
      filter === 'all' ||
      (filter === 'active' && customer.active) ||
      (filter === 'inactive' && !customer.active) ||
      (filter === 'credit' && customer.credit_enabled)

    return matchesSearch && matchesFilter
  })

  const money = (value: number) =>
    Number(value).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    })

  return (
    <div className="space-y-5">

      <div className="flex flex-col gap-3 md:flex-row">

        <div className="flex flex-1 items-center gap-3 rounded-xl border border-neutral-800 bg-[#141414] px-4">

          <Search size={20} className="text-neutral-500" />

          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Pesquisar nome ou telefone..."
            className="w-full bg-transparent py-4 outline-none"
          />

        </div>

        <select
          value={filter}
          onChange={e => setFilter(e.target.value)}
          className="rounded-xl border border-neutral-800 bg-[#141414] px-4 py-3"
        >
          <option value="all">Todos os clientes</option>
          <option value="active">Ativos</option>
          <option value="inactive">Inativos</option>
          <option value="credit">Crédito liberado</option>
        </select>

      </div>

      <p className="text-sm text-neutral-500">
        {filtered.length} cliente(s) encontrado(s)
      </p>

      {filtered.length === 0 && (
        <div className="rounded-2xl border border-neutral-800 bg-[#141414] p-12 text-center">

          <UserRound
            size={40}
            className="mx-auto mb-4 text-[#D4AF37]"
          />

          <p>Nenhum cliente encontrado.</p>

        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">

        {filtered.map(customer => (
          <article
            key={customer.id}
            className="rounded-2xl border border-neutral-800 bg-[#141414] p-5"
          >

            <div className="flex items-center gap-4">

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#D4AF37]/10">
                <UserRound className="text-[#D4AF37]" />
              </div>

              <div className="flex-1">
                <h3 className="font-bold">{customer.name}</h3>

                <p className="text-sm text-neutral-400">
                  {customer.phone}
                </p>
              </div>

              <span className={`text-xs ${
                customer.active
                  ? 'text-green-400'
                  : 'text-red-400'
              }`}>
                {customer.active ? '● Ativo' : '● Inativo'}
              </span>

            </div>

            <div className="my-4 rounded-xl bg-[#080808] p-4">

              <p className="text-xs text-neutral-400">
                Compras Na conta
              </p>

              <p className={`mt-1 font-bold ${
                customer.credit_enabled
                  ? 'text-[#D4AF37]'
                  : 'text-neutral-500'
              }`}>
                {customer.credit_enabled
                  ? `Limite: ${money(customer.credit_limit)}`
                  : 'Não autorizado'}
              </p>

            </div>

            <div className="flex flex-wrap gap-2">

              <CustomerForm customer={customer} />

              <a
                href={`https://wa.me/55${customer.phone.replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-xl border border-neutral-700 px-4 py-3 text-sm text-green-400"
              >
                <MessageCircle size={16} />
                WhatsApp
              </a>

              <form action={toggleCustomer}>

                <input
                  type="hidden"
                  name="id"
                  value={customer.id}
                />

                <input
                  type="hidden"
                  name="active"
                  value={String(!customer.active)}
                />

                <button className={`rounded-xl border border-neutral-700 px-4 py-3 text-sm ${
                  customer.active
                    ? 'text-red-400'
                    : 'text-green-400'
                }`}>
                  {customer.active ? 'Desativar' : 'Ativar'}
                </button>

              </form>

            </div>

          </article>
        ))}

      </div>

    </div>
  )
}
