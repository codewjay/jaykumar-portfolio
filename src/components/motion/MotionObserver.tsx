'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

declare global {
  interface Window {
    __motionReady?: boolean
  }
}

/**
 * One observer for the whole site.
 * - `[data-reveal]` gets `.is-in` once it scrolls into view.
 * - `[data-scrub]` gets a `--p` custom property: 0 when its top meets the bottom of the
 *   viewport, 1 when its bottom meets the top (or `data-scrub="enter"`: 1 once fully in view).
 * Content is visible by default; hidden start states only apply under `html.js`.
 */
export function MotionObserver() {
  const pathname = usePathname()

  useEffect(() => {
    window.__motionReady = true
    document.documentElement.classList.remove('motion-fallback')

    const reveal = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in')
            reveal.unobserve(e.target)
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.01 },
    )

    const active = new Set<HTMLElement>()
    const scrubWatch = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) active.add(e.target as HTMLElement)
          else active.delete(e.target as HTMLElement)
        }
        schedule()
      },
      { rootMargin: '10% 0px 10% 0px' },
    )

    let frame = 0
    const update = () => {
      frame = 0
      const vh = window.innerHeight
      for (const el of active) {
        const r = el.getBoundingClientRect()
        const mode = el.dataset.scrub
        const p = mode === 'enter' ? (vh - r.top) / Math.min(r.height, vh) : (vh - r.top) / (vh + r.height)
        el.style.setProperty('--p', Math.min(1, Math.max(0, p)).toFixed(4))
      }
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    const seen = new WeakSet<Element>()
    const scan = () => {
      document.querySelectorAll('[data-reveal]:not(.is-in)').forEach((el) => {
        if (!seen.has(el)) {
          seen.add(el)
          reveal.observe(el)
        }
      })
      document.querySelectorAll('[data-scrub]').forEach((el) => {
        if (!seen.has(el)) {
          seen.add(el)
          scrubWatch.observe(el)
        }
      })
    }
    scan()
    const mo = new MutationObserver(scan)
    mo.observe(document.body, { childList: true, subtree: true })

    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      mo.disconnect()
      reveal.disconnect()
      scrubWatch.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])

  useEffect(() => {
    document.documentElement.dataset.route = pathname.startsWith('/work/') ? '/work/[slug]' : pathname
  }, [pathname])

  return null
}
