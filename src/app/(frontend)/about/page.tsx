import type { Metadata } from 'next'
import Link from 'next/link'
import { Reveal } from '@/components/Reveal'
import { getExperience, getProfile, getSettings } from '@/lib/data'
import { mediaUrl, paragraphs } from '@/lib/types'

export const metadata: Metadata = {
  title: 'About',
  description: 'About Jay Kumar — full-stack developer in Delhi.',
}

export default async function AboutPage() {
  const [profile, experience, settings] = await Promise.all([getProfile(), getExperience(), getSettings()])
  const portrait = mediaUrl(profile.portrait)
  const resumeUrl = mediaUrl(settings.resume)

  return (
    <section className="page wrap">
      <div className="about-hero">
        <div>
          <p className="kicker mono muted">ABOUT</p>
          <h1 className="display">
            Hey, I&apos;m <em className="serif accent">Jay.</em>
          </h1>
          <div className="prose">
            {paragraphs(profile.aboutLong || profile.aboutShort).map((t, i) => (
              <p key={i}>{t}</p>
            ))}
          </div>
          <div className="actions">
            {resumeUrl ? (
              <a href={resumeUrl} className="btn btn--solid" target="_blank" rel="noreferrer">
                Download résumé ↓
              </a>
            ) : null}
            <Link href="/contact" className="btn">
              Get in touch
            </Link>
          </div>
        </div>
        <div className="portrait">
          {portrait ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={portrait} alt="Jay Kumar" />
          ) : (
            <span className="mono muted small">add a portrait in /admin</span>
          )}
        </div>
      </div>

      {experience.length ? (
        <Reveal className="section">
          <h2 className="h2">Experience</h2>
          <ol className="timeline">
            {experience.map((e) => (
              <li key={e.id} className="timeline__item">
                <div className="mono muted small">
                  {e.start} — {e.end || 'NOW'}
                  {e.location ? ` · ${e.location.toUpperCase()}` : ''}
                </div>
                <div>
                  <h3 className="h3">
                    {e.role} <span className="muted">at {e.company}</span>
                  </h3>
                  {e.points?.length ? (
                    <ul className="points">
                      {e.points.map((p, i) => (
                        <li key={p.id ?? i}>{p.text}</li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
        </Reveal>
      ) : null}

      {profile.skills?.length ? (
        <Reveal className="section">
          <h2 className="h2">Stack</h2>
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
        </Reveal>
      ) : null}
    </section>
  )
}
