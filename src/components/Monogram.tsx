'use client'

import { useEffect, useRef } from 'react'

/** Glowing JK monogram that tilts gently towards the cursor. Static if the visitor prefers reduced motion. */
export function Monogram() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const x = e.clientX / window.innerWidth - 0.5
        const y = e.clientY / window.innerHeight - 0.5
        el.style.setProperty('--rx', `${(-y * 14).toFixed(2)}deg`)
        el.style.setProperty('--ry', `${(x * 18).toFixed(2)}deg`)
        el.style.setProperty('--gx', `${50 + x * 20}%`)
        el.style.setProperty('--gy', `${50 + y * 20}%`)
      })
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])
  return (
    <div className="monogram" ref={ref} aria-hidden="true">
      <span>JK</span>
    </div>
  )
}
