import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

/**
 * Positioning pass: Jay presented as a developer for hire rather than a student
 * (education stays, on /about and the CV), the new hero, the WhatsApp contact and
 * the research role worded as on the résumé.
 */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  await payload.updateGlobal({
    req,
    slug: 'site-settings',
    data: {
      availabilityText: 'Open to full-time roles, internships & freelance projects',
      whatsapp: '918235010569',
    } as never,
  })

  const profile = (await payload.findGlobal({ slug: 'profile', req, depth: 0 })) as {
    education?: { degree: string; school: string; years?: string; location?: string }[] | null
  }

  await payload.updateGlobal({
    req,
    slug: 'profile',
    data: {
      kicker: 'Full-stack developer building AI-powered products — Jay Kumar',
      headline: 'I make ideas',
      headlineAccent: 'real.',
      intro:
        'Ideas are easy. Making them real is the hard part, and that’s the part I love. I’m Jay, a developer who designs, builds and ships software end to end. Bring me yours.',
      aboutShort:
        'Full-stack developer building AI-powered products. I design, build and ship software end to end: web apps, real-time mobile apps and AI agents with a human in the loop. First place at NextGen AI Hackathon 2026 with Saathi. Open to full-time roles, internships and freelance projects.',
      aboutLong: [
        'I got into building when I realised that what I enjoy most is turning ideas into actual products. Since then it has been one build after another: a crowd and booking system for heritage sites, a real-time expense app for groups of friends, and a WhatsApp agent that took first place at a hackathon of around 200 teams.',
        'Right now I’m shipping my own projects, competing in hackathons, contributing to independent AI research and taking on freelance work, alongside a B.Tech in Computer Science at LPU.',
        'What I want next is simple: a great team, real problems and products people use, with room to own features from the first idea to the deploy, and to keep getting better.',
        'Away from the keyboard: lifting, and testing new product ideas.',
      ].join('\n\n'),
      education: (profile.education ?? []).map((ed) =>
        ed.school === 'Lovely Professional University' ? { ...ed, years: '2024 – 2028' } : ed,
      ),
    } as never,
  })

  const research = await payload.find({
    req,
    collection: 'experience',
    where: { role: { equals: 'AI research contributor' } },
    limit: 1,
    depth: 0,
  })
  if (research.docs[0]) {
    await payload.update({
      req,
      collection: 'experience',
      id: research.docs[0].id,
      data: {
        role: 'Independent developer & research contributor',
        company: 'Independent AI & tools research',
        points: [
          { text: 'Built and contributed to multiple AI-driven and developer-tool research projects.' },
          { text: 'Implementations and deliverables are confidential under NDA.' },
        ],
      } as never,
    })
  }

  const answers: Record<string, string> = {
    'Are you open to full-time roles and internships?':
      'Yes: full-time roles, internships and freelance projects. Tell me the role and the dates and I’ll tell you straight whether they work.',
    'Remote or on-site?': 'Any of them: remote, hybrid or on-site. I’m based in Phagwara, Punjab, and happy to relocate.',
  }
  for (const [question, answer] of Object.entries(answers)) {
    const found = await payload.find({ req, collection: 'faqs', where: { question: { equals: question } }, limit: 1, depth: 0 })
    if (found.docs[0]) await payload.update({ req, collection: 'faqs', id: found.docs[0].id, data: { answer } as never })
  }
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Content is edited from /admin from here on; there is nothing safe to undo.
}
