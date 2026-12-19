import { useState } from 'react'
import type { Kit } from '../content/schema'

interface Props {
  kits: Kit[]
  onLoad: (kit: Kit) => void
}

export function KitMenu({ kits, onLoad }: Props) {
  const [chosen, setChosen] = useState('')
  const kit = kits.find((k) => k.id === chosen)
  return (
    <div className="kit-menu">
      <label htmlFor="kit">Starter kit <span className="optional">(optional: fills your plan with a ready-made checklist)</span></label>
      <div className="row">
        <select id="kit" value={chosen} onChange={(event) => setChosen(event.target.value)}>
          <option value="">Choose a kit&hellip;</option>
          {kits.map((k) => (
            <option key={k.id} value={k.id}>{k.title}</option>
          ))}
        </select>
        <button type="button" className="small primary" disabled={!kit} onClick={() => kit && onLoad(kit)}>
          Load kit
        </button>
      </div>
    </div>
  )
}
