'use client'

import { useSyncExternalStore } from 'react'

function now() {
  return new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour12: false })
}

// One shared tick for every clock on the page: the time is read once a second and cached,
// so React always gets the same value within a render.
let current: string | null = null
const listeners = new Set<() => void>()
let timer: ReturnType<typeof setInterval> | undefined

function subscribe(onTick: () => void) {
  listeners.add(onTick)
  if (!timer) {
    current = now()
    timer = setInterval(() => {
      current = now()
      listeners.forEach((l) => l())
    }, 1000)
  }
  return () => {
    listeners.delete(onTick)
    if (!listeners.size) {
      clearInterval(timer)
      timer = undefined
    }
  }
}

const snapshot = () => current ?? (current = now())

export function useIstTime() {
  return useSyncExternalStore<string | null>(subscribe, snapshot, () => null)
}

/** Just the ticking IST time, for places that set their own label. */
export function IstTime() {
  const time = useIstTime()
  return <time className="clock__t">{time ?? '--:--:--'}</time>
}

export function Clock({ city }: { city: string }) {
  const time = useIstTime()
  return (
    <span className="clock">
      {city.toUpperCase()} <span className="clock__sep">·</span> <time className="clock__t">{time ?? '--:--:--'}</time> IST
    </span>
  )
}
