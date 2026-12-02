import type { Metadata, Viewport } from 'next'
import { Inter, Instrument_Serif, JetBrains_Mono, Space_Grotesk } from 'next/font/google'
import React from 'react'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { Cursor } from '@/components/motion/Cursor'
import { MotionObserver } from '@/components/motion/MotionObserver'
import { PageTransition } from '@/components/motion/PageTransition'
import { Preloader, headScript } from '@/components/motion/Preloader'
import { SmoothScroll } from '@/components/motion/SmoothScroll'
import { getSettings } from '@/lib/data'
import './styles.css'

const grotesk = Space_Grotesk({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-display' })
const inter = Inter({ subsets: ['latin'], variable: '--font-body' })
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono' })
const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: ['italic', 'normal'], variable: '--font-serif' })

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'Jay Kumar — Full-stack & AI engineer', template: '%s — Jay Kumar' },
  description:
    'Jay Kumar builds full-stack web apps, real-time mobile apps and AI agents with a human in the loop. Computer Science at LPU; first place, NextGen AI Hackathon 2026.',
  openGraph: { type: 'website', siteName: 'Jay Kumar', locale: 'en_IN' },
  twitter: { card: 'summary_large_image' },
}

export const viewport: Viewport = { themeColor: '#1838ff', colorScheme: 'light' }

export const revalidate = 3600

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings()

  return (
    <html lang="en" className={`${grotesk.variable} ${inter.variable} ${mono.variable} ${serif.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: headScript }} />
      </head>
      <body>
        <a href="#main" className="skip" data-no-curtain>
          Skip to content
        </a>
        <Preloader />
        <Header
          city={settings.city || 'Delhi'}
          available={Boolean(settings.available)}
          availabilityText={settings.availabilityText || 'Available for work'}
          email={settings.email ?? null}
        />
        <main id="main">{children}</main>
        <Footer settings={settings} />
        <PageTransition />
        <Cursor />
        <MotionObserver />
        <SmoothScroll />
      </body>
    </html>
  )
}
