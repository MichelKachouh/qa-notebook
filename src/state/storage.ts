import { parseSessionsFile, exportSessions } from './sessions'
import type { Session } from './types'

export const STORAGE_KEY = 'qa-notebook:v1'
export const BACKUP_KEY = 'qa-notebook:v1:unreadable-backup'

export interface KeyValueStore {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

function browserStore(): KeyValueStore {
  return globalThis.localStorage
}

export function loadSessions(store: KeyValueStore = browserStore()): { sessions: Session[]; warning?: string; rescue?: string } {
  let raw: string | null
  try {
    raw = store.getItem(STORAGE_KEY)
  } catch {
    return { sessions: [], warning: 'Your browser blocked saved notes, so changes will not be kept. Use Export to keep a copy.' }
  }
  if (raw === null) return { sessions: [] }
  try {
    return { sessions: parseSessionsFile(raw) }
  } catch {
    try {
      store.setItem(BACKUP_KEY, raw)
    } catch {
      // A full or blocked store cannot keep a backup either.
    }
    return {
      sessions: [],
      warning: 'Your saved notes could not be read, so you are starting clean. You can download the unreadable data below before it is replaced.',
      rescue: raw,
    }
  }
}

export function saveSessions(sessions: Session[], store: KeyValueStore = browserStore()): { ok: boolean; warning?: string } {
  try {
    store.setItem(STORAGE_KEY, exportSessions(sessions))
    return { ok: true }
  } catch {
    return { ok: false, warning: 'Your browser could not save your notes (it may be full or blocked). Use Export to keep a copy.' }
  }
}
