import type { Metadata } from 'next'
import { getSettings } from '@/lib/data'
import { ContactForm } from './ContactForm'

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Get in touch with Jay Kumar about a role, a project or an idea.',
}

export default async function ContactPage() {
  const settings = await getSettings()
  return (
    <section className="page wrap contact">
      <div>
        <p className="kicker mono muted">CONTACT</p>
        <h1 className="display">
          Have something <em className="serif accent">worth building?</em>
        </h1>
        <p className="lede">Tell me what you&apos;re trying to build. I&apos;ll tell you how I&apos;d approach it.</p>
        <dl className="contact__meta">
          {settings.email ? (
            <>
              <dt className="mono muted small">EMAIL</dt>
              <dd>
                <a href={`mailto:${settings.email}`}>{settings.email}</a>
              </dd>
            </>
          ) : null}
          <dt className="mono muted small">LOCATION</dt>
          <dd>{settings.city || 'Delhi'}, India · IST</dd>
          <dt className="mono muted small">STATUS</dt>
          <dd>{settings.available ? settings.availabilityText || 'Available for work' : 'Not taking new work right now'}</dd>
        </dl>
      </div>
      <ContactForm />
    </section>
  )
}
