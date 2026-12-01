'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { mediaUrl, statusLabel, typeLabel, type Project } from '@/lib/types'

export function WorkGrid({ projects }: { projects: Project[] }) {
  const [type, setType] = useState<string>('all')
  const [tech, setTech] = useState<string>('all')

  const types = useMemo(() => Array.from(new Set(projects.map((p) => p.type))), [projects])
  const techs = useMemo(() => Array.from(new Set(projects.flatMap((p) => p.stack ?? []))).sort(), [projects])
  const shown = projects.filter((p) => (type === 'all' || p.type === type) && (tech === 'all' || p.stack?.includes(tech)))

  return (
    <>
      <div className="filters" role="group" aria-label="Filter projects">
        <div className="filters__row">
          <span className="mono muted small">TYPE</span>
          {['all', ...types].map((t) => (
            <button key={t} type="button" className={`chip ${type === t ? 'is-on' : ''}`} aria-pressed={type === t} onClick={() => setType(t)}>
              {t === 'all' ? 'All' : typeLabel[t as Project['type']]}
            </button>
          ))}
        </div>
        {techs.length ? (
          <div className="filters__row">
            <span className="mono muted small">STACK</span>
            {['all', ...techs].map((t) => (
              <button key={t} type="button" className={`chip ${tech === t ? 'is-on' : ''}`} aria-pressed={tech === t} onClick={() => setTech(t)}>
                {t === 'all' ? 'All' : t}
              </button>
            ))}
          </div>
        ) : null}
        <span className="mono muted small">{shown.length} PROJECTS</span>
      </div>

      <div className="grid">
        {shown.map((p) => {
          const cover = mediaUrl(p.cover)
          return (
            <Link key={p.id} href={`/work/${p.slug}`} className="card">
              <div className="card__thumb">
                {cover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={cover} alt="" loading="lazy" />
                ) : (
                  <span className="mono muted small">no cover yet</span>
                )}
              </div>
              <div className="mono muted small">
                {typeLabel[p.type].toUpperCase()} · {p.year}
              </div>
              <h2 className="card__title">{p.title}</h2>
              <p className="muted">{p.oneLiner}</p>
              <div className="row__tags">
                {p.stack?.length ? <span className="tag">{p.stack.join(' · ')}</span> : null}
                <span className={`pill pill--${p.status}`}>{statusLabel[p.status]}</span>
              </div>
            </Link>
          )
        })}
      </div>
      {!shown.length ? <p className="muted empty">Nothing matches those filters.</p> : null}
    </>
  )
}
