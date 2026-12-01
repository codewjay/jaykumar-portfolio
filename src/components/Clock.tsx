'use client'

import { useSyncExternalStore } from 'react'

function now() {
  return new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour12: false })
}

function subscribe(onTick: () => void) {
  const t = setInterval(onTick, 1000)
  return () => clearInterval(t)
}

export function useIstTime() {
  return useSyncExternalStore<string | null>(subscribe, now, () => null)
}

export function Clock({ city }: { city: string }) {
  const time = useIstTime()
  return (
    <span className="clock">
      {city.toUpperCase()} <span className="clock__sep">·</span> <time className="clock__t">{time ?? '--:--:--'}</time> IST
    </span>
  )
}
