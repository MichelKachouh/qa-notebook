import { describe, expect, test } from 'vitest'
import { loadContent } from './load'

const { topics } = loadContent()
const seeded = topics.filter((t) => !t.always)

describe('seed content', () => {
  test('has at least eight general topics plus the POS domain topic', () => {
    expect(seeded.length).toBeGreaterThanOrEqual(9)
    expect(seeded.some((t) => t.id === 'pos')).toBe(true)
  })

  test.each(seeded.map((t) => [t.id, t] as const))('%s has enough triggers and suggestions', (_id, topic) => {
    expect(topic.triggers.length).toBeGreaterThanOrEqual(3)
    expect(topic.suggestions.length).toBeGreaterThanOrEqual(8)
    expect(new Set(topic.suggestions.map((s) => s.group)).size).toBeGreaterThanOrEqual(3)
  })

  test('topic ids and suggestion ids are unique across all content', () => {
    const topicIds = topics.map((t) => t.id)
    expect(new Set(topicIds).size).toBe(topicIds.length)
    const suggestionIds = topics.flatMap((t) => t.suggestions.map((s) => s.id))
    expect(new Set(suggestionIds).size).toBe(suggestionIds.length)
  })

  test('every suggestion is phrased as a question', () => {
    for (const t of topics) for (const s of t.suggestions) expect(s.text.trim().endsWith('?')).toBe(true)
  })
})
