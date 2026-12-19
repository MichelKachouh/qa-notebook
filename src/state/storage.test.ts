import { describe, expect, test } from 'vitest'
import { loadSessions, saveSessions, STORAGE_KEY, BACKUP_KEY, type KeyValueStore } from './storage'
import { createSession } from './sessions'

function fakeStore(initial: Record<string, string> = {}, failOnSet = false): KeyValueStore & { data: Record<string, string> } {
  const data = { ...initial }
  return {
    data,
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => {
      if (failOnSet) throw new DOMException('full', 'QuotaExceededError')
      data[k] = v
    },
  }
}

describe('storage', () => {
  test('saves and loads sessions round trip', () => {
    const store = fakeStore()
    const s = createSession('Discount bug')
    expect(saveSessions([s], store).ok).toBe(true)
    const loaded = loadSessions(store)
    expect(loaded.sessions).toEqual([s])
    expect(loaded.warning).toBeUndefined()
  })

  test('loads an empty list when nothing is stored', () => {
    expect(loadSessions(fakeStore())).toEqual({ sessions: [] })
  })

  test('corrupted JSON gives an empty list and a warning', () => {
    const loaded = loadSessions(fakeStore({ [STORAGE_KEY]: '{not json' }))
    expect(loaded.sessions).toEqual([])
    expect(loaded.warning).toMatch(/could not be read/i)
  })

  test('unreadable data is copied to a backup key before anything can overwrite it', () => {
    const store = fakeStore({ [STORAGE_KEY]: '{not json' })
    loadSessions(store)
    expect(store.data[BACKUP_KEY]).toBe('{not json')
  })

  test('an unknown version gives an empty list and a warning', () => {
    const loaded = loadSessions(fakeStore({ [STORAGE_KEY]: JSON.stringify({ version: 99, sessions: [] }) }))
    expect(loaded.sessions).toEqual([])
    expect(loaded.warning).toBeDefined()
  })

  test('a full browser store returns ok false with a warning', () => {
    const result = saveSessions([createSession('x')], fakeStore({}, true))
    expect(result.ok).toBe(false)
    expect(result.warning).toMatch(/export/i)
  })

  test('a store that throws on read is survived', () => {
    const broken: KeyValueStore = {
      getItem: () => {
        throw new Error('blocked')
      },
      setItem: () => {},
    }
    expect(loadSessions(broken).sessions).toEqual([])
  })
})

describe('rescue copy of unreadable data', () => {
  test('loadSessions hands back the unreadable text so the app can offer it as a download', () => {
    const loaded = loadSessions(fakeStore({ [STORAGE_KEY]: '{not json' }))
    expect(loaded.rescue).toBe('{not json')
  })

  test('there is no rescue text when everything loads fine', () => {
    expect(loadSessions(fakeStore()).rescue).toBeUndefined()
  })
})
