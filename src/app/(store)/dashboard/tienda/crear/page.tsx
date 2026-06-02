import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { StoreEditor } from '../store-editor'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Crear tienda' }

export default async function CrearTiendaPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  // If they already have a store, redirect to edit
  const { data: existing } = await supabase
    .from('stores')
    .select('id')
    .eq('owner_id', user.id)
    .single()

  if (existing) redirect('/dashboard/tienda')

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold">Crear mi tienda</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Completá los datos de tu negocio para empezar a vender. Una vez enviado, el equipo revisará tu solicitud.
        </p>
      </div>
      <StoreEditor userId={user.id} />
    </div>
  )
}
