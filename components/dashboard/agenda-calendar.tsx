'use client'

import { useState, useEffect } from 'react'
import { createClient } from '../../lib/supabase/client'
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Scissors,
  CheckCircle2,
  UserRound,
  RefreshCw
} from 'lucide-react'

type Barber = {
  id: string
  name: string
  photo_url: string | null
  calendar_color: string
}

type Appointment = {
  id: string
  barber_id: string
  barber_name: string
  calendar_color: string
  customer_name: string | null
  service_name: string | null
  starts_at: string
  ends_at: string
  status: string
  source: string
}

const statuses: Record<string, {
  label: string
  color: string
}> = {
  pending: {
    label: 'Pendente',
    color: '#EAB308'
  },
  confirmed: {
    label: 'Confirmado',
    color: '#3B82F6'
  },
  arrived: {
    label: 'Cliente chegou',
    color: '#EAB308'
  },
  in_progress: {
    label: 'Em atendimento',
    color: '#A855F7'
  },
  completed: {
    label: 'Finalizado',
    color: '#22C55E'
  },
  cancelled: {
    label: 'Cancelado',
    color: '#EF4444'
  },
  no_show: {
    label: 'Não compareceu',
    color: '#F97316'
  },
  blocked: {
    label: 'Bloqueado',
    color: '#737373'
  }
}

function localDate(value: Date) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(value)
}

function addDays(date: string, days: number) {
  const value = new Date(date + 'T12:00:00Z')
  value.setUTCDate(value.getUTCDate() + days)
  return value.toISOString().slice(0, 10)
}

function formatTime(value: string) {
  return new Date(value).toLocaleTimeString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function formatDate(value: string) {
  return new Date(value + 'T12:00:00Z')
    .toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      timeZone: 'America/Sao_Paulo'
    })
}

