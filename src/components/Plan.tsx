import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { PlanItem } from '../state/types'

interface Props {
  items: PlanItem[]
  onChange: (items: PlanItem[]) => void
}

export function Plan({ items, onChange }: Props) {
  const [draft, setDraft] = useState('')
  const root = useRef<HTMLElement>(null)
  const focusIndex = useRef<number | null>(null)

  // When an item is removed its button disappears; keep keyboard focus inside the plan.
  useEffect(() => {
    if (focusIndex.current === null) return
    const fields = root.current?.querySelectorAll<HTMLElement>('.plan-text')
    const target = fields?.[Math.min(focusIndex.current, (fields?.length ?? 0) - 1)] ?? root.current?.querySelector<HTMLElement>('#add-check')
    focusIndex.current = null
    target?.focus()
  })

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
    <section ref={root} className="panel plan" aria-label="My plan">
      <h2>My plan</h2>
      {items.length === 0 && <p className="hint">Nothing in your plan yet. Pick a suggestion on the right, or type your own check below.</p>}
      {items.length > 0 && (
        <p className="hint">Tick each check when you have done it. Mark the ones you ruled out, so they appear in your report.</p>
      )}
      <ul>
        {items.map((item, index) => (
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
              aria-label={`Check ${index + 1}: edit text`}
              value={item.text}
              onChange={(event) => patch(item.id, { text: event.target.value })}
            />
            <button
              type="button"
              className="small"
              aria-label={`Ruled out: ${item.text}`}
              aria-pressed={item.state === 'ruled-out'}
              onClick={() => patch(item.id, { state: item.state === 'ruled-out' ? 'open' : 'ruled-out' })}
            >
              Ruled out
            </button>
            <button
              type="button"
              className="small danger"
              aria-label={`Remove: ${item.text}`}
              onClick={() => {
                focusIndex.current = index
                onChange(items.filter((i) => i.id !== item.id))
              }}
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
