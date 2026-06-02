import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from '@/components/ui/sonner'
import { QueryProvider } from '@/components/shared/query-provider'
import { AuthProvider } from '@/components/auth/auth-provider'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'),
  title: {
    default: 'Verdu Store — Frutas y verduras a domicilio',
    template: '%s | Verdu Store',
  },
  description:
    'Descubrí las mejores verdulerías de tu barrio. Comprá frutas y verduras frescas online con entrega rápida en tu zona.',
  keywords: ['verdulería', 'frutas', 'verduras', 'delivery', 'mercado'],
  authors: [{ name: 'Verdu Store' }],
  creator: 'Verdu Store',
  openGraph: {
    type: 'website',
    locale: 'es_AR',
    siteName: 'Verdu Store',
    title: 'Verdu Store — Frutas y verduras a domicilio',
    description:
      'Descubrí las mejores verdulerías de tu barrio. Comprá frutas y verduras frescas online.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Verdu Store',
    description: 'Frutas y verduras frescas a domicilio',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#22c55e',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" className={`${inter.variable} h-full`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col bg-background">
        <QueryProvider>
          <AuthProvider>
            {children}
            <Toaster position="top-right" richColors closeButton />
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  )
}
