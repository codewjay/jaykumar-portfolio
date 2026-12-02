'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { typeLabel, type Project } from '@/lib/types'
import { Arrow } from './Arrow'
import { Cover, hasCover } from './Cover'
import { StatusPill } from './StatusPill'

/**
 * Numbered project rows. On fine pointers the hovered project's cover floats beside the
 * cursor (with a little lag and tilt); on touch each row shows its cover inline.
 */
export function ProjectRows({
  projects,
  numbered = true,
  showLines = false,
}: {
  projects: Project[]
  numbered?: boolean
  /** Always show each project's one-liner (the full index); otherwise it opens on hover. */
  showLines?: boolean
}) {
  const [hover, setHover] = useState<number | null>(null)
  const list = useRef<HTMLOListElement>(null)
  const preview = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = preview.current
    const root = list.current
    if (!el || !root || !window.matchMedia('(pointer: fine)').matches) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let x = 0
    let y = 0
    let tx = 0
    let ty = 0
    let frame = 0
    const loop = () => {
      const dx = tx - x
      x += dx * (reduce ? 1 : 0.14)
      y += (ty - y) * (reduce ? 1 : 0.14)
      const tilt = reduce ? 0 : Math.max(-8, Math.min(8, dx * 0.04))
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${tilt.toFixed(2)}deg)`
      frame = Math.abs(dx) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(loop) : 0
    }
    // Park the preview over the right-hand meta column, leaning a little towards the pointer,
    // so the title being read stays clear.
    const targetX = (cx: number) => {
      const r = root.getBoundingClientRect()
      const anchor = r.left + r.width * 0.74 - el.offsetWidth / 2
      return Math.min(r.right - el.offsetWidth, anchor + (cx - anchor) * 0.12)
    }
    const onMove = (e: PointerEvent) => {
      tx = targetX(e.clientX)
      ty = e.clientY - el.offsetHeight / 2
      if (!frame) frame = requestAnimationFrame(loop)
    }
    const onEnter = (e: PointerEvent) => {
      x = tx = targetX(e.clientX)
      y = ty = e.clientY - el.offsetHeight / 2
      loop()
    }
    root.addEventListener('pointermove', onMove, { passive: true })
    root.addEventListener('pointerenter', onEnter)
    return () => {
      cancelAnimationFrame(frame)
      root.removeEventListener('pointermove', onMove)
      root.removeEventListener('pointerenter', onEnter)
    }
  }, [])

  if (!projects.length) {
    return <p className="empty">No projects published yet. Add the first one in /admin.</p>
  }

  return (
    <div className="rows-wrap">
      <ol ref={list} className={`rows${showLines ? ' rows--lines' : ''}`} onPointerLeave={() => setHover(null)}>
        {projects.map((p, i) => (
          <li key={p.id} className="rows__item" data-reveal style={{ '--d': `${i * 70}ms` } as React.CSSProperties}>
            <Link
              href={`/work/${p.slug}`}
              className={`row ${hover !== null && hover !== i ? 'is-dim' : ''}`}
              data-curtain={p.title}
              onPointerEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
            >
              {numbered ? <span className="row__n">{String(i + 1).padStart(2, '0')}</span> : null}
              <span className="row__main">
                <span className="row__title">{p.title}</span>
                <span className="row__line">{p.oneLiner}</span>
              </span>
              <span className="row__meta">
                <span className="row__type">{typeLabel[p.type]}</span>
                {p.stack?.length ? <span className="row__stack">{p.stack.slice(0, 4).join(' · ')}</span> : null}
              </span>
              <span className="row__end">
                <StatusPill status={p.status} />
                <span className="row__year">{p.year}</span>
              </span>
              {hasCover(p) ? (
                <span className="row__thumb">
                  <Cover project={p} />
                </span>
              ) : null}
            </Link>
          </li>
        ))}
      </ol>
      <div ref={preview} className={`preview ${hover !== null ? 'is-on' : ''}`} aria-hidden="true">
        <span className="preview__tag">
          View case <Arrow />
        </span>
        {projects.map((p, i) => (
          <div key={p.id} className={`preview__item ${hover === i ? 'is-on' : ''}`}>
            <Cover project={p} />
          </div>
        ))}
      </div>
    </div>
  )
}
