'use client'

import { Store } from '@/types/database'
import { DashboardStats } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  TrendingUp,
  ShoppingBag,
  Package,
  Star,
  Clock,
  CheckCircle,
  AlertCircle,
} from 'lucide-react'
import { formatCurrency, getOrderStatusColor, getOrderStatusLabel } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'

interface DashboardOverviewProps {
  store: Store
  stats: DashboardStats
  recentOrders: any[]
}

export function DashboardOverview({ store, stats, recentOrders }: DashboardOverviewProps) {
  const statCards = [
    {
      title: 'Ingresos totales',
      value: formatCurrency(stats.totalRevenue),
      icon: TrendingUp,
      color: 'text-green-500',
      bg: 'bg-green-50',
    },
    {
      title: 'Pedidos (30 días)',
      value: String(stats.totalOrders),
      icon: ShoppingBag,
      color: 'text-blue-500',
      bg: 'bg-blue-50',
    },
    {
      title: 'Pedidos pendientes',
      value: String(stats.pendingOrders),
      icon: Clock,
      color: 'text-yellow-500',
      bg: 'bg-yellow-50',
    },
    {
      title: 'En preparación',
      value: String(stats.activeOrders),
      icon: Package,
      color: 'text-purple-500',
      bg: 'bg-purple-50',
    },
    {
      title: 'Calificación',
      value: stats.averageRating > 0 ? stats.averageRating.toFixed(1) : '—',
      icon: Star,
      color: 'text-yellow-400',
      bg: 'bg-yellow-50',
    },
    {
      title: 'Productos activos',
      value: String(stats.totalProducts),
      icon: Package,
      color: 'text-primary',
      bg: 'bg-primary/10',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Bienvenido 👋</h1>
          <p className="text-muted-foreground mt-1">
            Panel de <span className="font-medium text-foreground">{store.name}</span>
          </p>
        </div>
        <Badge
          className={cn(
            'rounded-full',
            store.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          )}
          variant="secondary"
        >
          {store.is_active ? 'Activa' : 'Inactiva'}
        </Badge>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon
          return (
            <Card key={card.title} className="rounded-2xl border-0 shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">{card.title}</p>
                    <p className="text-2xl font-bold mt-1">{card.value}</p>
                  </div>
                  <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', card.bg)}>
                    <Icon className={cn('w-5 h-5', card.color)} />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Recent orders */}
      <Card className="rounded-2xl border-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Pedidos recientes</CardTitle>
        </CardHeader>
        <CardContent>
          {recentOrders.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-muted-foreground text-sm">No hay pedidos aún</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between gap-3 py-3 border-b last:border-0"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={cn(
                        'w-8 h-8 rounded-full flex items-center justify-center shrink-0',
                        order.status === 'delivered' ? 'bg-green-100' : 'bg-muted'
                      )}
                    >
                      {order.status === 'delivered' ? (
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      ) : order.status === 'cancelled' ? (
                        <AlertCircle className="w-4 h-4 text-destructive" />
                      ) : (
                        <Clock className="w-4 h-4 text-muted-foreground" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">
                        {order.profiles?.full_name ?? order.profiles?.email ?? 'Cliente'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {order.order_items?.length ?? 0} producto(s) ·{' '}
                        {formatDistanceToNow(new Date(order.created_at), {
                          addSuffix: true,
                          locale: es,
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-sm font-semibold">
                      {formatCurrency(order.total)}
                    </span>
                    <Badge
                      className={cn(
                        'text-xs rounded-full border-0',
                        getOrderStatusColor(order.status)
                      )}
                      variant="secondary"
                    >
                      {getOrderStatusLabel(order.status)}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
