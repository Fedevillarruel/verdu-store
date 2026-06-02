'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { storeSchema } from '@/lib/validations'
import type { z } from 'zod'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Loader2 } from 'lucide-react'
import { slugify } from '@/lib/utils'
import { useRouter } from 'next/navigation'

type StoreFormData = z.infer<typeof storeSchema>

interface StoreEditorProps {
  userId: string
  store?: any
}

export function StoreEditor({ userId, store }: StoreEditorProps) {
  const router = useRouter()
  const isEditing = !!store

  const {
    register,
    handleSubmit,
    watch,
    formState: { isSubmitting, errors },
  } = useForm<StoreFormData>({
    resolver: zodResolver(storeSchema),
    defaultValues: store
      ? {
          name: store.name,
          description: store.description ?? '',
          address: store.address,
          city: store.city,
          state: store.state ?? 'Buenos Aires',
          phone: store.phone ?? '',
          delivery_fee: store.delivery_fee,
          minimum_order: store.minimum_order,
          estimated_delivery_minutes: store.estimated_delivery_minutes,
          delivery_radius_km: store.delivery_radius_km,
        }
      : {
          delivery_fee: 0,
          minimum_order: 0,
          estimated_delivery_minutes: 30,
          delivery_radius_km: 5,
          state: 'Buenos Aires',
        },
  })

  const onSubmit = async (data: StoreFormData) => {
    const supabase = createClient() as any

    if (isEditing) {
      const { error } = await supabase
        .from('stores')
        .update({ ...data, updated_at: new Date().toISOString() })
        .eq('id', store.id)

      if (error) {
        toast.error('Error al actualizar la tienda')
        return
      }
      toast.success('Tienda actualizada')
      router.refresh()
    } else {
      // Need lat/lng — use geocoding or defaults for MVP
      const slug = slugify(data.name)
      const uniqueSlug = `${slug}-${Date.now()}`
      const { error } = await supabase.from('stores').insert({
        ...data,
        owner_id: userId,
        slug: uniqueSlug,
        lat: -34.6037,
        lng: -58.3816,
        is_active: true,
        is_approved: false,
      })

      if (error) {
        toast.error(error.message.includes('slug') ? 'Ese nombre ya existe, elige otro.' : 'Error al crear la tienda')
        return
      }
      toast.success('¡Tienda creada! Pronto será revisada y aprobada.')
      router.push('/dashboard')
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-xl">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2 space-y-1.5">
          <Label>Nombre de la tienda *</Label>
          <Input placeholder="Verdulería San Martín" {...register('name')} />
          {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
        </div>

        <div className="sm:col-span-2 space-y-1.5">
          <Label>Descripción</Label>
          <Textarea
            placeholder="Descripción breve de tu tienda..."
            rows={3}
            {...register('description')}
          />
        </div>

        <div className="sm:col-span-2 space-y-1.5">
          <Label>Dirección *</Label>
          <Input placeholder="Av. Corrientes 1234" {...register('address')} />
          {errors.address && <p className="text-xs text-destructive">{errors.address.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label>Ciudad *</Label>
          <Input placeholder="Buenos Aires" {...register('city')} />
          {errors.city && <p className="text-xs text-destructive">{errors.city.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label>Provincia</Label>
          <Input placeholder="Buenos Aires" {...register('state')} />
        </div>

        <div className="space-y-1.5">
          <Label>Teléfono</Label>
          <Input placeholder="+54 11 1234-5678" {...register('phone')} />
        </div>

        <div className="space-y-1.5">
          <Label>Costo de envío (ARS)</Label>
          <Input type="number" min={0} step="0.01" {...register('delivery_fee', { valueAsNumber: true })} />
        </div>

        <div className="space-y-1.5">
          <Label>Pedido mínimo (ARS)</Label>
          <Input type="number" min={0} step="0.01" {...register('minimum_order', { valueAsNumber: true })} />
        </div>

        <div className="space-y-1.5">
          <Label>Tiempo estimado (min)</Label>
          <Input type="number" min={5} max={180} {...register('estimated_delivery_minutes', { valueAsNumber: true })} />
        </div>

        <div className="space-y-1.5">
          <Label>Radio de entrega (km)</Label>
          <Input type="number" min={1} max={50} step="0.5" {...register('delivery_radius_km', { valueAsNumber: true })} />
        </div>
      </div>

      <Button type="submit" className="w-full sm:w-auto rounded-xl" disabled={isSubmitting}>
        {isSubmitting ? (
          <span className="flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            {isEditing ? 'Guardando...' : 'Creando tienda...'}
          </span>
        ) : isEditing ? (
          'Guardar cambios'
        ) : (
          'Crear tienda'
        )}
      </Button>
    </form>
  )
}
