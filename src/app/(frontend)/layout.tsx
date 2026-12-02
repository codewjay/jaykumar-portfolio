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
import { getAchievements, getProfile, getSettings } from '@/lib/data'
import { jsonLd, personSchema, websiteSchema } from '@/lib/structured'
import './styles.css'

const grotesk = Space_Grotesk({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-display' })
const inter = Inter({ subsets: ['latin'], variable: '--font-body' })
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono' })
const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: ['italic', 'normal'], variable: '--font-serif' })

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'Jay Kumar | Full-Stack Developer & AI Developer', template: '%s — Jay Kumar' },
  description:
    'Jay Kumar is a full-stack developer building AI-powered products: web apps in Next.js and Postgres, real-time mobile apps in React Native, and AI agents with a human in the loop. Open to full-time roles, internships and freelance projects.',
  applicationName: 'Jay Kumar',
  authors: [{ name: 'Jay Kumar', url: siteUrl }],
  creator: 'Jay Kumar',
  openGraph: { type: 'website', siteName: 'Jay Kumar', locale: 'en_IN' },
  twitter: { card: 'summary_large_image' },
}

export const viewport: Viewport = { themeColor: '#1838ff', colorScheme: 'light' }

export const revalidate = 3600

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [settings, profile, achievements] = await Promise.all([getSettings(), getProfile(), getAchievements()])

  return (
    <html lang="en" className={`${grotesk.variable} ${inter.variable} ${mono.variable} ${serif.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: headScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(personSchema(profile, settings, achievements))} />
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(websiteSchema())} />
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
