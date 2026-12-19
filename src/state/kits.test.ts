import { describe, expect, test } from 'vitest'
import type { Kit } from '../content/schema'
import { applyKit } from './kits'
import { createSession } from './sessions'

const kit: Kit = { id: 'k', title: 'Kit', topics: ['login', 'forms'], planItems: ['Check one?', 'Check two?'] }

describe('applyKit', () => {
  test('adds the kit plan items and topics to a session', () => {
    const s = applyKit(createSession('x'), kit)
    expect(s.plan.map((p) => p.text)).toEqual(['Check one?', 'Check two?'])
    expect(s.plan.every((p) => p.state === 'open')).toBe(true)
    expect(s.topics).toEqual(['login', 'forms'])
  })

  test('does not duplicate items already in the plan, ignoring case and spaces', () => {
    const base = createSession('x')
    base.plan = [{ id: '1', text: '  check ONE?  ', state: 'done' }]
    const s = applyKit(base, kit)
    expect(s.plan.map((p) => p.text)).toEqual(['  check ONE?  ', 'Check two?'])
    expect(s.plan[0].state).toBe('done')
  })

  test('loading the same kit twice changes nothing the second time', () => {
    const once = applyKit(createSession('x'), kit)
    const twice = applyKit(once, kit)
    expect(twice.plan).toHaveLength(2)
    expect(twice.topics).toEqual(['login', 'forms'])
  })
})
