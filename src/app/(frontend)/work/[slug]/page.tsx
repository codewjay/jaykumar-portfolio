import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CountUp } from '@/components/CountUp'
import { Cover } from '@/components/Cover'
import { SplitWords } from '@/components/motion/SplitWords'
import { StatusPill } from '@/components/StatusPill'
import { getProjectBySlug, getProjects } from '@/lib/data'
import { mediaUrl, paragraphs, typeLabel } from '@/lib/types'
import { Arrow } from '@/components/Arrow'
import { breadcrumbSchema, jsonLd, projectSchema } from '@/lib/structured'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const p = await getProjectBySlug(slug)
  if (!p) return { title: 'Project not found' }
  const cover = mediaUrl(p.cover)
  return {
    title: `${p.title}: case study`,
    description: p.oneLiner,
    alternates: { canonical: `/work/${p.slug}` },
    openGraph: {
      type: 'article',
      title: `${p.title}: case study — Jay Kumar`,
      description: p.oneLiner,
      url: `/work/${p.slug}`,
      ...(cover ? { images: [cover] } : {}),
    },
  }
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params
  const [project, all] = await Promise.all([getProjectBySlug(slug), getProjects()])
  if (!project) notFound()

  const index = all.findIndex((p) => p.slug === project.slug)
  const next = all.length > 1 ? all[(index + 1) % all.length] : null

  const facts = [
    { k: 'Role', v: project.role },
    { k: 'Type', v: typeLabel[project.type] },
    { k: 'Year', v: project.year },
    { k: 'Timeline', v: project.timeline },
    { k: 'Stack', v: project.stack?.join(', ') },
  ].filter((f) => f.v)

  const sections: { id: string; label: string; body: React.ReactNode }[] = []
  if (project.problem) {
    sections.push({
      id: 'problem',
      label: 'Problem',
      body: (
        <div className="prose prose--lead">
          {paragraphs(project.problem).map((t, i) => (
            <p key={i}>{t}</p>
          ))}
        </div>
      ),
    })
  }
  if (project.architecture?.length) {
    const layers = project.architecture
    sections.push({
      id: 'architecture',
      label: 'Architecture',
      body: (
        <>
          <ol className="arch" data-reveal>
            {layers.map((b, i) => (
              <li key={b.id ?? i} className="arch__node" style={{ '--i': i } as React.CSSProperties}>
                <span className="arch__name">{b.name}</span>
                <span className="arch__note">
                  <span className="arch__layer">{b.layer}</span>
                  {b.note ? ` · ${b.note}` : null}
                </span>
                {i < layers.length - 1 ? <span className="arch__link" aria-hidden="true" /> : null}
              </li>
            ))}
          </ol>
          {project.architectureNote ? <p className="cs__note">{project.architectureNote}</p> : null}
        </>
      ),
    })
  }
  if (project.hardPart || project.code) {
    sections.push({
      id: 'hard-part',
      label: 'The hard part',
      body: (
        <>
          <div className="prose">
            {paragraphs(project.hardPart).map((t, i) => (
              <p key={i}>{t}</p>
            ))}
          </div>
          {project.code ? (
            <pre className="code" data-reveal data-lenis-prevent>
              <code>
                {project.code.split('\n').map((line, i) => (
                  <span key={i} className="code__line" style={{ '--i': i } as React.CSSProperties}>
                    {line || ' '}
                  </span>
                ))}
              </code>
            </pre>
          ) : null}
        </>
      ),
    })
  }
  if (project.results?.length) {
    sections.push({
      id: 'results',
      label: 'Results',
      body: (
        <dl className="results">
          {project.results.map((r, i) => (
            <div key={r.id ?? i} className="result" data-reveal style={{ '--d': `${i * 90}ms` } as React.CSSProperties}>
              <dd className="result__value">
                <CountUp value={r.value} />
              </dd>
              <dt className="result__label">{r.label}</dt>
            </div>
          ))}
        </dl>
      ),
    })
  }

  return (
    <article className="case">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(projectSchema(project))} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd(
          breadcrumbSchema([
            { name: 'Work', path: '/work' },
            { name: project.title, path: `/work/${project.slug}` },
          ]),
        )}
      />
      <header className="case__band blue">
        <div className="case__head wrap">
        <Link href="/work" className="back">
          <Arrow dir="left" /> All work
        </Link>
        <h1 className="case__title" data-intro>
          <SplitWords text={project.title} />
        </h1>
        <div className="case__intro" data-intro>
          <p className="case__lede">{project.oneLiner}</p>
          <div className="actions">
            <StatusPill status={project.status} />
            {project.liveUrl ? (
              <a className="btn btn--solid" href={project.liveUrl} target="_blank" rel="noreferrer">
                Open the live site <Arrow dir="out" />
              </a>
            ) : null}
            {project.repoUrl ? (
              <a className="btn" href={project.repoUrl} target="_blank" rel="noreferrer">
                Source on GitHub <Arrow dir="out" />
              </a>
            ) : null}
          </div>
        </div>
        <dl className="facts" data-intro>
          {facts.map((f, i) => (
            <div key={f.k} className="fact" style={{ '--d': `${i * 70}ms` } as React.CSSProperties}>
              <dt>{f.k}</dt>
              <dd>{f.v}</dd>
            </div>
          ))}
        </dl>
        </div>
      </header>

      {mediaUrl(project.cover) ? (
        <figure className="case__cover" data-scrub>
          <span className="case__coverInner">
            <Cover project={project} sizes="wide" eager />
          </span>
        </figure>
      ) : null}

      <div className="case__body wrap">
        {sections.map((s, i) => (
          <section key={s.id} className="cs" aria-labelledby={`cs-${s.id}`}>
            <h2 id={`cs-${s.id}`} className="cs__label">
              <span className="cs__n">{String(i + 1).padStart(2, '0')}</span>
              {s.label}
            </h2>
            <div className="cs__body" data-reveal>
              {s.body}
            </div>
          </section>
        ))}
        {!sections.length ? <p className="empty">The full write-up for this project is on its way.</p> : null}
      </div>

      {next && next.slug !== project.slug ? (
        <Link href={`/work/${next.slug}`} className="next wrap" data-cursor="Next" data-curtain={next.title}>
          <span className="next__title">
            {next.title} <Arrow className="next__arrow" />
          </span>
          <span className="next__line">{next.oneLiner}</span>
          <span className="next__thumb" aria-hidden="true">
            <Cover project={next} />
          </span>
        </Link>
      ) : null}
    </article>
  )
}
