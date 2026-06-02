import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Configuración' }

const DAYS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']

export default async function ConfiguracionPage() {
  const supabase = await createClient() as any
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: store } = await supabase
    .from('stores')
    .select('id')
    .eq('owner_id', user.id)
    .single()

  if (!store) redirect('/dashboard')

  const { data: hours } = await supabase
    .from('store_hours')
    .select('*')
    .eq('store_id', store.id)
    .order('day_of_week')

  const hoursMap: Record<number, any> = {}
  for (const h of hours ?? []) hoursMap[h.day_of_week] = h

  return (
    <div className="space-y-6 max-w-xl">
      <div>
        <h1 className="text-2xl font-bold">Configuración</h1>
        <p className="text-muted-foreground text-sm mt-1">Horarios y zonas de entrega</p>
      </div>

      <Card className="rounded-2xl border-0 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Horarios de atención</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {DAYS.map((day, i) => {
            const h = hoursMap[i]
            return (
              <div key={day} className="flex items-center justify-between text-sm py-1 border-b last:border-0">
                <span className="font-medium w-28">{day}</span>
                {!h || h.is_closed ? (
                  <span className="text-muted-foreground">Cerrado</span>
                ) : (
                  <span className="text-muted-foreground">
                    {h.opens_at?.slice(0, 5)} – {h.closes_at?.slice(0, 5)}
                  </span>
                )}
              </div>
            )
          })}
          <p className="text-xs text-muted-foreground pt-2">
            Para modificar los horarios contactá al soporte.
          </p>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-0 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Notificaciones</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Las notificaciones por email están activadas automáticamente para nuevos pedidos.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
