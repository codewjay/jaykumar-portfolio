import Link from 'next/link'
import { Arrow } from './Arrow'
import { SplitWords } from './motion/SplitWords'
import { Snake } from './Snake'
import { Terminal, type TerminalData } from './Terminal'

/** Home only: the closing call to action with the playable grid and the terminal beside it. */
export function Playground({ terminal }: { terminal: TerminalData }) {
  return (
    <section className="closing blue" aria-labelledby="closing-title">
      <div className="wrap">
        <div className="closing__cta" data-reveal>
          <h2 id="closing-title" className="closing__title">
            <SplitWords text="Have something" /> <em className="serif">{<SplitWords text="worth building?" start={2} />}</em>
          </h2>
          <div className="closing__side">
            <p className="closing__lede">
              Hiring, or need something built end to end? Send a brief — or type <code>contact</code> in the terminal below.
            </p>
            <Link href="/contact" className="btn btn--solid">
              Send a brief
              <Arrow className="btn__arrow" />
            </Link>
          </div>
        </div>
        <div className="closing__play" data-reveal>
          <Snake />
          <Terminal data={terminal} />
        </div>
      </div>
    </section>
  )
}
