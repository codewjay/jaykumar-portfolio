import Link from 'next/link'
import { Arrow } from './Arrow'

/** Each page ends by pointing somewhere new, instead of repeating the same closing block. */
export function NextStep({ href, title, line, curtain }: { href: string; title: string; line?: string; curtain?: string }) {
  return (
    <section className="nextstep blue" aria-label="Next">
      <Link href={href} className="nextstep__link wrap" data-cursor="Go" data-curtain={curtain}>
        <span className="nextstep__title">
          {title} <Arrow className="nextstep__arrow" />
        </span>
        {line ? <span className="nextstep__line">{line}</span> : null}
      </Link>
    </section>
  )
}
