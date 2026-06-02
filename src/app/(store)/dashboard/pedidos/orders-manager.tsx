'use client'

import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { formatCurrency, getOrderStatusColor, getOrderStatusLabel } from '@/lib/utils'
import { OrderStatus } from '@/types/database'
import { cn } from '@/lib/utils'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'
import { MapPin, Store, Phone, Clock } from 'lucide-react'

const ORDER_STATUSES: OrderStatus[] = [
  'pending',
  'confirmed',
  'preparing',
  'ready',
  'out_for_delivery',
  'delivered',
  'cancelled',
]

const FILTER_TABS = [
  { id: 'all', label: 'Todos' },
  { id: 'pending', label: 'Pendientes' },
  { id: 'active', label: 'Activos' },
  { id: 'delivered', label: 'Entregados' },
  { id: 'cancelled', label: 'Cancelados' },
]

interface OrdersManagerProps {
  storeId: string
  orders: any[]
}

export function OrdersManager({ storeId, orders: initialOrders }: OrdersManagerProps) {
  const [orders, setOrders] = useState(initialOrders)
  const [activeTab, setActiveTab] = useState('all')

  const updateStatus = async (orderId: string, newStatus: OrderStatus) => {
    const supabase = createClient() as any
    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq('id', orderId)

    if (error) {
      toast.error('Error al actualizar el estado')
      return
    }

    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    )
    toast.success(`Estado actualizado: ${getOrderStatusLabel(newStatus)}`)
  }

  const filteredOrders = orders.filter((o) => {
    if (activeTab === 'all') return true
    if (activeTab === 'pending') return o.status === 'pending'
    if (activeTab === 'active')
      return ['confirmed', 'preparing', 'ready', 'out_for_delivery'].includes(o.status)
    if (activeTab === 'delivered') return o.status === 'delivered'
    if (activeTab === 'cancelled') return o.status === 'cancelled'
    return true
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Pedidos</h1>
        <p className="text-muted-foreground text-sm mt-1">{orders.length} pedidos en total</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all',
              activeTab === tab.id
                ? 'bg-primary text-white'
                : 'bg-muted text-muted-foreground hover:bg-muted/70'
            )}
          >
            {tab.label}
            {tab.id !== 'all' && (
              <span className="ml-1.5 text-xs opacity-70">
                ({orders.filter((o) => {
                  if (tab.id === 'pending') return o.status === 'pending'
                  if (tab.id === 'active') return ['confirmed', 'preparing', 'ready', 'out_for_delivery'].includes(o.status)
                  if (tab.id === 'delivered') return o.status === 'delivered'
                  if (tab.id === 'cancelled') return o.status === 'cancelled'
                  return false
                }).length})
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Orders list */}
      {filteredOrders.length === 0 ? (
        <div className="py-20 text-center">
          <Clock className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">No hay pedidos en esta categoría</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <Card key={order.id} className="rounded-2xl border overflow-hidden">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-sm">
                        #{order.id.slice(0, 8).toUpperCase()}
                      </p>
                      <Badge
                        className={cn('text-xs rounded-full border-0', getOrderStatusColor(order.status))}
                        variant="secondary"
                      >
                        {getOrderStatusLabel(order.status)}
                      </Badge>
                      <Badge variant="outline" className="text-xs rounded-full">
                        {order.delivery_type === 'delivery' ? '🚴 Envío' : '🏪 Retiro'}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {order.profiles?.full_name ?? 'Cliente'} · {order.profiles?.email}
                    </p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatDistanceToNow(new Date(order.created_at), {
                        addSuffix: true,
                        locale: es,
                      })}
                    </p>
                  </div>

                  <div className="text-right space-y-2">
                    <p className="text-lg font-bold text-primary">
                      {formatCurrency(order.total)}
                    </p>
                    <Select
                      value={order.status}
                      onValueChange={(v) => updateStatus(order.id, v as OrderStatus)}
                    >
                      <SelectTrigger className="w-44 h-8 text-xs rounded-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ORDER_STATUSES.map((s) => (
                          <SelectItem key={s} value={s} className="text-xs">
                            {getOrderStatusLabel(s)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Items */}
                <div className="mt-4 pt-4 border-t space-y-2">
                  {order.order_items?.map((item: any) => (
                    <div key={item.id} className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">
                        {item.quantity}× {item.product_name}
                      </span>
                      <span className="font-medium">
                        {formatCurrency(item.total_price)}
                      </span>
                    </div>
                  ))}
                </div>

                {order.delivery_address && (
                  <div className="mt-3 flex items-start gap-2 text-xs text-muted-foreground">
                    <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0 text-primary" />
                    <span>{order.delivery_address}</span>
                  </div>
                )}

                {order.notes && (
                  <div className="mt-2 p-3 bg-muted/50 rounded-xl text-xs text-muted-foreground">
                    💬 {order.notes}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
