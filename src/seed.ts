import type { Payload, PayloadRequest } from 'payload'

/**
 * Placeholder content, inserted once by the `seed` migration (src/migrations).
 * Everything in [brackets] is a placeholder — replace it from /admin.
 * `req` is the migration's request, so every write joins its transaction.
 */
export async function seed(payload: Payload, req?: PayloadRequest) {
  const settings = await payload.findGlobal({ slug: 'site-settings', req })
  if (settings?.seeded) return

  payload.logger.info('Seeding placeholder content…')

  const projects = [
    { title: '[Project one]', slug: 'project-one', status: 'live', type: 'personal', stack: ['Next.js', 'Node', 'Postgres'] },
    { title: '[Project two]', slug: 'project-two', status: 'live', type: 'client', stack: ['React', 'Express', 'MongoDB'] },
    { title: '[Project three]', slug: 'project-three', status: 'beta', type: 'hackathon', stack: ['Next.js', 'Supabase'] },
    { title: '[Project four]', slug: 'project-four', status: 'archived', type: 'open-source', stack: ['Python', 'FastAPI'] },
  ] as const

  for (const [i, p] of projects.entries()) {
    await payload.create({
      req,
      collection: 'projects',
      data: {
        ...p,
        stack: [...p.stack],
        _status: 'published',
        oneLiner: '[What it does, for whom — one line]',
        year: '2026',
        featured: true,
        order: (i + 1) * 10,
        role: 'Solo — design, build, deploy',
        timeline: '[6 weeks]',
        problem: '[What was broken or missing before you built this — one short paragraph with one concrete detail.]',
        architecture: [
          { layer: 'CLIENT', name: 'Next.js app', note: '[web + mobile]' },
          { layer: 'API', name: 'Route handlers', note: '[auth, rate limits]' },
          { layer: 'DATA', name: 'Postgres', note: '[+ cache]' },
        ],
        architectureNote: '[One line on why it is built this way.]',
        hardPart: '[The toughest technical problem, how you solved it, and the trade-off you made.]',
        results: [
          { value: '[000]', label: '[users / signups]' },
          { value: '[0.0s]', label: '[load time or latency]' },
          { value: '[00%]', label: '[a before → after change]' },
        ],
      } as never,
    })
  }

  const achievements = [
    { title: '[Hackathon win / award]', organiser: '[Organiser]', year: '2026', kind: 'hackathon' },
    { title: '[Certification]', organiser: '[Issuer]', year: '2026', kind: 'certification' },
    { title: '[Open-source milestone]', organiser: '[Project]', year: '2025', kind: 'open-source' },
  ]
  for (const [i, a] of achievements.entries()) {
    await payload.create({
      req,
      collection: 'achievements',
      data: { ...a, _status: 'published', showOnHome: true, order: (i + 1) * 10 } as never,
    })
  }

  await payload.create({
    req,
    collection: 'experience',
    data: {
      role: '[Role]',
      company: '[Company]',
      start: '[Jun 2025]',
      location: 'Delhi',
      points: [{ text: '[What you built or changed — with a number if you have one]' }],
      order: 10,
    } as never,
  })

  await payload.updateGlobal({
    req,
    slug: 'profile',
    data: {
      kicker: 'Full-stack developer — Jay Kumar',
      headline: 'I build the whole thing — database to',
      headlineAccent: 'pixel.',
      intro: '[Two lines about what you build and who for — web apps, APIs and the systems underneath them, shipped end to end.]',
      aboutShort: '[Short story: where you started, what you build now, what kind of team or problem you want next.]',
      aboutLong: '[Longer story for the About page.]\n\n[Blank lines make new paragraphs.]',
      skills: [
        { group: 'Frontend', items: ['React', 'Next.js', 'TypeScript'] },
        { group: 'Backend', items: ['Node.js', 'PostgreSQL', 'REST & GraphQL'] },
        { group: 'Infra', items: ['Docker', 'Vercel', 'CI/CD'] },
      ],
    } as never,
  })

  await payload.updateGlobal({
    req,
    slug: 'site-settings',
    data: { seeded: true, available: true, availabilityText: 'Available for work', city: 'Delhi' } as never,
  })

  payload.logger.info('Seed done — log in at /admin and replace the [placeholders].')
}
