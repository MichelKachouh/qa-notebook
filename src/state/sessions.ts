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

export function nextTitle(sessions: Session[]): string {
  const taken = new Set(sessions.map((s) => s.title))
  if (!taken.has('New bug')) return 'New bug'
  let n = 2
  while (taken.has(`New bug ${n}`)) n += 1
  return `New bug ${n}`
}

export const EXAMPLE_NOTES = 'The discount is applied twice when I split the bill at checkout.'

export function createExample(): Session {
  return { ...createSession('Example: double discount'), notes: EXAMPLE_NOTES }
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
