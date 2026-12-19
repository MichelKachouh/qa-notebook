import { describe, expect, test } from 'vitest'
import { createSession, exportSessions, importSessions, mergeImported, nextTitle } from './sessions'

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

describe('mergeImported', () => {
  test('keeps local sessions and adds incoming ones', () => {
    const local = [createSession('Local')]
    const incoming = [createSession('Incoming')]
    const merged = mergeImported(local, incoming)
    expect(merged.map((s) => s.title).sort()).toEqual(['Incoming', 'Local'])
  })

  test('never overwrites a local session that has the same id', () => {
    const local = { ...createSession('Newer local edits'), notes: 'my new notes' }
    const older = { ...local, title: 'Old backup', notes: 'old notes' }
    const merged = mergeImported([local], [older])
    expect(merged).toHaveLength(2)
    expect(merged.find((s) => s.id === local.id)?.notes).toBe('my new notes')
    const copy = merged.find((s) => s.id !== local.id)!
    expect(copy.notes).toBe('old notes')
    expect(copy.title).toMatch(/imported/i)
  })

  test('gives unique ids to duplicate ids inside one backup file', () => {
    const a = createSession('A')
    const merged = mergeImported([], [a, { ...a, title: 'A again' }])
    expect(new Set(merged.map((s) => s.id)).size).toBe(2)
  })
})

describe('nextTitle', () => {
  test('the first bug is called New bug', () => {
    expect(nextTitle([])).toBe('New bug')
  })

  test('later bugs get a number so the list never shows two identical names', () => {
    const one = createSession('New bug')
    const two = createSession(nextTitle([one]))
    expect(two.title).toBe('New bug 2')
    expect(nextTitle([one, two])).toBe('New bug 3')
  })

  test('a number freed by renaming is not reused while taken', () => {
    expect(nextTitle([createSession('New bug'), createSession('Checkout crash'), createSession('New bug 2')])).toBe('New bug 3')
  })
})
