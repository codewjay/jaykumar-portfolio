'use client'

import { useEffect, useState } from 'react'

function now() {
  return new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour12: false })
}

export function Clock({ city }: { city: string }) {
  const [time, setTime] = useState<string | null>(null)
  useEffect(() => {
    setTime(now())
    const t = setInterval(() => setTime(now()), 1000)
    return () => clearInterval(t)
  }, [])
  return (
    <span className="mono muted" suppressHydrationWarning>
      {city.toUpperCase()} · {time ?? '--:--:--'} IST
    </span>
  )
}
