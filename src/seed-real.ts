import type { Payload, PayloadRequest } from 'payload'

/**
 * Jay's real content, replacing the bracketed placeholders from the first seeds.
 * Only placeholder documents (anything with "[" in its title) are removed, and a
 * project is created only if its slug is not taken, so edits made in /admin survive.
 */
export async function seedReal(payload: Payload, req?: PayloadRequest) {
  const placeholder = (field: string) => ({ [field]: { contains: '[' } })

  await payload.delete({ req, collection: 'projects', where: placeholder('title') })
  await payload.delete({ req, collection: 'services', where: placeholder('name') })
  await payload.delete({ req, collection: 'achievements', where: placeholder('title') })
  await payload.delete({ req, collection: 'experience', where: { or: [placeholder('role'), placeholder('company')] } })
  await payload.delete({ req, collection: 'faqs', where: placeholder('question') })

  await payload.updateGlobal({
    req,
    slug: 'site-settings',
    data: {
      available: true,
      availabilityText: 'Open to internships, full-time and freelance',
      email: 'jaykrxo@gmail.com',
      city: 'Phagwara',
      githubUsername: 'codewjay',
      linkedinUrl: 'https://www.linkedin.com/in/jay001/',
    } as never,
  })

  await payload.updateGlobal({
    req,
    slug: 'profile',
    data: {
      kicker: 'Full-stack & AI engineer — Jay Kumar',
      headline: 'I turn ideas into products people can',
      headlineAccent: 'use.',
      intro:
        'Full-stack web apps, real-time mobile and AI agents with a human in the loop. Computer Science undergrad at LPU, first place at NextGen AI Hackathon 2026.',
      aboutShort:
        'Computer Science undergraduate at Lovely Professional University, building full-stack apps and agentic AI systems. First place at NextGen AI Hackathon 2026 with Saathi, an approval-gated WhatsApp agent. Looking for a team where I can own features from idea to deployment.',
      aboutLong: [
        'I got into building when I realised I enjoy turning ideas into actual products more than anything else. Since then it has been one build after another: a crowd and booking system for heritage sites, a real-time expense app for college friends, and a WhatsApp agent that took first place at a hackathon of around 200 teams.',
        'Right now I’m doing my B.Tech in Computer Science at LPU, shipping my own projects, competing in hackathons and taking on freelance work. I’ve also contributed to independent AI research, which stays under NDA.',
        'Next, I want a team that ships real products, where I can own a feature from the first idea to the deploy and get better every week. Remote, on-site, anywhere.',
        'Away from the keyboard: lifting, and testing new product ideas.',
      ].join('\n\n'),
      skills: [
        { group: 'Languages', items: ['TypeScript', 'JavaScript', 'Python', 'Java', 'C++', 'C', 'SQL'] },
        { group: 'Frontend & mobile', items: ['React', 'Next.js', 'React Native', 'Tailwind CSS', 'HTML', 'CSS', 'D3.js'] },
        { group: 'Backend & data', items: ['Node.js', 'Express', 'Prisma', 'PostgreSQL', 'MongoDB', 'MySQL', 'Socket.io', 'Job queues', 'REST APIs'] },
        { group: 'AI & agents', items: ['Gemini API', 'Tool calling', 'Human-in-the-loop workflows', 'Agent architecture'] },
        { group: 'Auth, cloud & testing', items: ['NextAuth', 'Firebase Auth', 'Google Workspace APIs', 'Git', 'Vercel', 'Jest'] },
      ],
      education: [
        {
          degree: 'B.Tech, Computer Science and Engineering',
          school: 'Lovely Professional University',
          years: 'Graduating 2028',
          location: 'Phagwara, Punjab',
        },
      ],
      proof: [
        {
          value: '1st',
          label: 'of around 200 teams, AI for Education theme',
          source: 'NextGen AI Hackathon 2026 · Saathi',
          sourceUrl: 'https://github.com/latharrr/nextgen-hackathon-saathi',
        },
        {
          value: '65',
          label: 'Jest unit and integration tests on a real-time payments backend',
          source: 'PayNow',
          sourceUrl: 'https://github.com/codewjay/paynow',
        },
        {
          value: '6',
          label: 'UNESCO monuments with hour-by-hour crowd forecasts and QR passes',
          source: 'HeritageFlow',
          sourceUrl: 'https://heritageflow-zeta.vercel.app',
        },
      ],
      process: [
        { title: 'Find the real problem', text: 'Who is it for, and what are they stuck on? I write the one-line version before I write any code.' },
        { title: 'Ship the smallest real thing', text: 'Real data and a live URL early. A working slice beats a perfect plan.' },
        {
          title: 'Guard what matters',
          text: 'Validation on every request, tests on the money paths, and a human approval before an agent touches anything outside the app.',
        },
        { title: 'Deploy, then iterate', text: 'Live from day one, then fix what real use shows.' },
      ],
      tools: [
        { name: 'Next.js', usedFor: 'HeritageFlow and this site', link: 'https://heritageflow-zeta.vercel.app' },
        { name: 'Prisma + PostgreSQL', usedFor: 'HeritageFlow’s bookings, time slots and gate counts' },
        { name: 'React Native + Expo', usedFor: 'PayNow on Android and iOS', link: 'https://github.com/codewjay/paynow' },
        { name: 'Socket.io', usedFor: 'PayNow’s live payment confirmations' },
        { name: 'Firebase Auth', usedFor: 'Phone sign-in on PayNow' },
        { name: 'Jest', usedFor: 'PayNow’s 65 backend tests' },
        { name: 'WebGL', usedFor: 'Liquid Laptop’s liquid reveal and this site’s 3D monogram', link: 'https://liquid-laptop.vercel.app' },
        { name: 'Payload CMS', usedFor: 'This site’s admin panel and content API' },
      ],
    } as never,
  })

  const projects = [
    {
      title: 'Saathi',
      slug: 'saathi',
      oneLiner:
        'A WhatsApp assistant for students: it tracks deadlines, fills forms, updates Google Sheets and drafts email — and does nothing outward until you tap Yes.',
      status: 'live',
      type: 'hackathon',
      year: '2026',
      featured: true,
      order: 10,
      stack: ['TypeScript', 'Next.js', 'Fastify', 'WhatsApp Cloud API', 'Claude API', 'Supabase', 'Google Workspace APIs'],
      liveUrl: 'https://saathi.143.lat',
      repoUrl: 'https://github.com/latharrr/nextgen-hackathon-saathi',
      role: 'Hackathon team of 3',
      timeline: 'Hackathon build',
      problem: [
        'Placement season runs on a dozen tabs: tracker sheets, Google Forms, recruiter emails and deadlines that slip. An AI agent could take over that admin, but one that acts on your accounts by itself is a risk. A wrong email can’t be unsent.',
        'Saathi lives in the one app students already check, WhatsApp, and treats every outward action as a proposal until the student approves it.',
      ].join('\n\n'),
      architecture: [
        { layer: 'CHAT', name: 'WhatsApp Cloud API', note: 'signed webhook' },
        { layer: 'QUEUE', name: 'Durable job queue', note: 'in order, per phone' },
        { layer: 'AGENT', name: 'Tool-calling loop', note: 'draft tools only' },
        { layer: 'GUARD', name: 'Approval cards', note: 'Yes · Edit · No' },
        { layer: 'ACT', name: 'Google Workspace', note: 'Sheets, Forms, Gmail, Calendar' },
      ],
      architectureNote: 'The model can only propose. A commit guard runs exactly what the student approved, and nothing else.',
      hardPart: [
        'Making “ask first” impossible to skip. The model is never offered a tool that writes. It drafts a proposal; the server turns it into a canonical payload, hashes it, and renders the approval card from that payload in code, so the card shows exactly what will run.',
        'When the student taps Yes, the worker recomputes the hash, records the decision atomically and runs the stored payload once. Retries replay saved results instead of running tools again, and a send whose outcome is unknown is never retried. The trade-off is more state to manage, in exchange for an agent that can’t double-send or act on a change nobody approved.',
      ].join('\n\n'),
      results: [
        { value: '1st', label: 'of around 200 teams, AI for Education theme' },
        { value: '4', label: 'Google services behind approval cards' },
        { value: '0', label: 'outward actions without a Yes' },
      ],
    },
    {
      title: 'HeritageFlow',
      slug: 'heritageflow',
      oneLiner: 'Pick the quiet hour: crowd forecasts and QR time-slot passes for India’s UNESCO heritage sites.',
      status: 'live',
      type: 'personal',
      year: '2026',
      featured: true,
      order: 20,
      stack: ['Next.js', 'TypeScript', 'Prisma', 'PostgreSQL', 'Tailwind CSS', 'Zod', 'Vercel'],
      liveUrl: 'https://heritageflow-zeta.vercel.app',
      role: 'Solo — design, build, deploy',
      problem: [
        'India’s monuments get crowded at the same hours every day. Visitors can’t see it coming, and sites have no simple way to spread them out.',
        'HeritageFlow shows how busy each entry hour will be, lets visitors hold a capacity-limited slot with a QR pass, and gives site admins one console for occupancy, bookings, gate counts and slot capacity.',
      ].join('\n\n'),
      architecture: [
        { layer: 'CLIENT', name: 'Next.js App Router', note: 'visitors + admin console' },
        { layer: 'API', name: 'Route handlers', note: 'Zod on every request' },
        { layer: 'LOGIC', name: 'Crowd engine', note: 'forecasts + bookings' },
        { layer: 'DATA', name: 'Prisma + Postgres', note: 'Neon serverless' },
      ],
      architectureNote: 'One set of Zod schemas validates the forms and every API request, so the two can’t drift apart.',
      hardPart: [
        'A crowd number is only useful if you know where it came from. Each hour’s expected visitors comes from the best source available: a gate count logged by an admin wins; otherwise it is the larger of confirmed bookings and the hour’s historical average, raised 15% at weekends. Every reading on screen says which source it used.',
        'Capacity is enforced inside the booking transaction, and an admin can’t cut an hour’s capacity below what is already booked, so a pass never points at an oversold slot.',
      ].join('\n\n'),
      results: [
        { value: '6', label: 'UNESCO monuments with hour-by-hour forecasts' },
        { value: '13', label: 'API endpoints, each validated with Zod' },
      ],
    },
    {
      title: 'PayNow',
      slug: 'paynow',
      oneLiner: 'Split expenses with friends and settle up in real time: a mobile app built for Indian college students.',
      status: 'wip',
      type: 'personal',
      year: '2026',
      featured: true,
      order: 30,
      stack: ['React Native', 'Expo', 'Node.js', 'Express', 'MongoDB', 'Firebase Auth', 'Socket.io', 'Jest'],
      repoUrl: 'https://github.com/codewjay/paynow',
      role: 'Solo — design, build, test',
      problem: [
        'In every group, someone fronts the money and spends the next week chasing it. Settle-ups happen outside the app, so nobody is sure who has actually paid.',
        'PayNow keeps a group’s expenses and balances in one place and turns paying back into a handshake both sides see live.',
      ].join('\n\n'),
      architecture: [
        { layer: 'MOBILE', name: 'React Native + Expo', note: 'Android + iOS' },
        { layer: 'AUTH', name: 'Firebase phone auth', note: 'exchanged for a JWT' },
        { layer: 'API', name: 'Express + MongoDB', note: 'groups, expenses, settlements' },
        { layer: 'LIVE', name: 'Socket.io rooms', note: 'one per group' },
      ],
      architectureNote: 'Paying back is a two-sided handshake: the payer starts it, the receiver confirms or disputes, and the group sees it happen.',
      hardPart: [
        'Keeping balances right when two phones act at once. Every settlement moves through explicit states (initiated, confirmed or disputed) and each change is broadcast to the group’s Socket.io room, which only verified members can join.',
        'The split maths and the API are covered by 65 Jest tests, so a change to how expenses divide can’t quietly break what people owe.',
      ].join('\n\n'),
      results: [
        { value: '65', label: 'Jest unit and integration tests' },
        { value: '24', label: 'REST endpoints for groups, expenses and settlements' },
      ],
    },
    {
      title: 'Liquid Laptop',
      slug: 'liquid-laptop',
      oneLiner: 'A scroll-driven 3D scene: the camera circles a laptop, opens the lid and lands on a WebGL liquid reveal you can tune.',
      status: 'live',
      type: 'personal',
      year: '2026',
      featured: false,
      order: 40,
      stack: ['HTML', 'CSS 3D', 'WebGL', 'GLSL'],
      liveUrl: 'https://liquid-laptop.vercel.app',
      repoUrl: 'https://github.com/codewjay/liquid-laptop',
      role: 'Solo',
      problem: [
        'An experiment in scroll-driven motion without libraries: plain CSS 3D for the scene, one WebGL shader for the screen.',
        'As you scroll, the camera starts beside a laptop on a table, circles to the front, opens the lid and stops close to the screen, where a liquid hover reveal takes over and a panel lets you tune it.',
      ].join('\n\n'),
      architecture: [
        { layer: 'SCENE', name: 'CSS 3D transforms', note: 'no libraries' },
        { layer: 'MOTION', name: 'Scroll-driven camera', note: 'circle, open, close in' },
        { layer: 'SCREEN', name: 'WebGL shader', note: 'gooey glass reveal' },
      ],
      results: [
        { value: '0', label: 'libraries in the 3D scene' },
        { value: '7', label: 'live controls for the liquid effect' },
      ],
    },
  ]

  const ids: Record<string, number | string> = {}
  for (const p of projects) {
    const found = await payload.find({ req, collection: 'projects', where: { slug: { equals: p.slug } }, limit: 1, depth: 0 })
    if (found.docs[0]) {
      ids[p.slug] = found.docs[0].id
      continue
    }
    const doc = await payload.create({ req, collection: 'projects', data: { ...p, _status: 'published' } as never })
    ids[p.slug] = doc.id
  }

  const services = [
    {
      name: 'AI agents',
      slug: 'ai-agents',
      headline: 'Agents that do real work, and ask first',
      summary:
        'Tool-calling agents that act on real accounts (WhatsApp, Gmail, Sheets, Forms) with a human approval before anything leaves the app.',
      points: [
        'Tool and function calling, with every write behind an approval step',
        'Job queues, so slow tasks never block the conversation',
        'Integrations with Google Workspace and the WhatsApp Cloud API',
        'An audit log of every tool the agent runs',
      ],
      tools: ['Gemini API', 'Tool calling', 'Google Workspace APIs', 'WhatsApp Cloud API', 'Job queues'],
      projects: ['saathi'],
    },
    {
      name: 'Full-stack web apps',
      slug: 'full-stack-web',
      headline: 'From idea to a live URL people use',
      summary:
        'Next.js apps with a real database, sign-in and an admin console: validated end to end and deployed from day one.',
      points: [
        'Front end and API in one Next.js codebase',
        'Postgres data models with Prisma',
        'Accounts, roles and admin consoles',
        'Validation on every request',
      ],
      tools: ['Next.js', 'TypeScript', 'Prisma', 'PostgreSQL', 'Tailwind CSS', 'Vercel'],
      projects: ['heritageflow', 'liquid-laptop'],
    },
    {
      name: 'Real-time & mobile',
      slug: 'realtime-mobile',
      headline: 'Apps that update the moment something changes',
      summary: 'Cross-platform mobile apps with live updates over WebSockets, phone sign-in and a tested backend.',
      points: [
        'React Native apps for Android and iOS',
        'Live updates with Socket.io',
        'Phone sign-in with Firebase Auth',
        'Backends covered by unit and integration tests',
      ],
      tools: ['React Native', 'Expo', 'Node.js', 'Express', 'MongoDB', 'Socket.io', 'Jest'],
      projects: ['paynow'],
    },
  ]
  for (const [i, s] of services.entries()) {
    const found = await payload.count({ req, collection: 'services', where: { slug: { equals: s.slug } } })
    if (found.totalDocs) continue
    await payload.create({
      req,
      collection: 'services',
      data: {
        ...s,
        points: s.points.map((text) => ({ text })),
        projects: s.projects.map((slug) => ids[slug]).filter(Boolean),
        order: (i + 1) * 10,
      } as never,
    })
  }

  const achievements = [
    {
      title: '1st Rank — AI for Education theme',
      organiser: 'NextGen AI Hackathon',
      year: '2026',
      kind: 'hackathon',
      description: 'First place in the AI for Education theme, out of around 200 teams, with Saathi: a WhatsApp assistant that does nothing outward until you tap Yes.',
      proofUrl: 'https://github.com/latharrr/nextgen-hackathon-saathi',
      showOnHome: true,
      order: 10,
    },
    {
      title: 'OCI AI Foundations Associate',
      organiser: 'Oracle',
      year: '2026',
      kind: 'certification',
      description: 'Oracle Cloud Infrastructure certification in AI and machine learning fundamentals.',
      proofUrl: 'https://drive.google.com/file/d/14Yd3TI5wx5dcwaMznXUpduvSRewNsHJy/view?usp=sharing',
      showOnHome: true,
      order: 20,
    },
  ]
  for (const a of achievements) {
    const found = await payload.count({ req, collection: 'achievements', where: { title: { equals: a.title } } })
    if (found.totalDocs) continue
    await payload.create({ req, collection: 'achievements', data: { ...a, _status: 'published' } as never })
  }

  const experience = await payload.count({ req, collection: 'experience' })
  if (!experience.totalDocs) {
    await payload.create({
      req,
      collection: 'experience',
      data: {
        role: 'AI research contributor',
        company: 'Independent',
        start: 'Oct 2025',
        end: 'Sep 2026',
        location: 'Remote',
        points: [{ text: 'Contributed to multiple AI and product research studies.' }, { text: 'Details under NDA.' }],
        order: 10,
      } as never,
    })
  }

  const faqs = await payload.count({ req, collection: 'faqs' })
  if (!faqs.totalDocs) {
    const items = [
      {
        question: 'Are you open to full-time roles and internships?',
        answer:
          'Yes, both, and freelance too. I’m doing my B.Tech in Computer Science at Lovely Professional University, graduating in 2028. Tell me the role and the dates and I’ll tell you straight whether they work.',
        audience: 'hiring',
      },
      { question: 'Remote or on-site?', answer: 'Either. I’m based in Phagwara, Punjab, and open to relocating anywhere.', audience: 'hiring' },
      {
        question: 'Do you take freelance builds?',
        answer: 'Yes. Send a brief with the goal, the timeline and anything that already exists, and I’ll reply with what I’d build first.',
        audience: 'clients',
      },
      {
        question: 'What do you build best?',
        answer:
          'Full-stack web apps in Next.js and Postgres, real-time mobile apps in React Native, and AI agents that use tools with a human in the loop. The case studies under Work show one of each.',
        audience: 'everyone',
      },
      {
        question: 'Can I see your code?',
        answer: 'Most of it is public on GitHub at github.com/codewjay. The research work I’ve contributed to is under NDA, so that part isn’t.',
        audience: 'hiring',
      },
    ]
    for (const [i, f] of items.entries()) {
      await payload.create({ req, collection: 'faqs', data: { ...f, order: (i + 1) * 10 } as never })
    }
  }
}
