'use client'

import Link from 'next/link'
import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Cover } from '@/components/Cover'
import { ProjectRows } from '@/components/ProjectRows'
import { StatusPill } from '@/components/StatusPill'
import { typeLabel, type Project } from '@/lib/types'

type View = 'list' | 'grid'

export function WorkIndex({ projects }: { projects: Project[] }) {
  const [type, setType] = useState('all')
  const [tech, setTech] = useState('all')
  const [view, setView] = useState<View>('list')
  const gridRef = useRef<HTMLDivElement>(null)
  const rects = useRef(new Map<string, DOMRect>())

  const types = useMemo(() => Array.from(new Set(projects.map((p) => p.type))), [projects])
  const techs = useMemo(() => {
    const count = new Map<string, number>()
    projects.forEach((p) => p.stack?.forEach((s) => count.set(s, (count.get(s) ?? 0) + 1)))
    return Array.from(count.entries()).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  }, [projects])
  const shown = projects.filter((p) => (type === 'all' || p.type === type) && (tech === 'all' || p.stack?.includes(tech)))

  // FLIP: remember where cards were before a filter change, then glide them to their new place.
  const snapshot = () => {
    const root = gridRef.current
    if (!root) return
    rects.current.clear()
    root.querySelectorAll<HTMLElement>('[data-key]').forEach((el) => rects.current.set(el.dataset.key!, el.getBoundingClientRect()))
  }
  useLayoutEffect(() => {
    const root = gridRef.current
    if (!root || !rects.current.size || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    root.querySelectorAll<HTMLElement>('[data-key]').forEach((el) => {
      const before = rects.current.get(el.dataset.key!)
      const after = el.getBoundingClientRect()
      if (before) {
        const dx = before.left - after.left
        const dy = before.top - after.top
        if (dx || dy) el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 560, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' })
      } else {
        el.animate([{ opacity: 0, transform: 'translateY(24px) scale(0.98)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' })
      }
    })
    rects.current.clear()
  }, [type, tech])

  const pick = (fn: () => void) => {
    snapshot()
    fn()
  }

  return (
    <>
      <div className="filters" role="group" aria-label="Filter projects" data-reveal>
        <div className="filters__group">
          <span className="filters__label">Type</span>
          <div className="filters__chips">
            {['all', ...types].map((t) => (
              <button key={t} type="button" className="chip" aria-pressed={type === t} onClick={() => pick(() => setType(t))}>
                {t === 'all' ? 'All' : typeLabel[t as Project['type']]}
              </button>
            ))}
          </div>
        </div>
        {techs.length ? (
          <div className="filters__group">
            <span className="filters__label">Stack</span>
            <div className="filters__chips">
              {[['all', projects.length] as [string, number], ...techs].map(([t, n]) => (
                <button key={t} type="button" className="chip" aria-pressed={tech === t} onClick={() => pick(() => setTech(t))}>
                  {t === 'all' ? 'Any' : t}
                  <span className="chip__n">{n}</span>
                </button>
              ))}
            </div>
          </div>
        ) : null}
        <div className="filters__end">
          <span className="filters__count" aria-live="polite">
            {shown.length} of {projects.length}
          </span>
          <div className="seg" role="group" aria-label="Layout">
            {(['list', 'grid'] as View[]).map((v) => (
              <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>
                {v === 'list' ? 'List' : 'Grid'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {view === 'list' ? (
        <ProjectRows key={`${type}-${tech}`} projects={shown} />
      ) : (
        <div ref={gridRef} className="cards">
          {shown.map((p) => (
            <Link key={p.id} data-key={p.id} href={`/work/${p.slug}`} className="card" data-cursor="View" data-curtain={p.title}>
              <span className="card__media">
                <Cover project={p} />
              </span>
              <span className="card__meta">
                <span>
                  {typeLabel[p.type]} · {p.year}
                </span>
                <StatusPill status={p.status} />
              </span>
              <span className="card__title">{p.title}</span>
              <span className="card__line">{p.oneLiner}</span>
            </Link>
          ))}
        </div>
      )}
      {!shown.length ? (
        <p className="empty">
          Nothing matches those filters.{' '}
          <button type="button" className="text-btn" onClick={() => pick(() => (setType('all'), setTech('all')))}>
            Clear filters
          </button>
        </p>
      ) : null}
    </>
  )
}
