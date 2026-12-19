import { useMemo, useState } from 'react'
import { Notes } from './components/Notes'
import { Plan } from './components/Plan'
import { Suggestions } from './components/Suggestions'
import { loadContent } from './content/load'
import type { Suggestion } from './content/schema'
import { suggest } from './engine/match'
import { createSession } from './state/sessions'
import { loadSessions, saveSessions } from './state/storage'
import type { Session } from './state/types'

const { topics } = loadContent()

function initialState(): { sessions: Session[]; warning?: string } {
  const loaded = loadSessions()
  return { sessions: loaded.sessions.length ? loaded.sessions : [createSession('New bug')], warning: loaded.warning }
}

export default function App() {
  const [initial] = useState(initialState)
  const [sessions, setSessions] = useState(initial.sessions)
  const [currentId] = useState(initial.sessions[0].id)
  const [warning, setWarning] = useState(initial.warning)

  const current = sessions.find((s) => s.id === currentId) ?? sessions[0]

  function update(patch: (s: Session) => Session) {
    const next = sessions.map((s) => (s.id === current.id ? { ...patch(s), updatedAt: Date.now() } : s))
    setSessions(next)
    const result = saveSessions(next)
    setWarning(result.ok ? initial.warning : result.warning)
  }

  const hidden = useMemo(() => new Set(current.hidden), [current.hidden])
  const matches = useMemo(() => suggest(current.notes, topics, hidden), [current.notes, hidden])

  function choose(suggestion: Suggestion) {
    update((s) => ({
      ...s,
      hidden: [...s.hidden, suggestion.id],
      plan: [...s.plan, { id: crypto.randomUUID(), text: suggestion.text, state: 'open' }],
    }))
  }

  function dismiss(suggestion: Suggestion) {
    update((s) => ({ ...s, hidden: [...s.hidden, suggestion.id] }))
  }

  return (
    <div className="app">
      <header className="top">
        <h1>QA Notebook</h1>
        <p>Think out loud while you chase a bug. Nothing leaves your device.</p>
      </header>
      {warning && <p className="warning" role="alert">{warning}</p>}
      <main className="columns">
        <Notes value={current.notes} onChange={(notes) => update((s) => ({ ...s, notes }))} />
        <Suggestions matches={matches} onChoose={choose} onDismiss={dismiss} />
      </main>
      <Plan items={current.plan} onChange={(plan) => update((s) => ({ ...s, plan }))} />
    </div>
  )
}
