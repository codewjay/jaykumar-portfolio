import Link from 'next/link'
import { mediaUrl, type Project } from '@/lib/types'
import { StatusPill } from './StatusPill'

export function ProjectRows({ projects }: { projects: Project[] }) {
  if (!projects.length) {
    return <p className="muted empty">No projects published yet — add one in /admin.</p>
  }
  return (
    <ol className="rows">
      {projects.map((p, i) => {
        const cover = mediaUrl(p.cover)
        return (
          <li key={p.id}>
            <Link href={`/work/${p.slug}`} className="row">
              <span className="row__n mono muted">{String(i + 1).padStart(2, '0')}</span>
              <div className="row__body">
                <h3 className="row__title">{p.title}</h3>
                <p className="row__line">{p.oneLiner}</p>
                <div className="row__tags">
                  {p.stack?.length ? <span className="tag">{p.stack.join(' · ')}</span> : null}
                  <StatusPill status={p.status} />
                </div>
              </div>
              <div className="row__thumb">
                {cover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={cover} alt="" loading="lazy" />
                ) : (
                  <span className="mono muted">add a cover in /admin</span>
                )}
              </div>
            </Link>
          </li>
        )
      })}
    </ol>
  )
}
