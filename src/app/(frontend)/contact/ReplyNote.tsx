'use client'

import { useState } from 'react'
import { useIstTime } from '@/components/Clock'

/** "It's 23:40 in Delhi — I'll reply in the morning." Worked out from the real IST time. */
export function ReplyNote({ city }: { city: string }) {
  const time = useIstTime()
  if (!time) return <p className="reply">&nbsp;</p>
  const hour = Number(time.slice(0, 2))
  const hm = time.slice(0, 5)
  const when = hour >= 22 || hour < 7 ? 'I’ll reply in the morning.' : hour >= 18 ? 'I usually reply the same evening.' : 'I’m around — expect a reply today.'
  return (
    <p className="reply">
      It’s <time>{hm}</time> in {city} — {when}
    </p>
  )
}

export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      className="copy"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(email)
          setCopied(true)
          window.setTimeout(() => setCopied(false), 1800)
        } catch {
          window.location.href = `mailto:${email}`
        }
      }}
    >
      <span className="copy__text">{email}</span>
      <span className="copy__state" aria-live="polite">
        {copied ? 'Copied' : 'Copy'}
      </span>
    </button>
  )
}
