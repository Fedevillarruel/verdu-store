import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ProductsManager } from './products-manager'

export default async function DashboardProductsPage() {
  const supabase = await createClient() as any
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: store } = await supabase
    .from('stores')
    .select('id, name')
    .eq('owner_id', user.id)
    .single()

  if (!store) redirect('/dashboard')

  const [productsResult, categoriesResult] = await Promise.all([
    supabase
      .from('products')
      .select('*, product_categories (id, name)')
      .eq('store_id', store.id)
      .order('created_at', { ascending: false }),
    supabase
      .from('product_categories')
      .select('*')
      .eq('store_id', store.id)
      .order('display_order'),
  ])

  return (
    <ProductsManager
      storeId={store.id}
      storeName={store.name}
      products={productsResult.data ?? []}
      categories={categoriesResult.data ?? []}
    />
  )
}
