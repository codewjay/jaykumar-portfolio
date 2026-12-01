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

/** Splits textarea content into paragraphs on blank lines. */
export function paragraphs(text?: string | null): string[] {
  return (text ?? '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
}
