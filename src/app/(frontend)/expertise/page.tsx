import type { Metadata } from 'next'
import Link from 'next/link'
import { Arrow } from '@/components/Arrow'
import { SplitWords } from '@/components/motion/SplitWords'
import { NextStep } from '@/components/NextStep'
import { ProcessSteps, ProofList } from '@/components/sections'
import { StatusPill } from '@/components/StatusPill'
import { getProfile, getServices } from '@/lib/data'

export const metadata: Metadata = {
  title: 'Expertise',
  description: 'What Jay Kumar builds: AI agents, full-stack web apps, and real-time and mobile apps, each with the projects and numbers behind it.',
  alternates: { canonical: '/expertise' },
}

export default async function ExpertisePage() {
  const [services, profile] = await Promise.all([getServices(), getProfile()])

  return (
    <div className="xpt">
      <header className="band blue">
        <div className="wrap page__head">
          <h1 className="page__title" data-intro>
            <SplitWords text="What I" /> <em className="serif">{<SplitWords text="build." start={2} />}</em>
          </h1>
          <p className="page__lede" data-intro>
            {services.length
              ? `${services.length} kinds of work, each with the projects that prove it.`
              : 'The kinds of work I take on, each with the projects that prove it.'}
          </p>
          {services.length > 1 ? (
            <nav className="xpt__toc" aria-label="On this page" data-intro>
              {services.map((s) => (
                <a key={s.id} href={`#${s.slug}`} data-no-curtain>
                  {s.name}
                </a>
              ))}
              {profile.proof?.length ? (
                <a href="#proof" data-no-curtain>
                  Proof
                </a>
              ) : null}
              {profile.process?.length ? (
                <a href="#process" data-no-curtain>
                  How a build runs
                </a>
              ) : null}
            </nav>
          ) : null}
        </div>
      </header>

      {!services.length ? <p className="empty wrap">Nothing here yet. Add your first area in /admin → Expertise.</p> : null}

      {services.map((s) => (
        <section key={s.id} id={s.slug} className="area wrap" aria-labelledby={`area-${s.slug}`}>
          <h2 id={`area-${s.slug}`} className="area__name">
            {s.name}
          </h2>
          <div className="area__body">
            <p className="area__headline" data-reveal>
              {s.headline}
            </p>
            <p className="area__summary" data-reveal>
              {s.summary}
            </p>
            {s.points?.length ? (
              <ul className="area__points" data-reveal>
                {s.points.map((p, i) => (
                  <li key={p.id ?? i}>{p.text}</li>
                ))}
              </ul>
            ) : null}
            {s.tools?.length ? (
              <ul className="tags" aria-label="Tools" data-reveal>
                {s.tools.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            ) : null}
            {s.projects?.length ? (
              <div className="area__proof" data-reveal>
                <h3 className="area__proofTitle">Where it&apos;s running</h3>
                <ul>
                  {s.projects.map((p) => (
                    <li key={p.id}>
                      <Link href={`/work/${p.slug}`} className="mini" data-curtain={p.title}>
                        <span className="mini__title">{p.title}</span>
                        <span className="mini__line">{p.oneLiner}</span>
                        <StatusPill status={p.status} />
                        <Arrow className="mini__arrow" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </section>
      ))}

      {profile.proof?.length ? (
        <section id="proof" className="section wrap" aria-labelledby="proof-title">
          <div className="section__head" data-reveal>
            <h2 id="proof-title" className="h2">
              <SplitWords text="Numbers with a source" />
            </h2>
          </div>
          <ProofList items={profile.proof} />
        </section>
      ) : null}

      {profile.process?.length ? (
        <section id="process" className="section wrap" aria-labelledby="process-title">
          <div className="section__head" data-reveal>
            <h2 id="process-title" className="h2">
              <SplitWords text="How a build runs" />
            </h2>
          </div>
          <ProcessSteps steps={profile.process} />
        </section>
      ) : null}

      <NextStep href="/contact" title="Send a brief" line="Four lines are enough: what it is, who it's for, and when." />
    </div>
  )
}
