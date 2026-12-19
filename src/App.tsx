import { useMemo, useState } from 'react'
import { KitMenu } from './components/KitMenu'
import { Notes } from './components/Notes'
import { Plan } from './components/Plan'
import { ReportEditor } from './components/ReportEditor'
import { SessionList } from './components/SessionList'
import { Suggestions } from './components/Suggestions'
import { loadContent } from './content/load'
import type { Kit, Suggestion } from './content/schema'
import { suggest } from './engine/match'
import { downloadText } from './state/download'
import { applyKit } from './state/kits'
import { createSession, exportSessions, importSessions } from './state/sessions'
import { loadSessions, saveSessions } from './state/storage'
import type { Session } from './state/types'

const { topics, kits } = loadContent()

function initialState(): { sessions: Session[]; warning?: string } {
  const loaded = loadSessions()
  return { sessions: loaded.sessions.length ? loaded.sessions : [createSession('New bug')], warning: loaded.warning }
}

export default function App() {
  const [initial] = useState(initialState)
  const [sessions, setSessions] = useState(initial.sessions)
  const [currentId, setCurrentId] = useState(initial.sessions[0].id)
  const [warning, setWarning] = useState(initial.warning)

  const current = sessions.find((s) => s.id === currentId) ?? sessions[0]

  function commit(next: Session[]) {
    setSessions(next)
    const result = saveSessions(next)
    setWarning(result.ok ? initial.warning : result.warning)
  }

  function update(patch: (s: Session) => Session) {
    commit(sessions.map((s) => (s.id === current.id ? { ...patch(s), updatedAt: Date.now() } : s)))
  }

  const hidden = useMemo(() => new Set(current.hidden), [current.hidden])
  const forced = useMemo(() => new Set(current.topics), [current.topics])
  const matches = useMemo(() => suggest(current.notes, topics, hidden, forced), [current.notes, hidden, forced])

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

  function create() {
    const fresh = createSession('New bug')
    commit([fresh, ...sessions])
    setCurrentId(fresh.id)
  }

  function remove(id: string) {
    const rest = sessions.filter((s) => s.id !== id)
    const next = rest.length ? rest : [createSession('New bug')]
    commit(next)
    setCurrentId(next[0].id)
  }

  function importBackup(json: string) {
    const incoming = importSessions(json)
    const incomingIds = new Set(incoming.map((s) => s.id))
    commit([...incoming, ...sessions.filter((s) => !incomingIds.has(s.id))])
  }

  function loadKit(kit: Kit) {
    update((s) => applyKit(s, kit))
  }

  return (
    <div className="app">
      <header className="top">
        <h1>QA Notebook</h1>
        <p>Think out loud while you chase a bug. Nothing leaves your device.</p>
      </header>
      {warning && <p className="warning" role="alert">{warning}</p>}
      <div className="layout">
        <SessionList
          sessions={sessions}
          currentId={current.id}
          onSelect={setCurrentId}
          onCreate={create}
          onRename={(id, title) => commit(sessions.map((s) => (s.id === id ? { ...s, title, updatedAt: Date.now() } : s)))}
          onDelete={remove}
          onExport={() => downloadText(`qa-notebook-backup-${new Date().toISOString().slice(0, 10)}.json`, exportSessions(sessions))}
          onImport={importBackup}
        />
        <div className="work">
          <main className="columns">
            <Notes value={current.notes} onChange={(notes) => update((s) => ({ ...s, notes }))} />
            <Suggestions matches={matches} onChoose={choose} onDismiss={dismiss} />
          </main>
          <KitMenu kits={kits} onLoad={loadKit} />
          <Plan items={current.plan} onChange={(plan) => update((s) => ({ ...s, plan }))} />
          <ReportEditor session={current} onChange={(report) => update((s) => ({ ...s, report }))} />
        </div>
      </div>
    </div>
  )
}
