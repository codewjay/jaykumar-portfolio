import { Fragment } from 'react'

/** Splits on spaces, keeping a lone dash glued to the word before it so no line starts with "—". */
function words(text: string) {
  const out: string[] = []
  for (const w of text.split(/\s+/).filter(Boolean)) {
    if (/^[—–-]$/.test(w) && out.length) out[out.length - 1] += ' ' + w
    else out.push(w)
  }
  return out
}

/**
 * Wraps each word in a mask so it can rise into place (see `.sw` in styles.css).
 * `start` offsets the stagger index so several runs in one heading animate as one line.
 */
export function SplitWords({ text, start = 0, className }: { text: string; start?: number; className?: string }) {
  const list = words(text)
  return (
    <>
      {list.map((w, i) => (
        <Fragment key={i}>
          <span className={`sw ${className ?? ''}`}>
            <span className="sw__i" style={{ '--i': start + i } as React.CSSProperties}>
              {w}
            </span>
          </span>
          {i < list.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </>
  )
}

export function wordCount(text?: string | null) {
  return words(text ?? '').length
}
