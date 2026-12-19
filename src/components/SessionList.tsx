import { useState, type ChangeEvent } from 'react'
import type { Session } from '../state/types'

interface Props {
  sessions: Session[]
  currentId: string
  onSelect: (id: string) => void
  onCreate: () => void
  onRename: (id: string, title: string) => void
  onDelete: (id: string) => void
  onExport: () => void
  onImport: (json: string) => void
}

export function SessionList({ sessions, currentId, onSelect, onCreate, onRename, onDelete, onExport, onImport }: Props) {
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState<string>()
  const current = sessions.find((s) => s.id === currentId) ?? sessions[0]

  async function pickFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target
    const file = input.files?.[0]
    if (!file) return
    try {
      onImport(await file.text())
      setError(undefined)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'That file could not be imported.')
    }
    input.value = ''
  }

  return (
    <aside className="panel sessions" aria-label="My bugs">
      <div className="sessions-head">
        <h2>My bugs</h2>
        <div className="backup">
          <button type="button" className="small" onClick={onExport}>Export backup</button>
          <label className="small file">
            Import backup
            <input type="file" accept="application/json,.json" onChange={pickFile} />
          </label>
        </div>
      </div>
      {error && <p className="warning" role="alert">{error}</p>}
      <p className="hint">One tab per bug. Everything is saved in this browser only, so use Export backup to keep a copy.</p>
      <div className="tabs">
      <ul>
        {sessions.map((s) => (
          <li key={s.id}>
            <button
              type="button"
              className={s.id === current.id ? 'session current' : 'session'}
              aria-current={s.id === current.id ? 'true' : undefined}
              onClick={() => {
                setConfirming(false)
                onSelect(s.id)
              }}
            >
              {s.title || 'Untitled bug'}
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className="small primary" onClick={onCreate}>+ New bug</button>
      </div>

      <div className="current-actions">
        <label htmlFor="bug-name">Rename this bug</label>
        <input id="bug-name" type="text" value={current.title} onChange={(event) => onRename(current.id, event.target.value)} />
        {confirming ? (
          <div className="row">
            <button type="button" className="small danger" onClick={() => { setConfirming(false); onDelete(current.id) }}>
              Yes, delete it
            </button>
            <button type="button" className="small" onClick={() => setConfirming(false)}>Keep it</button>
          </div>
        ) : (
          <button type="button" className="small" onClick={() => setConfirming(true)}>Delete this bug</button>
        )}
      </div>
    </aside>
  )
}
