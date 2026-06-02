import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { OrdersManager } from './orders-manager'

export default async function DashboardOrdersPage() {
  const supabase = await createClient() as any
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: store } = await supabase
    .from('stores')
    .select('id, name')
    .eq('owner_id', user.id)
    .single()

  if (!store) redirect('/dashboard')

  const { data: orders } = await supabase
    .from('orders')
    .select(`
      *,
      profiles (full_name, email, phone),
      order_items (*, products (name, image_url))
    `)
    .eq('store_id', store.id)
    .order('created_at', { ascending: false })
    .limit(100)

  return <OrdersManager storeId={store.id} orders={orders ?? []} />
}
