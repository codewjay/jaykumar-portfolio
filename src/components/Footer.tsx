import Link from 'next/link'
import { Arrow } from './Arrow'
import type { SiteSettingsDoc } from '@/lib/types'

/** The same slim footer on every page: how to reach Jay, then the wordmark. */
export function Footer({ settings }: { settings: SiteSettingsDoc }) {
  const city = settings.city || 'Delhi'
  const contacts = [
    settings.email ? { k: 'Email', v: settings.email, href: `mailto:${settings.email}` } : null,
    settings.whatsapp ? { k: 'WhatsApp', v: `+${settings.whatsapp}`, href: `https://wa.me/${settings.whatsapp}` } : null,
    settings.linkedinUrl ? { k: 'LinkedIn', v: settings.linkedinUrl.replace(/^https?:\/\/(www\.)?/, ''), href: settings.linkedinUrl } : null,
    settings.githubUsername ? { k: 'GitHub', v: `@${settings.githubUsername}`, href: `https://github.com/${settings.githubUsername}` } : null,
    { k: 'Based in', v: `${city}, India · IST` },
    { k: 'Status', v: settings.available ? settings.availabilityText || 'Available for work' : 'Not taking new work' },
  ].filter(Boolean) as { k: string; v: string; href?: string }[]

  return (
    <footer className="foot">
      <dl className="foot__contact wrap" data-reveal>
        {contacts.map((c) => (
          <div key={c.k} className="contact-cell">
            <dt>{c.k}</dt>
            <dd>
              {c.href ? (
                <a href={c.href} target={c.href.startsWith('mailto:') ? undefined : '_blank'} rel="noreferrer">
                  {c.v}
                </a>
              ) : (
                c.v
              )}
            </dd>
          </div>
        ))}
      </dl>

      <div className="wordmark wrap" data-reveal aria-hidden="true">
        {'JAY KUMAR'.split('').map((ch, i) => (
          <span key={i} className="wordmark__ch" style={{ '--i': i } as React.CSSProperties}>
            {ch === ' ' ? ' ' : ch}
          </span>
        ))}
      </div>
      <div className="foot__base wrap">
        <span>© {new Date().getFullYear()} Jay Kumar</span>
        <nav className="foot__links" aria-label="Footer">
          <Link href="/cv">CV</Link>
          <Link href="/contact">Send a brief</Link>
        </nav>
        <a href="#main" data-no-curtain className="foot__top">
          Back to top <Arrow dir="up" />
        </a>
      </div>
    </footer>
  )
}
