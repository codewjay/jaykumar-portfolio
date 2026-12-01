import { mediaUrl, statusLabel, typeLabel, type Project } from '@/lib/types'

function hash(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

export function hasCover(project: Project) {
  return Boolean(mediaUrl(project.cover))
}

/**
 * A project's cover image, or — until one is uploaded — a typographic plate set from the
 * project's own facts (stack, year, status, type), lit by a glow placed from its slug.
 * The plate never repeats the title, which always sits next to it.
 */
export function Cover({ project, sizes = 'thumb', eager = false }: { project: Project; sizes?: 'thumb' | 'wide'; eager?: boolean }) {
  const src = mediaUrl(project.cover)
  const alt = typeof project.cover === 'object' && project.cover?.alt ? project.cover.alt : `${project.title} — screenshot`
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img className="cover__img" src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" />
    )
  }
  const h = hash(project.slug || project.title)
  const gx = 15 + (h % 70)
  const gy = 20 + ((h >> 8) % 60)
  const warm = (h >> 16) % 2 === 0
  const stack = project.stack?.length ? project.stack.slice(0, 4) : [typeLabel[project.type]]
  return (
    <div
      className={`plate plate--${sizes}`}
      style={{ '--gx': `${gx}%`, '--gy': `${gy}%`, '--glow': warm ? 'var(--accent)' : 'var(--cold)' } as React.CSSProperties}
      role="img"
      aria-label={`${project.title} — no screenshot yet`}
    >
      <span className="plate__in">
        <span className="plate__top">
          <span>{project.year}</span>
          <span>{statusLabel[project.status]}</span>
        </span>
        <span className="plate__stack">{stack.join(' / ')}</span>
        <span className="plate__top plate__foot">
          <span>{typeLabel[project.type]}</span>
          <span>Screenshot soon</span>
        </span>
      </span>
    </div>
  )
}
