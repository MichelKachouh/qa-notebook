import type { Suggestion, Topic } from '../content/schema'

export interface TopicSuggestions {
  topic: Topic
  suggestions: Suggestion[]
}

const BOUNDARY_BEFORE = '(?<![\\p{L}\\p{N}])'
const BOUNDARY_AFTER = '(?:s|es)?(?![\\p{L}\\p{N}])'

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function triggerRegExp(trigger: string): RegExp {
  const body = trigger.trim().split(/\s+/).map(escapeRegExp).join('\\s+')
  return new RegExp(BOUNDARY_BEFORE + body + BOUNDARY_AFTER, 'iu')
}

export function suggest(
  notes: string,
  topics: Topic[],
  hidden: ReadonlySet<string>,
  forced: ReadonlySet<string> = new Set(),
): TopicSuggestions[] {
  const text = notes.trim()
  const always = topics.filter((t) => t.always)
  const triggered = topics.filter(
    (t) =>
      !t.always &&
      (forced.has(t.id) || (text !== '' && t.triggers.some((trigger) => triggerRegExp(trigger).test(text)))),
  )

  return [...always, ...triggered]
    .map((topic) => ({ topic, suggestions: topic.suggestions.filter((s) => !hidden.has(s.id)) }))
    .filter((entry) => entry.suggestions.length > 0)
}
