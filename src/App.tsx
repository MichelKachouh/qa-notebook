import { useMemo, useState } from 'react'
import { KitMenu } from './components/KitMenu'
import { Notes } from './components/Notes'
import { Plan } from './components/Plan'
import { ReportEditor } from './components/ReportEditor'
import { SessionList } from './components/SessionList'
import { ThemeToggle } from './components/ThemeToggle'
import { Suggestions } from './components/Suggestions'
import { loadContent } from './content/load'
import type { Kit, Suggestion } from './content/schema'
import { suggest } from './engine/match'
import { downloadText } from './state/download'
import { applyKit } from './state/kits'
import { createExample, createSession, exportSessions, importSessions, mergeImported, nextTitle } from './state/sessions'
import { loadSessions, saveSessions } from './state/storage'
import type { Session } from './state/types'

const { topics, kits } = loadContent()
const HINT_KEY = 'qa-notebook:hint-dismissed'

function hintAlreadyDismissed(): boolean {
  try {
    return localStorage.getItem(HINT_KEY) === '1'
  } catch {
    return false
  }
}

function initialState(): { sessions: Session[]; warning?: string; rescue?: string } {
  const loaded = loadSessions()
  return {
    sessions: loaded.sessions.length ? loaded.sessions : [createExample()],
    warning: loaded.warning,
    rescue: loaded.rescue,
  }
}

export default function App() {
  const [initial] = useState(initialState)
  const [sessions, setSessions] = useState(initial.sessions)
  const [currentId, setCurrentId] = useState(initial.sessions[0].id)
  const [warning, setWarning] = useState(initial.warning)
  const [hintGone, setHintGone] = useState(hintAlreadyDismissed)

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
  const waiting = !current.notes.trim() && forced.size === 0
  const matches = useMemo(
    () => (waiting ? [] : suggest(current.notes, topics, hidden, forced)),
    [waiting, current.notes, hidden, forced],
  )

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
    const fresh = createSession(nextTitle(sessions))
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
    commit(mergeImported(sessions, importSessions(json)))
  }

  function dismissHint() {
    setHintGone(true)
    try {
      localStorage.setItem(HINT_KEY, '1')
    } catch {
      // It will simply show again next time.
    }
  }

  function loadKit(kit: Kit) {
    update((s) => applyKit(s, kit))
  }

  return (
    <div className="app">
      <a className="skip" href="#notes">Skip to notes</a>
      <header className="top">
        <div>
          <h1>QA Notebook</h1>
          <p>Think out loud while you chase a bug. Nothing leaves your device.</p>
        </div>
        <ThemeToggle />
      </header>
      {!hintGone && (
        <div className="hint-banner">
          <p>
            <strong>First time here?</strong> This is an example so you can see how it works: ideas appear on the right, the ones
            you pick become your plan, and the report writes itself. Press + New bug when you are ready.
          </p>
          <button type="button" className="small" onClick={dismissHint}>Got it</button>
        </div>
      )}
      {warning && (
        <div className="warning" role="alert">
          <p>{warning}</p>
          {initial.rescue && (
            <button
              type="button"
              className="small"
              onClick={() => downloadText('qa-notebook-unreadable-data.txt', initial.rescue ?? '', 'text/plain')}
            >
              Download the unreadable data
            </button>
          )}
        </div>
      )}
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
        <main className="work">
          <div className="columns">
            <div className="stack">
              <Notes value={current.notes} onChange={(notes) => update((s) => ({ ...s, notes }))} />
              <KitMenu kits={kits} onLoad={loadKit} />
              <Plan items={current.plan} onChange={(plan) => update((s) => ({ ...s, plan }))} />
            </div>
            <Suggestions matches={matches} waiting={waiting} onChoose={choose} onDismiss={dismiss} />
          </div>
          <ReportEditor key={current.id} session={current} onChange={(report) => update((s) => ({ ...s, report }))} />
        </main>
      </div>
    </div>
  )
}
