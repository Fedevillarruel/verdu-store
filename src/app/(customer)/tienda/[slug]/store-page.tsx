'use client'

import Image from 'next/image'
import { useState } from 'react'
import {
  Star,
  Clock,
  MapPin,
  Phone,
  Bike,
  Heart,
  ChevronLeft,
  ShoppingBag,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ProductCard } from '@/components/product/product-card'
import { formatCurrency, formatDeliveryTime, isStoreOpen } from '@/lib/utils'
import { useAuthStore } from '@/lib/stores/auth.store'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import Link from 'next/link'
import { cn } from '@/lib/utils'

interface StorePageProps {
  store: any
  products: any[]
}

export function StorePage({ store, products }: StorePageProps) {
  const { user } = useAuthStore()
  const [isFavorite, setIsFavorite] = useState(false)
  const [activeCategory, setActiveCategory] = useState<string>('all')

  const storeOpen = isStoreOpen(store.store_hours ?? [])

  const categories = store.product_categories?.filter((c: any) =>
    products.some((p) => p.category_id === c.id)
  ) ?? []

  const filteredProducts =
    activeCategory === 'all'
      ? products
      : products.filter((p) => p.category_id === activeCategory)

  const featuredProducts = products.filter((p) => p.is_featured)

  const handleFavorite = async () => {
    if (!user) {
      toast.error('Iniciá sesión para guardar favoritos')
      return
    }
    const supabase = createClient() as any
    if (isFavorite) {
      await supabase
        .from('favorites')
        .delete()
        .eq('user_id', user.id)
        .eq('store_id', store.id)
      setIsFavorite(false)
    } else {
      await supabase.from('favorites').insert({ user_id: user.id, store_id: store.id })
      setIsFavorite(true)
    }
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* Back */}
      <div className="container mx-auto px-4 pt-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Volver
        </Link>
      </div>

      {/* Cover */}
      <div className="relative h-56 md:h-72 bg-muted overflow-hidden">
        {store.cover_url ? (
          <Image
            src={store.cover_url}
            alt={`Portada de ${store.name}`}
            fill
            className="object-cover"
            priority
            sizes="100vw"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
            <ShoppingBag className="w-16 h-16 text-primary/30" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
      </div>

      {/* Store Info */}
      <div className="container mx-auto px-4">
        <div className="relative -mt-14 mb-6">
          <div className="bg-card rounded-2xl border p-5 shadow-lg">
            <div className="flex items-start gap-4">
              {/* Logo */}
              <div className="relative w-20 h-20 rounded-2xl overflow-hidden border-2 border-background shadow-md bg-muted shrink-0">
                {store.logo_url ? (
                  <Image src={store.logo_url} alt={store.name} fill className="object-cover" sizes="80px" />
                ) : (
                  <div className="w-full h-full bg-primary flex items-center justify-center">
                    <span className="text-white font-bold text-2xl">{store.name[0]}</span>
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h1 className="text-xl font-bold leading-tight">{store.name}</h1>
                    <div className="flex items-center gap-1 mt-0.5">
                      <Badge
                        className={cn(
                          'text-xs rounded-full',
                          storeOpen
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        )}
                        variant="secondary"
                      >
                        {storeOpen ? 'Abierto ahora' : 'Cerrado'}
                      </Badge>
                    </div>
                  </div>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleFavorite}
                    className="rounded-full shrink-0"
                  >
                    <Heart
                      className={cn(
                        'w-5 h-5',
                        isFavorite && 'fill-red-500 text-red-500'
                      )}
                    />
                  </Button>
                </div>

                {store.description && (
                  <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                    {store.description}
                  </p>
                )}
              </div>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-4 border-t">
              {store.rating > 0 && (
                <div className="flex items-center gap-1.5 text-sm">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400 shrink-0" />
                  <span className="font-medium">{store.rating.toFixed(1)}</span>
                  <span className="text-muted-foreground text-xs">({store.total_orders})</span>
                </div>
              )}
              <div className="flex items-center gap-1.5 text-sm">
                <Clock className="w-4 h-4 text-muted-foreground shrink-0" />
                <span>{formatDeliveryTime(store.estimated_delivery_minutes)}</span>
              </div>
              <div className="flex items-center gap-1.5 text-sm">
                <Bike className="w-4 h-4 text-muted-foreground shrink-0" />
                <span>
                  {store.delivery_fee === 0
                    ? 'Envío gratis'
                    : formatCurrency(store.delivery_fee)}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-sm">
                <MapPin className="w-4 h-4 text-muted-foreground shrink-0" />
                <span className="truncate">{store.city}</span>
              </div>
            </div>

            {store.minimum_order > 0 && (
              <p className="text-xs text-muted-foreground mt-2">
                Pedido mínimo: {formatCurrency(store.minimum_order)}
                {store.free_delivery_threshold &&
                  ` · Envío gratis desde ${formatCurrency(store.free_delivery_threshold)}`}
              </p>
            )}
          </div>
        </div>

        {/* Products section */}
        <div className="pb-24">
          {/* Category tabs */}
          <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 mb-6">
            <button
              onClick={() => setActiveCategory('all')}
              className={cn(
                'flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all',
                activeCategory === 'all'
                  ? 'bg-primary text-white'
                  : 'bg-muted text-muted-foreground hover:bg-muted/70'
              )}
            >
              Todos ({products.length})
            </button>
            {categories.map((cat: any) => {
              const count = products.filter((p) => p.category_id === cat.id).length
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={cn(
                    'flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all',
                    activeCategory === cat.id
                      ? 'bg-primary text-white'
                      : 'bg-muted text-muted-foreground hover:bg-muted/70'
                  )}
                >
                  {cat.name} ({count})
                </button>
              )
            })}
          </div>

          {/* Featured products */}
          {activeCategory === 'all' && featuredProducts.length > 0 && (
            <div className="mb-8">
              <h2 className="text-lg font-bold mb-4">⭐ Destacados</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {featuredProducts.slice(0, 5).map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    storeId={store.id}
                    storeName={store.name}
                  />
                ))}
              </div>
            </div>
          )}

          {/* All products */}
          <div>
            {activeCategory !== 'all' && (
              <h2 className="text-lg font-bold mb-4">
                {categories.find((c: any) => c.id === activeCategory)?.name}
              </h2>
            )}
            {activeCategory === 'all' && featuredProducts.length > 0 && (
              <h2 className="text-lg font-bold mb-4">Todos los productos</h2>
            )}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  storeId={store.id}
                  storeName={store.name}
                />
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <div className="py-16 text-center">
                <p className="text-muted-foreground">No hay productos en esta categoría</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
