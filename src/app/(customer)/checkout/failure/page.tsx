import { XCircle } from 'lucide-react'
import Link from 'next/link'

export default function CheckoutFailurePage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center space-y-6 max-w-sm animate-scale-in">
        <div className="w-24 h-24 rounded-full bg-red-100 flex items-center justify-center mx-auto">
          <XCircle className="w-12 h-12 text-red-500" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">El pago no se completó</h1>
          <p className="text-muted-foreground mt-2">
            Hubo un problema con tu pago. Podés intentarlo de nuevo.
          </p>
        </div>
        <Link
          href="/checkout"
          className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-primary text-white font-medium hover:bg-primary/90 transition-colors"
        >
          Reintentar pago
        </Link>
      </div>
    </div>
  )
}
