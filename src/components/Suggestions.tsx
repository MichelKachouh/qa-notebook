import { useEffect, useRef } from 'react'
import { GROUPS, type Group, type Suggestion } from '../content/schema'
import type { TopicSuggestions } from '../engine/match'

const GROUP_LABELS: Record<Group, string> = {
  'same-bug': 'Same bug, other places',
  'one-thing-different': 'Change one thing',
  'what-it-touches': 'What it touches',
  'break-the-fix': 'Try to break the fix',
}

interface Props {
  matches: TopicSuggestions[]
  waiting: boolean
  onChoose: (suggestion: Suggestion) => void
  onDismiss: (suggestion: Suggestion) => void
}

export function Suggestions({ matches, waiting, onChoose, onDismiss }: Props) {
  const root = useRef<HTMLElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const focusIndex = useRef<number | null>(null)

  // The clicked button disappears; keep keyboard focus on the next suggestion.
  useEffect(() => {
    if (focusIndex.current === null) return
    const picks = root.current?.querySelectorAll<HTMLElement>('.pick')
    const target = picks?.[Math.min(focusIndex.current, (picks?.length ?? 0) - 1)] ?? heading.current
    focusIndex.current = null
    target?.focus()
  })

  const remember = (button: HTMLElement) => {
    const picks = [...(root.current?.querySelectorAll('.pick') ?? [])]
    const own = button.matches('.pick') ? button : button.closest('li')?.querySelector('.pick')
    focusIndex.current = own ? picks.indexOf(own) : 0
  }
  const groups = GROUPS.map((group) => ({
    group,
    items: matches.flatMap((m) =>
      m.suggestions.filter((s) => s.group === group).map((s) => ({ suggestion: s, topic: m.topic })),
    ),
  })).filter((g) => g.items.length > 0)

  return (
    <section ref={root} className="panel suggestions" aria-label="Suggestions">
      <div className="margin-sticky">
      <h2 ref={heading} tabIndex={-1}>Have you checked&hellip;</h2>
      {!waiting && groups.length > 0 && (
        <p className="hint">Click a suggestion to add it to your plan. Press &times; to hide the ones that do not apply.</p>
      )}
      {waiting && <p className="hint">Start typing what you found and ideas for what else to check will appear here.</p>}
      {!waiting && groups.length === 0 && <p className="hint">You have gone through every suggestion for now.</p>}
      {groups.map(({ group, items }) => (
        <div key={group} className="group">
          <h3>
            {GROUP_LABELS[group]} <span className="count">{items.length}</span>
          </h3>
          <ul>
            {items.map(({ suggestion, topic }) => (
              <li key={suggestion.id}>
                <button type="button" className="pick" onClick={(event) => {
                    remember(event.currentTarget)
                    onChoose(suggestion)
                  }}>
                  <svg className="query" aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" focusable="false">
                    <path d="M3 2.5h10a1.5 1.5 0 0 1 1.5 1.5v6A1.5 1.5 0 0 1 13 11.5H8.5L5 14v-2.5H3A1.5 1.5 0 0 1 1.5 10V4A1.5 1.5 0 0 1 3 2.5Z" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
                    <path d="M6.6 5.9c.1-.8.7-1.3 1.5-1.3.9 0 1.5.5 1.5 1.2 0 .9-1.1 1-1.1 1.9M8.5 9.3v.1" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                  </svg>
                  {!topic.always && <span className="tag">{topic.title}</span>}
                  {suggestion.text}
                  {suggestion.why && <span className="why">{suggestion.why}</span>}
                </button>
                <button
                  type="button"
                  className="dismiss"
                  aria-label={`Dismiss: ${suggestion.text}`}
                  onClick={(event) => {
                    remember(event.currentTarget)
                    onDismiss(suggestion)
                  }}
                >
                  &times;
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
      </div>
    </section>
  )
}
