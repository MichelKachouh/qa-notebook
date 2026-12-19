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
  onChoose: (suggestion: Suggestion) => void
  onDismiss: (suggestion: Suggestion) => void
}

export function Suggestions({ matches, onChoose, onDismiss }: Props) {
  const groups = GROUPS.map((group) => ({
    group,
    items: matches.flatMap((m) =>
      m.suggestions.filter((s) => s.group === group).map((s) => ({ suggestion: s, topic: m.topic })),
    ),
  })).filter((g) => g.items.length > 0)

  return (
    <section className="panel suggestions" aria-label="Suggestions">
      <h2>Have you checked&hellip;</h2>
      {groups.length === 0 && <p className="hint">You have gone through every suggestion for now.</p>}
      {groups.map(({ group, items }) => (
        <div key={group} className="group">
          <h3>{GROUP_LABELS[group]}</h3>
          <ul>
            {items.map(({ suggestion, topic }) => (
              <li key={suggestion.id}>
                <button type="button" className="pick" onClick={() => onChoose(suggestion)}>
                  <span className="plus" aria-hidden="true">+</span>
                  {!topic.always && <span className="tag">{topic.title}</span>}
                  {suggestion.text}
                </button>
                <button
                  type="button"
                  className="dismiss"
                  aria-label={`Dismiss: ${suggestion.text}`}
                  onClick={() => onDismiss(suggestion)}
                >
                  &times;
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  )
}
