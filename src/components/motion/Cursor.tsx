'use client'

import { useEffect, useRef } from 'react'

/**
 * A contextual cursor disc. It only appears over elements that declare `data-cursor`
 * (e.g. "View", "Play") and follows the pointer with a little inertia.
 * Fine pointers only; the system cursor is never hidden.
 */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null)
  const text = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !window.matchMedia('(pointer: fine)').matches) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let x = -200
    let y = -200
    let tx = -200
    let ty = -200
    let frame = 0
    let current: Element | null = null

    const loop = () => {
      x += (tx - x) * (reduce ? 1 : 0.2)
      y += (ty - y) * (reduce ? 1 : 0.2)
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
      frame = Math.abs(tx - x) + Math.abs(ty - y) > 0.2 ? requestAnimationFrame(loop) : 0
    }
    const onMove = (e: PointerEvent) => {
      tx = e.clientX
      ty = e.clientY
      const target = (e.target as Element | null)?.closest?.('[data-cursor]:not([data-cursor=""])') ?? null
      if (target !== current) {
        current = target
        if (target) {
          if (text.current) text.current.textContent = (target as HTMLElement).dataset.cursor || 'View'
          el.classList.add('is-on')
        } else {
          el.classList.remove('is-on')
        }
      }
      if (!frame) frame = requestAnimationFrame(loop)
    }
    const onLeave = () => {
      current = null
      el.classList.remove('is-on')
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return (
    <div ref={ref} className="cursor" aria-hidden="true">
      <span className="cursor__disc">
        <span ref={text} className="cursor__label">
          View
        </span>
      </span>
    </div>
  )
}
