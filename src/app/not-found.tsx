import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center space-y-6 px-4">
        <div className="space-y-2">
          <p className="text-8xl font-black text-primary">404</p>
          <h1 className="text-2xl font-bold">Página no encontrada</h1>
          <p className="text-muted-foreground max-w-sm mx-auto">
            La página que buscás no existe o fue movida.
          </p>
        </div>
        <div className="flex items-center justify-center gap-3 flex-wrap">
          <Link
            href="/"
            className="px-6 py-3 rounded-full bg-primary text-white font-medium hover:bg-primary/90 transition-colors"
          >
            Ir al inicio
          </Link>
          <Link
            href="/pedidos"
            className="px-6 py-3 rounded-full border font-medium hover:bg-muted transition-colors"
          >
            Mis pedidos
          </Link>
        </div>
      </div>
    </div>
  )
}
