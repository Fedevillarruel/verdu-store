import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { StorePage } from './store-page'
import type { Metadata } from 'next'

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const supabase = await createClient() as any
  const { data: store } = await supabase
    .from('stores')
    .select('name, description, city')
    .eq('slug', slug)
    .single()

  if (!store) return { title: 'Tienda no encontrada' }

  return {
    title: `${store.name} — Verdulería en ${store.city}`,
    description: store.description ?? `Comprá en ${store.name}, verdulería de ${store.city}.`,
    openGraph: {
      title: store.name,
      description: store.description ?? undefined,
    },
  }
}

export default async function Page({ params }: Props) {
  const { slug } = await params
  const supabase = await createClient() as any

  const { data: store, error } = await supabase
    .from('stores')
    .select(`
      *,
      store_hours (*),
      product_categories (*, products (count))
    `)
    .eq('slug', slug)
    .eq('is_active', true)
    .eq('is_approved', true)
    .single()

  if (error || !store) {
    notFound()
  }

  const { data: products } = await supabase
    .from('products')
    .select('*, product_categories (id, name, slug)')
    .eq('store_id', store.id)
    .eq('is_available', true)
    .order('is_featured', { ascending: false })
    .order('name')

  return <StorePage store={store as any} products={products ?? []} />
}
