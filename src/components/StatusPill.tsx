import { statusLabel, type Project } from '@/lib/types'

export function StatusPill({ status }: { status: Project['status'] }) {
  return (
    <span className={`pill pill--${status}`}>
      <span className="pill__dot" aria-hidden="true" />
      {statusLabel[status]}
    </span>
  )
}
