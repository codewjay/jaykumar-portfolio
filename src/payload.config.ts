import { postgresAdapter } from '@payloadcms/db-postgres'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Projects } from './collections/Projects'
import { Achievements } from './collections/Achievements'
import { Experience } from './collections/Experience'
import { Messages } from './collections/Messages'
import { Services } from './collections/Services'
import { Faqs } from './collections/Faqs'
import { SiteSettings } from './globals/SiteSettings'
import { Profile } from './globals/Profile'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

/** Origins allowed to use the admin session cookie (CSRF protection): this site, its Vercel URLs, local dev. */
const origins = [
  process.env.NEXT_PUBLIC_SITE_URL,
  process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`,
  process.env.VERCEL_BRANCH_URL && `https://${process.env.VERCEL_BRANCH_URL}`,
  process.env.VERCEL_URL && `https://${process.env.VERCEL_URL}`,
  'http://localhost:3000',
].filter((o): o is string => Boolean(o))

export default buildConfig({
  admin: {
    user: Users.slug,
    theme: 'light',
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: ' — JK admin',
      icons: [{ rel: 'icon', type: 'image/svg+xml', url: '/jk.svg' }],
    },
    components: {
      graphics: {
        Logo: '/components/admin/Brand#Logo',
        Icon: '/components/admin/Brand#Icon',
      },
      beforeDashboard: ['/components/admin/Welcome#Welcome'],
    },
  },
  collections: [Projects, Services, Achievements, Experience, Faqs, Messages, Media, Users],
  globals: [Profile, SiteSettings],
  secret: process.env.PAYLOAD_SECRET || '',
  csrf: origins,
  cors: origins,
  // The site reads content through the Local API; the GraphQL endpoint is not needed.
  graphQL: { disable: true },
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
    // Schema changes go through migrations only (src/migrations), in dev and prod alike.
    // Change a collection → `npm run payload migrate:create` → `npm run payload migrate`.
    push: false,
    migrationDir: path.resolve(dirname, 'migrations'),
  }),
  sharp,
  plugins: [],
})
