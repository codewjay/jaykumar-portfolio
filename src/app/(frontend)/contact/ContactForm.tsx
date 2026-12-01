'use client'

import { useActionState } from 'react'
import { sendContact, type SendState } from '../actions'

export function ContactForm() {
  const [state, action, pending] = useActionState<SendState | null, FormData>(sendContact, null)

  if (state?.ok) {
    return (
      <div className="form form--done" role="status">
        <p className="h3">✓ Message sent.</p>
        <p className="muted">I usually reply within a day.</p>
      </div>
    )
  }

  return (
    <form action={action} className="form">
      <div className="form__row">
        <label>
          <span>Name</span>
          <input name="name" autoComplete="name" maxLength={120} />
        </label>
        <label>
          <span>Email (so I can reply)</span>
          <input name="email" type="email" autoComplete="email" />
        </label>
      </div>
      <label>
        <span>What do you want to build?</span>
        <textarea name="message" required rows={6} maxLength={4000} />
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
      <button type="submit" className="btn btn--solid" disabled={pending}>
        {pending ? 'Sending…' : 'Send message'}
      </button>
    </form>
  )
}
