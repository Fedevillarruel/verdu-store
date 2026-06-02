'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/client'
import { useAuthStore } from '@/lib/stores/auth.store'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Camera, Loader2 } from 'lucide-react'

const profileSchema = z.object({
  full_name: z.string().min(2, 'Mínimo 2 caracteres'),
  phone: z.string().optional(),
})

type ProfileForm = z.infer<typeof profileSchema>

interface ProfileFormProps {
  profile: {
    id: string
    email: string
    full_name: string | null
    avatar_url: string | null
    phone: string | null
  }
}

export function ProfileForm({ profile }: ProfileFormProps) {
  const { setUser } = useAuthStore()
  const [uploading, setUploading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { isSubmitting, errors },
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: profile.full_name ?? '',
      phone: profile.phone ?? '',
    },
  })

  const onSubmit = async (data: ProfileForm) => {
    const supabase = createClient() as any
    const { data: updated, error } = await supabase
      .from('profiles')
      .update({ full_name: data.full_name, phone: data.phone || null })
      .eq('id', profile.id)
      .select()
      .single()

    if (error) {
      toast.error('No se pudo actualizar el perfil')
      return
    }
    setUser(updated as any)
    toast.success('Perfil actualizado')
  }

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 2 * 1024 * 1024) {
      toast.error('La imagen no puede superar los 2 MB')
      return
    }

    setUploading(true)
    const supabase = createClient() as any
    const ext = file.name.split('.').pop()
    const path = `${profile.id}/avatar.${ext}`

    const { error: uploadError } = await supabase.storage
      .from('stores')
      .upload(path, file, { upsert: true })

    if (uploadError) {
      toast.error('Error al subir la imagen')
      setUploading(false)
      return
    }

    const { data: urlData } = supabase.storage.from('stores').getPublicUrl(path)
    const avatarUrl = urlData.publicUrl

    await supabase.from('profiles').update({ avatar_url: avatarUrl }).eq('id', profile.id)
    toast.success('Foto actualizada')
    setUploading(false)
  }

  const initials = (profile.full_name ?? profile.email)
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase()

  return (
    <div className="max-w-lg mx-auto space-y-8">
      {/* Avatar */}
      <div className="flex items-center gap-5">
        <div className="relative">
          <Avatar className="w-20 h-20">
            <AvatarImage src={profile.avatar_url ?? undefined} />
            <AvatarFallback className="bg-primary/10 text-primary text-xl font-semibold">
              {initials}
            </AvatarFallback>
          </Avatar>
          <label
            htmlFor="avatar-upload"
            className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center cursor-pointer hover:bg-primary/90 transition-colors shadow"
          >
            {uploading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Camera className="w-3.5 h-3.5" />
            )}
            <input
              id="avatar-upload"
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={handleAvatarUpload}
              disabled={uploading}
            />
          </label>
        </div>
        <div>
          <p className="font-semibold">{profile.full_name ?? 'Sin nombre'}</p>
          <p className="text-sm text-muted-foreground">{profile.email}</p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="space-y-1.5">
          <Label htmlFor="full_name">Nombre completo</Label>
          <Input
            id="full_name"
            placeholder="Tu nombre"
            {...register('full_name')}
          />
          {errors.full_name && (
            <p className="text-xs text-destructive">{errors.full_name.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            value={profile.email}
            disabled
            className="bg-muted cursor-not-allowed"
          />
          <p className="text-xs text-muted-foreground">
            El email no puede cambiarse desde acá.
          </p>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="phone">Teléfono (opcional)</Label>
          <Input
            id="phone"
            type="tel"
            placeholder="+54 11 1234-5678"
            {...register('phone')}
          />
        </div>

        <Button
          type="submit"
          className="w-full rounded-xl"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <span className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" /> Guardando...
            </span>
          ) : (
            'Guardar cambios'
          )}
        </Button>
      </form>
    </div>
  )
}
