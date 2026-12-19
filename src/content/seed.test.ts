import { describe, expect, test } from 'vitest'
import { suggest } from '../engine/match'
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

describe('suggestions stay on topic', () => {
  const topicsFor = (notes: string) => suggest(notes, topics, new Set()).map((r) => r.topic.id)

  test('a Tab key problem on a form does not bring up the POS topic', () => {
    const ids = topicsFor('Tab key skips the Name field')
    expect(ids).toContain('forms')
    expect(ids).not.toContain('pos')
  })

  test('a blank page after saving does not bring up lists and pagination', () => {
    expect(topicsFor('The page is blank after save')).not.toContain('lists-pagination')
  })

  test('a wrong sort order does not bring up payments or pagination', () => {
    const ids = topicsFor('Sort order is wrong on the list')
    expect(ids).toContain('search')
    expect(ids).not.toContain('payments-checkout')
    expect(ids).not.toContain('lists-pagination')
  })

  test('real pagination problems still find the pagination topic', () => {
    expect(topicsFor('The next page repeats the last row, pagination is off')).toContain('lists-pagination')
  })
})

describe('every suggestion explains why it matters', () => {
  test('each built-in suggestion has a short why line', () => {
    const missing = topics.flatMap((t) => t.suggestions.filter((s) => !s.why?.trim()).map((s) => s.id))
    expect(missing).toEqual([])
  })

  test('why lines stay short enough to read at a glance', () => {
    const long = topics.flatMap((t) => t.suggestions.filter((s) => (s.why ?? '').length > 140).map((s) => s.id))
    expect(long).toEqual([])
  })
})