export default function AgendaCalendar({
  barbers,
  role
}: {
  barbers: Barber[]
  role: string
}) {
  const [date, setDate] = useState(
    () => localDate(new Date())
  )

  const [mode, setMode] =
    useState<'daily' | 'weekly'>('daily')

  const [selectedBarber, setSelectedBarber] =
    useState('all')

  const [appointments, setAppointments] =
    useState<Appointment[]>([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refresh, setRefresh] = useState(0)

  const weekday = new Date(
    date + 'T12:00:00Z'
  ).getUTCDay()

  const weekStart = addDays(
    date,
    -((weekday + 6) % 7)
  )

  const startDate =
    mode === 'daily' ? date : weekStart

  const endDate =
    mode === 'daily' ? date : addDays(weekStart, 6)

  useEffect(() => {
    let cancelled = false

    async function loadAgenda() {
      setLoading(true)
      setError('')
      setAppointments([])

      try {
        const supabase = createClient()

        const { data, error } = await supabase.rpc(
          'get_dashboard_agenda',
          {
            p_start: startDate,
            p_end: endDate
          }
        )

        if (cancelled) return

        if (error) {
          setError('Não foi possível carregar a agenda.')
          return
        }

        setAppointments(data || [])
      } catch {
        if (!cancelled) {
          setError('Erro de conexão com a agenda.')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadAgenda()

    return () => {
      cancelled = true
    }
  }, [startDate, endDate, refresh])

  const visibleBarbers = barbers.filter(b =>
    selectedBarber === 'all' ||
    b.id === selectedBarber
  )

  const filtered = appointments.filter(a =>
    selectedBarber === 'all' ||
    a.barber_id === selectedBarber
  )

  const stats = [
    {
      label: 'Confirmados',
      value: filtered.filter(
        a => a.status === 'confirmed'
      ).length,
      icon: CalendarDays,
      color: 'text-[#D4AF37]'
    },
    {
      label: 'Aguardando',
      value: filtered.filter(
        a => a.status === 'arrived'
      ).length,
      icon: Clock,
      color: 'text-yellow-400'
    },
    {
      label: 'Em atendimento',
      value: filtered.filter(
        a => a.status === 'in_progress'
      ).length,
      icon: Scissors,
      color: 'text-purple-400'
    },
    {
      label: 'Finalizados',
      value: filtered.filter(
        a => a.status === 'completed'
      ).length,
      icon: CheckCircle2,
      color: 'text-green-400'
    }
  ]

  const days = mode === 'daily'
    ? [date]
    : Array.from(
        { length: 7 },
        (_, i) => addDays(weekStart, i)
      )

  return (
    <div className="space-y-6">

      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold">
            Agenda
          </h2>
          <p className="mt-2 text-neutral-400">
            {role === 'barber'
              ? 'Acompanhe seus atendimentos.'
              : 'Gerencie os atendimentos da barbearia.'}
          </p>
        </div>

        <button
          onClick={() => setRefresh(v => v + 1)}
          className="flex items-center gap-2 rounded-xl border border-neutral-700 px-4 py-3"
        >
          <RefreshCw size={18} />
          Atualizar
        </button>
      </header>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map(stat => (
          <div
            key={stat.label}
            className="rounded-2xl border border-neutral-800 bg-[#141414] p-5"
          >
            <stat.icon
              size={24}
              className={stat.color}
            />

            <p className="mt-3 text-sm text-neutral-400">
              {stat.label}
            </p>

            <p className={`mt-2 text-3xl font-bold ${stat.color}`}>
              {loading || error ? '—' : stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-neutral-800 bg-[#141414] p-4">

        <button
          aria-label="Período anterior"
          onClick={() => setDate(
            addDays(date, mode === 'daily' ? -1 : -7)
          )}
          className="rounded-lg border border-neutral-700 p-3"
        >
          <ChevronLeft size={20} />
        </button>

        <input
          type="date"
          value={date}
          onChange={e => {
            if (e.target.value) {
              setDate(e.target.value)
            }
          }}
          className="rounded-xl border border-neutral-700 bg-[#080808] p-3 text-white"
        />

        <button
          aria-label="Próximo período"
          onClick={() => setDate(
            addDays(date, mode === 'daily' ? 1 : 7)
          )}
          className="rounded-lg border border-neutral-700 p-3"
        >
          <ChevronRight size={20} />
        </button>

        <button
          onClick={() => setDate(localDate(new Date()))}
          className="rounded-xl border border-neutral-700 px-4 py-3 text-sm"
        >
          Hoje
        </button>

        <div className="flex rounded-xl bg-[#080808] p-1">

          {(['daily', 'weekly'] as const).map(value => (
            <button
              key={value}
              onClick={() => setMode(value)}
              className={`rounded-lg px-4 py-2 text-sm font-bold ${
                mode === value
                  ? 'bg-[#D4AF37] text-black'
                  : 'text-neutral-400'
              }`}
            >
              {value === 'daily' ? 'Diária' : 'Semanal'}
            </button>
          ))}

        </div>

        {role !== 'barber' && (
          <select
            value={selectedBarber}
            onChange={e => setSelectedBarber(e.target.value)}
            className="rounded-xl border border-neutral-700 bg-[#080808] p-3"
          >
            <option value="all">
              Todos os barbeiros
            </option>

            {barbers.map(b => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        )}

      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-red-950 p-4 text-red-400">
          {error}
        </p>
      )}

      {loading && (
        <p className="p-8 text-center text-neutral-400">
          Carregando agenda...
        </p>
      )}

      {!loading && !error && days.map(day => (
        <section key={day} className="space-y-4">

          <h3 className="text-lg font-bold capitalize">
            {formatDate(day)}
          </h3>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

            {visibleBarbers.map(barber => {
              const items = filtered.filter(a =>
                a.barber_id === barber.id &&
                localDate(new Date(a.starts_at)) === day
              )

              return (
                <article
                  key={barber.id}
                  className="overflow-hidden rounded-2xl border border-neutral-800 bg-[#141414]"
                >

                  <div
                    className="flex items-center gap-3 border-b border-neutral-800 p-4"
                    style={{
                      borderTop: `3px solid ${barber.calendar_color}`
                    }}
                  >

                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-neutral-800">

                      {barber.photo_url ? (
                        <div
                          className="h-full w-full bg-cover bg-center"
                          style={{
                            backgroundImage: `url("${barber.photo_url}")`
                          }}
                        />
                      ) : (
                        <UserRound
                          style={{
                            color: barber.calendar_color
                          }}
                        />
                      )}

                    </div>

                    <div>
                      <h4 className="font-bold">
                        {barber.name}
                      </h4>

                      <p className="text-xs text-neutral-400">
                        {items.length} registro(s)
                      </p>
                    </div>

                  </div>

                  <div className="space-y-3 p-4">

                    {items.length === 0 && (
                      <div className="py-8 text-center">
                        <CalendarDays
                          size={30}
                          className="mx-auto mb-3 text-neutral-600"
                        />

                        <p className="text-sm text-neutral-500">
                          Nenhum agendamento
                        </p>
                      </div>
                    )}

                    {items.map(item => {
                      const status = statuses[item.status] || {
                        label: item.status,
                        color: '#737373'
                      }

                      return (
                        <div
                          key={item.id}
                          className="rounded-xl bg-[#080808] p-4"
                          style={{
                            borderLeft: `3px solid ${status.color}`
                          }}
                        >

                          <p className="text-sm font-bold text-[#D4AF37]">
                            {formatTime(item.starts_at)}
                            {' - '}
                            {formatTime(item.ends_at)}
                          </p>

                          <h5 className="mt-2 font-bold">
                            {item.status === 'blocked'
                              ? 'Horário bloqueado'
                              : item.customer_name || 'Cliente'}
                          </h5>

                          <p className="mt-1 text-sm text-neutral-400">
                            {item.service_name}
                          </p>

                          <span
                            className="mt-3 inline-block rounded-lg px-2 py-1 text-xs font-bold"
                            style={{
                              color: status.color,
                              backgroundColor: status.color + '20'
                            }}
                          >
                            {status.label}
                          </span>

                        </div>
                      )
                    })}

                  </div>

                </article>
              )
            })}

          </div>

        </section>
      ))}

    </div>
  )
}
