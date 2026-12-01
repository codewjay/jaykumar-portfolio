const PATHS = {
  right: 'M3 8h10M9 4l4 4-4 4',
  left: 'M13 8H3M7 4 3 8l4 4',
  up: 'M8 13V3M4 7l4-4 4 4',
  out: 'M4.5 11.5l7-7M5.5 4.5h6v6',
} as const

/** The site's one arrow set: 16-unit grid, 1.5 stroke, sized to the surrounding text. */
export function Arrow({ dir = 'right', className = '' }: { dir?: keyof typeof PATHS; className?: string }) {
  return (
    <svg className={`arrow ${className}`} viewBox="0 0 16 16" width="1em" height="1em" aria-hidden="true" focusable="false">
      <path d={PATHS[dir]} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
    </svg>
  )
}
