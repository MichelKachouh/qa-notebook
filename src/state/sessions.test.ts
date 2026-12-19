import { describe, expect, test } from 'vitest'
import { createSession, exportSessions, importSessions } from './sessions'

describe('sessions', () => {
  test('createSession starts empty with a title and an id', () => {
    const s = createSession('Login bug')
    expect(s.title).toBe('Login bug')
    expect(s.notes).toBe('')
    expect(s.plan).toEqual([])
    expect(s.id.length).toBeGreaterThan(5)
  })

  test('export then import returns the same sessions', () => {
    const s = createSession('A')
    expect(importSessions(exportSessions([s]))).toEqual([s])
  })

  test('import rejects text that is not JSON', () => {
    expect(() => importSessions('hello')).toThrow()
  })

  test('import rejects the wrong shape', () => {
    expect(() => importSessions(JSON.stringify({ version: 1, sessions: [{ id: 5 }] }))).toThrow()
    expect(() => importSessions(JSON.stringify([1, 2, 3]))).toThrow()
  })

  test('import keeps script text as plain text', () => {
    const s = { ...createSession('<script>alert(1)</script>'), notes: '<img src=x onerror=alert(1)>' }
    const back = importSessions(exportSessions([s]))
    expect(back[0].title).toBe('<script>alert(1)</script>')
    expect(back[0].notes).toBe('<img src=x onerror=alert(1)>')
  })

  test('import drops unknown extra fields', () => {
    const s = createSession('A')
    const json = JSON.stringify({ version: 1, sessions: [{ ...s, evil: 'x' }] })
    expect('evil' in importSessions(json)[0]).toBe(false)
  })
})
