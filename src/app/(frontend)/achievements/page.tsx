import type { Metadata } from 'next'
import { getAchievements } from '@/lib/data'

export const metadata: Metadata = {
  title: 'Achievements',
  description: 'Hackathons, certifications, awards and open-source milestones.',
}

const kindLabel: Record<string, string> = {
  hackathon: 'Hackathon',
  certification: 'Certification',
  award: 'Award',
  'open-source': 'Open source',
  other: 'Other',
}

export default async function AchievementsPage() {
  const items = await getAchievements()
  const years = Array.from(new Set(items.map((a) => a.year)))

  return (
    <section className="page wrap">
      <p className="kicker mono muted">ACHIEVEMENTS</p>
      <h1 className="display">Wins, certs &amp; milestones.</h1>
      {!items.length ? <p className="muted empty">Nothing published yet.</p> : null}
      {years.map((y) => (
        <div key={y} className="year">
          <h2 className="year__label mono accent">{y}</h2>
          <ul className="list">
            {items
              .filter((a) => a.year === y)
              .map((a) => (
                <li key={a.id} className="list__row">
                  <span className="mono muted small">{(kindLabel[a.kind] ?? a.kind).toUpperCase()}</span>
                  <span>
                    <span className="list__title">{a.title}</span>
                    {a.description ? <span className="muted block">{a.description}</span> : null}
                  </span>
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
        </div>
      ))}
    </section>
  )
}
