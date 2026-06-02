import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Package, Clock, CheckCircle, XCircle, ChevronRight } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { formatCurrency, getOrderStatusColor, getOrderStatusLabel } from '@/lib/utils'
import { cn } from '@/lib/utils'
import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Mis pedidos' }

export default async function OrdersPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login?redirectTo=/pedidos')

  const { data: orders } = await supabase
    .from('orders')
    .select(`
      *,
      stores (id, name, slug, logo_url),
      order_items (product_name, quantity, unit_price)
    `)
    .eq('customer_id', user.id)
    .order('created_at', { ascending: false })

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">Mis pedidos</h1>

      {!orders || orders.length === 0 ? (
        <div className="py-24 text-center space-y-4">
          <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto">
            <Package className="w-10 h-10 text-muted-foreground" />
          </div>
          <div>
            <p className="font-semibold text-lg">Sin pedidos todavía</p>
            <p className="text-muted-foreground mt-1">
              Cuando hagas tu primer pedido, aparecerá acá.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-white font-medium hover:bg-primary/90 transition-colors"
          >
            Explorar tiendas
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order: any) => (
            <div
              key={order.id}
              className="bg-card border rounded-2xl p-5 space-y-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold">
                      {order.stores?.name ?? 'Tienda'}
                    </p>
                    <Badge
                      className={cn('text-xs rounded-full border-0', getOrderStatusColor(order.status))}
                      variant="secondary"
                    >
                      {getOrderStatusLabel(order.status)}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {formatDistanceToNow(new Date(order.created_at), {
                      addSuffix: true,
                      locale: es,
                    })}
                  </p>
                </div>
                <p className="font-bold text-primary shrink-0">
                  {formatCurrency(order.total)}
                </p>
              </div>

              <div className="text-sm text-muted-foreground">
                {order.order_items
                  ?.slice(0, 3)
                  .map((item: any) => `${item.quantity}× ${item.product_name}`)
                  .join(', ')}
                {(order.order_items?.length ?? 0) > 3 &&
                  ` +${order.order_items.length - 3} más`}
              </div>

              {order.status === 'delivered' && (
                <Link
                  href={`/tienda/${order.stores?.slug}`}
                  className="flex items-center justify-between w-full px-4 py-2.5 rounded-xl bg-primary/5 text-primary text-sm font-medium hover:bg-primary/10 transition-colors"
                >
                  Volver a pedir
                  <ChevronRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
