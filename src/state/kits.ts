import type { Kit } from '../content/schema'
import type { Session } from './types'

const key = (text: string) => text.trim().toLowerCase()

export function applyKit(session: Session, kit: Kit): Session {
  const have = new Set(session.plan.map((p) => key(p.text)))
  const added = kit.planItems
    .filter((text) => !have.has(key(text)))
    .map((text) => ({ id: crypto.randomUUID(), text, state: 'open' as const }))
  const topics = [...session.topics, ...kit.topics.filter((t) => !session.topics.includes(t))]
  return { ...session, plan: [...session.plan, ...added], topics }
}
