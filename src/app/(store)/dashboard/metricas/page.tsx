import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { formatCurrency } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TrendingUp, ShoppingBag, Star, Users } from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Métricas' }

export default async function MetricasPage() {
  const supabase = await createClient() as any
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: store } = await supabase
    .from('stores')
    .select('id, name, rating, total_orders')
    .eq('owner_id', user.id)
    .single()

  if (!store) redirect('/dashboard')

  const now = new Date()
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString()
  const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000).toISOString()

  const [ordersThisMonth, ordersPrevMonth, reviewsResult] = await Promise.all([
    supabase
      .from('orders')
      .select('total, created_at')
      .eq('store_id', store.id)
      .eq('status', 'delivered')
      .gte('created_at', thirtyDaysAgo),
    supabase
      .from('orders')
      .select('total')
      .eq('store_id', store.id)
      .eq('status', 'delivered')
      .gte('created_at', sixtyDaysAgo)
      .lt('created_at', thirtyDaysAgo),
    supabase
      .from('reviews')
      .select('rating, created_at')
      .eq('store_id', store.id),
  ])

  const revenueThisMonth = (ordersThisMonth.data ?? []).reduce((a: number, o: any) => a + o.total, 0)
  const revenuePrevMonth = (ordersPrevMonth.data ?? []).reduce((a: number, o: any) => a + o.total, 0)
  const revenueChange =
    revenuePrevMonth === 0
      ? 100
      : Math.round(((revenueThisMonth - revenuePrevMonth) / revenuePrevMonth) * 100)

  const ordersCount = ordersThisMonth.data?.length ?? 0
  const prevOrdersCount = ordersPrevMonth.data?.length ?? 0
  const ordersChange =
    prevOrdersCount === 0
      ? 100
      : Math.round(((ordersCount - prevOrdersCount) / prevOrdersCount) * 100)

  // Monthly order counts for last 6 months
  const monthlyData: { month: string; count: number; revenue: number }[] = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date()
    d.setMonth(d.getMonth() - i)
    const start = new Date(d.getFullYear(), d.getMonth(), 1).toISOString()
    const end = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59).toISOString()
    const monthOrders = (ordersThisMonth.data ?? []).filter(
      (o: any) => o.created_at >= start && o.created_at <= end
    )
    monthlyData.push({
      month: d.toLocaleString('es-AR', { month: 'short' }),
      count: monthOrders.length,
      revenue: monthOrders.reduce((a: number, o: any) => a + o.total, 0),
    })
  }

  const maxRevenue = Math.max(...monthlyData.map((m) => m.revenue), 1)

  const stats = [
    {
      title: 'Ingresos (30 días)',
      value: formatCurrency(revenueThisMonth),
      change: revenueChange,
      icon: TrendingUp,
      color: 'text-green-600',
      bg: 'bg-green-50',
    },
    {
      title: 'Pedidos (30 días)',
      value: ordersCount,
      change: ordersChange,
      icon: ShoppingBag,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
    },
    {
      title: 'Calificación',
      value: store.rating?.toFixed(1) ?? '—',
      change: null,
      icon: Star,
      color: 'text-yellow-600',
      bg: 'bg-yellow-50',
    },
    {
      title: 'Total pedidos',
      value: store.total_orders ?? 0,
      change: null,
      icon: Users,
      color: 'text-purple-600',
      bg: 'bg-purple-50',
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Métricas</h1>
        <p className="text-muted-foreground text-sm mt-1">Rendimiento de tu tienda</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title} className="rounded-2xl border-0 shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">{stat.title}</p>
                    <p className="text-2xl font-bold">{stat.value}</p>
                    {stat.change !== null && (
                      <p
                        className={`text-xs font-medium ${
                          stat.change >= 0 ? 'text-green-600' : 'text-red-500'
                        }`}
                      >
                        {stat.change >= 0 ? '+' : ''}
                        {stat.change}% vs mes anterior
                      </p>
                    )}
                  </div>
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.bg}`}
                  >
                    <Icon className={`w-5 h-5 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Revenue chart (bar) */}
      <Card className="rounded-2xl border-0 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Ingresos por mes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-end gap-3 h-40">
            {monthlyData.map((m) => (
              <div key={m.month} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className="w-full rounded-t-lg bg-primary/80 hover:bg-primary transition-all"
                  style={{
                    height: `${Math.max(4, (m.revenue / maxRevenue) * 100)}%`,
                  }}
                />
                <span className="text-xs text-muted-foreground">{m.month}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Reviews */}
      <Card className="rounded-2xl border-0 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">
            Reseñas ({reviewsResult.data?.length ?? 0})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!reviewsResult.data?.length ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              Todavía no tenés reseñas
            </p>
          ) : (
            <div className="space-y-2">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = reviewsResult.data.filter((r: any) => r.rating === star).length
                const pct = Math.round((count / reviewsResult.data.length) * 100)
                return (
                  <div key={star} className="flex items-center gap-3 text-sm">
                    <span className="w-8 shrink-0 text-muted-foreground">{star}★</span>
                    <div className="flex-1 bg-muted rounded-full h-2 overflow-hidden">
                      <div
                        className="h-full bg-yellow-400 rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-8 text-right text-muted-foreground">{count}</span>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
