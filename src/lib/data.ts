import { getPayload } from 'payload'
import config from '@payload-config'
import { cache } from 'react'
import type { Achievement, ExperienceDoc, FaqDoc, ProfileDoc, Project, ServiceDoc, SiteSettingsDoc } from './types'

export const getPayloadClient = cache(() => getPayload({ config }))

const published = { _status: { equals: 'published' } } as const

export const getProjects = cache(async (opts: { featuredOnly?: boolean } = {}) => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'projects',
    where: opts.featuredOnly ? { and: [published, { featured: { equals: true } }] } : published,
    sort: 'order',
    limit: opts.featuredOnly ? 4 : 100,
    depth: 1,
  })
  return res.docs as unknown as Project[]
})

export const getProjectBySlug = cache(async (slug: string) => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'projects',
    where: { and: [published, { slug: { equals: slug } }] },
    limit: 1,
    depth: 1,
  })
  return (res.docs[0] as unknown as Project) ?? null
})

export const getAchievements = cache(async (opts: { homeOnly?: boolean } = {}) => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'achievements',
    where: opts.homeOnly ? { and: [published, { showOnHome: { equals: true } }] } : published,
    sort: ['-year', 'order'],
    limit: opts.homeOnly ? 4 : 200,
  })
  return res.docs as unknown as Achievement[]
})

export const getExperience = cache(async () => {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'experience', sort: 'order', limit: 50 })
  return res.docs as unknown as ExperienceDoc[]
})

export const getServices = cache(async () => {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'services', sort: 'order', limit: 20, depth: 1 })
  // Only published projects may appear on the public site.
  return (res.docs as unknown as ServiceDoc[]).map((s) => ({
    ...s,
    projects: (s.projects ?? []).filter((p): p is Project => typeof p === 'object' && (p as { _status?: string })._status === 'published'),
  }))
})

export const getServiceBySlug = cache(async (slug: string) => {
  const services = await getServices()
  return services.find((s) => s.slug === slug) ?? null
})

export const getFaqs = cache(async () => {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'faqs', sort: 'order', limit: 50 })
  return res.docs as unknown as FaqDoc[]
})

export const getSettings = cache(async () => {
  const payload = await getPayloadClient()
  return (await payload.findGlobal({ slug: 'site-settings', depth: 1 })) as unknown as SiteSettingsDoc
})

export const getProfile = cache(async () => {
  const payload = await getPayloadClient()
  return (await payload.findGlobal({ slug: 'profile', depth: 1 })) as unknown as ProfileDoc
})

export async function getCounts() {
  const payload = await getPayloadClient()
  const [p, a] = await Promise.all([
    payload.count({ collection: 'projects', where: published }),
    payload.count({ collection: 'achievements', where: published }),
  ])
  return { projects: p.totalDocs, achievements: a.totalDocs }
}

/** Latest public push on GitHub, cached for 10 minutes. Returns null if unavailable. */
export async function getLatestPush(username?: string | null) {
  if (!username) return null
  try {
    const res = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}/events/public?per_page=30`, {
      headers: { Accept: 'application/vnd.github+json' },
      next: { revalidate: 600 },
    })
    if (!res.ok) return null
    const events = (await res.json()) as { type: string; created_at: string; repo: { name: string } }[]
    const push = events.find((e) => e.type === 'PushEvent')
    if (!push) return null
    return { repo: push.repo.name.split('/')[1] ?? push.repo.name, at: push.created_at }
  } catch {
    return null
  }
}

export function timeAgo(iso: string) {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000)
  if (s < 3600) return `${Math.max(1, Math.round(s / 60))}m ago`
  if (s < 86400) return `${Math.round(s / 3600)}h ago`
  return `${Math.round(s / 86400)}d ago`
}
