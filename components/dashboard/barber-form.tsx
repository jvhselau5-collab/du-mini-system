'use client'

import { useState } from 'react'
import { Plus, Pencil, X, Save } from 'lucide-react'
import { saveBarber } from '../../app/dashboard/barbeiros/actions'

type Barber = {
  id: string
  name: string
  phone: string | null
  calendar_color: string
}

export default function BarberForm({
  barber
}: {
  barber?: Barber
}) {
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const inputClass =
    'w-full rounded-xl border border-neutral-700 bg-[#080808] px-4 py-3 text-white outline-none focus:border-[#D4AF37]'

  return (
    <>
      <button
        onClick={() => {
          setError('')
          setOpen(true)
        }}
        className={`flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold ${
          barber
            ? 'border border-neutral-700 text-[#D4AF37]'
            : 'bg-[#D4AF37] text-black'
        }`}
      >
        {barber ? <Pencil size={16} /> : <Plus size={20} />}
        {barber ? 'Editar' : 'Novo barbeiro'}
      </button>

      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4">

          <div
            role="dialog"
            aria-modal="true"
            aria-label={barber ? 'Editar barbeiro' : 'Novo barbeiro'}
            className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border border-neutral-800 bg-[#141414] p-6"
          >

            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">
                {barber ? 'Editar barbeiro' : 'Novo barbeiro'}
              </h2>

              <button
                aria-label="Fechar"
                onClick={() => setOpen(false)}
                disabled={saving}
              >
                <X size={22} />
              </button>
            </div>

            <form
              className="space-y-5"
              action={async (formData) => {
                setSaving(true)
                setError('')

                try {
                  await saveBarber(formData)
                  setOpen(false)
                } catch {
                  setError('Não foi possível salvar. Confira os dados e tente novamente.')
                } finally {
                  setSaving(false)
                }
              }}
            >

              <input
                type="hidden"
                name="id"
                value={barber?.id || ''}
              />

              <div>
                <label className="block text-sm text-neutral-400 mb-2">
                  Nome do profissional
                </label>

                <input
                  name="name"
                  defaultValue={barber?.name || ''}
                  placeholder="Nome do barbeiro"
                  maxLength={100}
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm text-neutral-400 mb-2">
                  Telefone / WhatsApp
                </label>

                <input
                  name="phone"
                  type="tel"
                  defaultValue={barber?.phone || ''}
                  placeholder="(48) 99999-9999"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm text-neutral-400 mb-2">
                  Cor na agenda
                </label>

                <input
                  name="calendar_color"
                  type="color"
                  defaultValue={barber?.calendar_color || '#D4AF37'}
                  className="w-full h-12 rounded-xl bg-[#080808] border border-neutral-700 p-2"
                />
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
                {saving ? 'Salvando...' : 'Salvar barbeiro'}
              </button>

            </form>
          </div>
        </div>
      )}
    </>
  )
}
