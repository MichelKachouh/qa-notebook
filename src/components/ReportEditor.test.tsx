import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, test } from 'vitest'
import { createSession } from '../state/sessions'
import type { Session } from '../state/types'
import { ReportEditor } from './ReportEditor'

function Harness({ initial }: { initial: Session }) {
  const [session, setSession] = useState(initial)
  return <ReportEditor session={session} onChange={(report) => setSession({ ...session, report })} />
}

const withNotes = (): Session => ({ ...createSession('Double discount'), notes: 'Discount applied twice' })
const editor = () => screen.getByLabelText(/bug report draft/i) as HTMLTextAreaElement

describe('ReportEditor starts filled in', () => {
  test('before you touch anything the draft already follows your notes', () => {
    render(<Harness initial={withNotes()} />)
    expect(editor().value).toContain('# Double discount')
    expect(editor().value).toContain('Discount applied twice')
  })

  test('typing in the draft keeps your edit and stops following the notes', async () => {
    const user = userEvent.setup()
    render(<Harness initial={withNotes()} />)
    await user.type(editor(), ' extra')
    expect(editor().value.endsWith(' extra')).toBe(true)
    expect(editor().value).toContain('# Double discount')
  })
})

describe('ReportEditor', () => {
  test('Build from notes fills the editor with the built report', async () => {
    render(<Harness initial={withNotes()} />)
    await userEvent.click(screen.getByRole('button', { name: /build from notes/i }))
    expect(editor().value).toContain('# Double discount')
    expect(editor().value).toContain('Discount applied twice')
  })

  test('edits are kept in the session', async () => {
    const user = userEvent.setup()
    render(<Harness initial={{ ...withNotes(), report: 'hello' }} />)
    await user.type(editor(), ' world')
    expect(editor().value).toBe('hello world')
  })

  test('building again does not wipe edits until you confirm', async () => {
    const user = userEvent.setup()
    render(<Harness initial={{ ...withNotes(), report: 'my careful edits' }} />)
    await user.click(screen.getByRole('button', { name: /build from notes/i }))
    expect(editor().value).toBe('my careful edits')
    await user.click(screen.getByRole('button', { name: /yes, replace my edits/i }))
    expect(editor().value).toContain('# Double discount')
  })

  test('the preview shows script text as text and creates no script element', () => {
    const { container } = render(<Harness initial={{ ...withNotes(), report: '<script>alert(1)</script>\n\n<img src=x onerror=alert(1)>' }} />)
    expect(container.querySelector('script')).toBeNull()
    expect(container.querySelector('img')).toBeNull()
  })

  test('the preview renders Markdown headings', () => {
    render(<Harness initial={{ ...withNotes(), report: '## Summary' }} />)
    expect(screen.getByRole('heading', { name: 'Summary' })).toBeTruthy()
  })

  test('Copy as Markdown copies the raw edited text', async () => {
    const user = userEvent.setup()
    render(<Harness initial={{ ...withNotes(), report: '## Hi <b>there</b>' }} />)
    await user.click(screen.getByRole('button', { name: /copy as markdown/i }))
    expect(await navigator.clipboard.readText()).toBe('## Hi <b>there</b>')
  })

  test('Copy as plain text copies without Markdown markers', async () => {
    const user = userEvent.setup()
    render(<Harness initial={{ ...withNotes(), report: '## Hi\n**Expected:** x' }} />)
    await user.click(screen.getByRole('button', { name: /copy as plain text/i }))
    expect(await navigator.clipboard.readText()).toBe('Hi\nExpected: x')
  })
})
