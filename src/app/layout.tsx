import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import { FlagsmithRoot } from '@/components/flagsmith-root'
import { StoreShellWrapper } from '@/components/store-shell-wrapper'
import { parseFlagProfile } from '@/lib/flags/capabilities'

// Flag profile / environment key are read at request time so one build can serve either project.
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
  const profile = parseFlagProfile(process.env.COMMERCELAB_FLAG_PROFILE)
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <FlagsmithRoot environmentId={environmentId} apiUrl={apiUrl} profile={profile}>
          <StoreShellWrapper>{children}</StoreShellWrapper>
        </FlagsmithRoot>
      </body>
    </html>
  )
}