'use server'

import { headers } from 'next/headers'
import { getPayloadClient } from '@/lib/data'

export type SendState = { ok: boolean; error?: string }

// Best-effort rate limit: 5 messages per IP per 10 minutes (per server instance).
const hits = new Map<string, number[]>()
function limited(ip: string) {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60 * 1000)
  recent.push(now)
  hits.set(ip, recent)
  return recent.length > 5
}

async function save(data: { message: string; name?: string; email?: string; source: 'contact' | 'terminal' }): Promise<SendState> {
  const h = await headers()
  const ip = h.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local'
  if (limited(ip)) return { ok: false, error: 'Too many messages — try again in a few minutes.' }

  const message = data.message.trim()
  if (message.length < 2) return { ok: false, error: 'Write a little more first.' }
  if (message.length > 4000) return { ok: false, error: 'That message is too long (4000 characters max).' }
  const email = data.email?.trim()
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: 'That email doesn’t look right.' }

  try {
    const payload = await getPayloadClient()
    await payload.create({
      collection: 'messages',
      data: { message, name: data.name?.trim().slice(0, 120) || undefined, email: email || undefined, source: data.source, read: false } as never,
    })
    return { ok: true }
  } catch {
    return { ok: false, error: 'Couldn’t send right now — email me instead.' }
  }
}

export async function sendContact(_prev: SendState | null, form: FormData): Promise<SendState> {
  // Honeypot: real people never see or fill this field.
  if (String(form.get('company') ?? '')) return { ok: true }
  return save({
    message: String(form.get('message') ?? ''),
    name: String(form.get('name') ?? ''),
    email: String(form.get('email') ?? ''),
    source: 'contact',
  })
}

export async function sendFromTerminal(message: string): Promise<SendState> {
  return save({ message, source: 'terminal' })
}
