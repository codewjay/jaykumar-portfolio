import type { Metadata } from 'next'
import Link from 'next/link'
import { Arrow } from '@/components/Arrow'
import { Marquee } from '@/components/Marquee'
import { Monogram } from '@/components/monogram/Monogram'
import { SplitWords, wordCount } from '@/components/motion/SplitWords'
import { Playground } from '@/components/Playground'
import { ProjectRows } from '@/components/ProjectRows'
import { getAchievements, getCounts, getLatestPush, getProfile, getProjects, getServices, getSettings, timeAgo } from '@/lib/data'
import { mediaUrl } from '@/lib/types'

export const metadata: Metadata = { alternates: { canonical: '/' } }

/** The trailer: who, the best work, what I build, one proof — every block points to its full page. */
export default async function HomePage() {
  const [profile, settings, featured, projects, achievements, counts, services] = await Promise.all([
    getProfile(),
    getSettings(),
    getProjects({ featuredOnly: true }),
    getProjects(),
    getAchievements({ homeOnly: true }),
    getCounts(),
    getServices(),
  ])
  const push = await getLatestPush(settings.githubUsername)
  const resumeUrl = mediaUrl(settings.resume)
  const headline = profile.headline || 'I build the whole thing — database to'
  const accent = profile.headlineAccent || 'pixel.'
  const proof = profile.proof?.[0]

  const facts = [
    push ? `Last push ${timeAgo(push.at)} to ${push.repo}` : null,
    `${counts.projects} ${counts.projects === 1 ? 'project' : 'projects'} published from the CMS`,
    counts.achievements ? `${counts.achievements} ${counts.achievements === 1 ? 'achievement' : 'achievements'} on record` : null,
    'Next.js + Payload + Postgres',
    `${settings.city || 'Delhi'}, India · IST`,
    settings.available ? settings.availabilityText || 'Available for work' : null,
  ].filter(Boolean) as string[]

  const terminal = {
    projects: projects.map((p) => ({ title: p.title, slug: p.slug })),
    stack: (profile.skills ?? []).map((s) => `${s.group.toLowerCase()}: ${(s.items ?? []).join(', ')}`).join(' · '),
    achievements: achievements.map((a) => `${a.year}  ${a.title}${a.organiser ? ` — ${a.organiser}` : ''}`),
    resumeUrl,
    email: settings.email ?? null,
    whoami: [
      profile.kicker || 'Jay Kumar — full-stack developer',
      `${settings.city || 'Delhi'}, India (IST)`,
      settings.available ? (settings.availabilityText || 'Available for work').toLowerCase() : 'not taking new work right now',
    ].join(' · '),
  }

  return (
    <>
      <section className="hero blue" aria-labelledby="hero-title">
        <Monogram className="hero__mono" />
        <div className="hero__inner wrap">
          <h1 id="hero-title" className="hero__title" data-intro>
            <SplitWords text={headline} /> <em className="serif">{<SplitWords text={accent} start={wordCount(headline)} />}</em>
          </h1>
          <div className="hero__aside" data-intro>
            {profile.intro ? <p className="hero__intro">{profile.intro}</p> : null}
            <div className="actions">
              <Link href="/work" className="btn btn--solid">
                See the work
                <Arrow className="btn__arrow" />
              </Link>
              <Link href="/cv" className="btn">
                Read the CV
              </Link>
            </div>
          </div>
        </div>
        <div className="hero__rail wrap">
          <span>{profile.kicker || 'Full-stack developer — Jay Kumar'}</span>
          {push ? (
            <a href={`https://github.com/${settings.githubUsername}`} target="_blank" rel="noreferrer" className="hero__push">
              <span className="hero__pulse" aria-hidden="true" />
              Pushed to {push.repo} {timeAgo(push.at)}
            </a>
          ) : (
            <span />
          )}
          <span className="hero__scroll" aria-hidden="true">
            Scroll <span className="hero__scrollLine" />
          </span>
        </div>
      </section>

      <Marquee items={facts} />

      <section className="section wrap" aria-labelledby="work-title">
        <div className="section__head" data-reveal>
          <h2 id="work-title" className="h2">
            <SplitWords text="Selected work" />
          </h2>
          <Link href="/work" className="link-arrow">
            All {counts.projects} projects <Arrow />
          </Link>
        </div>
        <ProjectRows projects={featured.slice(0, 3)} />
      </section>

      {services.length ? (
        <section className="index blue" aria-labelledby="build-title">
          <div className="wrap">
            <h2 id="build-title" className="index__title" data-reveal>
              <SplitWords text="What I build" />
            </h2>
            <ol className="index__list">
              {services.map((s, i) => (
                <li key={s.id} data-reveal style={{ '--d': `${i * 90}ms` } as React.CSSProperties}>
                  <Link href={`/expertise#${s.slug}`} className="index__link" data-curtain="Expertise">
                    <span className="index__name">{s.name}</span>
                    <span className="index__line">{s.headline}</span>
                    <Arrow className="index__arrow" />
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      {proof ? (
        <section className="pull wrap" aria-label="Proof">
          <p className="pull__text" data-reveal>
            <span className="pull__value">{proof.value}</span> {proof.label}
            {proof.source ? <span className="pull__src"> — {proof.source}</span> : null}
          </p>
          <Link href="/expertise#proof" className="link-arrow" data-reveal>
            More numbers, with sources <Arrow />
          </Link>
        </section>
      ) : null}

      <Playground terminal={terminal} />
    </>
  )
}
