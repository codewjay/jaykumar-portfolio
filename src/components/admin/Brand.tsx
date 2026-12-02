import { JK_J, JK_K, JK_VIEWBOX } from '../monogram/glyphs'

function Mark({ size }: { size: number }) {
  const [, , w, h] = JK_VIEWBOX
  return (
    <svg width={size} height={size} viewBox={`-90 -90 ${w + 180} ${h + 180}`} aria-hidden="true" focusable="false">
      <rect x={-90} y={-90} width={w + 180} height={h + 180} rx={(w + 180) * 0.22} fill="#1838ff" />
      <path d={JK_J} fill="#ffffff" />
      <path d={JK_K} fill="#ffffff" />
    </svg>
  )
}

/** Login screen logo. */
export function Logo() {
  return (
    <span className="jk-logo">
      <Mark size={56} />
      <span className="jk-logo__text">
        <span className="jk-logo__name">Jay Kumar</span>
        <span className="jk-logo__sub">Site admin</span>
      </span>
    </span>
  )
}

/** Small mark in the admin navigation. */
export function Icon() {
  return <Mark size={28} />
}
