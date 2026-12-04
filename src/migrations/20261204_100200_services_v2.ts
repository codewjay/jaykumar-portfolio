import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

type Svc = {
  from?: string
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

/**
 * Expertise becomes Services: three things Jay builds for clients and teams, each with its own
 * page. The old areas are updated in place (so admin edits and ids carry over), the mobile area is
 * folded into full-stack, and every status line now reads "Open to work".
 */
const services: Svc[] = [
  {
    from: 'ai-agents',
    name: 'AI agents & automation',
    slug: 'ai-agents-automation',
    headline: 'Automation that does the busywork, and asks before it acts',
    summary:
      'Agents and automations that work inside the tools you already use: WhatsApp, Gmail, Google Sheets, Forms and Calendar. They read, draft and organise on their own, and anything that leaves your hands waits for a human Yes.',
    points: [
      'An agent in the channel your users already live in: WhatsApp, web chat or email',
      'Tool calling into Gmail, Sheets, Forms, Calendar or your own API',
      'An approval step before any outward action, so nothing sends by mistake',
      'Job queues and retries, so slow tasks never break the conversation',
      'A log of every action the agent takes',
    ],
    fit: [
      'You repeat the same admin every week across email, sheets and forms',
      'You want AI in your product but can’t risk it acting on its own',
      'You need a working prototype to demo, test or pitch',
    ],
    tools: ['Gemini API', 'Tool calling', 'WhatsApp Cloud API', 'Google Workspace APIs', 'Node.js', 'Job queues', 'PostgreSQL'],
    projects: ['saathi'],
    order: 10,
  },
  {
    from: 'full-stack-web',
    name: 'Full-stack web apps',
    slug: 'full-stack-web-apps',
    headline: 'From idea to a live app people log into',
    summary:
      'Web apps with a real database, accounts, an admin console and the API underneath, built in Next.js and deployed from day one. Booking systems, dashboards, internal tools and first versions of SaaS products.',
    points: [
      'Front end and API in one Next.js codebase',
      'A Postgres data model with Prisma, migrations included',
      'Sign-in, roles and an admin console',
      'Validation on every request, and tests on the parts that matter most',
      'Live updates where they help, over WebSockets',
      'Deployed with a live URL from the first week',
    ],
    fit: [
      'You have an idea and need a first version real users can try',
      'Your team runs on spreadsheets and needs a proper tool',
      'You need bookings, dashboards or an admin panel built properly',
    ],
    tools: ['Next.js', 'TypeScript', 'React', 'Prisma', 'PostgreSQL', 'Node.js', 'Express', 'MongoDB', 'Socket.io', 'Tailwind CSS', 'Vercel'],
    projects: ['heritageflow', 'paynow'],
    order: 20,
  },
  {
    name: 'Websites & landing pages',
    slug: 'websites-landing-pages',
    headline: 'Fast, animated sites people remember, and search engines read',
    summary:
      'Portfolio, product and landing sites with motion and 3D where it helps, a CMS so you can edit everything yourself, and the search groundwork done properly: metadata, structured data and a sitemap. This site is one of them.',
    points: [
      'A custom design, not a template',
      'Scroll and hover motion, with WebGL and 3D touches where they earn it',
      'A CMS admin to edit text, projects and images without touching code',
      'Search groundwork for Google and AI assistants: titles, structured data, sitemap',
      'Works on every screen size and respects reduced-motion settings',
      'A contact form that lands straight in your inbox',
    ],
    fit: [
      'You need a site that doesn’t look like everyone else’s',
      'You want to update your content yourself, without a developer',
      'You care about showing up on Google and in AI answers',
    ],
    tools: ['Next.js', 'TypeScript', 'Payload CMS', 'three.js', 'WebGL', 'CSS animation', 'Vercel'],
    projects: ['liquid-laptop'],
    order: 30,
  },
]

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const projectIds: Record<string, number | string> = {}
  const all = await payload.find({ req, collection: 'projects', limit: 100, depth: 0, draft: true })
  for (const p of all.docs as { id: number | string; slug: string }[]) projectIds[p.slug] = p.id

  for (const s of services) {
    const data = {
      name: s.name,
      slug: s.slug,
      headline: s.headline,
      summary: s.summary,
      points: s.points.map((text) => ({ text })),
      fit: s.fit.map((text) => ({ text })),
      tools: s.tools,
      projects: s.projects.map((slug) => projectIds[slug]).filter(Boolean),
      order: s.order,
    }
    const existing = await payload.find({
      req,
      collection: 'services',
      where: { slug: { in: [s.slug, s.from].filter(Boolean) as string[] } },
      limit: 1,
      depth: 0,
    })
    if (existing.docs[0]) await payload.update({ req, collection: 'services', id: existing.docs[0].id, data: data as never })
    else await payload.create({ req, collection: 'services', data: data as never })
  }

  // Mobile is no longer offered on its own; PayNow now backs Full-stack web apps.
  await payload.delete({ req, collection: 'services', where: { slug: { equals: 'realtime-mobile' } } })

  // Every status line says the same short thing.
  await payload.updateGlobal({ req, slug: 'site-settings', data: { availabilityText: 'Open to work' } as never })
  const profile = (await payload.findGlobal({ slug: 'profile', req, depth: 0 })) as {
    facts?: { label: string; value: string; href?: string | null }[] | null
  }
  if (profile.facts?.some((f) => f.label === 'Status')) {
    await payload.updateGlobal({
      req,
      slug: 'profile',
      data: { facts: profile.facts.map((f) => (f.label === 'Status' ? { ...f, value: 'Open to work' } : f)) } as never,
    })
  }
}

export async function down(_args: MigrateDownArgs): Promise<void> {}
