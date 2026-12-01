'use client'

import { useRouter } from 'next/navigation'
import { useRef, useState, type KeyboardEvent } from 'react'
import { sendFromTerminal } from '@/app/(frontend)/actions'

type Line = { text: string; tone: 'muted' | 'input' | 'out' | 'ok' | 'err' }

export type TerminalData = {
  projects: { title: string; slug: string }[]
  stack: string
  achievements: string[]
  resumeUrl: string | null
  email: string | null
}

const HELP = 'projects · stack · achievements · resume · contact <message> · clear · sudo hire-me'

export function Terminal({ data }: { data: TerminalData }) {
  const router = useRouter()
  const [lines, setLines] = useState<Line[]>([
    { text: "This terminal is real. Type 'help' to see what it can do.", tone: 'muted' },
  ])
  const [cmd, setCmd] = useState('')
  const [busy, setBusy] = useState(false)
  const [history, setHistory] = useState<string[]>([])
  const [hIndex, setHIndex] = useState(-1)
  const bodyRef = useRef<HTMLDivElement>(null)

  const print = (...add: Line[]) => {
    setLines((l) => [...l, ...add])
    requestAnimationFrame(() => bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight }))
  }

  async function run(raw: string) {
    const input = raw.trim()
    if (!input) return
    setHistory((h) => [input, ...h].slice(0, 30))
    setHIndex(-1)
    print({ text: `→ ~ ${input}`, tone: 'input' })
    const [name, ...rest] = input.split(' ')
    const arg = rest.join(' ').trim()

    switch (name.toLowerCase()) {
      case 'help':
        return print({ text: HELP, tone: 'out' })
      case 'clear':
        return setLines([])
      case 'projects':
      case 'ls':
        if (!data.projects.length) return print({ text: 'No projects yet.', tone: 'out' })
        print(
          ...data.projects.map((p, i) => ({ text: `${String(i + 1).padStart(2, '0')}  ${p.title}  →  /work/${p.slug}`, tone: 'out' as const })),
          { text: "Open one with: open <number>", tone: 'muted' },
        )
        return
      case 'open': {
        const p = data.projects[Number(arg) - 1]
        if (!p) return print({ text: 'Usage: open <number from the projects list>', tone: 'err' })
        print({ text: `Opening ${p.title}…`, tone: 'ok' })
        return router.push(`/work/${p.slug}`)
      }
      case 'stack':
        return print({ text: data.stack || 'Stack not set yet.', tone: 'out' })
      case 'achievements':
        return print(...(data.achievements.length ? data.achievements : ['None yet.']).map((a) => ({ text: a, tone: 'out' as const })))
      case 'resume':
        if (!data.resumeUrl) return print({ text: 'Résumé not uploaded yet.', tone: 'err' })
        print({ text: 'Opening résumé…', tone: 'ok' })
        window.open(data.resumeUrl, '_blank', 'noopener')
        return
      case 'contact': {
        if (!arg) {
          return print({
            text: `Usage: contact <your message>${data.email ? ` — or email ${data.email}` : ''}. Add your email in the message if you want a reply.`,
            tone: 'muted',
          })
        }
        setBusy(true)
        const res = await sendFromTerminal(arg)
        setBusy(false)
        return print(res.ok ? { text: '✓ Sent to Jay’s inbox.', tone: 'ok' } : { text: res.error ?? 'Failed to send.', tone: 'err' })
      }
      case 'sudo':
        if (arg === 'hire-me') {
          print({ text: 'Permission granted. Taking you to the contact page…', tone: 'ok' })
          return router.push('/contact')
        }
        return print({ text: 'Nice try.', tone: 'err' })
      case 'whoami':
        return print({ text: 'visitor — but you could be a collaborator. Try: sudo hire-me', tone: 'out' })
      default:
        return print({ text: `command not found: ${name} — try 'help'`, tone: 'err' })
    }
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' && !busy) {
      const value = cmd
      setCmd('')
      void run(value)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      const i = Math.min(hIndex + 1, history.length - 1)
      if (history[i] !== undefined) {
        setHIndex(i)
        setCmd(history[i])
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      const i = hIndex - 1
      setHIndex(Math.max(i, -1))
      setCmd(i >= 0 ? history[i] : '')
    }
  }

  return (
    <div className="term mono">
      <div className="term__bar">
        <span className="term__dot" />
        <span className="term__dot" />
        <span className="term__dot" />
        <span className="term__title">jay@portfolio: ~</span>
      </div>
      <div className="term__body" ref={bodyRef} aria-live="polite">
        {lines.map((l, i) => (
          <div key={i} className={`term__line term__line--${l.tone}`}>
            {l.text}
          </div>
        ))}
        <label className="term__prompt">
          <span className="accent">→</span>
          <span className="muted">~</span>
          <input
            aria-label="Terminal command"
            value={cmd}
            onChange={(e) => setCmd(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={busy ? 'sending…' : "type 'help'"}
            autoComplete="off"
            spellCheck={false}
            disabled={busy}
          />
        </label>
      </div>
    </div>
  )
}
