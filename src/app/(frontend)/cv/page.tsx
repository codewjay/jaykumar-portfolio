import type { Metadata } from 'next'
import { getAchievements, getExperience, getProfile, getProjects, getSettings } from '@/lib/data'
import { mediaUrl, tenure } from '@/lib/types'
import { PrintButton } from './PrintButton'

export const metadata: Metadata = {
  title: 'CV',
  description: 'CV of Jay Kumar, full-stack developer building AI-powered products: experience, education, selected projects, skills and achievements.',
  alternates: { canonical: '/cv' },
}

const strip = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')

/** A one-page CV generated from the CMS. On screen it is a sheet on the blueprint; in print, just the sheet. */
export default async function CvPage() {
  const [profile, settings, experience, projects, achievements] = await Promise.all([
    getProfile(),
    getSettings(),
    getExperience(),
    getProjects(),
    getAchievements(),
  ])
  const pdf = mediaUrl(settings.resume)
  const role = (profile.kicker || 'Full-stack developer — Jay Kumar').replace(/\s*[—-]\s*Jay Kumar\s*$/i, '')
  const contacts = [
    settings.email ? { v: settings.email, href: `mailto:${settings.email}` } : null,
    settings.whatsapp ? { v: `+${settings.whatsapp}`, href: `https://wa.me/${settings.whatsapp}` } : null,
    settings.linkedinUrl ? { v: strip(settings.linkedinUrl), href: settings.linkedinUrl } : null,
    settings.githubUsername ? { v: `github.com/${settings.githubUsername}`, href: `https://github.com/${settings.githubUsername}` } : null,
    { v: `${settings.city || 'Delhi'}, India` },
  ].filter(Boolean) as { v: string; href?: string }[]
  const selected = projects.filter((p) => p.featured).slice(0, 4)
  const shownProjects = selected.length ? selected : projects.slice(0, 4)

  return (
    <section className="cv blue">
      <div className="cv__bar wrap" data-intro>
        <PrintButton />
        {pdf ? (
          <a href={pdf} className="btn" target="_blank" rel="noreferrer">
            Download the PDF résumé
          </a>
        ) : null}
      </div>

      <article className="sheet light" data-intro>
        <header className="sheet__head">
          <div>
            <h1 className="sheet__name">Jay Kumar</h1>
            <p className="sheet__role">{role}</p>
          </div>
          <ul className="sheet__contacts">
            {contacts.map((c) => (
              <li key={c.v}>{c.href ? <a href={c.href}>{c.v}</a> : c.v}</li>
            ))}
          </ul>
        </header>

        {profile.aboutShort ? <p className="sheet__summary">{profile.aboutShort}</p> : null}

        {experience.length ? (
          <section className="sheet__sec">
            <h2 className="sheet__h">Experience</h2>
            {experience.map((e) => {
              const t = tenure(e.start, e.end)
              return (
                <div key={e.id} className="sheet__item">
                  <div className="sheet__row">
                    <h3>
                      {e.role}, <span>{e.company}</span>
                    </h3>
                    <span className="sheet__when">
                      {e.start} – {e.end || 'Now'}
                      {t ? ` · ${t.label} mo` : ''}
                    </span>
                  </div>
                  {e.points?.length ? (
                    <ul className="sheet__points">
                      {e.points.map((p, k) => (
                        <li key={p.id ?? k}>{p.text}</li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              )
            })}
          </section>
        ) : null}

        {profile.education?.length ? (
          <section className="sheet__sec">
            <h2 className="sheet__h">Education</h2>
            {profile.education.map((ed) => (
              <div key={ed.id ?? ed.degree} className="sheet__item">
                <div className="sheet__row">
                  <h3>
                    {ed.degree}, <span>{ed.school}</span>
                  </h3>
                  <span className="sheet__when">{[ed.years, ed.location].filter(Boolean).join(' · ')}</span>
                </div>
              </div>
            ))}
          </section>
        ) : null}

        {shownProjects.length ? (
          <section className="sheet__sec">
            <h2 className="sheet__h">Selected projects</h2>
            {shownProjects.map((p) => (
              <div key={p.id} className="sheet__item">
                <div className="sheet__row">
                  <h3>
                    {p.title}
                    {p.liveUrl ? (
                      <>
                        {' '}
                        · <a href={p.liveUrl}>{strip(p.liveUrl)}</a>
                      </>
                    ) : null}
                  </h3>
                  <span className="sheet__when">{p.year}</span>
                </div>
                <p className="sheet__text">{p.oneLiner}</p>
                {p.stack?.length ? <p className="sheet__stack">{p.stack.join(' · ')}</p> : null}
              </div>
            ))}
          </section>
        ) : null}

        <div className="sheet__cols">
          {profile.skills?.length ? (
            <section className="sheet__sec">
              <h2 className="sheet__h">Skills</h2>
              <dl className="sheet__skills">
                {profile.skills.map((s) => (
                  <div key={s.id ?? s.group}>
                    <dt>{s.group}</dt>
                    <dd>{(s.items ?? []).join(', ')}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ) : null}
          {achievements.length ? (
            <section className="sheet__sec">
              <h2 className="sheet__h">Achievements</h2>
              <ul className="sheet__ach">
                {achievements.slice(0, 6).map((a) => (
                  <li key={a.id}>
                    <span className="sheet__when">{a.year}</span> {a.title}
                    {a.organiser ? <span className="sheet__org"> — {a.organiser}</span> : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      </article>
    </section>
  )
}
