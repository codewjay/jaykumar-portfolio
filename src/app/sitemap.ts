import type { MetadataRoute } from 'next'
import { getProjects, getServices } from '@/lib/data'
import { siteUrl } from '@/lib/structured'

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, services] = await Promise.all([getProjects(), getServices()])
  const pages: { path: string; priority: number }[] = [
    { path: '', priority: 1 },
    { path: '/work', priority: 0.9 },
    { path: '/about', priority: 0.9 },
    { path: '/services', priority: 0.9 },
    { path: '/cv', priority: 0.8 },
    { path: '/achievements', priority: 0.7 },
    { path: '/contact', priority: 0.7 },
  ]
  return [
    ...pages.map((p) => ({ url: `${siteUrl}${p.path}`, changeFrequency: 'monthly' as const, priority: p.priority })),
    ...services.map((s) => ({ url: `${siteUrl}/services/${s.slug}`, changeFrequency: 'monthly' as const, priority: 0.8 })),
    ...projects.map((p) => ({ url: `${siteUrl}/work/${p.slug}`, changeFrequency: 'monthly' as const, priority: 0.8 })),
  ]
}
