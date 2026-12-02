'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Cover } from '@/components/Cover'
import { ProjectRows } from '@/components/ProjectRows'
import { StatusPill } from '@/components/StatusPill'
import { typeLabel, type Project } from '@/lib/types'

type View = 'list' | 'grid'

/** Every published project, as numbered rows (with their one-liners) or as cards. */
export function WorkIndex({ projects }: { projects: Project[] }) {
  const [view, setView] = useState<View>('list')

  return (
    <>
      <div className="work__bar" data-reveal>
        <div className="seg" role="group" aria-label="Layout">
          {(['list', 'grid'] as View[]).map((v) => (
            <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>
              {v === 'list' ? 'List' : 'Grid'}
            </button>
          ))}
        </div>
      </div>

      {view === 'list' ? (
        <ProjectRows projects={projects} showLines />
      ) : (
        <div className="cards">
          {projects.map((p) => (
            <Link key={p.id} href={`/work/${p.slug}`} className="card" data-cursor="View" data-curtain={p.title}>
              <span className="card__media">
                <Cover project={p} />
              </span>
              <span className="card__meta">
                <span>
                  {typeLabel[p.type]} · {p.year}
                </span>
                <StatusPill status={p.status} />
              </span>
              <span className="card__title">{p.title}</span>
              <span className="card__line">{p.oneLiner}</span>
            </Link>
          ))}
        </div>
      )}
    </>
  )
}
