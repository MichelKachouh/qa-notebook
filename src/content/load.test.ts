import { describe, expect, test } from 'vitest'
import { loadContent, parseKit, parseTopic } from './load'

const validTopic = `
id: login
title: Login
triggers: [login, sign in]
suggestions:
  - id: login-empty
    group: same-bug
    text: What happens if the email is empty?
`

describe('parseTopic', () => {
  test('parses a valid topic', () => {
    const topic = parseTopic(validTopic)
    expect(topic.id).toBe('login')
    expect(topic.triggers).toEqual(['login', 'sign in'])
    expect(topic.suggestions[0].group).toBe('same-bug')
  })

  test('rejects a topic without a title', () => {
    expect(() => parseTopic(validTopic.replace('title: Login', ''))).toThrow()
  })

  test('rejects an unknown group', () => {
    expect(() => parseTopic(validTopic.replace('same-bug', 'nonsense'))).toThrow()
  })

  test('rejects duplicate suggestion ids inside one topic', () => {
    const dup = validTopic + `  - id: login-empty
    group: same-bug
    text: Same id again?
`
    expect(() => parseTopic(dup)).toThrow(/duplicate/i)
  })

  test('rejects text that is not YAML at all', () => {
    expect(() => parseTopic('::: not [valid')).toThrow()
  })
})

describe('parseKit', () => {
  test('parses a valid kit', () => {
    const kit = parseKit('id: k\ntitle: Kit\ntopics: [login]\nplanItems: [Check one]')
    expect(kit.planItems).toEqual(['Check one'])
  })

  test('rejects a kit with no plan items', () => {
    expect(() => parseKit('id: k\ntitle: Kit\ntopics: [login]\nplanItems: []')).toThrow()
  })
})

describe('loadContent', () => {
  test('includes the always-on general topic', () => {
    const { topics } = loadContent()
    expect(topics.some((t) => t.always === true)).toBe(true)
  })
})

describe('whitespace-only text is rejected', () => {
  test('a trigger made of spaces is rejected', () => {
    expect(() => parseTopic(validTopic.replace('[login, sign in]', '[" "]'))).toThrow()
  })

  test('a suggestion with blank text is rejected', () => {
    expect(() => parseTopic(validTopic.replace('What happens if the email is empty?', '" "'))).toThrow()
  })
})

describe('why lines', () => {
  test('a suggestion may carry a why line', () => {
    const topic = parseTopic(validTopic.replace('What happens if the email is empty?', 'What happens if the email is empty?\n    why: Empty values are the most common way forms break.'))
    expect(topic.suggestions[0].why).toMatch(/most common/)
  })

  test('a blank why line is rejected', () => {
    expect(() => parseTopic(validTopic.replace('What happens if the email is empty?', 'What happens if the email is empty?\n    why: " "'))).toThrow()
  })
})
