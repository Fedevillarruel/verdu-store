'use client'

import { useCartStore } from '@/lib/stores/cart.store'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { formatCurrency } from '@/lib/utils'
import { ScrollArea } from '@/components/ui/scroll-area'

interface CartDrawerProps {
  open: boolean
  onClose: () => void
}

export function CartDrawer({ open, onClose }: CartDrawerProps) {
  const { cart, updateQuantity, removeItem, getSubtotal } = useCartStore()
  const subtotal = getSubtotal()

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent className="w-full sm:max-w-[420px] flex flex-col p-0">
        <SheetHeader className="px-6 py-4 border-b">
          <SheetTitle className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-primary" />
            Tu carrito
            {cart && (
              <Badge variant="secondary" className="ml-auto text-xs">
                {cart.storeName}
              </Badge>
            )}
          </SheetTitle>
        </SheetHeader>

        {!cart || cart.items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 p-6 text-center">
            <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center">
              <ShoppingBag className="w-8 h-8 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium">Tu carrito está vacío</p>
              <p className="text-sm text-muted-foreground mt-1">
                Agregá productos de una verdulería para comenzar
              </p>
            </div>
            <Button onClick={onClose} variant="outline" className="mt-2">
              Explorar tiendas
            </Button>
          </div>
        ) : (
          <>
            <ScrollArea className="flex-1 px-6">
              <div className="py-4 space-y-4">
                {cart.items.map((item) => (
                  <div
                    key={item.product.id}
                    className="flex items-center gap-3 animate-fade-in"
                  >
                    <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-muted shrink-0">
                      <Image
                        src={item.product.image_url}
                        alt={item.product.name}
                        fill
                        className="object-cover"
                        sizes="64px"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium line-clamp-1">
                        {item.product.name}
                      </p>
                      <p className="text-sm text-primary font-semibold mt-0.5">
                        {formatCurrency(item.product.price * item.quantity)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatCurrency(item.product.price)} / {item.product.unit}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() =>
                          updateQuantity(item.product.id, item.quantity - 1)
                        }
                        className="w-7 h-7 rounded-full border flex items-center justify-center hover:bg-muted transition-colors"
                        aria-label="Disminuir"
                      >
                        {item.quantity === 1 ? (
                          <Trash2 className="w-3 h-3 text-destructive" />
                        ) : (
                          <Minus className="w-3 h-3" />
                        )}
                      </button>
                      <span className="w-6 text-center text-sm font-medium">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() =>
                          updateQuantity(item.product.id, item.quantity + 1)
                        }
                        className="w-7 h-7 rounded-full border flex items-center justify-center hover:bg-muted transition-colors"
                        aria-label="Aumentar"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>

            {/* Summary */}
            <div className="px-6 py-4 border-t space-y-3 bg-muted/30">
              <div className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Envío</span>
                  <span className="text-muted-foreground">Calculado al pagar</span>
                </div>
              </div>
              <Separator />
              <div className="flex justify-between font-semibold">
                <span>Total estimado</span>
                <span className="text-primary">{formatCurrency(subtotal)}</span>
              </div>

              <Link
                href="/checkout"
                onClick={onClose}
                className="w-full inline-flex items-center justify-center gap-2 h-12 rounded-full bg-primary text-white font-medium hover:bg-primary/90 transition-colors text-sm"
              >
                Ir al checkout
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
