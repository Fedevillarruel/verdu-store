import Link from 'next/link'
import Image from 'next/image'
import { Star, Clock, MapPin, Bike, ShoppingBag } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { NearbyStore } from '@/types'
import { formatCurrency, formatDeliveryTime, formatDistance } from '@/lib/utils'
import { cn } from '@/lib/utils'

interface StoreCardProps {
  store: NearbyStore
  className?: string
}

export function StoreCard({ store, className }: StoreCardProps) {
  const isOpen = store.is_open

  return (
    <Link href={`/tienda/${store.slug}`} className="block group">
      <article
        className={cn(
          'rounded-2xl overflow-hidden border bg-card transition-all duration-200',
          'hover:shadow-lg hover:shadow-black/8 hover:-translate-y-0.5',
          !isOpen && 'opacity-70',
          className
        )}
      >
        {/* Cover Image */}
        <div className="relative h-40 overflow-hidden bg-muted">
          {store.cover_url ? (
            <Image
              src={store.cover_url}
              alt={store.name}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
              <ShoppingBag className="w-10 h-10 text-primary/40" />
            </div>
          )}

          {/* Status badge */}
          <div className="absolute top-3 right-3">
            <Badge
              className={cn(
                'text-xs rounded-full',
                isOpen
                  ? 'bg-green-500/90 text-white border-0'
                  : 'bg-black/50 text-white border-0'
              )}
            >
              {isOpen ? 'Abierto' : 'Cerrado'}
            </Badge>
          </div>

          {store.free_delivery_threshold && (
            <div className="absolute top-3 left-3">
              <Badge className="bg-primary/90 text-white border-0 text-xs rounded-full">
                Envío gratis desde {formatCurrency(store.free_delivery_threshold)}
              </Badge>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="p-4">
          <div className="flex items-start gap-3">
            {/* Logo */}
            <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-muted border shrink-0 -mt-8 shadow-md">
              {store.logo_url ? (
                <Image
                  src={store.logo_url}
                  alt={`Logo de ${store.name}`}
                  fill
                  className="object-cover"
                  sizes="48px"
                />
              ) : (
                <div className="w-full h-full bg-primary flex items-center justify-center">
                  <span className="text-white font-bold text-sm">
                    {store.name[0]}
                  </span>
                </div>
              )}
            </div>

            {/* Name & location */}
            <div className="flex-1 min-w-0 pt-0.5">
              <h3 className="font-semibold text-sm leading-tight line-clamp-1">
                {store.name}
              </h3>
              {store.city && (
                <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                  <MapPin className="w-3 h-3 shrink-0" />
                  <span className="truncate">{store.city}</span>
                </p>
              )}
            </div>

            {/* Rating */}
            {store.rating > 0 && (
              <div className="flex items-center gap-1 shrink-0">
                <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                <span className="text-sm font-medium">{store.rating.toFixed(1)}</span>
              </div>
            )}
          </div>

          {/* Stats */}
          <div className="flex items-center gap-3 mt-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {formatDeliveryTime(store.estimated_delivery_minutes)}
            </span>
            <span className="text-border">·</span>
            <span className="flex items-center gap-1">
              <Bike className="w-3.5 h-3.5" />
              {store.delivery_fee === 0
                ? 'Envío gratis'
                : formatCurrency(store.delivery_fee)}
            </span>
            {store.distance_km !== undefined && (
              <>
                <span className="text-border">·</span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {formatDistance(store.distance_km)}
                </span>
              </>
            )}
          </div>
        </div>
      </article>
    </Link>
  )
}
