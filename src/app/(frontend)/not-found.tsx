import Link from 'next/link'
import { SplitWords } from '@/components/motion/SplitWords'

export default function NotFound() {
  return (
    <section className="lost__band blue">
      <div className="page wrap lost">
      <p className="lost__code" aria-hidden="true">
        404
      </p>
      <h1 className="page__title" data-intro>
        <SplitWords text="Nothing" /> <em className="serif">{<SplitWords text="here." start={1} />}</em>
      </h1>
      <p className="page__lede" data-intro>
        That page doesn&apos;t exist, or it hasn&apos;t been published yet. The snake below still works.
      </p>
      <div className="actions" data-intro>
        <Link href="/" className="btn btn--solid">
          Back to the start
        </Link>
        <Link href="/work" className="btn">
          See the work
        </Link>
      </div>
      </div>
    </section>
  )
}
