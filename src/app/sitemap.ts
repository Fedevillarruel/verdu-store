import type { MetadataRoute } from 'next'
import { createClient } from '@/lib/supabase/server'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'https://verdu.store'

  const supabase = await createClient() as any
  const { data: stores } = await supabase
    .from('stores')
    .select('slug, updated_at')
    .eq('is_active', true)
    .eq('is_approved', true)

  const storeUrls: MetadataRoute.Sitemap = (stores ?? []).map((s: any) => ({
    url: `${baseUrl}/tienda/${s.slug}`,
    lastModified: new Date(s.updated_at),
    changeFrequency: 'daily',
    priority: 0.8,
  }))

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    ...storeUrls,
  ]
}
