'use client'

import { useState } from 'react'
import { Save, Scissors } from 'lucide-react'
import { saveBarberService } from '../../app/dashboard/barbeiros/[id]/actions'

type Service = {
  id: string
  name: string
  price: number
  duration_minutes: number
  active: boolean
}

type Configuration = {
  custom_price: number | null
  commission_type: string
  commission_value: number
  active: boolean
}

export default function BarberServiceForm({
  barberId,
  service,
  configuration
}: {
  barberId: string
  service: Service
  configuration?: Configuration
}) {
  const [price, setPrice] = useState(
    configuration?.custom_price?.toString() || ''
  )

  const [type, setType] = useState(
    configuration?.commission_type || 'percentage'
  )

  const [commission, setCommission] = useState(
    configuration?.commission_value?.toString() || ''
  )

  const [active, setActive] = useState(
    configuration?.active ?? false
  )

  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [failed, setFailed] = useState(false)

  const finalPrice =
    price === '' ? Number(service.price) : Number(price)

  const earned = type === 'percentage'
    ? finalPrice * Number(commission) / 100
    : Number(commission)

  const valid =
    commission !== '' &&
    Number.isFinite(finalPrice) &&
    Number.isFinite(earned) &&
    finalPrice >= 0 &&
    earned >= 0 &&
    earned <= finalPrice &&
    (type !== 'percentage' || Number(commission) <= 100)

  const money = (value: number) =>
    value.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    })

  const inputClass =
    'w-full rounded-xl border border-neutral-700 bg-[#080808] px-4 py-3 text-white outline-none focus:border-[#D4AF37]'

  return (
    <form
      className="rounded-2xl border border-neutral-800 bg-[#141414] p-6 space-y-5"
      action={async formData => {
        setSaving(true)
        setMessage('')
        setFailed(false)

        try {
          await saveBarberService(formData)
          setMessage('Configuração salva com sucesso!')
        } catch {
          setFailed(true)
          setMessage('Não foi possível salvar. Confira os dados.')
        } finally {
          setSaving(false)
        }
      }}
    >

      <input type="hidden" name="barber_id" value={barberId} />
      <input type="hidden" name="service_id" value={service.id} />

      <div className="flex items-center gap-3">

        <div className="rounded-xl bg-[#D4AF37]/10 p-3">
          <Scissors className="text-[#D4AF37]" />
        </div>

        <div>
          <h3 className="font-bold text-lg">
            {service.name}
          </h3>

          <p className="text-xs text-neutral-400">
            {service.duration_minutes} minutos
            {' · '}
            Preço padrão: {money(Number(service.price))}
          </p>
        </div>

      </div>

      <label className="flex items-center gap-3 rounded-xl bg-[#080808] p-4">

        <input
          type="checkbox"
          name="active"
          checked={active}
          onChange={e => setActive(e.target.checked)}
          className="h-5 w-5 accent-[#D4AF37]"
        />

        <span className="text-sm">
          Barbeiro realiza este serviço
        </span>

      </label>

      <div>

        <label className="block text-sm text-neutral-400 mb-2">
          Preço individual (R$)
        </label>

        <input
          name="custom_price"
          type="number"
          min="0"
          step="0.01"
          value={price}
          onChange={e => setPrice(e.target.value)}
          placeholder={String(service.price)}
          className={inputClass}
        />

        <p className="mt-2 text-xs text-neutral-500">
          Deixe vazio para utilizar o preço padrão.
        </p>

      </div>

      <div>

        <label className="block text-sm text-neutral-400 mb-2">
          Tipo de comissão
        </label>

        <select
          name="commission_type"
          value={type}
          onChange={e => setType(e.target.value)}
          className={inputClass}
        >
          <option value="percentage">Porcentagem (%)</option>
          <option value="fixed">Valor fixo (R$)</option>
        </select>

      </div>

      <div>

        <label className="block text-sm text-neutral-400 mb-2">
          {type === 'percentage'
            ? 'Comissão (%)'
            : 'Comissão (R$)'}
        </label>

        <input
          name="commission_value"
          type="number"
          min="0"
          max={type === 'percentage' ? 100 : finalPrice}
          step="0.01"
          required
          value={commission}
          onChange={e => setCommission(e.target.value)}
          className={inputClass}
        />

      </div>

      {valid && (
        <div className="grid grid-cols-2 gap-3">

          <div className="rounded-xl bg-[#080808] p-4">
            <p className="text-xs text-neutral-400">
              Comissão do barbeiro
            </p>
            <p className="mt-2 text-lg font-bold text-[#D4AF37]">
              {money(earned)}
            </p>
          </div>

          <div className="rounded-xl bg-[#080808] p-4">
            <p className="text-xs text-neutral-400">
              Restante para barbearia
            </p>
            <p className="mt-2 text-lg font-bold text-green-400">
              {money(finalPrice - earned)}
            </p>
          </div>

        </div>
      )}

      {message && (
        <p role="status" className={`text-sm ${
          failed ? 'text-red-400' : 'text-green-400'
        }`}>
          {message}
        </p>
      )}

      <button
        disabled={saving || !valid}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D4AF37] py-3 font-bold text-black disabled:opacity-40"
      >
        <Save size={18} />
        {saving ? 'Salvando...' : 'Salvar configuração'}
      </button>

    </form>
  )
}
