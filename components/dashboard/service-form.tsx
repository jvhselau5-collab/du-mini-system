'use client'

import { useState } from 'react'
import { Plus, Pencil, X, Save } from 'lucide-react'
import { saveService } from '../../app/dashboard/servicos/actions'

type Category = {
  id: string
  name: string
}

type Service = {
  id: string
  name: string
  category_id: string | null
  description: string | null
  price: number
  duration_minutes: number
}

export default function ServiceForm({
  categories,
  service
}: {
  categories: Category[]
  service?: Service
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
        className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold ${
          service
            ? 'border border-neutral-700 text-[#D4AF37]'
            : 'bg-[#D4AF37] text-black'
        }`}
      >
        {service ? <Pencil size={16} /> : <Plus size={20} />}
        {service ? 'Editar' : 'Novo serviço'}
      </button>

      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4">

          <div role="dialog" aria-modal="true"
            aria-label={service ? 'Editar serviço' : 'Novo serviço'}
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-neutral-800 bg-[#141414] p-6">

            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">
                {service ? 'Editar serviço' : 'Novo serviço'}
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
              action={async (formData) => {
                setSaving(true)
                setError('')

                try {
                  await saveService(formData)
                  setOpen(false)
                } catch {
                  setError('Não foi possível salvar o serviço.')
                } finally {
                  setSaving(false)
                }
              }}
            >

              <input
                type="hidden"
                name="id"
                value={service?.id || ''}
              />

              <div>
                <label className="block text-sm text-neutral-400 mb-2">
                  Nome do serviço
                </label>
                <input
                  name="name"
                  required
                  maxLength={100}
                  defaultValue={service?.name || ''}
                  placeholder="Ex: Corte masculino"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm text-neutral-400 mb-2">
                  Categoria
                </label>
                <select
                  name="category_id"
                  required
                  defaultValue={service?.category_id || ''}
                  className={inputClass}
                >
                  <option value="">Selecione</option>

                  {categories.map(category => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}

                </select>
              </div>

              <div>
                <label className="block text-sm text-neutral-400 mb-2">
                  Descrição
                </label>
                <textarea
                  name="description"
                  defaultValue={service?.description || ''}
                  className={inputClass}
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">

                <div>
                  <label className="block text-sm text-neutral-400 mb-2">
                    Preço padrão (R$)
                  </label>
                  <input
                    name="price"
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    defaultValue={service?.price}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-sm text-neutral-400 mb-2">
                    Duração (min)
                  </label>
                  <input
                    name="duration_minutes"
                    type="number"
                    min="1"
                    step="1"
                    required
                    defaultValue={service?.duration_minutes || 30}
                    className={inputClass}
                  />
                </div>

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
                {saving ? 'Salvando...' : 'Salvar serviço'}
              </button>

            </form>
          </div>
        </div>
      )}
    </>
  )
}
