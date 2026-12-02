import type { Payload, PayloadRequest } from 'payload'

/**
 * Placeholder content for the expertise, proof, process, tools and FAQ sections,
 * inserted once by the `seed_content` migration. Everything in [brackets] is a
 * placeholder — replace it from /admin. Skips anything that already has content.
 */
export async function seedContent(payload: Payload, req?: PayloadRequest) {
  const existing = await payload.count({ collection: 'services', req })
  if (existing.totalDocs === 0) {
    const projects = await payload.find({ collection: 'projects', limit: 10, depth: 0, req })
    const ids = projects.docs.map((p) => p.id)
    const services = [
      {
        name: '[Full-stack products]',
        slug: 'full-stack-products',
        headline: '[From idea to a live URL people use]',
        summary: '[What you build in this area, for whom, and the outcome it serves — two or three lines.]',
        points: ['[A concrete thing you deliver]', '[Another one — with a number if you have it]', '[A third]'],
        tools: ['Next.js', 'TypeScript', 'Postgres'],
        projects: ids.slice(0, 2),
      },
      {
        name: '[APIs & backends]',
        slug: 'apis-and-backends',
        headline: '[Systems that hold real data and stay up]',
        summary: '[The backend work you do — APIs, data models, auth, integrations — and why it matters to the people relying on it.]',
        points: ['[A concrete thing you deliver]', '[Another one]', '[A third]'],
        tools: ['Node.js', 'REST & GraphQL', 'Docker'],
        projects: ids.slice(1, 3),
      },
      {
        name: '[Internal tools]',
        slug: 'internal-tools',
        headline: '[Tools a team uses every day]',
        summary: '[Dashboards, admin panels and automations you build for the people inside a company — shipped fast, built to last.]',
        points: ['[A concrete thing you deliver]', '[Another one]'],
        tools: ['React', 'Payload CMS', 'Supabase'],
        projects: ids.slice(2, 4),
      },
    ]
    for (const [i, s] of services.entries()) {
      await payload.create({
        req,
        collection: 'services',
        data: { ...s, points: s.points.map((text) => ({ text })), order: (i + 1) * 10 } as never,
      })
    }
  }

  const profile = (await payload.findGlobal({ slug: 'profile', req })) as { proof?: unknown[] | null }
  if (!profile.proof?.length) {
    await payload.updateGlobal({
      req,
      slug: 'profile',
      data: {
        proof: [
          { value: '[00+]', label: '[things you shipped, and in how long]', source: '[Where it comes from — team or project]' },
          { value: '[0,000]', label: '[people who used something you built]', source: '[Project name]' },
          { value: '[00%]', label: '[a before → after change you caused]', source: '[Team or project]' },
        ],
        process: [
          { title: '[Understand the problem]', text: '[How you start: who it is for, what they need to decide or do, what success looks like.]' },
          { title: '[Pick the first version]', text: '[How you decide what to build first and what to leave out.]' },
          { title: '[Build and ship]', text: '[How you build — small releases, real data early, deployed from day one.]' },
          { title: '[Measure and iterate]', text: '[What you track after launch and how it shapes the next version.]' },
        ],
        tools: [
          { name: 'Next.js', usedFor: '[What you run on it, and where]' },
          { name: 'Postgres', usedFor: '[What data it holds, for which project]' },
          { name: 'Payload CMS', usedFor: 'This site’s admin panel and content API' },
          { name: '[Tool]', usedFor: '[Something running that uses it]' },
        ],
      } as never,
    })
  }

  const faqs = await payload.count({ collection: 'faqs', req })
  if (faqs.totalDocs === 0) {
    const items = [
      { question: '[Are you open to full-time roles or internships?]', answer: '[Your answer — what kind of role, team and start date.]', audience: 'hiring' },
      { question: '[Do you work remotely or on-site?]', answer: '[Where you are based and how you like to work.]', audience: 'hiring' },
      { question: '[Do you take freelance builds?]', answer: '[What you take on, how big, and how a project starts.]', audience: 'clients' },
      { question: '[How long does a typical build take?]', answer: '[An honest range, and what changes it.]', audience: 'clients' },
      { question: '[What happens after launch?]', answer: '[How you handle fixes, hand-over and the next version.]', audience: 'everyone' },
    ]
    for (const [i, f] of items.entries()) {
      await payload.create({ req, collection: 'faqs', data: { ...f, order: (i + 1) * 10 } as never })
    }
  }
}
