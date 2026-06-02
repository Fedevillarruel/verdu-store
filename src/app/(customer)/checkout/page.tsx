'use client'

import { useState } from 'react'
import { useCartStore } from '@/lib/stores/cart.store'
import { useAuthStore } from '@/lib/stores/auth.store'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { checkoutSchema, CheckoutFormData } from '@/lib/validations'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import {
  MapPin,
  Store,
  CreditCard,
  Loader2,
  ChevronLeft,
  Package,
  Clock,
  CheckCircle,
} from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { formatCurrency } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'

type Step = 'delivery' | 'payment' | 'confirming'

export default function CheckoutPage() {
  const router = useRouter()
  const { cart, getSubtotal, clearCart } = useCartStore()
  const { user } = useAuthStore()
  const [step, setStep] = useState<Step>('delivery')
  const [deliveryFee, setDeliveryFee] = useState(0)
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { delivery_type: 'delivery', notes: '' },
  })

  const deliveryType = watch('delivery_type')
  const subtotal = getSubtotal()
  const total = subtotal + deliveryFee

  if (!cart || cart.items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 text-center space-y-4">
        <Package className="w-16 h-16 mx-auto text-muted-foreground" />
        <h2 className="text-xl font-bold">Tu carrito está vacío</h2>
        <Link href="/" className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-primary text-white font-medium hover:bg-primary/90 transition-colors">Explorar tiendas</Link>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-xl font-bold">Iniciá sesión para continuar</h2>
        <Link href="/login?redirectTo=/checkout" className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-primary text-white font-medium hover:bg-primary/90 transition-colors">Iniciar sesión</Link>
      </div>
    )
  }

  const onSubmit = async (data: CheckoutFormData) => {
    setIsLoading(true)
    setStep('confirming')

    try {
      const supabase = createClient() as any

      // Create order
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert([{
          customer_id: user.id,
          store_id: cart.storeId,
          delivery_type: data.delivery_type,
          delivery_address: data.delivery_address ?? null,
          subtotal,
          delivery_fee: deliveryFee,
          total,
          notes: data.notes ?? null,
          status: 'pending',
        }])
        .select()
        .single()

      if (orderError || !order) throw orderError

      // Insert order items
      const items = cart.items.map((item) => ({
        order_id: order.id,
        product_id: item.product.id,
        product_name: item.product.name,
        product_image_url: item.product.image_url,
        unit: item.product.unit,
        quantity: item.quantity,
        unit_price: item.product.price,
        total_price: item.product.price * item.quantity,
      }))

      const { error: itemsError } = await supabase.from('order_items').insert(items)
      if (itemsError) throw itemsError

      // Create payment preference
      const response = await fetch('/api/mercadopago/create-preference', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: order.id,
          storeId: cart.storeId,
          storeName: cart.storeName,
          items: cart.items.map((item) => ({
            id: item.product.id,
            title: item.product.name,
            quantity: item.quantity,
            unit_price: item.product.price,
            currency_id: 'ARS',
          })),
          payer: {
            name: user.full_name ?? user.email ?? 'Cliente',
            email: user.email,
          },
          totalAmount: total,
        }),
      })

      if (!response.ok) throw new Error('Error al crear preferencia de pago')

      const { init_point } = await response.json()

      clearCart()
      window.location.href = init_point
    } catch (err) {
      toast.error('Error al procesar el pedido. Intentá de nuevo.')
      setStep('delivery')
      setIsLoading(false)
    }
  }

  if (step === 'confirming') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 mx-auto text-primary animate-spin" />
          <h2 className="text-xl font-bold">Procesando tu pedido…</h2>
          <p className="text-muted-foreground">Te redirigimos a Mercado Pago</p>
        </div>
      </div>
    )
  }

  const steps = [
    { id: 'delivery', label: 'Entrega', icon: MapPin },
    { id: 'payment', label: 'Pago', icon: CreditCard },
  ]

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-bold">Checkout</h1>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-3 mb-8">
        {steps.map((s, i) => {
          const Icon = s.icon
          const isActive = step === s.id
          const isDone = steps.findIndex((x) => x.id === step) > i
          return (
            <div key={s.id} className="flex items-center gap-2">
              <div
                className={cn(
                  'flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all',
                  isActive && 'bg-primary text-white',
                  isDone && 'bg-primary/10 text-primary',
                  !isActive && !isDone && 'bg-muted text-muted-foreground'
                )}
              >
                {isDone ? (
                  <CheckCircle className="w-4 h-4" />
                ) : (
                  <Icon className="w-4 h-4" />
                )}
                {s.label}
              </div>
              {i < steps.length - 1 && (
                <div className="w-8 h-px bg-border" />
              )}
            </div>
          )
        })}
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left panel */}
          <div className="lg:col-span-2 space-y-4">
            {/* Delivery type */}
            {step === 'delivery' && (
              <div className="bg-card border rounded-2xl p-5 space-y-5 animate-fade-in">
                <h2 className="font-semibold flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-primary" />
                  ¿Cómo querés recibir tu pedido?
                </h2>

                <RadioGroup
                  value={deliveryType}
                  onValueChange={(v) => {
                    setValue('delivery_type', v as 'delivery' | 'pickup')
                    setDeliveryFee(v === 'delivery' ? 500 : 0)
                  }}
                  className="grid grid-cols-2 gap-3"
                >
                  {[
                    { value: 'delivery', label: 'Envío a domicilio', icon: MapPin, desc: 'Recibilo en tu casa' },
                    { value: 'pickup', label: 'Retiro en tienda', icon: Store, desc: 'Sin costo de envío' },
                  ].map((opt) => {
                    const Icon = opt.icon
                    return (
                      <label
                        key={opt.value}
                        className={cn(
                          'flex flex-col gap-2 p-4 rounded-xl border-2 cursor-pointer transition-all',
                          deliveryType === opt.value
                            ? 'border-primary bg-primary/5'
                            : 'border-border hover:border-border/80'
                        )}
                      >
                        <RadioGroupItem value={opt.value} className="sr-only" />
                        <Icon className={cn('w-5 h-5', deliveryType === opt.value ? 'text-primary' : 'text-muted-foreground')} />
                        <div>
                          <p className="font-medium text-sm">{opt.label}</p>
                          <p className="text-xs text-muted-foreground">{opt.desc}</p>
                        </div>
                      </label>
                    )
                  })}
                </RadioGroup>

                {deliveryType === 'delivery' && (
                  <div className="space-y-2 animate-fade-in">
                    <Label>Dirección de entrega *</Label>
                    <Input
                      {...register('delivery_address')}
                      placeholder="Ej: Av. Corrientes 1234, CABA"
                      className="rounded-xl"
                    />
                    {errors.delivery_address && (
                      <p className="text-xs text-destructive">
                        {errors.delivery_address.message}
                      </p>
                    )}
                  </div>
                )}

                <div className="space-y-2">
                  <Label>Notas para la tienda (opcional)</Label>
                  <Textarea
                    {...register('notes')}
                    placeholder="Ej: Dejar en portería, llamar al llegar…"
                    className="rounded-xl resize-none"
                    rows={3}
                  />
                </div>

                <Button
                  type="button"
                  onClick={() => setStep('payment')}
                  className="w-full rounded-full h-12"
                >
                  Continuar al pago
                </Button>
              </div>
            )}

            {step === 'payment' && (
              <div className="bg-card border rounded-2xl p-5 space-y-5 animate-fade-in">
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-primary" />
                    Método de pago
                  </h2>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setStep('delivery')}
                  >
                    Editar entrega
                  </Button>
                </div>

                <div className="p-4 bg-muted/50 rounded-xl border flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#009EE3] flex items-center justify-center shrink-0">
                    <span className="text-white font-bold text-xs">MP</span>
                  </div>
                  <div>
                    <p className="font-medium text-sm">Mercado Pago</p>
                    <p className="text-xs text-muted-foreground">
                      Tarjetas, efectivo y más métodos
                    </p>
                  </div>
                  <Badge className="ml-auto bg-green-100 text-green-700 border-0">
                    Recomendado
                  </Badge>
                </div>

                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full rounded-full h-12 gap-2"
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CreditCard className="w-4 h-4" />
                  )}
                  Pagar {formatCurrency(total)}
                </Button>

                <p className="text-xs text-center text-muted-foreground">
                  Serás redirigido a Mercado Pago para completar el pago de forma segura.
                </p>
              </div>
            )}
          </div>

          {/* Order summary */}
          <div>
            <div className="bg-card border rounded-2xl p-5 space-y-4 sticky top-20">
              <h3 className="font-semibold">Resumen del pedido</h3>

              <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                {cart.items.map((item) => (
                  <div key={item.product.id} className="flex items-center gap-3">
                    <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-muted shrink-0">
                      <Image
                        src={item.product.image_url}
                        alt={item.product.name}
                        fill
                        className="object-cover"
                        sizes="48px"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium line-clamp-1">{item.product.name}</p>
                      <p className="text-xs text-muted-foreground">×{item.quantity}</p>
                    </div>
                    <span className="text-sm font-semibold shrink-0">
                      {formatCurrency(item.product.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <Separator />

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Envío</span>
                  <span>
                    {deliveryFee === 0 ? (
                      <span className="text-green-600 font-medium">Gratis</span>
                    ) : (
                      formatCurrency(deliveryFee)
                    )}
                  </span>
                </div>
              </div>

              <Separator />

              <div className="flex justify-between font-bold text-base">
                <span>Total</span>
                <span className="text-primary">{formatCurrency(total)}</span>
              </div>

              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="w-3.5 h-3.5" />
                Entrega estimada en 30-45 min
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
