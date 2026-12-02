'use client'

import Lenis from 'lenis'
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

declare global {
  interface Window {
    __lenis?: Lenis
    /** Set by the page curtain right before it navigates: the hash to land on ('' for the top). */
    __jkLanding?: string
  }
}

/** Inertia scrolling. Skipped entirely for visitors who prefer reduced motion. */
export function SmoothScroll() {
  const pathname = usePathname()

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.95, autoRaf: true, anchors: true })
    window.__lenis = lenis
    return () => {
      lenis.destroy()
      window.__lenis = undefined
    }
  }, [])

  // Only navigations the curtain started are positioned here; back/forward keeps the browser's restore.
  useEffect(() => {
    const landing = window.__jkLanding
    if (landing === undefined) return
    window.__jkLanding = undefined
    const target = landing ? document.getElementById(decodeURIComponent(landing.slice(1))) : null
    const lenis = window.__lenis
    if (target) {
      requestAnimationFrame(() => {
        if (lenis) lenis.scrollTo(target, { immediate: true, force: true, offset: -80 })
        else target.scrollIntoView()
      })
    } else if (lenis) {
      lenis.scrollTo(0, { immediate: true, force: true })
    } else {
      window.scrollTo(0, 0)
    }
  }, [pathname])

  return null
}
