'use client'

import { useActionState, useEffect, useRef, useState } from 'react'
import { Arrow } from '@/components/Arrow'
import { sendContact, type SendState } from '../actions'

const TOPICS = [
  { v: 'role', label: 'A role or internship' },
  { v: 'freelance', label: 'A freelance build' },
  { v: 'other', label: 'Something else' },
]

/** The brief: four lines are enough. Saves to the admin inbox, or hands off to WhatsApp. */
export function ContactForm({
  whatsapp,
  services = [],
}: {
  whatsapp?: string | null
  /** Lets a link like /contact?topic=freelance&service=<slug> arrive with the brief already started. */
  services?: { slug: string; name: string }[]
}) {
  const [state, action, pending] = useActionState<SendState | null, FormData>(sendContact, null)
  const form = useRef<HTMLFormElement>(null)
  const v = (k: string) => state?.values?.[k] ?? ''
  // The service a visitor came from travels as its own field, shown as a tag; the goal stays theirs to write.
  const [service, setService] = useState<{ slug: string; name: string } | null>(null)

  const prefilled = useRef(false)
  useEffect(() => {
    const el = form.current
    if (!el || prefilled.current) return
    prefilled.current = true
    const q = new URLSearchParams(window.location.search)
    const topic = q.get('topic')
    if (topic && TOPICS.some((t) => t.v === topic)) {
      const radio = el.querySelector<HTMLInputElement>(`input[name="topic"][value="${topic}"]`)
      if (radio) radio.checked = true
    }
    const from = services.find((s) => s.slug === (state?.values?.service || q.get('service')))
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read once from the URL after mount
    if (from) setService(from)
  }, [services, state])

  if (state?.ok) {
    return (
      <div className="form form--done light" role="status">
        <span className="form__tick" aria-hidden="true" />
        <p className="form__doneTitle">Brief received.</p>
        <p className="form__doneText">It&apos;s in my inbox now. I&apos;ll reply to the email or number you left.</p>
      </div>
    )
  }

  const toWhatsApp = () => {
    const el = form.current
    if (!el || !whatsapp) return
    if (!el.reportValidity()) return
    const f = new FormData(el)
    const topic = TOPICS.find((t) => t.v === f.get('topic'))?.label
    const line = (k: string, v: FormDataEntryValue | null) => (v ? `${k}: ${String(v).trim()}` : null)
    const text = [
      `Hi Jay${f.get('name') ? `, I'm ${f.get('name')}` : ''}.`,
      line('About', topic ?? null),
      line('Service', service?.name ?? null),
      line('Goal', f.get('message')),
      line('Reply to', f.get('replyTo')),
      line('Timeline', f.get('timeline')),
      line('Stack', f.get('stack')),
      line('Link', f.get('link')),
    ]
      .filter(Boolean)
      .join('\n')
    window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener')
  }

  return (
    <form ref={form} action={action} className="form light" data-reveal>
      <fieldset className="topic">
        <legend className="field__label">It&apos;s about</legend>
        <div className="topic__opts">
          {TOPICS.map((t, i) => (
            <label key={t.v} className="topic__opt">
              <input type="radio" name="topic" value={t.v} defaultChecked={state?.values?.topic ? state.values.topic === t.v : i === 0} />
              <span>{t.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {service ? (
        <p className="form__service">
          <input type="hidden" name="service" value={service.slug} />
          <span className="form__serviceLabel">Service</span>
          <span className="form__serviceName">{service.name}</span>
          <button type="button" className="form__serviceX" onClick={() => setService(null)} aria-label={`Remove ${service.name}`}>
            ×
          </button>
        </p>
      ) : null}
      <label className="field">
        <span className="field__label">The goal, in a line or two</span>
        <textarea
          name="message"
          defaultValue={v('message')}
          required
          minLength={10}
          rows={4}
          maxLength={4000}
          placeholder={service ? 'What you need built, and who it’s for' : "What you're building, and who it's for"}
        />
      </label>
      <div className="form__row">
        <label className="field">
          <span className="field__label">Your name (optional)</span>
          <input name="name" defaultValue={v('name')} autoComplete="name" maxLength={120} placeholder="Name" />
        </label>
        <label className="field">
          <span className="field__label">Where should I reply?</span>
          <input name="replyTo" defaultValue={v('replyTo')} required autoComplete="email" maxLength={160} placeholder="Email or phone" />
        </label>
      </div>
      <div className="form__row">
        <label className="field">
          <span className="field__label">Timeline (optional)</span>
          <input name="timeline" defaultValue={v('timeline')} maxLength={160} placeholder="e.g. live by March" />
        </label>
        <label className="field">
          <span className="field__label">Stack (optional)</span>
          <input name="stack" defaultValue={v('stack')} maxLength={160} placeholder="e.g. Next.js, Postgres" />
        </label>
      </div>
      <label className="field">
        <span className="field__label">A link to what exists (optional)</span>
        <input name="link" defaultValue={v('link')} type="url" maxLength={500} placeholder="https://" />
      </label>
      {/* Honeypot — hidden from people, bots fill it in */}
      <label className="hp" aria-hidden="true">
        Company
        <input name="company" tabIndex={-1} autoComplete="off" />
      </label>
      {state?.error ? (
        <p className="form__error" role="alert">
          {state.error}
        </p>
      ) : null}
      <div className="form__send">
        <button type="submit" className="btn btn--solid" disabled={pending}>
          {pending ? 'Sending…' : 'Send the brief'}
          <Arrow className="btn__arrow" />
        </button>
        {whatsapp ? (
          <button type="button" className="btn" onClick={toWhatsApp}>
            Send on WhatsApp <Arrow dir="out" className="btn__arrow" />
          </button>
        ) : null}
      </div>
    </form>
  )
}
