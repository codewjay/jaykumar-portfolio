'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { sendFromTerminal } from '@/app/(frontend)/actions'

type Line = { text: string; tone: 'muted' | 'input' | 'out' | 'ok' | 'err' }

export type TerminalData = {
  projects: { title: string; slug: string }[]
  stack: string
  achievements: string[]
  resumeUrl: string | null
  email: string | null
  whoami: string
}

const HELP = 'projects · open <n> · stack · achievements · resume · snake · contact <message> · whoami · clear · sudo hire-me'

export function Terminal({ data }: { data: TerminalData }) {
  const router = useRouter()
  const [lines, setLines] = useState<Line[]>([
    { text: 'Connected to the same CMS as this page. Type help for commands.', tone: 'muted' },
  ])
  const [cmd, setCmd] = useState('')
  const [busy, setBusy] = useState(false)
  const [history, setHistory] = useState<string[]>([])
  const [hIndex, setHIndex] = useState(-1)
  const bodyRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const touched = useRef(false)
  const runRef = useRef<(raw: string) => Promise<void>>(async () => {})

  // Boot sequence: the first time the terminal is on screen it types a couple of real commands,
  // unless the visitor gets there first.
  useEffect(() => {
    const el = bodyRef.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let cancelled = false
    const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms))
    const io = new IntersectionObserver(
      async ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        await wait(reduce ? 0 : 500)
        for (const c of ['whoami', 'ls']) {
          if (cancelled || touched.current) return
          if (!reduce) {
            for (let i = 1; i <= c.length; i++) {
              await wait(70)
              if (cancelled || touched.current) return
              setCmd(c.slice(0, i))
            }
            await wait(260)
          }
          if (cancelled || touched.current) return
          setCmd('')
          await runRef.current(c)
          await wait(reduce ? 0 : 650)
        }
      },
      { threshold: 0.5 },
    )
    io.observe(el)
    return () => {
      cancelled = true
      io.disconnect()
    }
  }, [])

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
      case 'snake':
        print({ text: 'Launching snake.exe — arrow keys to steer, Esc to quit.', tone: 'ok' })
        window.dispatchEvent(new Event('jk:snake'))
        return
      case 'stack':
        return print({ text: data.stack || 'Stack not set yet.', tone: 'out' })
      case 'achievements':
        return print(...(data.achievements.length ? data.achievements : ['None yet.']).map((a) => ({ text: a, tone: 'out' as const })))
      case 'resume':
        if (!data.resumeUrl) {
          print({ text: 'Opening the CV page…', tone: 'ok' })
          return router.push('/cv')
        }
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
        return print({ text: data.whoami, tone: 'out' }, { text: "You're the visitor. Try 'projects', 'snake' or 'sudo hire-me'.", tone: 'muted' })
      default:
        return print({ text: `command not found: ${name} — try 'help'`, tone: 'err' })
    }
  }

  useEffect(() => {
    runRef.current = run
  })

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    touched.current = true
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
    <div className="win term">
      <div className="win__bar">
        <span>jay@portfolio: ~</span>
        <span>zsh</span>
      </div>
      <div className="term__body" ref={bodyRef} aria-live="polite" data-lenis-prevent onClick={() => inputRef.current?.focus({ preventScroll: true })}>
        {lines.map((l, i) => (
          <div key={i} className={`term__line term__line--${l.tone}`}>
            {l.text}
          </div>
        ))}
        <label className="term__prompt">
          <span className="term__caret" aria-hidden="true">
            →
          </span>
          <span className="term__cwd" aria-hidden="true">
            ~
          </span>
          <input
            ref={inputRef}
            autoCapitalize="off"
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
