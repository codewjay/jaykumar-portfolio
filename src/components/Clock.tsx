'use client'

import { useSyncExternalStore } from 'react'

function now() {
  return new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour12: false })
}

function subscribe(onTick: () => void) {
  const t = setInterval(onTick, 1000)
  return () => clearInterval(t)
}

export function Clock({ city }: { city: string }) {
  const time = useSyncExternalStore<string | null>(subscribe, now, () => null)
  return (
    <span className="mono muted">
      {city.toUpperCase()} · {time ?? '--:--:--'} IST
    </span>
  )
}
