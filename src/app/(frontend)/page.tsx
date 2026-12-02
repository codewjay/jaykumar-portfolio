import Link from 'next/link'
import { Marquee } from '@/components/Marquee'
import { Monogram } from '@/components/monogram/Monogram'
import { SplitWords, wordCount } from '@/components/motion/SplitWords'
import { ProjectRows } from '@/components/ProjectRows'
import { Faq } from '@/components/Faq'
import { ProofList, ServiceGrid, TenureBars } from '@/components/sections'
import { getAchievements, getCounts, getExperience, getFaqs, getLatestPush, getProfile, getProjects, getServices, getSettings, timeAgo } from '@/lib/data'
import { mediaUrl } from '@/lib/types'
import { Arrow } from '@/components/Arrow'

export default async function HomePage() {
  const [profile, settings, featured, achievements, counts, services, experience, faqs] = await Promise.all([
    getProfile(),
    getSettings(),
    getProjects({ featuredOnly: true }),
    getAchievements({ homeOnly: true }),
    getCounts(),
    getServices(),
    getExperience(),
    getFaqs(),
  ])
  const now = new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' })
  const push = await getLatestPush(settings.githubUsername)
  const resumeUrl = mediaUrl(settings.resume)
  const portrait = mediaUrl(profile.portrait)
  const headline = profile.headline || 'I build the whole thing — database to'
  const accent = profile.headlineAccent || 'pixel.'

  const facts = [
    ...(profile.proof ?? []).map((p) => `${p.value} ${p.label}`),
    push ? `Last push ${timeAgo(push.at)} to ${push.repo}` : null,
    `${counts.projects} ${counts.projects === 1 ? 'project' : 'projects'} published from the CMS`,
    counts.achievements ? `${counts.achievements} ${counts.achievements === 1 ? 'achievement' : 'achievements'} on record` : null,
    'Next.js + Payload + Postgres',
    `${settings.city || 'Delhi'}, India · IST`,
    settings.available ? settings.availabilityText || 'Available for work' : null,
  ].filter(Boolean) as string[]

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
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
              {resumeUrl ? (
                <a href={resumeUrl} className="btn" target="_blank" rel="noreferrer">
                  Résumé (PDF)
                </a>
              ) : (
                <Link href="/contact" className="btn">
                  Get in touch
                </Link>
              )}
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

      {services.length ? (
        <section className="section wrap" aria-labelledby="build-title">
          <div className="section__head" data-reveal>
            <h2 id="build-title" className="h2">
              <SplitWords text="What I build" />
            </h2>
            <Link href="/expertise" className="link-arrow">
              All expertise <Arrow />
            </Link>
          </div>
          <ServiceGrid services={services} />
        </section>
      ) : null}

      <section className="section wrap" aria-labelledby="work-title">
        <div className="section__head" data-reveal>
          <h2 id="work-title" className="h2">
            <SplitWords text="Selected work" />
          </h2>
          <Link href="/work" className="link-arrow">
            All {counts.projects} projects <Arrow />
          </Link>
        </div>
        <ProjectRows projects={featured} />
      </section>

      {profile.proof?.length ? (
        <section className="section wrap" aria-labelledby="proof-title">
          <div className="section__head" data-reveal>
            <h2 id="proof-title" className="h2">
              <SplitWords text="Numbers with a source" />
            </h2>
          </div>
          <ProofList items={profile.proof} />
        </section>
      ) : null}

      {experience.length ? (
        <section className="section wrap" aria-labelledby="stay-title">
          <div className="section__head" data-reveal>
            <h2 id="stay-title" className="h2">
              <SplitWords text="Who I stay with" />
            </h2>
            <p className="section__note">Months on each team, counted to {now}.</p>
          </div>
          <TenureBars experience={experience} />
        </section>
      ) : null}

      {achievements.length ? (
        <section className="section wrap" aria-labelledby="ach-title">
          <div className="section__head" data-reveal>
            <h2 id="ach-title" className="h2">
              <SplitWords text="Recognition" />
            </h2>
            <Link href="/achievements" className="link-arrow">
              All achievements <Arrow />
            </Link>
          </div>
          <ul className="ledger">
            {achievements.map((a, i) => (
              <li key={a.id} className="ledger__row" data-reveal style={{ '--d': `${i * 60}ms` } as React.CSSProperties}>
                <span className="ledger__year">{a.year}</span>
                <span className="ledger__title">{a.title}</span>
                <span className="ledger__org">{a.organiser}</span>
                {a.proofUrl ? (
                  <a className="ledger__proof" href={a.proofUrl} target="_blank" rel="noreferrer">
                    Verify <Arrow dir="out" />
                  </a>
                ) : (
                  <span />
                )}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="hello wrap" aria-labelledby="hello-title">
        <figure className="hello__portrait" data-scrub>
          {portrait ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={portrait} alt="Jay Kumar" loading="lazy" />
          ) : (
            <span className="hello__placeholder">
              <span className="serif">JK</span>
            </span>
          )}
        </figure>
        <div className="hello__copy">
          <h2 id="hello-title" className="hello__title serif" data-reveal>
            <SplitWords text="Hey, I'm Jay." />
          </h2>
          {profile.aboutShort ? (
            <p className="hello__lede" data-reveal>
              {profile.aboutShort}
            </p>
          ) : null}
          {profile.skills?.length ? (
            <div className="does" data-reveal>
              <h3 className="does__title">In short, what I do</h3>
              <div className="does__cols">
                {profile.skills.map((s, i) => (
                  <div key={s.id ?? s.group} className="does__col" style={{ '--d': `${i * 90}ms` } as React.CSSProperties}>
                    <div className="does__group">{s.group}</div>
                    <ul>
                      {s.items?.map((it) => (
                        <li key={it}>{it}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
          <Link href="/about" className="btn" data-reveal>
            More about me
            <Arrow className="btn__arrow" />
          </Link>
        </div>
      </section>

      {faqs.length ? (
        <section className="section wrap faq-section" aria-labelledby="faq-title">
          <div className="section__head" data-reveal>
            <h2 id="faq-title" className="h2">
              <SplitWords text="Questions, answered" />
            </h2>
          </div>
          <Faq items={faqs} />
        </section>
      ) : null}
    </>
  )
}
