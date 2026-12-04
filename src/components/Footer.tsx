import Link from 'next/link'
import { Arrow } from './Arrow'
import { IstTime } from './Clock'
import type { SiteSettingsDoc } from '@/lib/types'

const pages = [
  { href: '/', label: 'Home' },
  { href: '/work', label: 'Work' },
  { href: '/expertise', label: 'Expertise' },
  { href: '/achievements', label: 'Achievements' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
  { href: '/cv', label: 'CV' },
]

/** On every page: the email as the way in, then pages, profiles and where/when Jay is, then the wordmark. */
export function Footer({ settings }: { settings: SiteSettingsDoc }) {
  const city = settings.city || 'Delhi'
  const elsewhere = [
    settings.githubUsername ? { label: 'GitHub', href: `https://github.com/${settings.githubUsername}` } : null,
    settings.linkedinUrl ? { label: 'LinkedIn', href: settings.linkedinUrl } : null,
    settings.whatsapp ? { label: 'WhatsApp', href: `https://wa.me/${settings.whatsapp}` } : null,
    settings.xUrl ? { label: 'X', href: settings.xUrl } : null,
  ].filter(Boolean) as { label: string; href: string }[]

  return (
    <footer className="foot">
      <div className="foot__main wrap">
        <div className="foot__lead" data-reveal>
          <p className="foot__kicker">Got an idea?</p>
          {settings.email ? (
            <a className="foot__mail" href={`mailto:${settings.email}`}>
              <span className="foot__mailText">{settings.email}</span>
              <Arrow className="foot__mailArrow" />
            </a>
          ) : null}
          <Link href="/contact" className="btn btn--solid foot__cta">
            Send a brief <Arrow className="btn__arrow" />
          </Link>
        </div>

        <div className="foot__cols" data-reveal style={{ '--d': '120ms' } as React.CSSProperties}>
          <nav className="foot__col" aria-label="Pages">
            <h2 className="foot__h">Pages</h2>
            <ul>
              {pages.map((p) => (
                <li key={p.href}>
                  <Link href={p.href}>{p.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          {elsewhere.length ? (
            <nav className="foot__col" aria-label="Elsewhere">
              <h2 className="foot__h">Elsewhere</h2>
              <ul>
                {elsewhere.map((e) => (
                  <li key={e.label}>
                    <a href={e.href} target="_blank" rel="noreferrer">
                      {e.label} <span className="foot__ext" aria-hidden="true">↗</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}

          <div className="foot__col">
            <h2 className="foot__h">Currently at</h2>
            <p className="foot__now">
              {city}, India
              <span className="foot__time">
                <IstTime /> IST
              </span>
            </p>
            <h2 className="foot__h">Status</h2>
            <p className="foot__status">
              <span className={`foot__dot${settings.available ? '' : ' is-off'}`} aria-hidden="true" />
              {settings.available ? 'Open to work' : 'Not taking new work'}
            </p>
          </div>
        </div>
      </div>

      <div className="wordmark wrap" data-reveal aria-hidden="true">
        {'JAY KUMAR'.split('').map((ch, i) => (
          <span key={i} className="wordmark__ch" style={{ '--i': i } as React.CSSProperties}>
            {ch === ' ' ? ' ' : ch}
          </span>
        ))}
      </div>

      <div className="foot__base wrap">
        <span>© {new Date().getFullYear()} Jay Kumar</span>
        <span className="foot__made">Designed and built by Jay</span>
        <a href="#main" data-no-curtain className="foot__top">
          Back to top <Arrow dir="up" />
        </a>
      </div>
    </footer>
  )
}
