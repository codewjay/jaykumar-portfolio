import type { SiteSettingsDoc } from '@/lib/types'

export function Footer({ settings }: { settings: SiteSettingsDoc }) {
  const links = [
    settings.githubUsername ? { label: 'GitHub', href: `https://github.com/${settings.githubUsername}` } : null,
    settings.linkedinUrl ? { label: 'LinkedIn', href: settings.linkedinUrl } : null,
    settings.xUrl ? { label: 'X', href: settings.xUrl } : null,
  ].filter(Boolean) as { label: string; href: string }[]
  return (
    <footer className="site-footer wrap mono muted">
      {settings.email ? <a href={`mailto:${settings.email}`}>{settings.email}</a> : <span>Jay Kumar</span>}
      <span className="footer__links">
        {links.map((l) => (
          <a key={l.label} href={l.href} target="_blank" rel="noreferrer">
            {l.label.toUpperCase()} ↗
          </a>
        ))}
      </span>
      <span>
        © {new Date().getFullYear()} JAY KUMAR · {(settings.city || 'Delhi').toUpperCase()}, INDIA
      </span>
    </footer>
  )
}
