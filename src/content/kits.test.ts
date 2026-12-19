import { describe, expect, test } from 'vitest'
import { loadContent } from './load'

const { topics, kits } = loadContent()

describe('starter kits', () => {
  test('there are at least three kits', () => {
    expect(kits.length).toBeGreaterThanOrEqual(3)
  })

  test.each(kits.map((k) => [k.id, k] as const))('%s only references real topics', (_id, kit) => {
    const ids = new Set(topics.map((t) => t.id))
    for (const topicId of kit.topics) expect(ids.has(topicId)).toBe(true)
  })

  test.each(kits.map((k) => [k.id, k] as const))('%s has plan items written as questions', (_id, kit) => {
    expect(kit.planItems.length).toBeGreaterThanOrEqual(5)
    for (const item of kit.planItems) expect(item.trim().endsWith('?')).toBe(true)
  })

  test('kit ids are unique', () => {
    expect(new Set(kits.map((k) => k.id)).size).toBe(kits.length)
  })
})
