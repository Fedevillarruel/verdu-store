'use client'

import { Suspense } from 'react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { registerSchema, RegisterFormData } from '@/lib/validations'
import { createClient } from '@/lib/supabase/client'
import { useRouter, useSearchParams } from 'next/navigation'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Loader2, Eye, EyeOff } from 'lucide-react'
import Link from 'next/link'

function RegisterContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const isStore = searchParams.get('type') === 'store'
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  })

  const onSubmit = async (data: RegisterFormData) => {
    const supabase = createClient()

    const { data: authData, error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          full_name: data.full_name,
          phone: data.phone ?? null,
          role: isStore ? 'store_owner' : 'customer',
        },
      },
    })

    if (error) {
      toast.error(error.message)
      return
    }

    toast.success('¡Cuenta creada! Revisá tu email para confirmar.')
    router.push(isStore ? '/dashboard' : '/')
    router.refresh()
  }

  return (
    <div className="w-full max-w-sm space-y-8 animate-fade-in">
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-bold">
          {isStore ? 'Sumá tu verdulería' : 'Creá tu cuenta'}
        </h1>
        <p className="text-sm text-muted-foreground">
          {isStore
            ? 'Empezá a vender en Verdu Store'
            : 'Es gratis y lleva menos de un minuto'}
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1.5">
          <Label>Nombre completo</Label>
          <Input
            {...register('full_name')}
            placeholder="Juan García"
            autoComplete="name"
            className="h-11 rounded-xl"
          />
          {errors.full_name && (
            <p className="text-xs text-destructive">{errors.full_name.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label>Email</Label>
          <Input
            {...register('email')}
            type="email"
            placeholder="tu@email.com"
            autoComplete="email"
            className="h-11 rounded-xl"
          />
          {errors.email && (
            <p className="text-xs text-destructive">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label>Teléfono (opcional)</Label>
          <Input
            {...register('phone')}
            type="tel"
            placeholder="+54 11 1234-5678"
            autoComplete="tel"
            className="h-11 rounded-xl"
          />
        </div>

        <div className="space-y-1.5">
          <Label>Contraseña</Label>
          <div className="relative">
            <Input
              {...register('password')}
              type={showPassword ? 'text' : 'password'}
              placeholder="Mínimo 8 caracteres"
              autoComplete="new-password"
              className="h-11 rounded-xl pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              tabIndex={-1}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && (
            <p className="text-xs text-destructive">{errors.password.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label>Confirmar contraseña</Label>
          <Input
            {...register('confirm_password')}
            type="password"
            placeholder="Repetí la contraseña"
            autoComplete="new-password"
            className="h-11 rounded-xl"
          />
          {errors.confirm_password && (
            <p className="text-xs text-destructive">
              {errors.confirm_password.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full h-11 rounded-full"
        >
          {isSubmitting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            'Crear cuenta'
          )}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        ¿Ya tenés cuenta?{' '}
        <Link href="/login" className="text-primary font-medium hover:underline">
          Ingresar
        </Link>
      </p>
    </div>
  )
}

export default function RegisterPage() {
  return (
    <Suspense>
      <RegisterContent />
    </Suspense>
  )
}
