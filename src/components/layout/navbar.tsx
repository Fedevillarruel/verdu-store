'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { ShoppingCart, MapPin, User, Search, Menu, LogOut, Settings, Package } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useCartStore } from '@/lib/stores/cart.store'
import { useAuthStore } from '@/lib/stores/auth.store'
import { useLocationStore } from '@/lib/stores/location.store'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { CartDrawer } from '@/components/cart/cart-drawer'
import { useState } from 'react'
import { cn } from '@/lib/utils'

export function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const totalItems = useCartStore((s) => s.getTotalItems())
  const { user } = useAuthStore()
  const { location } = useLocationStore()
  const [cartOpen, setCartOpen] = useState(false)

  const isHomePage = pathname === '/'

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    toast.success('Sesión cerrada')
    router.push('/')
    router.refresh()
  }

  const userInitials = user?.full_name
    ? user.full_name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : user?.email?.[0].toUpperCase() ?? 'U'

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-50 w-full transition-all duration-300',
          'glass border-b border-border/50',
          'shadow-sm shadow-black/5'
        )}
      >
        <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center">
              <span className="text-white font-bold text-sm">V</span>
            </div>
            <span className="font-bold text-lg tracking-tight hidden sm:block">
              Verdu<span className="text-primary">Store</span>
            </span>
          </Link>

          {/* Location */}
          {location && (
            <button
              className="hidden md:flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
              onClick={() => {}}
            >
              <MapPin className="w-4 h-4 text-primary" />
              <span className="max-w-[160px] truncate">
                {location.address ?? `${location.lat.toFixed(3)}, ${location.lng.toFixed(3)}`}
              </span>
            </button>
          )}

          {/* Search - desktop */}
          <div className="flex-1 max-w-md hidden lg:block">
            <Link href="/?search=true">
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-muted hover:bg-muted/80 transition-colors cursor-pointer">
                <Search className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Buscar frutas, verduras…</span>
              </div>
            </Link>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {/* Cart */}
            <Button
              variant="ghost"
              size="sm"
              className="relative rounded-full h-10 w-10 p-0"
              onClick={() => setCartOpen(true)}
            >
              <ShoppingCart className="w-5 h-5" />
              {totalItems > 0 && (
                <Badge
                  variant="default"
                  className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-[10px] font-bold bg-primary animate-scale-in"
                >
                  {totalItems > 99 ? '99+' : totalItems}
                </Badge>
              )}
            </Button>

            {/* User Menu */}
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger>
                  <Button variant="ghost" size="sm" className="rounded-full h-10 w-10 p-0">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={user.avatar_url ?? undefined} />
                      <AvatarFallback className="text-xs bg-primary text-white">
                        {userInitials}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52 rounded-2xl p-1.5">
                  <div className="px-2 py-1.5 mb-1">
                    <p className="text-sm font-medium">{user.full_name ?? 'Usuario'}</p>
                    <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => router.push('/pedidos')} className="gap-2">
                    <Package className="w-4 h-4" />
                    Mis pedidos
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push('/perfil')} className="gap-2">
                    <Settings className="w-4 h-4" />
                    Mi perfil
                  </DropdownMenuItem>
                  {user.role === 'store_owner' && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => router.push('/dashboard')} className="gap-2">
                        <Menu className="w-4 h-4" />
                        Mi tienda
                      </DropdownMenuItem>
                    </>
                  )}
                  {user.role === 'admin' && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => router.push('/admin')} className="gap-2">
                        <Settings className="w-4 h-4" />
                        Panel admin
                      </DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="gap-2 text-destructive focus:text-destructive"
                  >
                    <LogOut className="w-4 h-4" />
                    Cerrar sesión
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-muted transition-colors"
                >
                  Ingresar
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center px-3 py-1.5 rounded-full bg-primary text-white text-sm font-medium hover:bg-primary/90 transition-colors"
                >
                  Registrarse
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  )
}
