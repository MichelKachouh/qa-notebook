import { z } from 'zod'
import { sessionSchema, type Session } from './types'

export const FORMAT_VERSION = 1

const fileSchema = z.object({
  version: z.literal(FORMAT_VERSION),
  sessions: z.array(sessionSchema),
})

export function createSession(title: string): Session {
  return {
    id: crypto.randomUUID(),
    title,
    notes: '',
    plan: [],
    hidden: [],
    topics: [],
    report: '',
    updatedAt: Date.now(),
  }
}

export function exportSessions(sessions: Session[]): string {
  return JSON.stringify({ version: FORMAT_VERSION, sessions }, null, 2)
}

export function parseSessionsFile(json: string): Session[] {
  return fileSchema.parse(JSON.parse(json)).sessions
}

export function mergeImported(local: Session[], incoming: Session[]): Session[] {
  const used = new Set(local.map((s) => s.id))
  const added = incoming.map((s) => {
    if (!used.has(s.id)) {
      used.add(s.id)
      return s
    }
    const copy = { ...s, id: crypto.randomUUID(), title: `${s.title} (imported)` }
    used.add(copy.id)
    return copy
  })
  return [...added, ...local]
}

export function importSessions(json: string): Session[] {
  try {
    return parseSessionsFile(json)
  } catch {
    throw new Error('That file is not a QA Notebook backup.')
  }
}
