import type { Metadata } from 'next'
import { Inter, Instrument_Serif, JetBrains_Mono, Space_Grotesk } from 'next/font/google'
import React from 'react'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { getSettings } from '@/lib/data'
import './styles.css'

const grotesk = Space_Grotesk({ subsets: ['latin'], weight: ['400', '500', '700'], variable: '--font-display' })
const inter = Inter({ subsets: ['latin'], variable: '--font-body' })
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono' })
const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: 'italic', variable: '--font-serif' })

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'Jay Kumar — Full-stack developer', template: '%s — Jay Kumar' },
  description: 'Jay Kumar is a full-stack developer in Delhi who builds the whole thing — database to pixel.',
  openGraph: { type: 'website', siteName: 'Jay Kumar', locale: 'en_IN' },
  twitter: { card: 'summary_large_image' },
}

export const revalidate = 3600

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings()
  return (
    <html lang="en" className={`${grotesk.variable} ${inter.variable} ${mono.variable} ${serif.variable}`}>
      <body>
        <a href="#main" className="skip">
          Skip to content
        </a>
        <Header settings={settings} />
        <main id="main">{children}</main>
        <Footer settings={settings} />
      </body>
    </html>
  )
}
