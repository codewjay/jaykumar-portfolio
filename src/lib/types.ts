export type MediaDoc = { id: number | string; url?: string | null; alt?: string; filename?: string | null }

export type Project = {
  id: number | string
  title: string
  slug: string
  oneLiner: string
  status: 'live' | 'beta' | 'wip' | 'archived'
  type: 'personal' | 'client' | 'hackathon' | 'open-source' | 'work'
  year: string
  featured?: boolean | null
  order?: number | null
  stack?: string[] | null
  liveUrl?: string | null
  repoUrl?: string | null
  cover?: MediaDoc | number | string | null
  role?: string | null
  timeline?: string | null
  problem?: string | null
  architecture?: { layer: string; name: string; note?: string | null; id?: string }[] | null
  architectureNote?: string | null
  hardPart?: string | null
  code?: string | null
  results?: { value: string; label: string; id?: string }[] | null
}

export type Achievement = {
  id: number | string
  title: string
  organiser?: string | null
  year: string
  kind: string
  description?: string | null
  proofUrl?: string | null
  showOnHome?: boolean | null
}

export type ExperienceDoc = {
  id: number | string
  role: string
  company: string
  start: string
  end?: string | null
  location?: string | null
  points?: { text: string; id?: string }[] | null
}

export type SiteSettingsDoc = {
  available?: boolean | null
  availabilityText?: string | null
  email?: string | null
  city?: string | null
  resume?: MediaDoc | number | string | null
  githubUsername?: string | null
  linkedinUrl?: string | null
  xUrl?: string | null
  whatsapp?: string | null
}

export type ProfileDoc = {
  kicker?: string | null
  headline?: string | null
  headlineAccent?: string | null
  intro?: string | null
  portrait?: MediaDoc | number | string | null
  aboutShort?: string | null
  aboutLong?: string | null
  skills?: { group: string; items?: string[] | null; id?: string }[] | null
  education?: { degree: string; school: string; years?: string | null; location?: string | null; id?: string }[] | null
  facts?: { label: string; value: string; href?: string | null; id?: string }[] | null
  proof?: { value: string; label: string; source?: string | null; sourceUrl?: string | null; id?: string }[] | null
  process?: { title: string; text: string; id?: string }[] | null
  tools?: { name: string; usedFor: string; link?: string | null; id?: string }[] | null
}

export type ServiceDoc = {
  id: number | string
  name: string
  slug: string
  headline: string
  summary: string
  points?: { text: string; id?: string }[] | null
  fit?: { text: string; id?: string }[] | null
  tools?: string[] | null
  projects?: (Project | number | string)[] | null
}

export type FaqDoc = {
  id: number | string
  question: string
  answer: string
  audience?: 'everyone' | 'hiring' | 'clients' | null
}

export const statusLabel: Record<Project['status'], string> = {
  live: 'Live',
  beta: 'Beta',
  wip: 'In progress',
  archived: 'Archived',
}

export const typeLabel: Record<Project['type'], string> = {
  personal: 'Product',
  client: 'Client',
  hackathon: 'Hackathon',
  'open-source': 'Open source',
  work: 'Work',
}

export function mediaUrl(m: MediaDoc | number | string | null | undefined): string | null {
  if (m && typeof m === 'object' && m.url) return m.url
  return null
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']

/** Reads "Jun 2025", "June 2025" or "2025-06" (brackets ignored). Returns [year, monthIndex] or null. */
function parseMonth(s?: string | null): [number, number] | null {
  const t = (s ?? '').replace(/[[\]]/g, '').trim().toLowerCase()
  let m = t.match(/^([a-z]{3})[a-z]*\.?\s+(\d{4})$/)
  if (m && MONTHS.includes(m[1])) return [Number(m[2]), MONTHS.indexOf(m[1])]
  m = t.match(/^(\d{4})-(\d{1,2})$/)
  if (m) return [Number(m[1]), Number(m[2]) - 1]
  return null
}

/**
 * Months on a team, counted inclusively from start to end (or to this month).
 * Returns null when the dates can't be read; keeps [brackets] when the dates are placeholders.
 */
export function tenure(start?: string | null, end?: string | null, now = new Date()) {
  const a = parseMonth(start)
  const b = end ? parseMonth(end) : [now.getFullYear(), now.getMonth()]
  if (!a || !b) return null
  const months = (b[0] - a[0]) * 12 + (b[1] - a[1]) + 1
  if (months < 1) return null
  const placeholder = /\[/.test(start ?? '') || /\[/.test(end ?? '')
  return { months, label: placeholder ? `[${months}]` : String(months), current: !end }
}

/** Splits textarea content into paragraphs on blank lines. */
export function paragraphs(text?: string | null): string[] {
  return (text ?? '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
}
