import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { StoreEditor } from './store-editor'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Mi tienda' }

export default async function TiendaPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: store } = await supabase
    .from('stores')
    .select('*')
    .eq('owner_id', user.id)
    .single()

  if (!store) redirect('/dashboard/tienda/crear')

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Mi tienda</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Información pública de tu negocio
        </p>
      </div>
      <StoreEditor userId={user.id} store={store} />
    </div>
  )
}
