import type { Metadata } from 'next'
import { Arrow } from '@/components/Arrow'
import { SplitWords } from '@/components/motion/SplitWords'
import { getSettings } from '@/lib/data'
import { ContactForm } from './ContactForm'
import { CopyEmail, ReplyNote } from './ReplyNote'

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Get in touch with Jay Kumar about a role, a project or an idea.',
}

export default async function ContactPage() {
  const settings = await getSettings()
  const city = settings.city || 'Delhi'
  return (
    <section className="page wrap contact">
      <div className="contact__intro">
        <h1 className="page__title" data-intro>
          <SplitWords text="Let's build" /> <em className="serif">{<SplitWords text="something." start={2} />}</em>
        </h1>
        <p className="page__lede" data-intro>
          A role on your team, a product to ship, or an idea that needs a first version. Send the rough shape — the problem, who it&apos;s for, the deadline — and you&apos;ll get a straight answer on how I&apos;d build it.
        </p>
        <ReplyNote city={city} />
        <dl className="contact__meta" data-intro>
          {settings.email ? (
            <div>
              <dt>Email</dt>
              <dd>
                <CopyEmail email={settings.email} />
              </dd>
            </div>
          ) : null}
          {settings.linkedinUrl ? (
            <div>
              <dt>LinkedIn</dt>
              <dd>
                <a href={settings.linkedinUrl} target="_blank" rel="noreferrer">
                  {settings.linkedinUrl.replace(/^https?:\/\/(www\.)?/, '')} <Arrow dir="out" />
                </a>
              </dd>
            </div>
          ) : null}
          <div>
            <dt>Status</dt>
            <dd>{settings.available ? settings.availabilityText || 'Available for work' : 'Not taking new work right now'}</dd>
          </div>
        </dl>
      </div>
      <ContactForm />
    </section>
  )
}
