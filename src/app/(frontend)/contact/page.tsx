import type { Metadata } from 'next'
import { Arrow } from '@/components/Arrow'
import { Faq } from '@/components/Faq'
import { SplitWords } from '@/components/motion/SplitWords'
import { getFaqs, getServices, getSettings } from '@/lib/data'
import { ContactForm } from './ContactForm'
import { CopyEmail, ReplyNote } from './ReplyNote'
import { faqSchema, jsonLd } from '@/lib/structured'

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Hire Jay Kumar for a full-time role, an internship or a freelance build. Send a brief, or reach out by email, WhatsApp or LinkedIn.',
  alternates: { canonical: '/contact' },
}

export default async function ContactPage() {
  const [settings, faqs, services] = await Promise.all([getSettings(), getFaqs(), getServices()])
  const city = settings.city || 'Delhi'
  const phone = settings.whatsapp ? `+${settings.whatsapp}` : null
  return (
    <>
      {faqs.length ? <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(faqSchema(faqs))} /> : null}
      <section className="contact__band blue">
        <div className="page wrap contact">
        <div className="contact__intro">
          <h1 className="page__title" data-intro>
            <SplitWords text="Send a" /> <em className="serif">{<SplitWords text="brief." start={2} />}</em>
          </h1>
          <p className="page__lede" data-intro>
            A role on your team, a product to ship, or an idea that needs a first version. Four lines are enough for me to say yes, no, or ask one good
            question.
          </p>
          <ReplyNote city={city} />
          <dl className="contact__meta" data-intro>
            {phone ? (
              <div>
                <dt>WhatsApp</dt>
                <dd>
                  <a href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noreferrer">
                    {phone} <Arrow dir="out" />
                  </a>
                </dd>
              </div>
            ) : null}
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
        <ContactForm whatsapp={settings.whatsapp} services={services.map((x) => ({ slug: x.slug, name: x.name }))} />
        </div>
      </section>

      {faqs.length ? (
        <section className="section wrap faq-section" aria-labelledby="faq-title">
          <div className="section__head" data-reveal>
            <h2 id="faq-title" className="h2">
              <SplitWords text="Before you send" />
            </h2>
          </div>
          <Faq items={faqs} />
        </section>
      ) : null}
    </>
  )
}
