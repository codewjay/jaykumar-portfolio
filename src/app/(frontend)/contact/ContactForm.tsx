'use client'

import { useActionState } from 'react'
import { sendContact, type SendState } from '../actions'
import { Arrow } from '@/components/Arrow'

export function ContactForm() {
  const [state, action, pending] = useActionState<SendState | null, FormData>(sendContact, null)

  if (state?.ok) {
    return (
      <div className="form form--done" role="status">
        <span className="form__tick" aria-hidden="true" />
        <p className="form__doneTitle">Message sent.</p>
        <p className="form__doneText">It&apos;s in my inbox now. If you left an email, the reply goes there.</p>
      </div>
    )
  }

  return (
    <form action={action} className="form" data-reveal>
      <div className="form__row">
        <label className="field">
          <span className="field__label">Name</span>
          <input name="name" autoComplete="name" maxLength={120} placeholder="Your name" />
        </label>
        <label className="field">
          <span className="field__label">Email</span>
          <input name="email" type="email" autoComplete="email" placeholder="So I can reply" />
        </label>
      </div>
      <label className="field">
        <span className="field__label">What do you want to build?</span>
        <textarea name="message" required rows={7} maxLength={4000} placeholder="The problem, who it's for, and any deadline" />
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
      <button type="submit" className="btn btn--solid btn--wide" disabled={pending}>
        {pending ? 'Sending…' : 'Send message'}
        <Arrow className="btn__arrow" />
      </button>
    </form>
  )
}
