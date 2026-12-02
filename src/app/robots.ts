import type { MetadataRoute } from 'next'
import { siteUrl } from '@/lib/structured'

/** Every crawler, search engines and AI assistants alike, may read the public site; the admin and API stay out. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api/'] }],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  }
}
