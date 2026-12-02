import type { Metadata } from 'next'
import { SplitWords } from '@/components/motion/SplitWords'
import { NextStep } from '@/components/NextStep'
import { getAchievements } from '@/lib/data'
import { Arrow } from '@/components/Arrow'

export const metadata: Metadata = {
  title: 'Achievements',
  description: 'Jay Kumar’s hackathon wins and certifications, each with a link to verify it.',
  alternates: { canonical: '/achievements' },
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
    <>
      <header className="band blue">
        <div className="wrap page__head">
        <h1 className="page__title" data-intro>
          <SplitWords text="Wins, certs" /> <em className="serif">{<SplitWords text="& milestones." start={2} />}</em>
        </h1>
        {items.length ? (
          <p className="page__lede" data-intro>
            Wins and certifications, newest first, each with a link to verify it.
          </p>
        ) : null}
        </div>
      </header>
      <section className="wrap band__body">

      {!items.length ? <p className="empty">Nothing published yet.</p> : null}

      {years.map((y) => (
        <section key={y} className="yr" aria-labelledby={`yr-${y}`}>
          <h2 id={`yr-${y}`} className="yr__num" data-reveal>
            {y}
          </h2>
          <ul className="yr__list">
            {items
              .filter((a) => a.year === y)
              .map((a, i) => (
                <li key={a.id} className="award" data-reveal style={{ '--d': `${i * 70}ms` } as React.CSSProperties}>
                  <span className="award__kind">{kindLabel[a.kind] ?? a.kind}</span>
                  <div className="award__main">
                    <h3 className="award__title">{a.title}</h3>
                    {a.organiser ? <p className="award__org">{a.organiser}</p> : null}
                    {a.description ? <p className="award__desc">{a.description}</p> : null}
                  </div>
                  {a.proofUrl ? (
                    <a className="award__proof" href={a.proofUrl} target="_blank" rel="noreferrer">
                      Verify <Arrow dir="out" />
                    </a>
                  ) : null}
                </li>
              ))}
          </ul>
        </section>
      ))}
      </section>
      <NextStep href="/work" title="Back to the work" line="Where these wins were earned." />
    </>
  )
}
