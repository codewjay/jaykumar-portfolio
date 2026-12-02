import Link from 'next/link'
import type { Payload } from 'payload'

const site = process.env.NEXT_PUBLIC_SITE_URL || ''

type Check = { label: string; done: boolean; href: string }

/**
 * Dashboard panel: links to the live site, the unread inbox, and what is still placeholder
 * or missing — so the admin reflects what visitors actually see.
 */
export async function Welcome({ payload }: { payload: Payload }) {
  const has = (v: unknown) => JSON.stringify(v ?? '').includes('[')
  const [unread, published, drafts, settings, profile, ...placeholderCounts] = await Promise.all([
    payload.count({ collection: 'messages', where: { read: { equals: false } } }),
    payload.count({ collection: 'projects', where: { _status: { equals: 'published' } } }),
    payload.count({ collection: 'projects', where: { _status: { equals: 'draft' } } }),
    payload.findGlobal({ slug: 'site-settings', depth: 0 }),
    payload.findGlobal({ slug: 'profile', depth: 0 }),
    payload.count({ collection: 'projects', where: { or: [{ title: { contains: '[' } }, { oneLiner: { contains: '[' } }] } }),
    payload.count({ collection: 'services', where: { or: [{ name: { contains: '[' } }, { summary: { contains: '[' } }] } }),
    payload.count({ collection: 'achievements', where: { title: { contains: '[' } } }),
    payload.count({ collection: 'experience', where: { or: [{ role: { contains: '[' } }, { company: { contains: '[' } }] } }),
    payload.count({ collection: 'faqs', where: { or: [{ question: { contains: '[' } }, { answer: { contains: '[' } }] } }),
  ])
  const s = settings as unknown as Record<string, unknown>
  const p = profile as unknown as Record<string, unknown>
  const [projects, services, achievements, experience, faqs] = placeholderCounts.map((c) => c.totalDocs)

  const todo: { label: string; n: number; href: string }[] = [
    { label: 'Projects', n: projects, href: '/admin/collections/projects' },
    { label: 'Expertise', n: services, href: '/admin/collections/services' },
    { label: 'Achievements', n: achievements, href: '/admin/collections/achievements' },
    { label: 'Experience', n: experience, href: '/admin/collections/experience' },
    { label: 'FAQ', n: faqs, href: '/admin/collections/faqs' },
    { label: 'Hero & about', n: has([p.intro, p.aboutShort, p.aboutLong]) ? 1 : 0, href: '/admin/globals/profile' },
    { label: 'Proof & process', n: has([p.proof, p.process, p.tools]) ? 1 : 0, href: '/admin/globals/profile' },
  ].filter((t) => t.n > 0)

  const checks: Check[] = [
    { label: 'Portrait uploaded', done: Boolean(p.portrait), href: '/admin/globals/profile' },
    { label: 'Résumé PDF uploaded (or use the /cv page)', done: Boolean(s.resume), href: '/admin/globals/site-settings' },
    { label: 'Email set', done: Boolean(s.email), href: '/admin/globals/site-settings' },
    { label: 'GitHub username set (live “latest push”)', done: Boolean(s.githubUsername), href: '/admin/globals/site-settings' },
    { label: 'LinkedIn link set', done: Boolean(s.linkedinUrl), href: '/admin/globals/site-settings' },
    { label: 'WhatsApp number set (optional)', done: Boolean(s.whatsapp), href: '/admin/globals/site-settings' },
  ]

  return (
    <section className="jk-welcome">
      <div className="jk-welcome__head">
        <div>
          <h2 className="jk-welcome__title">Your site at a glance</h2>
          <p className="jk-welcome__lede">Edits here go live in seconds. Anything still in [brackets] is a placeholder visitors can see.</p>
        </div>
        <div className="jk-welcome__links">
          <a className="jk-btn jk-btn--solid" href={site || '/'} target="_blank" rel="noreferrer">
            View the site ↗
          </a>
          <a className="jk-btn" href={`${site}/cv`} target="_blank" rel="noreferrer">
            Open the CV ↗
          </a>
        </div>
      </div>

      <div className="jk-welcome__grid">
        <Link className="jk-card" href="/admin/collections/messages?where[read][equals]=false">
          <span className="jk-card__n">{unread.totalDocs}</span>
          <span className="jk-card__label">Unread {unread.totalDocs === 1 ? 'brief' : 'briefs'} in the inbox</span>
        </Link>
        <Link className="jk-card" href="/admin/collections/projects">
          <span className="jk-card__n">{published.totalDocs}</span>
          <span className="jk-card__label">
            Published {published.totalDocs === 1 ? 'project' : 'projects'}
            {drafts.totalDocs ? ` · ${drafts.totalDocs} in draft` : ''}
          </span>
        </Link>
        <div className="jk-card jk-card--list">
          <span className="jk-card__label">Still placeholder</span>
          {todo.length ? (
            <ul>
              {todo.map((t) => (
                <li key={t.label}>
                  <Link href={t.href}>
                    {t.label}
                    {t.n > 1 ? ` (${t.n})` : ''}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p>Nothing — every section has real content.</p>
          )}
        </div>
        <div className="jk-card jk-card--list">
          <span className="jk-card__label">Setup</span>
          <ul>
            {checks.map((c) => (
              <li key={c.label} className={c.done ? 'is-done' : ''}>
                <Link href={c.href}>
                  <span aria-hidden="true">{c.done ? '✓' : '○'}</span> {c.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
