'use client'

import { useEffect, useRef } from 'react'

/**
 * Shows `value` as written. If it starts with a number (e.g. "1,200+", "0.4s", "38%"),
 * that number counts up from zero the first time it scrolls into view.
 */
export function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = ref.current
    const m = value.match(/^(\D*?)(\d[\d,]*(?:\.\d+)?)(.*)$/)
    if (!el || !m || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const [, pre, num, post] = m
    const target = Number(num.replace(/,/g, ''))
    const decimals = (num.split('.')[1] ?? '').length
    const grouped = num.includes(',')
    if (!Number.isFinite(target) || target === 0) return
    const fmt = (n: number) => {
      const s = n.toFixed(decimals)
      return grouped ? Number(s).toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) : s
    }
    let frame = 0
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const t0 = performance.now()
      const dur = 1400
      const step = (t: number) => {
        const k = Math.min(1, (t - t0) / dur)
        const eased = 1 - Math.pow(1 - k, 4)
        el.textContent = pre + fmt(target * eased) + post
        if (k < 1) frame = requestAnimationFrame(step)
      }
      el.textContent = pre + fmt(0) + post
      frame = requestAnimationFrame(step)
    })
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [value])

  return <span ref={ref}>{value}</span>
}
