import Link from 'next/link'
import { Clock } from './Clock'
import type { SiteSettingsDoc } from '@/lib/types'

const nav = [
  { href: '/work', label: 'Work' },
  { href: '/achievements', label: 'Achievements' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
]

export function Header({ settings }: { settings: SiteSettingsDoc }) {
  return (
    <header className="site-header wrap">
      <Link href="/" className="logo" aria-label="Jay Kumar — home">
        JK
      </Link>
      <nav aria-label="Main" className="nav mono">
        {nav.map((n) => (
          <Link key={n.href} href={n.href}>
            {n.label.toUpperCase()}
          </Link>
        ))}
      </nav>
      <div className="header__meta">
        <Clock city={settings.city || 'Delhi'} />
        {settings.available ? (
          <span className="status">
            <span className="status__dot" aria-hidden="true" />
            {settings.availabilityText || 'Available for work'}
          </span>
        ) : null}
      </div>
    </header>
  )
}
