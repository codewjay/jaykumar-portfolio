import Link from 'next/link'
import { SplitWords } from './motion/SplitWords'
import { Snake } from './Snake'
import { Terminal, type TerminalData } from './Terminal'
import type { SiteSettingsDoc } from '@/lib/types'
import { Arrow } from '@/components/Arrow'

type Props = { settings: SiteSettingsDoc; terminal: TerminalData }

export function Footer({ settings, terminal }: Props) {
  const city = settings.city || 'Delhi'
  const contacts = [
    settings.email ? { k: 'Email', v: settings.email, href: `mailto:${settings.email}` } : null,
    settings.linkedinUrl ? { k: 'LinkedIn', v: settings.linkedinUrl.replace(/^https?:\/\/(www\.)?/, ''), href: settings.linkedinUrl } : null,
    settings.githubUsername ? { k: 'GitHub', v: `@${settings.githubUsername}`, href: `https://github.com/${settings.githubUsername}` } : null,
    settings.xUrl ? { k: 'X', v: settings.xUrl.replace(/^https?:\/\/(www\.)?/, ''), href: settings.xUrl } : null,
    { k: 'Based in', v: `${city}, India · IST` },
    { k: 'Status', v: settings.available ? settings.availabilityText || 'Available for work' : 'Not taking new work' },
  ].filter(Boolean) as { k: string; v: string; href?: string }[]

  return (
    <footer className="foot">
      <section className="closing wrap" aria-labelledby="closing-title">
        <div className="closing__cta" data-reveal>
          <h2 id="closing-title" className="closing__title">
            <SplitWords text="Have something" /> <em className="serif"><SplitWords text="worth building?" start={2} /></em>
          </h2>
          <div className="closing__side">
            <p className="closing__lede">Hiring, or need something built end to end? Send a line — or type <code>contact</code> in the terminal below.</p>
            <Link href="/contact" className="btn btn--solid">
              Start a conversation
              <Arrow className="btn__arrow" />
            </Link>
          </div>
        </div>

        <div className="closing__play" data-reveal>
          <Snake />
          <Terminal data={terminal} />
        </div>

        <dl className="closing__contact" data-reveal>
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
      </section>

      <div className="wordmark wrap" data-reveal aria-hidden="true">
        {'JAY KUMAR'.split('').map((ch, i) => (
          <span key={i} className="wordmark__ch" style={{ '--i': i } as React.CSSProperties}>
            {ch === ' ' ? ' ' : ch}
          </span>
        ))}
      </div>
      <div className="foot__base wrap">
        <span>© {new Date().getFullYear()} Jay Kumar</span>
        <span>Designed and built by Jay with Next.js, Payload and Postgres</span>
        <a href="#main" data-no-curtain className="foot__top">
          Back to top <Arrow dir="up" />
        </a>
      </div>
    </footer>
  )
}
