import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

type Svc = {
  name: string
  slug: string
  headline: string
  summary: string
  points: string[]
  fit: string[]
  tools: string[]
  projects: string[]
  order: number
}

/** Five more services, drawn from Jay's projects and skills. Existing slugs are left as they are. */
const services: Svc[] = [
  {
    name: 'APIs & integrations',
    slug: 'apis-integrations',
    headline: 'The plumbing that makes your apps talk to each other',
    summary:
      'REST APIs, sign-in and real-time back ends, plus the integrations that connect your product to the tools you already use: Google Workspace, WhatsApp, Firebase and other third-party APIs. Validated, tested and documented.',
    points: [
      'REST APIs in Node.js and Express, or inside Next.js',
      'Sign-in and accounts with NextAuth, Firebase Auth or JWT',
      'Real-time events over WebSockets with Socket.io',
      'Integrations with Google Sheets, Gmail, Forms, Calendar and WhatsApp',
      'Webhooks and retries that never run the same thing twice',
      'Validation on every request, and tests on the endpoints that matter',
    ],
    fit: [
      'Your app needs a back end, or a cleaner one',
      'You want two tools to stay in sync without copy-paste',
      'You need a webhook or an API built to a spec',
    ],
    tools: ['Node.js', 'Express', 'TypeScript', 'REST APIs', 'Socket.io', 'NextAuth', 'Firebase Auth', 'Google Workspace APIs', 'WhatsApp Cloud API', 'Jest'],
    projects: ['paynow', 'saathi'],
    order: 40,
  },
  {
    name: 'Dashboards & internal tools',
    slug: 'dashboards-internal-tools',
    headline: 'Tools your team actually opens every day',
    summary:
      'Admin panels, booking consoles, CMS setups and data dashboards that replace spreadsheets and manual work. Clear tables, filters, charts and roles, so the right people see and change the right things.',
    points: [
      'Admin consoles with search, filters and bulk actions',
      'Roles and permissions, so each person sees what they need',
      'Charts and interactive visualisations with D3.js',
      'A CMS your team edits themselves, like the one behind this site',
      'Exports to CSV and Google Sheets',
      'Built on your existing database, or a new one',
    ],
    fit: [
      'Your team lives in spreadsheets and it’s starting to break',
      'You need an admin view over your app’s data',
      'You want numbers your team can see without asking a developer',
    ],
    tools: ['Next.js', 'React', 'TypeScript', 'Payload CMS', 'D3.js', 'PostgreSQL', 'Prisma', 'Tailwind CSS'],
    projects: ['heritageflow'],
    order: 50,
  },
  {
    name: 'Frontend development',
    slug: 'frontend-development',
    headline: 'Your design, built true to the pixel and fast',
    summary:
      'Designs from Figma, a screenshot or a rough sketch turned into responsive, accessible React and Next.js interfaces. Clean components, smooth motion, and pages that load fast on any phone.',
    points: [
      'Responsive layouts that hold up on every screen',
      'Reusable React components, typed with TypeScript',
      'Tailwind CSS or hand-written CSS, whichever suits the project',
      'Motion and micro-interactions that feel smooth',
      'Accessibility basics: keyboard use, contrast and reduced motion',
      'Fast loads and healthy Core Web Vitals',
    ],
    fit: [
      'You have a design and need it built properly',
      'Your current front end is slow or hard to change',
      'You want a developer who cares about the details',
    ],
    tools: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'HTML', 'CSS', 'three.js'],
    projects: ['heritageflow', 'liquid-laptop'],
    order: 60,
  },
  {
    name: 'Database design & data',
    slug: 'database-design',
    headline: 'Data models that stay fast as you grow',
    summary:
      'Schema design, migrations and queries for PostgreSQL, MySQL and MongoDB. A model that matches how your product works, with indexes and constraints thought through from the start.',
    points: [
      'Schema design for PostgreSQL, MySQL or MongoDB',
      'Prisma models and versioned migrations',
      'Indexes and query fixes for slow pages',
      'Constraints that keep bad data out',
      'Moving data from spreadsheets into a real database',
      'Seed scripts and test data for development',
    ],
    fit: [
      'You’re starting a product and want the data model right first time',
      'Your queries are getting slow',
      'Your data lives in spreadsheets and needs a proper home',
    ],
    tools: ['PostgreSQL', 'MySQL', 'MongoDB', 'Prisma', 'SQL', 'Supabase'],
    projects: ['heritageflow', 'paynow'],
    order: 70,
  },
  {
    name: 'Maintenance & support',
    slug: 'maintenance-support',
    headline: 'Your site or app, kept healthy after launch',
    summary:
      'Fixes, updates and small features for sites and apps that are already live, whether I built them or not. Dependencies kept current, bugs fixed fast, and someone to message when something breaks.',
    points: [
      'Bug fixes and small feature changes',
      'Dependency and security updates',
      'Speed checks and performance fixes',
      'Hosting and deployment care on Vercel',
      'Tests added around the parts that keep breaking',
      'Content and copy updates when you need them',
    ],
    fit: [
      'Your site is live but nobody is looking after it',
      'You need small changes often, not a big rebuild',
      'The original developer has moved on',
    ],
    tools: ['Next.js', 'React', 'Node.js', 'Vercel', 'Git', 'Jest'],
    projects: [],
    order: 80,
  },
]

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const projectIds: Record<string, number | string> = {}
  const all = await payload.find({ req, collection: 'projects', limit: 100, depth: 0, draft: true })
  for (const p of all.docs as { id: number | string; slug: string }[]) projectIds[p.slug] = p.id

  for (const s of services) {
    const found = await payload.count({ req, collection: 'services', where: { slug: { equals: s.slug } } })
    if (found.totalDocs) continue
    await payload.create({
      req,
      collection: 'services',
      data: {
        ...s,
        points: s.points.map((text) => ({ text })),
        fit: s.fit.map((text) => ({ text })),
        projects: s.projects.map((slug) => projectIds[slug]).filter(Boolean),
      } as never,
    })
  }
}

export async function down(_args: MigrateDownArgs): Promise<void> {}
