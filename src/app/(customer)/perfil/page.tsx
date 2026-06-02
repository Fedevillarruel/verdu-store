import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ProfileForm } from './profile-form'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Mi perfil' }

export default async function PerfilPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login?redirectTo=/perfil')

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, email, full_name, avatar_url, phone')
    .eq('id', user.id)
    .single()

  if (!profile) redirect('/')

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">Mi perfil</h1>
      <ProfileForm profile={profile} />
    </div>
  )
}
