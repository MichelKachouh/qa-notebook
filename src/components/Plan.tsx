import { useState, type FormEvent } from 'react'
import type { PlanItem } from '../state/types'

interface Props {
  items: PlanItem[]
  onChange: (items: PlanItem[]) => void
}

export function Plan({ items, onChange }: Props) {
  const [draft, setDraft] = useState('')

  const patch = (id: string, change: Partial<PlanItem>) =>
    onChange(items.map((item) => (item.id === id ? { ...item, ...change } : item)))

  function add(event: FormEvent) {
    event.preventDefault()
    const text = draft.trim()
    if (!text) return
    onChange([...items, { id: crypto.randomUUID(), text, state: 'open' }])
    setDraft('')
  }

  return (
    <section className="panel plan" aria-label="My plan">
      <h2>My plan</h2>
      {items.length === 0 && <p className="hint">Pick suggestions to build your plan, or add your own below.</p>}
      <ul>
        {items.map((item) => (
          <li key={item.id} className={`plan-item ${item.state}`}>
            <input
              type="checkbox"
              aria-label={`Done: ${item.text}`}
              checked={item.state === 'done'}
              onChange={(event) => patch(item.id, { state: event.target.checked ? 'done' : 'open' })}
            />
            <input
              className="plan-text"
              type="text"
              aria-label="Edit this check"
              value={item.text}
              onChange={(event) => patch(item.id, { text: event.target.value })}
            />
            <button
              type="button"
              className="small"
              aria-label={`Rule out: ${item.text}`}
              aria-pressed={item.state === 'ruled-out'}
              onClick={() => patch(item.id, { state: item.state === 'ruled-out' ? 'open' : 'ruled-out' })}
            >
              Ruled out
            </button>
            <button
              type="button"
              className="small danger"
              aria-label={`Remove: ${item.text}`}
              onClick={() => onChange(items.filter((i) => i.id !== item.id))}
            >
              &times;
            </button>
          </li>
        ))}
      </ul>
      <form className="add" onSubmit={add}>
        <label htmlFor="add-check">Add your own check</label>
        <div className="row">
          <input id="add-check" type="text" value={draft} onChange={(event) => setDraft(event.target.value)} />
          <button type="submit" className="small primary">Add</button>
        </div>
      </form>
    </section>
  )
}
