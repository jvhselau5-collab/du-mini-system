'use client'

import BrandLogo from '../../components/brand-logo'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  LoaderCircle
} from 'lucide-react'
import { createClient } from '../../lib/supabase/client'

export default function LoginPage() {
  const router = useRouter()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const supabase = createClient()

      const { data, error: authError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        })

      if (authError || !data.user) {
        setError('E-mail ou senha incorretos.')
        return
      }

      const { data: profile, error: profileError } =
        await supabase
          .from('profiles')
          .select('full_name, role, active')
          .eq('id', data.user.id)
          .single()

      if (
        profileError ||
        !profile ||
        !profile.active ||
        !['admin', 'cashier', 'barber'].includes(profile.role)
      ) {
        await supabase.auth.signOut()
        setError('Usuário sem autorização de acesso.')
        return
      }

      router.replace('/dashboard')
      router.refresh()

    } catch {
      setError('Não foi possível conectar. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#080808] text-white flex flex-col items-center justify-center px-5 py-12">

      <div className="text-center mb-8">
        <div className="flex justify-center mb-4">
          <BrandLogo size={150} />
        </div>

        <h1 className="text-5xl font-black tracking-tight text-[#D4AF37]">
          DU MINI
        </h1>

        <p className="text-sm tracking-[0.6em] mt-2">
          SYSTEM
        </p>

        <p className="text-neutral-500 text-sm mt-4">
          Gestão inteligente para barbearia
        </p>
      </div>

      <div className="w-full max-w-md rounded-2xl border border-[#D4AF37]/20 bg-[#141414] p-7 shadow-2xl">

        <h2 className="text-2xl font-bold">
          Bem-vindo!
        </h2>

        <p className="text-neutral-400 text-sm mt-2 mb-7">
          Entre com suas credenciais para continuar.
        </p>

        <form onSubmit={handleLogin} className="space-y-5">

          <div>
            <label htmlFor="email" className="block text-sm mb-2">
              E-mail
            </label>

            <div className="flex items-center gap-3 border border-neutral-700 rounded-xl px-4 focus-within:border-[#D4AF37]">

              <Mail size={19} className="text-[#D4AF37]" />

              <input
                id="email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Digite seu e-mail"
                className="w-full min-w-0 bg-transparent py-4 outline-none text-sm"
              />

            </div>
          </div>

          <div>
            <label htmlFor="password" className="block text-sm mb-2">
              Senha
            </label>

            <div className="flex items-center gap-3 border border-neutral-700 rounded-xl px-4 focus-within:border-[#D4AF37]">

              <Lock size={19} className="text-[#D4AF37]" />

              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Digite sua senha"
                className="w-full min-w-0 bg-transparent py-4 outline-none text-sm"
              />

              <button
                type="button"
                aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                onClick={() => setShowPassword(!showPassword)}
                className="text-neutral-400"
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>

            </div>
          </div>

          {error && (
            <div role="alert" className="rounded-xl bg-red-500/10 border border-red-500/30 p-3 text-sm text-red-400">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 rounded-xl bg-[#D4AF37] hover:bg-[#E5C45A] text-black font-bold py-4 transition disabled:opacity-50"
          >
            {loading ? (
              <>
                <LoaderCircle size={20} className="animate-spin" />
                Entrando...
              </>
            ) : (
              <>
                ENTRAR NO SISTEMA
                <ArrowRight size={19} />
              </>
            )}
          </button>

        </form>

        <div className="flex items-center justify-center gap-2 text-neutral-500 text-xs mt-7">
          <ShieldCheck size={16} />
          Ambiente seguro e restrito
        </div>

      </div>

      <footer className="text-center mt-8 text-xs text-neutral-500">
        <p>© 2026 Du Mini System</p>
        <p className="text-[#D4AF37] mt-2">
          Desenvolvido por JV Systems
        </p>
      </footer>

    </main>
  )
}
