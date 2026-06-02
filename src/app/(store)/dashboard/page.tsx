import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { DashboardOverview } from './dashboard-overview'

export default async function DashboardPage() {
  const supabase = await createClient() as any
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: store } = await supabase
    .from('stores')
    .select('*')
    .eq('owner_id', user.id)
    .single()

  if (!store) {
    return <CreateStorePrompt />
  }

  // Fetch dashboard stats
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
  const [ordersResult, productsResult, revenueResult] = await Promise.all([
    supabase
      .from('orders')
      .select('id, status, total, created_at')
      .eq('store_id', store.id)
      .gte('created_at', thirtyDaysAgo),
    supabase
      .from('products')
      .select('id', { count: 'exact' })
      .eq('store_id', store.id)
      .eq('is_available', true),
    supabase
      .from('orders')
      .select('total')
      .eq('store_id', store.id)
      .eq('status', 'delivered'),
  ])

  const orders = ordersResult.data ?? []
  const totalProducts = productsResult.count ?? 0
  const totalRevenue = (revenueResult.data ?? []).reduce(
    (acc: number, o: any) => acc + (o.total ?? 0),
    0
  )
  const pendingOrders = orders.filter((o: any) => o.status === 'pending').length
  const activeOrders = orders.filter(
    (o: any) => ['confirmed', 'preparing', 'ready', 'out_for_delivery'].includes(o.status)
  ).length

  const recentOrders = await supabase
    .from('orders')
    .select(`
      *,
      profiles (full_name, email),
      order_items (product_name, quantity, unit_price)
    `)
    .eq('store_id', store.id)
    .order('created_at', { ascending: false })
    .limit(10)

  return (
    <DashboardOverview
      store={store}
      stats={{
        totalOrders: orders.length,
        totalRevenue,
        pendingOrders,
        activeOrders,
        averageRating: store.rating,
        totalProducts,
      }}
      recentOrders={recentOrders.data ?? []}
    />
  )
}

function CreateStorePrompt() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6 px-4">
      <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
        <span className="text-3xl">🥦</span>
      </div>
      <div>
        <h2 className="text-2xl font-bold">Creá tu tienda</h2>
        <p className="text-muted-foreground mt-2 max-w-sm">
          Todavía no tenés una verdulería registrada. Completá el perfil para
          comenzar a recibir pedidos.
        </p>
      </div>
      <a
        href="/dashboard/tienda/crear"
        className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-white font-medium hover:bg-primary/90 transition-colors"
      >
        Crear mi tienda
      </a>
    </div>
  )
}
