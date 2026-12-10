'use client'

import { useState, useRef } from 'react'
import { Camera, UserRound } from 'lucide-react'
import { createClient } from '../../lib/supabase/client'
import { savePhoto } from '../../app/dashboard/barbeiros/[id]/settings-actions'

export default function BarberPhoto({
  barberId,
  name,
  photoUrl,
  color
}: {
  barberId: string
  name: string
  photoUrl: string | null
  color: string
}) {
  const [photo, setPhoto] = useState(photoUrl)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState('')
  const [failed, setFailed] = useState(false)

  const inputRef = useRef<HTMLInputElement>(null)

  async function upload(file: File) {
    setMessage('')
    setFailed(false)

    const extensions: Record<string, string> = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp'
    }

    const extension = extensions[file.type]

    if (!extension || file.size > 5 * 1024 * 1024) {
      setFailed(true)
      setMessage('Utilize JPG, PNG ou WebP de até 5 MB.')
      return
    }

    setUploading(true)

    try {
      const supabase = createClient()

      const path =
        `${barberId}/${crypto.randomUUID()}.${extension}`

      const { error } = await supabase.storage
        .from('barber-photos')
        .upload(path, file, {
          contentType: file.type,
          upsert: false
        })

      if (error) throw error

      await savePhoto(barberId, path)

      const { data } = supabase.storage
        .from('barber-photos')
        .getPublicUrl(path)

      setPhoto(data.publicUrl)
      setMessage('Foto atualizada com sucesso!')

    } catch {
      setFailed(true)
      setMessage('Não foi possível enviar a foto.')
    } finally {
      setUploading(false)

      if (inputRef.current) {
        inputRef.current.value = ''
      }
    }
  }

  return (
    <div className="rounded-2xl border border-neutral-800 bg-[#141414] p-6">

      <div className="flex flex-wrap items-center gap-5">

        <div
          className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 bg-neutral-800"
          style={{ borderColor: color, color }}
        >

          {photo ? (
            <div
              role="img"
              aria-label={`Foto de ${name}`}
              className="h-full w-full bg-cover bg-center"
              style={{ backgroundImage: `url("${photo}")` }}
            />
          ) : (
            <UserRound size={44} />
          )}

        </div>

        <div>
          <h3 className="text-lg font-bold">
            Foto do profissional
          </h3>

          <p className="mt-1 text-sm text-neutral-400">
            JPG, PNG ou WebP de até 5 MB.
          </p>

          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={e => {
              const file = e.target.files?.[0]
              if (file) void upload(file)
            }}
          />

          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="mt-3 flex items-center gap-2 rounded-xl bg-[#D4AF37] px-4 py-3 text-sm font-bold text-black disabled:opacity-50"
          >
            <Camera size={18} />
            {uploading ? 'Enviando...' : 'Alterar foto'}
          </button>

        </div>

      </div>

      {message && (
        <p role="status" className={`mt-4 text-sm ${
          failed ? 'text-red-400' : 'text-green-400'
        }`}>
          {message}
        </p>
      )}

    </div>
  )
}
