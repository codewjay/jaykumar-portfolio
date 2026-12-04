'use server'

import { headers } from 'next/headers'
import { after } from 'next/server'
import { getPayloadClient, getServices, getSettings } from '@/lib/data'
import { notifyNewBrief } from '@/lib/notify'

/** `values` echoes the brief back on an error so the form can refill itself after React resets it. */
export type SendState = { ok: boolean; error?: string; values?: Record<string, string> }

const WINDOW = 10 * 60 * 1000

// Per-IP limit: 5 messages per 10 minutes (per server instance; old entries are pruned).
const hits = new Map<string, number[]>()
function limited(ip: string) {
  const now = Date.now()
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (!v.some((t) => now - t < WINDOW)) hits.delete(k)
  }
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW)
  recent.push(now)
  hits.set(ip, recent)
  return recent.length > 5
}

// Site-wide ceiling shared by every server instance: stops a flood from filling the inbox.
async function inboxFlooded() {
  const payload = await getPayloadClient()
  const since = new Date(Date.now() - WINDOW).toISOString()
  const { totalDocs } = await payload.count({ collection: 'messages', where: { createdAt: { greater_than: since } } })
  return totalDocs >= 30
}

type Brief = {
  message: string
  name?: string
  replyTo?: string
  topic?: string
  timeline?: string
  stack?: string
  link?: string
  /** A service slug, when the brief started from a service page. */
  service?: string
  source: 'contact' | 'terminal'
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE = /^\+?[\d\s().-]{7,20}$/
// For the terminal, where the reply address is typed inside the message itself.
const EMAIL_IN = /[^\s@<>()]+@[^\s@<>()]+\.[a-z]{2,}/i
const PHONE_IN = /\+?\d[\d\s().-]{7,18}\d/
const TOPICS = ['role', 'freelance', 'other']
const clip = (v: string | undefined, n: number) => v?.trim().slice(0, n) || undefined

async function save(data: Brief): Promise<SendState> {
  // Checks first: a visitor fixing a typo shouldn't use up their sends. Only a brief
  // that would actually be saved counts towards the limits below.
  let message = data.message.trim()
  // A real line or two, not a blank or a stray word.
  if (message.replace(/\s+/g, '').length < 10) return { ok: false, error: 'Tell me a little more about the goal: a line or two is enough.' }
  if (message.length > 4000) return { ok: false, error: 'That message is too long (4000 characters max).' }

  // Every brief needs a way to reply, or it can't be answered.
  let replyTo = data.replyTo?.trim()
  if (data.source === 'terminal' && !replyTo) replyTo = message.match(EMAIL_IN)?.[0] ?? message.match(PHONE_IN)?.[0]?.trim()
  if (!replyTo) {
    return {
      ok: false,
      error:
        data.source === 'terminal'
          ? 'Add your email or phone so I can reply, e.g. contact you@mail.com I need a website.'
          : 'Add an email or phone number so I can reply.',
    }
  }
  if (!EMAIL.test(replyTo) && !PHONE.test(replyTo)) {
    return { ok: false, error: 'The reply address should be an email or a phone number.' }
  }

  // Which service it came from, checked against the real list.
  if (data.service) {
    const service = (await getServices()).find((s) => s.slug === data.service)
    if (service) message = `Service: ${service.name}\n\n${message}`
  }
  const link = data.link?.trim()
  if (link && !/^https?:\/\/\S+$/.test(link)) return { ok: false, error: 'The link should start with http:// or https://.' }
  const topic = data.topic && TOPICS.includes(data.topic) ? data.topic : undefined

  const h = await headers()
  const ip = h.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local'
  if (limited(ip)) return { ok: false, error: 'Too many messages — try again in a few minutes.' }
  if (await inboxFlooded()) return { ok: false, error: 'The inbox is busy right now — please email me instead.' }

  try {
    const payload = await getPayloadClient()
    const fields = {
      message,
      topic,
      name: clip(data.name, 120),
      replyTo: clip(replyTo, 160),
      email: replyTo && EMAIL.test(replyTo) ? replyTo : undefined,
      timeline: clip(data.timeline, 160),
      stack: clip(data.stack, 160),
      link: clip(link, 500),
      source: data.source,
    }
    const doc = await payload.create({ collection: 'messages', data: { ...fields, read: false } as never })
    // Email Jay once the visitor already has their answer; a slow or failed email never blocks the send.
    after(async () => notifyNewBrief({ ...fields, id: doc.id }, (await getSettings()).email))
    return { ok: true }
  } catch {
    return { ok: false, error: 'Couldn’t send right now — email me instead.' }
  }
}

export async function sendContact(_prev: SendState | null, form: FormData): Promise<SendState> {
  // Honeypot: real people never see or fill this field.
  if (String(form.get('company') ?? '')) return { ok: true }
  const get = (k: string) => String(form.get(k) ?? '').slice(0, 4000)
  const values = {
    message: get('message'),
    name: get('name'),
    replyTo: get('replyTo'),
    topic: get('topic'),
    timeline: get('timeline'),
    stack: get('stack'),
    link: get('link'),
    service: get('service'),
  }
  const res = await save({ ...values, source: 'contact' })
  return res.ok ? res : { ...res, values }
}

export async function sendFromTerminal(message: string): Promise<SendState> {
  return save({ message, source: 'terminal' })
}
