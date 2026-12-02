'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { Clock } from './Clock'

const nav = [
  { href: '/', label: 'Home' },
  { href: '/work', label: 'Work' },
  { href: '/expertise', label: 'Expertise' },
  { href: '/achievements', label: 'Achievements' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
]

type Props = {
  city: string
  available: boolean
  availabilityText: string
  email: string | null
}

export function Header({ city, available, availabilityText, email }: Props) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [openedOn, setOpenedOn] = useState(pathname)
  const ref = useRef<HTMLElement>(null)

  // Close the menu when the route changes (adjusting state during render, not in an effect).
  if (open && openedOn !== pathname) {
    setOpen(false)
  }

  // Hide on scroll down, show on scroll up.
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let last = window.scrollY
    let frame = 0
    const onScroll = () => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const y = window.scrollY
        el.dataset.hidden = String(y > 160 && y > last + 4)
        if (y < last - 4 || y < 160) el.dataset.hidden = 'false'
        el.dataset.scrolled = String(y > 24)
        last = y
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', open)
    if (open) window.__lenis?.stop()
    else window.__lenis?.start()
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/')

  return (
    <header ref={ref} className="hdr" data-hidden="false" data-scrolled="false">
      <div className="hdr__bar">
        <Link href="/" className="hdr__logo" aria-label="Jay Kumar — home">
          JK
        </Link>
        <nav aria-label="Main" className="hdr__nav">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} aria-current={isActive(n.href) ? 'page' : undefined}>
              <span className="roll" data-text={n.label}>
                <span>{n.label}</span>
              </span>
            </Link>
          ))}
        </nav>
        <div className="hdr__meta">
          <Clock city={city} />
          {available ? (
            <span className="status">
              <span className="status__dot" aria-hidden="true" />
              <span className="status__long">{availabilityText}</span>
              <span className="status__short" aria-hidden="true">
                Open to work
              </span>
            </span>
          ) : null}
        </div>
        <button
          type="button"
          className="hdr__toggle"
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => {
            setOpenedOn(pathname)
            setOpen((o) => !o)
          }}
        >
          <span className="hdr__toggleText">{open ? 'Close' : 'Menu'}</span>
          <span className="hdr__burger" aria-hidden="true" />
        </button>
      </div>

      <div id="menu" className="menu blue" data-open={open} inert={!open}>
        <nav aria-label="Menu" className="menu__nav">
          {nav.map((n, i) => (
            <Link key={n.href} href={n.href} className="menu__link" style={{ '--i': i } as React.CSSProperties} aria-current={isActive(n.href) ? 'page' : undefined}>
              <span className="menu__n">{String(i + 1).padStart(2, '0')}</span>
              <span className="menu__label">{n.label}</span>
            </Link>
          ))}
        </nav>
        <div className="menu__foot">
          <Clock city={city} />
          {email ? <a href={`mailto:${email}`}>{email}</a> : null}
        </div>
      </div>
    </header>
  )
}
