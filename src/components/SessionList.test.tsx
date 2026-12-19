import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test, vi } from 'vitest'
import { createSession } from '../state/sessions'
import { SessionList } from './SessionList'

const a = createSession('Bug A')
const b = createSession('Bug B')

function setup(overrides: Partial<Parameters<typeof SessionList>[0]> = {}) {
  const props = {
    sessions: [a, b],
    currentId: a.id,
    onSelect: vi.fn(),
    onCreate: vi.fn(),
    onRename: vi.fn(),
    onDelete: vi.fn(),
    onExport: vi.fn(),
    onImport: vi.fn(),
    ...overrides,
  }
  render(<SessionList {...props} />)
  return props
}

describe('SessionList', () => {
  test('lists sessions and selects one', async () => {
    const props = setup()
    await userEvent.click(screen.getByRole('button', { name: 'Bug B' }))
    expect(props.onSelect).toHaveBeenCalledWith(b.id)
  })

  test('creates a new session', async () => {
    const props = setup()
    await userEvent.click(screen.getByRole('button', { name: /new bug/i }))
    expect(props.onCreate).toHaveBeenCalled()
  })

  test('renames the current session', async () => {
    const props = setup()
    const field = screen.getByLabelText(/name of this bug/i)
    await userEvent.type(field, '!')
    expect(props.onRename).toHaveBeenLastCalledWith(a.id, 'Bug A!')
  })

  test('deleting needs a second confirming click', async () => {
    const props = setup()
    await userEvent.click(screen.getByRole('button', { name: /^delete this bug/i }))
    expect(props.onDelete).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole('button', { name: /yes, delete/i }))
    expect(props.onDelete).toHaveBeenCalledWith(a.id)
  })

  test('export calls onExport', async () => {
    const props = setup()
    await userEvent.click(screen.getByRole('button', { name: /export backup/i }))
    expect(props.onExport).toHaveBeenCalled()
  })

  test('importing a bad file shows the error and changes nothing', async () => {
    const onImport = vi.fn(() => {
      throw new Error('That file is not a QA Notebook backup.')
    })
    setup({ onImport })
    const file = new File(['nope'], 'x.json', { type: 'application/json' })
    await userEvent.upload(screen.getByLabelText(/import backup/i), file)
    expect(await screen.findByRole('alert')).toBeTruthy()
    expect(screen.getByRole('alert').textContent).toMatch(/not a QA Notebook backup/i)
  })

  test('a good file is passed to onImport as text', async () => {
    const onImport = vi.fn()
    setup({ onImport })
    await userEvent.upload(screen.getByLabelText(/import backup/i), new File(['{"a":1}'], 'x.json'))
    await vi.waitFor(() => expect(onImport).toHaveBeenCalledWith('{"a":1}'))
  })
})
