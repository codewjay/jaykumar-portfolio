/** A slow band of short facts. Pauses on hover; static (wrapping) when motion is reduced. */
export function Marquee({ items }: { items: string[] }) {
  if (!items.length) return null
  const run = (hidden: boolean) => (
    <ul className="marquee__run" aria-hidden={hidden || undefined}>
      {items.map((t, i) => (
        <li key={i}>
          <span className="marquee__dot" aria-hidden="true" />
          {t}
        </li>
      ))}
    </ul>
  )
  return (
    <div className="marquee" role="region" aria-label="What I work with">
      <div className="marquee__track">
        {run(false)}
        {run(true)}
      </div>
    </div>
  )
}
