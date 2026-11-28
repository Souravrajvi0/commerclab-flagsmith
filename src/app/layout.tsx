import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import { FlagsmithRoot } from '@/components/flagsmith-root'
import { StoreShellWrapper } from '@/components/store-shell-wrapper'
// Environment key is read at request time (never baked into the client bundle).
export const dynamic = 'force-dynamic'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'CommerceLab',
  description: 'Shop electronics, fashion, home, and more.',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const environmentId = process.env.FLAGSMITH_ENVIRONMENT_KEY || ''
  const apiUrl = process.env.NEXT_PUBLIC_FLAGSMITH_API_URL || 'http://127.0.0.1:8000/api/v1/'
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <FlagsmithRoot environmentId={environmentId} apiUrl={apiUrl}>
          <StoreShellWrapper>{children}</StoreShellWrapper>
        </FlagsmithRoot>
      </body>
    </html>
  )
}