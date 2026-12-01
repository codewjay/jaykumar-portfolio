import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Reveal } from '@/components/Reveal'
import { StatusPill } from '@/components/StatusPill'
import { getProjectBySlug, getProjects } from '@/lib/data'
import { mediaUrl, paragraphs, typeLabel } from '@/lib/types'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const p = await getProjectBySlug(slug)
  if (!p) return { title: 'Project not found' }
  const cover = mediaUrl(p.cover)
  return { title: p.title, description: p.oneLiner, openGraph: cover ? { images: [cover] } : undefined }
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params
  const [project, all] = await Promise.all([getProjectBySlug(slug), getProjects()])
  if (!project) notFound()

  const index = all.findIndex((p) => p.slug === project.slug)
  const next = all.length > 1 ? all[(index + 1) % all.length] : null
  const cover = mediaUrl(project.cover)

  const facts = [
    { k: 'ROLE', v: project.role },
    { k: 'STACK', v: project.stack?.join(' · ') },
    { k: 'YEAR', v: project.year },
    { k: 'TIMELINE', v: project.timeline },
    { k: 'TYPE', v: typeLabel[project.type] },
  ].filter((f) => f.v)

  let n = 0
  const num = () => String(++n).padStart(2, '0')

  return (
    <article className="page wrap">
      <p className="kicker mono muted">
        <Link href="/work">WORK</Link> / {String(index + 1).padStart(2, '0')}
      </p>
      <h1 className="display">{project.title}</h1>
      <p className="lede">{project.oneLiner}</p>
      <div className="actions">
        {project.liveUrl ? (
          <a className="btn btn--solid" href={project.liveUrl} target="_blank" rel="noreferrer">
            Open live site ↗
          </a>
        ) : null}
        {project.repoUrl ? (
          <a className="btn" href={project.repoUrl} target="_blank" rel="noreferrer">
            View source on GitHub ↗
          </a>
        ) : null}
      </div>

      <div className="facts">
        {facts.map((f) => (
          <div key={f.k} className="fact">
            <div className="mono muted small">{f.k}</div>
            <div>{f.v}</div>
          </div>
        ))}
        <div className="fact">
          <div className="mono muted small">STATUS</div>
          <div>
            <StatusPill status={project.status} />
          </div>
        </div>
      </div>

      {cover ? (
        <div className="cover">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cover} alt={`${project.title} screenshot`} />
        </div>
      ) : null}

      {project.problem ? (
        <Reveal className="cs">
          <div className="cs__label mono accent">{num()} — PROBLEM</div>
          <div className="cs__body">
            {paragraphs(project.problem).map((t, i) => (
              <p key={i}>{t}</p>
            ))}
          </div>
        </Reveal>
      ) : null}

      {project.architecture?.length ? (
        <Reveal className="cs cs--stack">
          <div className="cs__label mono accent">{num()} — ARCHITECTURE</div>
          <div className="arch" role="list">
            {project.architecture.map((b, i) => (
              <div key={b.id ?? i} className="arch__item" role="listitem">
                <div className="arch__box">
                  <div className="mono small arch__layer">{b.layer}</div>
                  <div className="arch__name">{b.name}</div>
                  {b.note ? <div className="muted small">{b.note}</div> : null}
                </div>
                {i < project.architecture!.length - 1 ? (
                  <span className="arch__arrow mono muted" aria-hidden="true">
                    →
                  </span>
                ) : null}
              </div>
            ))}
          </div>
          {project.architectureNote ? <p className="muted">{project.architectureNote}</p> : null}
        </Reveal>
      ) : null}

      {project.hardPart || project.code ? (
        <Reveal className="cs">
          <div className="cs__label mono accent">{num()} — THE HARD PART</div>
          <div className="cs__body">
            {paragraphs(project.hardPart).map((t, i) => (
              <p key={i}>{t}</p>
            ))}
            {project.code ? (
              <pre className="code">
                <code>{project.code}</code>
              </pre>
            ) : null}
          </div>
        </Reveal>
      ) : null}

      {project.results?.length ? (
        <Reveal className="cs cs--stack">
          <div className="cs__label mono accent">{num()} — RESULTS</div>
          <div className="results">
            {project.results.map((r, i) => (
              <div key={r.id ?? i} className="result">
                <div className="result__value">{r.value}</div>
                <div className="muted">{r.label}</div>
              </div>
            ))}
          </div>
        </Reveal>
      ) : null}

      {next && next.slug !== project.slug ? (
        <Link href={`/work/${next.slug}`} className="next">
          <span className="mono muted small">NEXT PROJECT</span>
          <span className="next__title">{next.title} →</span>
        </Link>
      ) : null}
    </article>
  )
}
