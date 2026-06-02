import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatCurrency } from '@/lib/utils'
import { Users, Store, ShoppingBag, TrendingUp } from 'lucide-react'
import type { Store as StoreType } from '@/types/database'

export default async function AdminPage() {
  const supabase = await createClient()

  const [usersResult, storesResult, ordersResult, revenueResult] =
    await Promise.all([
      supabase.from('profiles').select('id', { count: 'exact' }),
      supabase.from('stores').select('id, name, is_approved, is_active, created_at', { count: 'exact' }),
      supabase.from('orders').select('id', { count: 'exact' }),
      supabase.from('orders').select('total').eq('status', 'delivered'),
    ])

  const totalRevenue = (revenueResult.data as Array<{ total: number }> ?? []).reduce(
    (acc, o) => acc + (o.total ?? 0),
    0
  )

  const pendingStores = (storesResult.data as StoreType[] ?? []).filter((s) => !s.is_approved)
  const recentStores = (storesResult.data as StoreType[] ?? [])
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 10)

  const stats = [
    { title: 'Total usuarios', value: usersResult.count ?? 0, icon: Users, color: 'text-blue-500', bg: 'bg-blue-50' },
    { title: 'Total tiendas', value: storesResult.count ?? 0, icon: Store, color: 'text-green-500', bg: 'bg-green-50' },
    { title: 'Total pedidos', value: ordersResult.count ?? 0, icon: ShoppingBag, color: 'text-purple-500', bg: 'bg-purple-50' },
    { title: 'Ingresos totales', value: formatCurrency(totalRevenue), icon: TrendingUp, color: 'text-primary', bg: 'bg-primary/10' },
  ]

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Panel de administración</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title} className="rounded-2xl border-0 shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">{stat.title}</p>
                    <p className="text-2xl font-bold mt-1">{stat.value}</p>
                  </div>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.bg}`}>
                    <Icon className={`w-5 h-5 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {pendingStores.length > 0 && (
        <Card className="rounded-2xl border-0 shadow-sm border-l-4 border-l-yellow-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse" />
              Tiendas pendientes de aprobación ({pendingStores.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {pendingStores.map((store) => (
                <div key={store.id} className="flex items-center justify-between py-2 border-b last:border-0">
                  <p className="text-sm font-medium">{store.name}</p>
                  <a
                    href={`/admin/tiendas/${store.id}`}
                    className="text-xs text-primary hover:underline"
                  >
                    Revisar →
                  </a>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="rounded-2xl border-0 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Tiendas recientes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentStores.map((store) => (
              <div key={store.id} className="flex items-center justify-between">
                <p className="text-sm font-medium">{store.name}</p>
                <div className="flex items-center gap-2">
                  <Badge
                    className={`text-xs rounded-full border-0 ${store.is_approved ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}
                    variant="secondary"
                  >
                    {store.is_approved ? 'Aprobada' : 'Pendiente'}
                  </Badge>
                  <Badge
                    className={`text-xs rounded-full border-0 ${store.is_active ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}`}
                    variant="secondary"
                  >
                    {store.is_active ? 'Activa' : 'Inactiva'}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
