'use client'

import { useState } from 'react'
import { paragraphs, type FaqDoc } from '@/lib/types'

const AUDIENCES = [
  { v: 'all', label: 'All' },
  { v: 'hiring', label: 'Hiring' },
  { v: 'clients', label: 'Clients' },
] as const

/** "Questions, answered": native <details> rows, filterable by who is asking. */
export function Faq({ items }: { items: FaqDoc[] }) {
  const [who, setWho] = useState<(typeof AUDIENCES)[number]['v']>('all')
  const hasSplit = items.some((f) => f.audience === 'hiring') && items.some((f) => f.audience === 'clients')
  const shown = items.filter((f) => who === 'all' || f.audience === who || f.audience === 'everyone' || !f.audience)

  return (
    <div className="faq">
      {hasSplit ? (
        <div className="seg faq__filter" role="group" aria-label="Show questions for">
          {AUDIENCES.map((a) => (
            <button key={a.v} type="button" aria-pressed={who === a.v} onClick={() => setWho(a.v)}>
              {a.label}
            </button>
          ))}
        </div>
      ) : null}
      <div className="faq__list">
        {shown.map((f, i) => (
          <details key={f.id} className="faq__item" data-reveal style={{ '--d': `${i * 50}ms` } as React.CSSProperties}>
            <summary className="faq__q">
              <span>{f.question}</span>
              <span className="faq__icon" aria-hidden="true" />
            </summary>
            <div className="faq__a">
              {paragraphs(f.answer).map((t, k) => (
                <p key={k}>{t}</p>
              ))}
            </div>
          </details>
        ))}
      </div>
    </div>
  )
}
