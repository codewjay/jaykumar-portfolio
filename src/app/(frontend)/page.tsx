import Link from 'next/link'
import { Monogram } from '@/components/Monogram'
import { ProjectRows } from '@/components/ProjectRows'
import { Reveal } from '@/components/Reveal'
import { Terminal } from '@/components/Terminal'
import { getAchievements, getCounts, getLatestPush, getProfile, getProjects, getSettings, timeAgo } from '@/lib/data'
import { mediaUrl } from '@/lib/types'

export default async function HomePage() {
  const [profile, settings, featured, allProjects, achievements, counts] = await Promise.all([
    getProfile(),
    getSettings(),
    getProjects({ featuredOnly: true }),
    getProjects(),
    getAchievements({ homeOnly: true }),
    getCounts(),
  ])
  const push = await getLatestPush(settings.githubUsername)
  const resumeUrl = mediaUrl(settings.resume)
  const portrait = mediaUrl(profile.portrait)

  const stats = [
    { label: 'LATEST PUSH', value: push ? push.repo : '—', sub: push ? timeAgo(push.at) : 'add GitHub username in settings' },
    { label: 'PROJECTS SHIPPED', value: String(counts.projects), sub: 'live from the CMS' },
    { label: 'ACHIEVEMENTS', value: String(counts.achievements), sub: 'live from the CMS' },
    { label: 'BUILT WITH', value: 'Next.js', sub: '+ Payload + Postgres' },
  ]

  return (
    <>
      <section className="hero wrap">
        <div className="hero__text">
          <p className="kicker mono muted">{(profile.kicker || 'Full-stack developer — Jay Kumar').toUpperCase()}</p>
          <h1 className="display">
            {profile.headline || 'I build the whole thing — database to'}{' '}
            <em className="serif accent">{profile.headlineAccent || 'pixel.'}</em>
          </h1>
          {profile.intro ? <p className="lede">{profile.intro}</p> : null}
          <div className="actions">
            <Link href="/work" className="btn btn--solid">
              See the work
            </Link>
            {resumeUrl ? (
              <a href={resumeUrl} className="btn" target="_blank" rel="noreferrer">
                Download résumé ↓
              </a>
            ) : (
              <Link href="/contact" className="btn">
                Get in touch
              </Link>
            )}
          </div>
        </div>
        <Monogram />
      </section>

      <Reveal className="section wrap">
        <div className="section__head">
          <h2 className="h2">Selected work</h2>
          <Link href="/work" className="mono muted">
            ALL {counts.projects} PROJECTS →
          </Link>
        </div>
        <ProjectRows projects={featured} />
      </Reveal>

      <Reveal className="section wrap">
        <p className="kicker mono muted">THIS SITE, LIVE — PULLED FROM GITHUB AND THE CMS</p>
        <div className="stats">
          {stats.map((s) => (
            <div key={s.label} className="stat">
              <div className="mono muted small">{s.label}</div>
              <div className="stat__value">{s.value}</div>
              <div className="muted small">{s.sub}</div>
            </div>
          ))}
        </div>
      </Reveal>

      {achievements.length ? (
        <Reveal className="section wrap">
          <div className="section__head">
            <h2 className="h2">Achievements</h2>
            <Link href="/achievements" className="mono muted">
              ALL ACHIEVEMENTS →
            </Link>
          </div>
          <ul className="list">
            {achievements.map((a) => (
              <li key={a.id} className="list__row">
                <span className="mono accent">{a.year}</span>
                <span className="list__title">{a.title}</span>
                <span className="muted">{a.organiser}</span>
                {a.proofUrl ? (
                  <a className="mono small" href={a.proofUrl} target="_blank" rel="noreferrer">
                    VERIFY ↗
                  </a>
                ) : (
                  <span />
                )}
              </li>
            ))}
          </ul>
        </Reveal>
      ) : null}

      <Reveal className="section wrap about-teaser">
        <div className="portrait">
          {portrait ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={portrait} alt="Jay Kumar" />
          ) : (
            <span className="mono muted small">add a portrait in /admin → Hero &amp; about</span>
          )}
        </div>
        <div>
          <h2 className="serif hello">Hey, I&apos;m Jay.</h2>
          {profile.aboutShort ? <p className="lede">{profile.aboutShort}</p> : null}
          {profile.skills?.length ? (
            <>
              <h3 className="h3">In short, what I do</h3>
              <div className="skills">
                {profile.skills.map((s) => (
                  <div key={s.id ?? s.group}>
                    <div className="mono accent small">{s.group.toUpperCase()}</div>
                    <ul>
                      {s.items?.map((it) => (
                        <li key={it}>{it}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </>
          ) : null}
          <Link href="/about" className="btn">
            More about me →
          </Link>
        </div>
      </Reveal>

      <Reveal className="section wrap">
        <h2 className="display display--sm">
          Have something <em className="serif accent">worth building?</em>
        </h2>
        <Terminal
          data={{
            projects: allProjects.map((p) => ({ title: p.title, slug: p.slug })),
            stack: (profile.skills ?? []).map((s) => `${s.group.toLowerCase()}: ${(s.items ?? []).join(', ')}`).join(' · '),
            achievements: achievements.map((a) => `${a.year}  ${a.title}${a.organiser ? ` — ${a.organiser}` : ''}`),
            resumeUrl,
            email: settings.email ?? null,
          }}
        />
      </Reveal>
    </>
  )
}
