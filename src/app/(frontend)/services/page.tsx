import type { Metadata } from 'next'
import { SplitWords } from '@/components/motion/SplitWords'
import { NextStep } from '@/components/NextStep'
import { ProcessSteps, ProofList, ServiceCards } from '@/components/sections'
import { getProfile, getServices } from '@/lib/data'
import { breadcrumbSchema, jsonLd, servicesListSchema } from '@/lib/structured'

const description =
  'Services by Jay Kumar, a full-stack developer building AI-powered products: AI agents and automation, full-stack web apps, and websites and landing pages. Each with what you get, who it is for, and the projects behind it.'

export const metadata: Metadata = {
  title: 'Services',
  description,
  alternates: { canonical: '/services' },
  openGraph: { title: 'Services — Jay Kumar', description, url: '/services' },
}

export default async function ServicesPage() {
  const [services, profile] = await Promise.all([getServices(), getProfile()])
  const count = ['The', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'][services.length] ?? 'The'

  return (
    <div className="xpt">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(servicesListSchema(services))} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(breadcrumbSchema([{ name: 'Services', path: '/services' }]))} />
      <header className="band blue">
        <div className="wrap page__head">
          <h1 className="page__title" data-intro>
            <SplitWords text="What I" /> <em className="serif">{<SplitWords text="build for you." start={2} />}</em>
          </h1>
          <p className="page__lede" data-intro>
            {count} ways I can help a team or a founder. Pick one to see what you get, who it’s for, and the projects behind it.
          </p>
        </div>
      </header>

      <section className="section wrap" aria-label="Services">
        {services.length ? <ServiceCards services={services} /> : <p className="empty">Nothing here yet. Add your first service in /admin → Services.</p>}
      </section>

      {profile.proof?.length ? (
        <section id="proof" className="section wrap" aria-labelledby="proof-title">
          <div className="section__head" data-reveal>
            <h2 id="proof-title" className="h2">
              <SplitWords text="Numbers with a source" />
            </h2>
          </div>
          <ProofList items={profile.proof} />
        </section>
      ) : null}

      {profile.process?.length ? (
        <section id="process" className="section wrap" aria-labelledby="process-title">
          <div className="section__head" data-reveal>
            <h2 id="process-title" className="h2">
              <SplitWords text="How a build runs" />
            </h2>
          </div>
          <ProcessSteps steps={profile.process} />
        </section>
      ) : null}

      <NextStep href="/contact?topic=freelance" title="Tell me what you need" line="I'll reply with a plan and a quote." />
    </div>
  )
}
