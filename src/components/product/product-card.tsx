'use client'

import Image from 'next/image'
import { Plus, Minus, ShoppingCart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Product } from '@/types/database'
import { useCartStore } from '@/lib/stores/cart.store'
import { formatCurrency } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { useState } from 'react'

interface ProductCardProps {
  product: Product
  storeId: string
  storeName: string
}

export function ProductCard({ product, storeId, storeName }: ProductCardProps) {
  const { cart, addItem, updateQuantity } = useCartStore()
  const [isAdding, setIsAdding] = useState(false)

  const cartItem = cart?.items.find((i) => i.product.id === product.id)
  const quantity = cartItem?.quantity ?? 0
  const isDifferentStore = cart && cart.storeId !== storeId

  const handleAdd = async () => {
    if (isDifferentStore) {
      if (!confirm(`Tenés productos de ${cart.storeName} en el carrito. ¿Querés vaciarlo y agregar este producto?`)) {
        return
      }
    }
    setIsAdding(true)
    addItem(product, storeId, storeName)
    toast.success(`${product.name} agregado al carrito`, {
      duration: 1500,
    })
    setTimeout(() => setIsAdding(false), 200)
  }

  if (!product.is_available) {
    return (
      <div className="rounded-2xl overflow-hidden border bg-card opacity-50">
        <div className="relative aspect-square bg-muted">
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            className="object-cover grayscale"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            loading="lazy"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black/30">
            <Badge className="bg-black/70 text-white border-0">Sin stock</Badge>
          </div>
        </div>
        <div className="p-3">
          <p className="text-sm font-medium line-clamp-1">{product.name}</p>
          <p className="text-xs text-muted-foreground">{product.unit}</p>
          <p className="text-sm font-semibold text-muted-foreground mt-1">
            {formatCurrency(product.price)}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div
      className={cn(
        'rounded-2xl overflow-hidden border bg-card transition-all duration-200',
        'hover:shadow-md hover:shadow-black/8 hover:-translate-y-0.5'
      )}
    >
      {/* Image */}
      <div className="relative aspect-square bg-muted overflow-hidden">
        <Image
          src={product.image_url}
          alt={product.name}
          fill
          className={cn(
            'object-cover transition-transform duration-300',
            'group-hover:scale-105'
          )}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
          loading="lazy"
        />
        {product.is_featured && (
          <div className="absolute top-2 left-2">
            <Badge className="bg-primary/90 text-white border-0 text-[10px] rounded-full">
              Destacado
            </Badge>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-3">
        <p className="text-sm font-medium line-clamp-1">{product.name}</p>
        <p className="text-xs text-muted-foreground">{product.unit}</p>

        <div className="flex items-center justify-between mt-2">
          <span className="text-base font-bold text-primary">
            {formatCurrency(product.price)}
          </span>

          {quantity === 0 ? (
            <button
              onClick={handleAdd}
              className={cn(
                'w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center',
                'hover:bg-primary/90 active:scale-95 transition-all duration-100',
                isAdding && 'scale-90'
              )}
              aria-label={`Agregar ${product.name}`}
            >
              <Plus className="w-4 h-4" />
            </button>
          ) : (
            <div className="flex items-center gap-1">
              <button
                onClick={() => updateQuantity(product.id, quantity - 1)}
                className="w-7 h-7 rounded-full border flex items-center justify-center hover:bg-muted transition-colors"
                aria-label="Disminuir"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="w-5 text-center text-sm font-semibold tabular-nums">
                {quantity}
              </span>
              <button
                onClick={() => updateQuantity(product.id, quantity + 1)}
                className="w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center hover:bg-primary/90 transition-colors"
                aria-label="Aumentar"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
