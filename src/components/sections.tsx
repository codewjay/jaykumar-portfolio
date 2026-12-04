import Link from 'next/link'
import { Arrow } from './Arrow'
import { tenure, type ExperienceDoc, type ProfileDoc, type ServiceDoc } from '@/lib/types'

const d = (i: number, step = 80) => ({ '--d': `${i * step}ms` }) as React.CSSProperties

/** Services as numbered cards: the promise, the first three things you get (unless compact), and a way into the full page. */
export function ServiceCards({ services, compact = false }: { services: ServiceDoc[]; compact?: boolean }) {
  return (
    <ol className={`svc${compact ? ' svc--compact' : ''}`}>
      {services.map((s, i) => (
        <li key={s.id} className="svc__item" data-reveal style={d(i, 90)}>
          <Link href={`/services/${s.slug}`} className="svc__link" data-curtain={s.name}>
            <span className="svc__n">{String(i + 1).padStart(2, '0')}</span>
            <h3 className="svc__name">{s.name}</h3>
            <p className="svc__headline">{s.headline}</p>
            {!compact && s.points?.length ? (
              <ul className="svc__points">
                {s.points.slice(0, 3).map((p, k) => (
                  <li key={p.id ?? k}>{p.text}</li>
                ))}
              </ul>
            ) : null}
            <span className="svc__more">
              Explore <Arrow />
            </span>
          </Link>
        </li>
      ))}
    </ol>
  )
}

/** Proof points as ruled rows: the number, what it measures, where it comes from. */
export function ProofList({ items }: { items: NonNullable<ProfileDoc['proof']> }) {
  return (
    <dl className="proof">
      {items.map((p, i) => (
        <div key={p.id ?? i} className="proof__row" data-reveal style={d(i)}>
          <dd className="proof__value">{p.value}</dd>
          <dt className="proof__label">{p.label}</dt>
          <dd className="proof__src">
            {p.sourceUrl ? (
              <a href={p.sourceUrl} target="_blank" rel="noreferrer">
                {p.source || 'Source'} <Arrow dir="out" />
              </a>
            ) : (
              p.source
            )}
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** "Who I stay with" — months on each team, drawn to scale. Hidden when no dates can be read. */
export function TenureBars({ experience }: { experience: ExperienceDoc[] }) {
  const rows = experience.map((e) => ({ e, t: tenure(e.start, e.end) })).filter((r) => r.t)
  if (!rows.length) return null
  const max = Math.max(...rows.map((r) => r.t!.months))
  return (
    <ul className="tenure" data-reveal>
      {rows.map(({ e, t }, i) => (
        <li key={e.id} className="tenure__row" style={{ '--w': (t!.months / max).toFixed(3), '--i': i } as React.CSSProperties}>
          <span className="tenure__who">
            <span className="tenure__company">{e.company}</span>
            <span className="tenure__role">{e.role}</span>
          </span>
          <span className="tenure__track" aria-hidden="true">
            <span className="tenure__bar" />
          </span>
          <span className="tenure__months">
            {t!.label} <span>{t!.months === 1 ? 'month' : 'months'}</span>
            {t!.current ? <span className="tenure__now">and counting</span> : null}
          </span>
        </li>
      ))}
    </ul>
  )
}

/** "How a build runs" — ordered steps joined by a line that draws in. */
export function ProcessSteps({ steps }: { steps: NonNullable<ProfileDoc['process']> }) {
  return (
    <ol className="steps" data-reveal style={{ '--n': steps.length } as React.CSSProperties}>
      {steps.map((s, i) => (
        <li key={s.id ?? i} className="steps__item" style={{ '--i': i } as React.CSSProperties}>
          <span className="steps__n">{String(i + 1).padStart(2, '0')}</span>
          <h3 className="steps__title">{s.title}</h3>
          <p className="steps__text">{s.text}</p>
        </li>
      ))}
    </ol>
  )
}

/** "Tools I actually ship with" — every tool tied to something running. */
export function ToolList({ tools }: { tools: NonNullable<ProfileDoc['tools']> }) {
  return (
    <ul className="tools">
      {tools.map((t, i) => (
        <li key={t.id ?? i} className="tools__row" data-reveal style={d(i, 60)}>
          <span className="tools__name">{t.name}</span>
          <span className="tools__use">
            {t.link ? (
              <a href={t.link} target="_blank" rel="noreferrer">
                {t.usedFor} <Arrow dir="out" />
              </a>
            ) : (
              t.usedFor
            )}
          </span>
        </li>
      ))}
    </ul>
  )
}
