'use server'

import { headers } from 'next/headers'
import { getPayloadClient } from '@/lib/data'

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
  source: 'contact' | 'terminal'
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE = /^\+?[\d\s().-]{7,20}$/
const TOPICS = ['role', 'freelance', 'other']
const clip = (v: string | undefined, n: number) => v?.trim().slice(0, n) || undefined

async function save(data: Brief): Promise<SendState> {
  const h = await headers()
  const ip = h.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local'
  if (limited(ip)) return { ok: false, error: 'Too many messages — try again in a few minutes.' }
  if (await inboxFlooded()) return { ok: false, error: 'The inbox is busy right now — please email me instead.' }

  const message = data.message.trim()
  if (message.length < 2) return { ok: false, error: 'Write a line or two about the goal first.' }
  if (message.length > 4000) return { ok: false, error: 'That message is too long (4000 characters max).' }
  const replyTo = data.replyTo?.trim()
  if (replyTo && !EMAIL.test(replyTo) && !PHONE.test(replyTo)) {
    return { ok: false, error: 'The reply address should be an email or a phone number.' }
  }
  const link = data.link?.trim()
  if (link && !/^https?:\/\/\S+$/.test(link)) return { ok: false, error: 'The link should start with http:// or https://.' }
  const topic = data.topic && TOPICS.includes(data.topic) ? data.topic : undefined

  try {
    const payload = await getPayloadClient()
    await payload.create({
      collection: 'messages',
      data: {
        message,
        topic,
        name: clip(data.name, 120),
        replyTo: clip(replyTo, 160),
        email: replyTo && EMAIL.test(replyTo) ? replyTo : undefined,
        timeline: clip(data.timeline, 160),
        stack: clip(data.stack, 160),
        link: clip(link, 500),
        source: data.source,
        read: false,
      } as never,
    })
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
  }
  const res = await save({ ...values, source: 'contact' })
  return res.ok ? res : { ...res, values }
}

export async function sendFromTerminal(message: string): Promise<SendState> {
  return save({ message, source: 'terminal' })
}
