import type { Metadata } from 'next'
import Link from 'next/link'
import { SplitWords } from '@/components/motion/SplitWords'
import { getExperience, getProfile, getSettings } from '@/lib/data'
import { mediaUrl, paragraphs, tenure } from '@/lib/types'
import { ProcessSteps, TenureBars, ToolList } from '@/components/sections'
import { NextStep } from '@/components/NextStep'
import { Arrow } from '@/components/Arrow'
import { jsonLd, profilePageSchema } from '@/lib/structured'

export const metadata: Metadata = {
  title: 'About',
  description: 'About Jay Kumar, a full-stack developer in India building AI-powered products: the story, experience, how I work and the tools I ship with.',
  alternates: { canonical: '/about' },
}

/** A paragraph whose words light up one by one as it scrolls through the viewport. */
function ScrollLit({ text }: { text: string }) {
  const words = text.split(/\s+/).filter(Boolean)
  return (
    <p className="lit" data-scrub style={{ '--n': words.length } as React.CSSProperties}>
      {words.map((w, i) => (
        <span key={i} className="lit__w" style={{ '--i': i } as React.CSSProperties}>
          {w}{' '}
        </span>
      ))}
    </p>
  )
}

export default async function AboutPage() {
  const [profile, experience, settings] = await Promise.all([getProfile(), getExperience(), getSettings()])
  const portrait = mediaUrl(profile.portrait)
  const resumeUrl = mediaUrl(settings.resume)
  const [first, ...rest] = paragraphs(profile.aboutLong || profile.aboutShort)

  // The quick facts are edited in Hero & about → About; until there are any, they are worked out from settings.
  const defaults = [
    { k: 'Currently at', v: `${settings.city || 'Delhi'}, India · IST` },
    ...(profile.education ?? []).map((ed) => ({
      k: 'Education',
      v: [ed.degree, ed.school, ed.years].filter(Boolean).join(' · '),
    })),
    { k: 'Status', v: settings.available ? settings.availabilityText || 'Available for work' : 'Not taking new work' },
    settings.email ? { k: 'Email', v: settings.email, href: `mailto:${settings.email}` } : null,
  ]
  const meta = [
    ...(profile.facts?.length ? profile.facts.map((f) => ({ k: f.label, v: f.value, href: f.href || undefined })) : defaults),
    resumeUrl ? { k: 'Résumé', v: 'Download PDF', href: resumeUrl } : null,
  ].filter(Boolean) as { k: string; v: string; href?: string }[]

  return (
    <div className="about">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(profilePageSchema())} />
      <section className="about__band blue">
        <div className="about__hero wrap">
        <h1 className="about__title serif" data-intro>
          <SplitWords text="Hey, I'm Jay." />
        </h1>
        <figure className="about__portrait" data-scrub>
          {portrait ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={portrait} alt="Jay Kumar" />
          ) : (
            <span className="hello__placeholder">
              <span className="serif">JK</span>
            </span>
          )}
        </figure>
        <dl className="about__meta" data-intro>
          {meta.map((m) => (
            <div key={m.k}>
              <dt>{m.k}</dt>
              <dd>
                {m.href ? (
                  <a href={m.href} target={/^https?:/i.test(m.href) ? '_blank' : undefined} rel="noreferrer">
                    {m.v}
                  </a>
                ) : (
                  m.v
                )}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      </section>

      {first ? (
        <section className="about__story wrap" aria-label="Story">
          <ScrollLit text={first} />
          {rest.length ? (
            <div className="prose about__rest" data-reveal>
              {rest.map((t, i) => (
                <p key={i}>{t}</p>
              ))}
            </div>
          ) : null}
        </section>
      ) : null}

      {/* A comparison needs at least two teams; one bar on its own says nothing. */}
      {experience.filter((e) => tenure(e.start, e.end)).length > 1 ? (
        <section className="section wrap" aria-labelledby="stay-title">
          <div className="section__head" data-reveal>
            <h2 id="stay-title" className="h2">
              <SplitWords text="Who I stay with" />
            </h2>
            <p className="section__note">Months on each team, counted to this month.</p>
          </div>
          <TenureBars experience={experience} />
        </section>
      ) : null}

      {experience.length ? (
        <section className="section wrap" aria-labelledby="xp-title">
          <div className="section__head" data-reveal>
            <h2 id="xp-title" className="h2">
              <SplitWords text="Experience" />
            </h2>
          </div>
          <ol className="xp" data-scrub="enter">
            <span className="xp__rail" aria-hidden="true" />
            {experience.map((e, i) => (
              <li key={e.id} className="xp__item" data-reveal style={{ '--d': `${i * 80}ms` } as React.CSSProperties}>
                <span className="xp__when">
                  {e.start} — {e.end || 'Now'}
                  {e.location ? <span className="xp__where">{e.location}</span> : null}
                  {tenure(e.start, e.end) ? (
                    <span className="xp__tenure">
                      {tenure(e.start, e.end)!.label} {tenure(e.start, e.end)!.months === 1 ? 'month' : 'months'}
                    </span>
                  ) : null}
                </span>
                <div className="xp__main">
                  <h3 className="xp__role">
                    {e.role} <span className="xp__at">at {e.company}</span>
                  </h3>
                  {e.points?.length ? (
                    <ul className="xp__points">
                      {e.points.map((p, k) => (
                        <li key={p.id ?? k}>{p.text}</li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {profile.process?.length ? (
        <section className="section wrap" aria-labelledby="how-title">
          <div className="section__head" data-reveal>
            <h2 id="how-title" className="h2">
              <SplitWords text="How I work" />
            </h2>
          </div>
          <ProcessSteps steps={profile.process} />
        </section>
      ) : null}

      {profile.tools?.length ? (
        <section className="section wrap" aria-labelledby="tools-title">
          <div className="section__head" data-reveal>
            <h2 id="tools-title" className="h2">
              <SplitWords text="Tools I actually ship with" />
            </h2>
            <p className="section__note">Each one tied to something running.</p>
          </div>
          <ToolList tools={profile.tools} />
        </section>
      ) : null}

      {profile.skills?.length ? (
        <section className="section wrap" aria-labelledby="stack-title">
          <div className="section__head" data-reveal>
            <h2 id="stack-title" className="h2">
              <SplitWords text="What I work with" />
            </h2>
          </div>
          <div className="stack">
            {profile.skills.map((s, i) => (
              <div key={s.id ?? s.group} className="stack__group" data-reveal style={{ '--d': `${i * 90}ms` } as React.CSSProperties}>
                <h3 className="stack__name">{s.group}</h3>
                <ul className="stack__items">
                  {s.items?.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="actions about__actions" data-reveal>
            {resumeUrl ? (
              <a href={resumeUrl} className="btn btn--solid" target="_blank" rel="noreferrer">
                Download résumé
              </a>
            ) : null}
            <Link href="/work" className="btn">
              See the work <Arrow className="btn__arrow" />
            </Link>
          </div>
        </section>
      ) : null}
      <NextStep href="/cv" title="Read the CV" line="The same story on one printable page." />
    </div>
  )
}
