import { describe, expect, test } from 'vitest'
import type { Topic } from '../content/schema'
import { suggest } from './match'

const always: Topic = {
  id: 'always',
  title: 'General',
  always: true,
  triggers: [],
  suggestions: [{ id: 'a1', group: 'same-bug', text: 'General question?' }],
}
const login: Topic = {
  id: 'login',
  title: 'Login',
  triggers: ['login', 'sign in'],
  suggestions: [
    { id: 'l1', group: 'same-bug', text: 'Empty email?' },
    { id: 'l2', group: 'break-the-fix', text: 'Wrong password five times?' },
  ],
}
const upload: Topic = {
  id: 'upload',
  title: 'Upload',
  triggers: ['file+upload (v2)'],
  suggestions: [{ id: 'u1', group: 'same-bug', text: 'Huge file?' }],
}
const topics = [always, login, upload]
const ids = (result: ReturnType<typeof suggest>) => result.map((r) => r.topic.id)
const none = new Set<string>()

describe('suggest', () => {
  test('matches a trigger case-insensitively', () => {
    expect(ids(suggest('The Login page is broken', topics, none))).toEqual(['always', 'login'])
  })

  test('matches a plural of the trigger', () => {
    expect(ids(suggest('many logins failed', topics, none))).toContain('login')
  })

  test('matches a multi-word trigger across extra spaces', () => {
    expect(ids(suggest('cannot sign   in today', topics, none))).toContain('login')
  })

  test('does not match inside a longer word', () => {
    expect(ids(suggest('loginx and relogin', topics, none))).not.toContain('login')
  })

  test('matches a trigger with regex characters literally', () => {
    expect(ids(suggest('the file+upload (v2) fails', topics, none))).toContain('upload')
    expect(ids(suggest('the fileeupload v2 fails', topics, none))).not.toContain('upload')
  })

  test('empty and whitespace-only notes return only the always-on topics', () => {
    expect(ids(suggest('', topics, none))).toEqual(['always'])
    expect(ids(suggest('   \n\t ', topics, none))).toEqual(['always'])
  })

  test('omits hidden suggestions and drops a topic with none left', () => {
    const result = suggest('login', topics, new Set(['l1', 'a1']))
    expect(result.find((r) => r.topic.id === 'login')?.suggestions.map((s) => s.id)).toEqual(['l2'])
    expect(ids(result)).not.toContain('always')
  })

  test('handles a 100,000 character note quickly', () => {
    const big = 'word '.repeat(20000) + 'login'
    const start = performance.now()
    const result = suggest(big, topics, none)
    expect(performance.now() - start).toBeLessThan(200)
    expect(ids(result)).toContain('login')
  })
})

describe('suggest with forced topics', () => {
  test('a forced topic appears even when the notes never mention it', () => {
    const result = suggest('nothing relevant', topics, none, new Set(['login']))
    expect(ids(result)).toEqual(['always', 'login'])
  })

  test('a topic that is both forced and triggered appears once', () => {
    const result = suggest('login', topics, none, new Set(['login']))
    expect(ids(result).filter((id) => id === 'login')).toHaveLength(1)
  })
})
