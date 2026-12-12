'use client'

import { useState } from 'react'
import { UserPlus, Pencil, X, Save } from 'lucide-react'
import { saveCustomer } from '../../app/dashboard/clientes/actions'

export type Customer = {
  id: string
  name: string
  phone: string
  birth_date: string | null
  notes: string | null
  active: boolean
  credit_enabled: boolean
  credit_limit: number
}

export default function CustomerForm({
  customer
}: {
  customer?: Customer
}) {
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [credit, setCredit] = useState(
    customer?.credit_enabled ?? false
  )

  const inputClass =
    'w-full rounded-xl border border-neutral-700 bg-[#080808] px-4 py-3 text-white outline-none focus:border-[#D4AF37]'

  return (
    <>
      <button
        onClick={() => {
          setError('')
          setCredit(customer?.credit_enabled ?? false)
          setOpen(true)
        }}
        className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold ${
          customer
            ? 'border border-neutral-700 text-[#D4AF37]'
            : 'bg-[#D4AF37] text-black'
        }`}
      >
        {customer
          ? <Pencil size={16} />
          : <UserPlus size={20} />}

        {customer ? 'Editar' : 'Novo cliente'}
      </button>

      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4">

          <div
            role="dialog"
            aria-modal="true"
            aria-label="Cadastro de cliente"
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-neutral-800 bg-[#141414] p-6"
          >

            <div className="mb-6 flex items-center justify-between">

              <h2 className="text-xl font-bold">
                {customer ? 'Editar cliente' : 'Novo cliente'}
              </h2>

              <button
                aria-label="Fechar"
                disabled={saving}
                onClick={() => setOpen(false)}
              >
                <X size={22} />
              </button>

            </div>

            <form
              className="space-y-4"
              action={async formData => {
                setSaving(true)
                setError('')

                try {
                  await saveCustomer(formData)
                  setOpen(false)
                } catch {
                  setError(
                    'Não foi possível salvar. Confira os dados e se o telefone já está cadastrado.'
                  )
                } finally {
                  setSaving(false)
                }
              }}
            >

              <input
                type="hidden"
                name="id"
                value={customer?.id || ''}
              />

              <label className="block space-y-2">
                <span className="text-sm text-neutral-400">
                  Nome completo
                </span>

                <input
                  name="name"
                  required
                  minLength={2}
                  maxLength={150}
                  defaultValue={customer?.name}
                  className={inputClass}
                />
              </label>

              <label className="block space-y-2">
                <span className="text-sm text-neutral-400">
                  Telefone / WhatsApp
                </span>

                <input
                  name="phone"
                  type="tel"
                  required
                  placeholder="(48) 99999-9999"
                  defaultValue={customer?.phone}
                  className={inputClass}
                />
              </label>

              <label className="block space-y-2">
                <span className="text-sm text-neutral-400">
                  Data de nascimento
                </span>

                <input
                  name="birth_date"
                  type="date"
                  defaultValue={customer?.birth_date || ''}
                  className={inputClass}
                />
              </label>

              <label className="block space-y-2">
                <span className="text-sm text-neutral-400">
                  Observações
                </span>

                <textarea
                  name="notes"
                  rows={3}
                  maxLength={2000}
                  defaultValue={customer?.notes || ''}
                  className={inputClass}
                />
              </label>

              <div className="rounded-xl border border-neutral-800 bg-[#080808] p-4 space-y-4">

                <label className="flex items-center gap-3">

                  <input
                    type="checkbox"
                    name="credit_enabled"
                    checked={credit}
                    onChange={e => setCredit(e.target.checked)}
                    className="h-5 w-5 accent-[#D4AF37]"
                  />

                  <span className="font-bold text-sm">
                    Liberar compras Na conta
                  </span>

                </label>

                {credit && (
                  <label className="block space-y-2">

                    <span className="text-sm text-neutral-400">
                      Limite de crédito (R$)
                    </span>

                    <input
                      name="credit_limit"
                      type="number"
                      min="0"
                      max="9999999999.99"
                      step="0.01"
                      required
                      defaultValue={customer?.credit_limit || 0}
                      className={inputClass}
                    />

                  </label>
                )}

              </div>

              {error && (
                <p role="alert" className="text-sm text-red-400">
                  {error}
                </p>
              )}

              <button
                disabled={saving}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D4AF37] py-3 font-bold text-black disabled:opacity-50"
              >
                <Save size={18} />
                {saving ? 'Salvando...' : 'Salvar cliente'}
              </button>

            </form>

          </div>
        </div>
      )}
    </>
  )
}
