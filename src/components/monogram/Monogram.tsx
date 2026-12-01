'use client'

import { useEffect, useRef, useState } from 'react'
import { JK_J, JK_K, JK_VIEWBOX } from './glyphs'

/**
 * The JK monogram. Renders the glyphs as a glowing SVG straight away, then swaps in the
 * live WebGL model (loaded on demand) once its first frame is drawn. If WebGL is missing
 * or fails, the SVG simply stays.
 */
export function Monogram({ className = '' }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null)
  const [live, setLive] = useState(false)

  useEffect(() => {
    const el = host.current
    if (!el) return
    let dispose: (() => void) | undefined
    let cancelled = false
    import('./scene')
      .then(({ mountMonogram }) => {
        if (cancelled) return
        dispose = mountMonogram(el, {
          reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
          coarse: window.matchMedia('(pointer: coarse)').matches,
          onReady: () => {
            if (!cancelled) setLive(true)
          },
        })
      })
      .catch(() => {
        /* keep the SVG */
      })
    return () => {
      cancelled = true
      dispose?.()
    }
  }, [])

  const [, , w, h] = JK_VIEWBOX
  return (
    <div className={`mono3d ${live ? 'is-live' : ''} ${className}`} aria-hidden="true">
      <span className="mono3d__glow" />
      <svg className="mono3d__svg" viewBox={`0 0 ${w} ${h}`} focusable="false">
        <defs>
          <linearGradient id="jk-grad" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0.15" stopColor="#ff7a3d" />
            <stop offset="0.9" stopColor="#8fa8ff" />
          </linearGradient>
        </defs>
        <path d={JK_J} fill="url(#jk-grad)" />
        <path d={JK_K} fill="url(#jk-grad)" />
      </svg>
      <div ref={host} className="mono3d__gl" />
    </div>
  )
}
