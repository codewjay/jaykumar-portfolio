'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef } from 'react'

const NAMES: Record<string, string> = {
  '/': 'Home',
  '/work': 'Work',
  '/expertise': 'Expertise',
  '/achievements': 'Achievements',
  '/about': 'About',
  '/contact': 'Contact',
}

const COVER_MS = 620
const SKIP = /^\/(admin|api|_next)(\/|$)/

/**
 * Curtain between pages: a panel rises over the page carrying the destination's name,
 * the route changes underneath, then the panel lifts away. Internal links only;
 * new tabs, modified clicks, downloads, hashes and /admin behave normally.
 */
export function PageTransition() {
  const router = useRouter()
  const pathname = usePathname()
  const ref = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLSpanElement>(null)
  const pending = useRef<string | null>(null)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onClick = (e: MouseEvent) => {
      if (reduce.matches || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest?.('a')
      if (!a || a.target === '_blank' || a.hasAttribute('download') || a.dataset.noCurtain !== undefined) return
      const url = new URL(a.href, window.location.href)
      if (url.origin !== window.location.origin || SKIP.test(url.pathname)) return
      if (url.pathname === window.location.pathname) return
      const el = ref.current
      if (!el || pending.current) return

      e.preventDefault()
      e.stopPropagation()
      const href = url.pathname + url.search + url.hash
      pending.current = url.pathname
      if (label.current) label.current.textContent = a.dataset.curtain || NAMES[url.pathname] || 'Case study'
      el.dataset.state = 'cover'
      router.prefetch(href)
      window.setTimeout(() => {
        window.__jkLanding = url.hash
        router.push(href, { scroll: false })
      }, COVER_MS)
    }
    window.addEventListener('click', onClick, true)
    return () => window.removeEventListener('click', onClick, true)
  }, [router])

  useEffect(() => {
    const el = ref.current
    if (!el || !pending.current) return
    pending.current = null
    // Let the new page paint under the curtain, then lift it.
    const t = window.setTimeout(() => {
      el.dataset.state = 'leave'
      window.setTimeout(() => {
        el.dataset.state = 'idle'
      }, 760)
    }, 120)
    return () => window.clearTimeout(t)
  }, [pathname])

  return (
    <div ref={ref} className="curtain" data-state="idle" aria-hidden="true">
      <span className="curtain__label">
        <span className="curtain__dot" />
        <span ref={label} />
      </span>
    </div>
  )
}
