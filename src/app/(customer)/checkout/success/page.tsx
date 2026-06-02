import { CheckCircle, ArrowRight, Package } from 'lucide-react'
import Link from 'next/link'

export default function CheckoutSuccessPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-background px-4">
      <div className="text-center space-y-6 max-w-sm animate-scale-in">
        <div className="w-24 h-24 rounded-full bg-green-100 flex items-center justify-center mx-auto">
          <CheckCircle className="w-12 h-12 text-green-500" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">¡Pedido confirmado!</h1>
          <p className="text-muted-foreground mt-2">
            Tu pago fue procesado exitosamente. Prepará los bolsos 🛍️
          </p>
        </div>
        <div className="flex flex-col gap-3">
          <Link
            href="/pedidos"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-primary text-white font-medium hover:bg-primary/90 transition-colors"
          >
            <Package className="w-4 h-4" />
            Ver mis pedidos
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full hover:bg-muted transition-colors font-medium"
          >
            Seguir comprando
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  )
}
