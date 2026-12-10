'use client'

import { useState } from 'react'
import { CalendarDays, Save } from 'lucide-react'
import { saveHours } from '../../app/dashboard/barbeiros/[id]/settings-actions'

type Hour = {
  weekday: number
  start_time: string
  end_time: string
  active: boolean
}

const days = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado'
]

export default function BarberHoursForm({
  barberId,
  hours
}: {
  barberId: string
  hours: Hour[]
}) {
  const [periods, setPeriods] = useState(() =>
    days.map((_, day) => {
      const current = hours
        .filter(h => h.weekday === day && h.active)
        .sort((a, b) =>
          a.start_time.localeCompare(b.start_time)
        )

      return [0, 1].map(period => ({
        enabled: Boolean(current[period]),
        start: current[period]?.start_time.slice(0, 5)
          || (period === 0 ? '08:00' : '14:00'),
        end: current[period]?.end_time.slice(0, 5)
          || (period === 0
            ? '11:30'
            : day === 6 ? '17:00' : '20:00')
      }))
    })
  )

  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [failed, setFailed] = useState(false)

  function updatePeriod(
    day: number,
    period: number,
    field: 'enabled' | 'start' | 'end',
    value: boolean | string
  ) {
    setPeriods(old => old.map((items, d) =>
      d !== day ? items : items.map((item, p) =>
        p !== period ? item : {
          ...item,
          [field]: value
        }
      )
    ))
  }

  const inputClass =
    'w-full rounded-lg border border-neutral-700 bg-[#080808] p-3 text-white outline-none focus:border-[#D4AF37]'

  return (
    <section className="rounded-2xl border border-neutral-800 bg-[#141414] p-5 space-y-5">

      <div className="flex items-center gap-3">
        <CalendarDays className="text-[#D4AF37]" />
        <h3 className="text-xl font-bold">
          Horários de atendimento
        </h3>
      </div>

      <p className="text-sm text-neutral-400">
        Configure até dois períodos por dia.
      </p>

      <form
        className="space-y-4"
        action={async formData => {
          setSaving(true)
          setMessage('')
          setFailed(false)

          try {
            await saveHours(formData)
            setMessage('Horários salvos com sucesso!')
          } catch {
            setFailed(true)
            setMessage('Confira os horários e tente novamente.')
          } finally {
            setSaving(false)
          }
        }}
      >

        <input
          type="hidden"
          name="barber_id"
          value={barberId}
        />

        {days.map((day, d) => (
          <div
            key={day}
            className="rounded-xl border border-neutral-800 bg-[#101010] p-4"
          >

            <div className="flex items-center justify-between mb-4">
              <h4 className="font-bold">{day}</h4>

              <span className={`text-xs ${
                periods[d].some(p => p.enabled)
                  ? 'text-green-400'
                  : 'text-red-400'
              }`}>
                {periods[d].some(p => p.enabled)
                  ? 'Aberto'
                  : 'Fechado'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              {periods[d].map((period, p) => (
                <div key={p} className="space-y-3">

                  <label className="flex items-center gap-2 text-sm text-neutral-300">

                    <input
                      type="checkbox"
                      name={`enabled_${d}_${p}`}
                      checked={period.enabled}
                      onChange={e => updatePeriod(
                        d, p, 'enabled', e.target.checked
                      )}
                      className="accent-[#D4AF37]"
                    />

                    {p === 0 ? 'Primeiro período' : 'Segundo período'}

                  </label>

                  {period.enabled && (
                    <div className="grid grid-cols-2 gap-2">

                      <div>
                        <label className="text-xs text-neutral-500">
                          Início
                        </label>

                        <input
                          type="time"
                          name={`start_${d}_${p}`}
                          value={period.start}
                          required
                          onChange={e => updatePeriod(
                            d, p, 'start', e.target.value
                          )}
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className="text-xs text-neutral-500">
                          Fim
                        </label>

                        <input
                          type="time"
                          name={`end_${d}_${p}`}
                          value={period.end}
                          required
                          onChange={e => updatePeriod(
                            d, p, 'end', e.target.value
                          )}
                          className={inputClass}
                        />
                      </div>

                    </div>
                  )}

                </div>
              ))}

            </div>
          </div>
        ))}

        {message && (
          <p role="status" className={`text-sm ${
            failed ? 'text-red-400' : 'text-green-400'
          }`}>
            {message}
          </p>
        )}

        <button
          disabled={saving}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D4AF37] py-3 font-bold text-black disabled:opacity-50"
        >
          <Save size={18} />
          {saving ? 'Salvando...' : 'Salvar horários'}
        </button>

      </form>

    </section>
  )
}
