import Link from 'next/link'

export default function NotFound() {
  return (
    <section className="page wrap">
      <p className="kicker mono muted">404</p>
      <h1 className="display">
        Nothing <em className="serif accent">here.</em>
      </h1>
      <p className="lede">That page doesn&apos;t exist — or it hasn&apos;t been published yet.</p>
      <div className="actions">
        <Link href="/" className="btn btn--solid">
          Back home
        </Link>
      </div>
    </section>
  )
}
