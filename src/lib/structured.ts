import type { Achievement, FaqDoc, ProfileDoc, Project, SiteSettingsDoc } from './types'
import { mediaUrl, paragraphs } from './types'

/**
 * Machine-readable facts about Jay (schema.org JSON-LD), so search engines and AI
 * assistants can tell who the site is about, what Jay builds and where to verify it.
 * Everything comes from the CMS; nothing here is visible on the page.
 */

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')
export const personId = `${siteUrl}/#person`

/** The role line without the trailing "— Jay Kumar". */
export const roleLine = (profile: ProfileDoc) =>
  (profile.kicker || 'Full-stack developer').replace(/\s*[—-]\s*Jay Kumar\s*$/i, '')

const absolute = (url: string | null | undefined) => (url ? (url.startsWith('http') ? url : `${siteUrl}${url}`) : undefined)

export function personSchema(profile: ProfileDoc, settings: SiteSettingsDoc, achievements: Achievement[]) {
  const sameAs = [
    settings.githubUsername ? `https://github.com/${settings.githubUsername}` : null,
    settings.linkedinUrl,
    settings.xUrl,
  ].filter(Boolean)
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': personId,
    name: 'Jay Kumar',
    url: siteUrl,
    jobTitle: roleLine(profile),
    description: profile.aboutShort || profile.intro || undefined,
    image: absolute(mediaUrl(profile.portrait)),
    email: settings.email ? `mailto:${settings.email}` : undefined,
    address: { '@type': 'PostalAddress', addressLocality: settings.city || undefined, addressCountry: 'IN' },
    affiliation: (profile.education ?? []).map((ed) => ({ '@type': 'CollegeOrUniversity', name: ed.school })),
    knowsAbout: (profile.skills ?? []).flatMap((s) => s.items ?? []),
    award: achievements.map((a) => [a.title, a.organiser, a.year].filter(Boolean).join(', ')),
    sameAs,
  }
}

export function websiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${siteUrl}/#website`,
    url: siteUrl,
    name: 'Jay Kumar',
    inLanguage: 'en',
    author: { '@id': personId },
  }
}

export function profilePageSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: `${siteUrl}/about`,
    mainEntity: { '@id': personId },
  }
}

export function projectSchema(p: Project) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: p.title,
    headline: p.oneLiner,
    description: paragraphs(p.problem).join(' ') || p.oneLiner,
    url: `${siteUrl}/work/${p.slug}`,
    dateCreated: p.year,
    keywords: (p.stack ?? []).join(', '),
    image: absolute(mediaUrl(p.cover)),
    creator: { '@id': personId },
    sameAs: [p.liveUrl, p.repoUrl].filter(Boolean),
  }
}

/** /work: the page, and every case study on it in order. */
export function workSchema(projects: Project[], description: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Projects and case studies by Jay Kumar',
    description,
    url: `${siteUrl}/work`,
    author: { '@id': personId },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: projects.length,
      itemListElement: projects.map((p, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: `${siteUrl}/work/${p.slug}`,
        name: p.title,
        description: p.oneLiner,
      })),
    },
  }
}

/** Where a page sits: Home › … › this page. */
export function breadcrumbSchema(trail: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Home', path: '' }, ...trail].map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: `${siteUrl}${c.path}`,
    })),
  }
}

export function faqSchema(faqs: FaqDoc[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: paragraphs(f.answer).join(' ') },
    })),
  }
}

/** Serialises for a <script type="application/ld+json">; "<" is escaped so text can't close the tag. */
export const jsonLd = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, '\\u003c') })
