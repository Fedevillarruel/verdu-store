'use client'

import { useEffect, useState } from 'react'
import { useLocationStore } from '@/lib/stores/location.store'
import { createClient } from '@/lib/supabase/client'
import { NearbyStore } from '@/types'
import { StoreCard } from '@/components/store/store-card'
import { StoreCardSkeleton } from '@/components/shared/store-card-skeleton'
import { SearchBar } from '@/components/home/search-bar'
import { CategoryFilter } from '@/components/home/category-filter'
import { HeroBanner } from '@/components/home/hero-banner'
import { MapPin, AlertCircle, Store } from 'lucide-react'
import { useSearchParams } from 'next/navigation'

const CATEGORIES = [
  { id: 'all', label: 'Todo', emoji: '🛒' },
  { id: 'frutas', label: 'Frutas', emoji: '🍎' },
  { id: 'verduras', label: 'Verduras', emoji: '🥦' },
  { id: 'citricos', label: 'Cítricos', emoji: '🍊' },
  { id: 'organicos', label: 'Orgánicos', emoji: '🌿' },
  { id: 'tropicales', label: 'Tropicales', emoji: '🍍' },
]

export function HomeContent() {
  const { location } = useLocationStore()
  const [stores, setStores] = useState<NearbyStore[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeCategory, setActiveCategory] = useState('all')
  const searchParams = useSearchParams()
  const query = searchParams.get('q') ?? ''

  useEffect(() => {
    const fetchStores = async () => {
      if (!location) return

      setIsLoading(true)
      setError(null)

      try {
        const supabase = createClient() as any
        const { data, error: supabaseError } = await supabase.rpc('get_nearby_stores', {
          user_lat: location.lat,
          user_lng: location.lng,
          radius_km: 15,
        })

        if (supabaseError) throw supabaseError

        const now = new Date()
        const dayOfWeek = now.getDay()
        const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

        const storesWithStatus: NearbyStore[] = (data ?? []).map((store: any) => ({
          ...store,
          is_open: true,
        }))

        setStores(storesWithStatus)
      } catch (err) {
        setError('No pudimos cargar las tiendas. Intentá de nuevo.')
        setStores([])
      } finally {
        setIsLoading(false)
      }
    }

    fetchStores()
  }, [location])

  const filteredStores = stores.filter((store) => {
    if (query) {
      return store.name.toLowerCase().includes(query.toLowerCase()) ||
        store.city?.toLowerCase().includes(query.toLowerCase())
    }
    return true
  })

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <HeroBanner />

      {/* Main content */}
      <div className="container mx-auto px-4 py-8 space-y-8">
        {/* Search */}
        <SearchBar />

        {/* Categories */}
        <CategoryFilter
          categories={CATEGORIES}
          active={activeCategory}
          onChange={setActiveCategory}
        />

        {/* Location info */}
        {location?.address && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="w-4 h-4 text-primary" />
            <span>Mostrando tiendas cerca de <strong>{location.address}</strong></span>
          </div>
        )}

        {/* Stores grid */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">
              {query ? `Resultados para "${query}"` : 'Verdulerías cercanas'}
            </h2>
            {!isLoading && (
              <span className="text-sm text-muted-foreground">
                {filteredStores.length} {filteredStores.length === 1 ? 'tienda' : 'tiendas'}
              </span>
            )}
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <StoreCardSkeleton key={i} />
              ))}
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
              <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center">
                <AlertCircle className="w-8 h-8 text-destructive" />
              </div>
              <div>
                <p className="font-medium">{error}</p>
              </div>
            </div>
          ) : filteredStores.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
              <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center">
                <Store className="w-8 h-8 text-muted-foreground" />
              </div>
              <div>
                <p className="font-semibold text-lg">No encontramos tiendas</p>
                <p className="text-muted-foreground mt-1">
                  {query
                    ? `No hay resultados para "${query}"`
                    : 'No hay verdulerías disponibles en tu zona por ahora.'}
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredStores.map((store, i) => (
                <div
                  key={store.id}
                  className="animate-fade-in"
                  style={{ animationDelay: `${i * 50}ms` }}
                >
                  <StoreCard store={store} />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
