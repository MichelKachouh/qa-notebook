import { useState } from 'react'
import Markdown from 'react-markdown'
import { buildReport } from '../report/build'
import { toPlainText } from '../report/plain'
import type { Session } from '../state/types'

interface Props {
  session: Session
  onChange: (report: string) => void
}

export function ReportEditor({ session, onChange }: Props) {
  const [confirming, setConfirming] = useState(false)
  const [status, setStatus] = useState('')
  // Until you edit it, the draft simply follows your notes and plan.
  const draft = session.report || buildReport(session)

  function build() {
    if (session.report.trim() && !confirming) {
      setConfirming(true)
      return
    }
    setConfirming(false)
    onChange(buildReport(session))
  }

  async function copy(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text)
      setStatus(`Copied as ${label}.`)
    } catch {
      setStatus('Your browser blocked copying. Select the text in the box and copy it yourself.')
    }
  }

  return (
    <section className="panel report" aria-label="Bug report">
      <h2>Bug report</h2>
      <div className="row actions">
        {confirming ? (
          <>
            <button type="button" className="small danger" onClick={build}>Yes, replace my edits</button>
            <button type="button" className="small" onClick={() => setConfirming(false)}>Keep my edits</button>
          </>
        ) : (
          <button type="button" className="small primary" onClick={build}>Build from notes</button>
        )}
        <button type="button" className="small" onClick={() => copy(draft, 'Markdown')}>Copy as Markdown</button>
        <button type="button" className="small" onClick={() => copy(toPlainText(draft), 'plain text')}>Copy as plain text</button>
      </div>
      <p className="hint" role="status">{status || 'Edit the draft freely. The preview updates as you type.'}</p>
      <div className="report-grid">
        <div>
          <label htmlFor="report">Bug report draft</label>
          <textarea id="report" rows={16} value={draft} onChange={(event) => onChange(event.target.value)} />
        </div>
        <div className="preview" aria-label="Preview">
          {/* The page already has its own h1, so report headings sit one level lower. */}
          <Markdown components={{ h1: 'h3', h2: 'h4' }}>{draft}</Markdown>
        </div>
      </div>
    </section>
  )
}
