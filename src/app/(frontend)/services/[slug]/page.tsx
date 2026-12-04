import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Arrow } from '@/components/Arrow'
import { SplitWords } from '@/components/motion/SplitWords'
import { NextStep } from '@/components/NextStep'
import { ProjectRows } from '@/components/ProjectRows'
import { ProcessSteps } from '@/components/sections'
import { getProfile, getServiceBySlug, getServices } from '@/lib/data'
import { breadcrumbSchema, jsonLd, serviceSchema } from '@/lib/structured'
import type { Project } from '@/lib/types'

type Props = { params: Promise<{ slug: string }> }

export const revalidate = 3600

export async function generateStaticParams() {
  const services = await getServices()
  return services.map((s) => ({ slug: s.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const s = await getServiceBySlug(slug)
  if (!s) return { title: 'Service not found' }
  return {
    title: `${s.name} — services`,
    description: s.summary,
    alternates: { canonical: `/services/${s.slug}` },
    openGraph: { title: `${s.name} — Jay Kumar`, description: s.summary, url: `/services/${s.slug}` },
  }
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params
  const [service, services, profile] = await Promise.all([getServiceBySlug(slug), getServices(), getProfile()])
  if (!service) notFound()

  const index = services.findIndex((s) => s.slug === service.slug)
  const others = services.filter((s) => s.slug !== service.slug)
  const projects = (service.projects ?? []).filter((p): p is Project => typeof p === 'object')
  const brief = `/contact?topic=freelance&service=${encodeURIComponent(service.slug)}`

  return (
    <article className="svcp">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(serviceSchema(service))} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd(
          breadcrumbSchema([
            { name: 'Services', path: '/services' },
            { name: service.name, path: `/services/${service.slug}` },
          ]),
        )}
      />

      <header className="band blue">
        <div className="wrap page__head svcp__head">
          <Link href="/services" className="back" data-intro>
            <Arrow dir="left" /> All services
          </Link>
          <p className="svcp__kicker" data-intro>
            {String(index + 1).padStart(2, '0')} · Service
          </p>
          <h1 className="page__title svcp__title" data-intro>
            <SplitWords text={service.name} />
          </h1>
          <p className="svcp__promise serif" data-intro>
            {service.headline}
          </p>
          <p className="page__lede" data-intro>
            {service.summary}
          </p>
          <div className="actions" data-intro>
            <Link href={brief} className="btn btn--solid">
              Start a brief <Arrow className="btn__arrow" />
            </Link>
            {projects.length ? (
              <a href="#work" className="btn" data-no-curtain>
                See the work
              </a>
            ) : null}
          </div>
        </div>
      </header>

      {service.points?.length ? (
        <section className="area wrap" aria-labelledby="get-title">
          <h2 id="get-title" className="area__name">
            What you get
          </h2>
          <ol className="svcp__get">
            {service.points.map((p, i) => (
              <li key={p.id ?? i} data-reveal style={{ '--d': `${i * 60}ms` } as React.CSSProperties}>
                <span className="svcp__n">{String(i + 1).padStart(2, '0')}</span>
                {p.text}
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {service.fit?.length ? (
        <section className="area wrap" aria-labelledby="fit-title">
          <h2 id="fit-title" className="area__name">
            Good fit if
          </h2>
          <ul className="area__points svcp__fit" data-reveal>
            {service.fit.map((f, i) => (
              <li key={f.id ?? i}>{f.text}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {projects.length ? (
        <section id="work" className="area wrap" aria-labelledby="work-title">
          <h2 id="work-title" className="area__name">
            The work behind it
          </h2>
          <div className="area__body">
            <ProjectRows projects={projects} showLines />
          </div>
        </section>
      ) : null}

      {service.tools?.length ? (
        <section className="area wrap" aria-labelledby="stack-title">
          <h2 id="stack-title" className="area__name">
            Stack
          </h2>
          <ul className="tags svcp__tags" data-reveal>
            {service.tools.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {profile.process?.length ? (
        <section className="section wrap" aria-labelledby="process-title">
          <div className="section__head" data-reveal>
            <h2 id="process-title" className="h2">
              <SplitWords text="How a build runs" />
            </h2>
          </div>
          <ProcessSteps steps={profile.process} />
        </section>
      ) : null}

      {others.length ? (
        <nav className="section wrap svcp__others" aria-label="Other services">
          <h2 className="area__proofTitle">Other services</h2>
          <ul>
            {others.map((s) => (
              <li key={s.id}>
                <Link href={`/services/${s.slug}`} className="mini" data-curtain={s.name}>
                  <span className="mini__title">{s.name}</span>
                  <span className="mini__line">{s.headline}</span>
                  <span />
                  <Arrow className="mini__arrow" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      <NextStep href={brief} title="Tell me what you need" line="I'll reply with a plan and a quote." />
    </article>
  )
}
