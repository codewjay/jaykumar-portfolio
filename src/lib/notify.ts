/**
 * Emails Jay when a brief arrives, through Resend's HTTP API (no SDK needed).
 * Off until RESEND_API_KEY is set. Never throws: the brief is already saved, so a
 * failed email must not turn into an error for the visitor.
 */

type BriefMail = {
  id: number | string
  message: string
  topic?: string
  name?: string
  replyTo?: string
  email?: string
  timeline?: string
  stack?: string
  link?: string
  source: 'contact' | 'terminal'
}

const TOPIC_LABEL: Record<string, string> = {
  role: 'A role or internship',
  freelance: 'A freelance build',
  other: 'Something else',
}

const oneLine = (s: string) => s.replace(/[\r\n]+/g, ' ').trim()
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

export async function notifyNewBrief(brief: BriefMail, fallbackTo?: string | null) {
  const key = process.env.RESEND_API_KEY
  const to = process.env.NOTIFY_TO || fallbackTo
  if (!key || !to) return

  const site = (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/$/, '')
  const adminUrl = `${site}/admin/collections/messages/${brief.id}`
  const topic = brief.topic ? TOPIC_LABEL[brief.topic] : brief.source === 'terminal' ? 'From the terminal' : undefined
  const service = brief.message.match(/^Service: (.+)$/m)?.[1]
  const who = brief.name || brief.replyTo || 'someone'
  const subject = oneLine(`New brief${service ? `: ${service}` : topic ? `: ${topic}` : ''} — from ${who}`).slice(0, 180)

  const rows: [string, string | undefined][] = [
    ['About', topic],
    ['Name', brief.name],
    ['Reply to', brief.replyTo],
    ['Timeline', brief.timeline],
    ['Stack', brief.stack],
    ['Link', brief.link],
  ]
  const filled = rows.filter((r): r is [string, string] => Boolean(r[1]))

  const text = [brief.message, '', ...filled.map(([k, v]) => `${k}: ${v}`), '', `Open in the admin: ${adminUrl}`].join('\n')
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#0a1747;max-width:560px">
  <p style="white-space:pre-wrap;margin:0 0 20px">${esc(brief.message)}</p>
  <table style="border-collapse:collapse;margin:0 0 24px">${filled
    .map(([k, v]) => `<tr><td style="padding:4px 16px 4px 0;color:#5a6690;font-size:13px">${esc(k)}</td><td style="padding:4px 0">${esc(v)}</td></tr>`)
    .join('')}</table>
  <a href="${esc(adminUrl)}" style="display:inline-block;padding:10px 18px;border-radius:999px;background:#1838ff;color:#fff;text-decoration:none">Open in the admin</a>
</div>`

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.NOTIFY_FROM || 'Portfolio <onboarding@resend.dev>',
        to: [to],
        subject,
        text,
        html,
        ...(brief.email ? { reply_to: brief.email } : {}),
      }),
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) console.error(`Brief email not sent: Resend answered ${res.status}`)
  } catch {
    console.error('Brief email not sent: Resend could not be reached')
  }
}
