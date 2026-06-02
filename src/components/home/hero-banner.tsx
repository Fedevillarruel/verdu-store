import { ArrowRight, Leaf, Zap, Shield } from 'lucide-react'
import Link from 'next/link'

export function HeroBanner() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-background">
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full bg-primary/8 blur-3xl" />
      </div>

      <div className="container mx-auto px-4 py-12 md:py-16 relative">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-medium mb-6">
            <Leaf className="w-3.5 h-3.5" />
            Siempre fresco, siempre cerca
          </div>

          <h1 className="text-3xl md:text-5xl font-bold tracking-tight leading-tight">
            Las mejores{' '}
            <span className="gradient-text">verdulerías</span>
            {' '}de tu barrio
          </h1>

          <p className="mt-4 text-base md:text-lg text-muted-foreground leading-relaxed max-w-lg">
            Comprá frutas y verduras frescas online. Entrega rápida o retiro en el
            local. Sin colas, sin demoras.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="#stores"
              className="inline-flex items-center gap-2 px-6 h-12 rounded-full bg-primary text-white font-medium hover:bg-primary/90 transition-colors text-sm"
            >
              Ver tiendas cercanas
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/register?type=store"
              className="inline-flex items-center px-6 h-12 rounded-full border font-medium hover:bg-muted transition-colors text-sm"
            >
              Sumá tu verdulería
            </Link>
          </div>

          {/* Trust badges */}
          <div className="mt-10 flex flex-wrap gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-primary" />
              Entrega en 30 min
            </div>
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-primary" />
              Pago seguro
            </div>
            <div className="flex items-center gap-2">
              <Leaf className="w-4 h-4 text-primary" />
              Siempre fresco
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
