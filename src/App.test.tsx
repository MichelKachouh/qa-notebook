import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test } from 'vitest'
import App from './App'
import { STORAGE_KEY } from './state/storage'

const notesBox = () => screen.getByLabelText(/what did you find/i)

describe('notes and suggestions', () => {
  test('shows general suggestions as soon as you type something', async () => {
    render(<App />)
    await userEvent.type(notesBox(), 'something broke')
    expect(screen.getByText(/does the same bug happen on the other screens/i)).toBeTruthy()
  })

  test('typing a trigger word shows that topic suggestions', async () => {
    render(<App />)
    expect(screen.queryByText(/wrong password, a wrong email/i)).toBeNull()
    await userEvent.type(notesBox(), 'login is broken')
    expect(await screen.findByText(/wrong password, a wrong email/i)).toBeTruthy()
  })

  test('clicking a suggestion chooses it and it stops appearing', async () => {
    render(<App />)
    await userEvent.type(notesBox(), 'something broke')
    const text = /^does the same bug happen on the other screens/i
    await userEvent.click(screen.getByRole('button', { name: text }))
    expect(screen.queryByRole('button', { name: text })).toBeNull()
  })

  test('a chosen suggestion lands in the plan', async () => {
    render(<App />)
    await userEvent.type(notesBox(), 'something broke')
    await userEvent.click(screen.getByRole('button', { name: /^does the same bug happen on the other screens/i }))
    expect(screen.getByDisplayValue(/does the same bug happen on the other screens/i)).toBeTruthy()
  })

  test('dismissing a suggestion hides it', async () => {
    render(<App />)
    await userEvent.type(notesBox(), 'something broke')
    const text = /^does the same bug happen on the other screens/i
    const item = screen.getByRole('button', { name: text }).closest('li')!
    await userEvent.click(item.querySelector('button[aria-label^="Dismiss"]')!)
    expect(screen.queryByRole('button', { name: text })).toBeNull()
  })

  test('suggestions are grouped under plain headings', async () => {
    render(<App />)
    await userEvent.type(notesBox(), 'something broke')
    expect(screen.getByRole('heading', { name: /same bug, other places/i })).toBeTruthy()
    expect(screen.getByRole('heading', { name: /change one thing/i })).toBeTruthy()
  })

  test('whitespace-only notes do not crash and suggest nothing yet', async () => {
    render(<App />)
    await userEvent.click(screen.getByRole('button', { name: /^\+ new bug/i }))
    await userEvent.type(notesBox(), '   ')
    expect(screen.getByText(/start typing/i)).toBeTruthy()
  })
})

describe('sessions and kits in the app', () => {
  test('a storage warning from unreadable saved data is shown', () => {
    localStorage.setItem(STORAGE_KEY, '{broken')
    render(<App />)
    expect(screen.getByRole('alert').textContent).toMatch(/could not be read/i)
  })

  test('loading a starter kit fills the plan and adds that topic suggestions', async () => {
    render(<App />)
    await userEvent.selectOptions(screen.getByLabelText(/starter kit/i), 'login-flow')
    await userEvent.click(screen.getByRole('button', { name: /load kit/i }))
    expect(screen.getByDisplayValue(/what happens with a wrong password, a wrong email, and an empty form/i)).toBeTruthy()
    expect(screen.getByText(/does logout really end the session|wrong password, a wrong email, and both wrong together/i)).toBeTruthy()
  })

  test('a new bug starts with empty notes and keeps the old one in the list', async () => {
    render(<App />)
    await userEvent.type(screen.getByLabelText(/what did you find/i), 'first bug')
    await userEvent.click(screen.getByRole('button', { name: /^\+ new bug/i }))
    expect((screen.getByLabelText(/what did you find/i) as HTMLTextAreaElement).value).toBe('')
    expect(screen.getAllByRole('button', { name: /new bug/i }).length).toBeGreaterThanOrEqual(2)
  })

  test('the replace-my-edits prompt does not follow you to another bug', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.type(screen.getByLabelText(/what did you find/i), 'bug one')
    await user.click(screen.getByRole('button', { name: /build from notes/i }))
    await user.click(screen.getByRole('button', { name: /build from notes/i }))
    expect(screen.getByRole('button', { name: /yes, replace my edits/i })).toBeTruthy()
    await user.click(screen.getByRole('button', { name: /^\+ new bug/i }))
    expect(screen.queryByRole('button', { name: /yes, replace my edits/i })).toBeNull()
  })

  test('choosing a suggestion keeps keyboard focus inside the suggestions', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.type(screen.getByLabelText(/what did you find/i), 'login fails')
    await user.click(screen.getByRole('button', { name: /^does the same bug happen on the other screens/i }))
    expect(document.activeElement?.closest('[aria-label="Suggestions"]')).toBeTruthy()
  })

  test('unreadable saved data can be downloaded from the warning', () => {
    localStorage.setItem(STORAGE_KEY, '{broken')
    render(<App />)
    expect(screen.getByRole('button', { name: /download the unreadable data/i })).toBeTruthy()
  })

  test('nothing is suggested until you write something', async () => {
    render(<App />)
    await userEvent.click(screen.getByRole('button', { name: /^\+ new bug/i }))
    expect(screen.queryAllByRole('button', { name: /^\+/ }).filter((b) => b.className.includes('pick'))).toHaveLength(0)
    expect(screen.getByText(/start typing/i)).toBeTruthy()
  })

  test('suggestions appear once you type', async () => {
    render(<App />)
    await userEvent.type(screen.getByLabelText(/what did you find/i), 'login fails')
    expect(document.querySelectorAll('.pick').length).toBeGreaterThan(0)
  })

  test('a second new bug gets its own name', async () => {
    render(<App />)
    await userEvent.click(screen.getByRole('button', { name: /^\+ new bug/i }))
    await userEvent.click(screen.getByRole('button', { name: /^\+ new bug/i }))
    expect(screen.getByRole('button', { name: /^new bug 2$/i })).toBeTruthy()
  })

  test('the first visit opens an example bug so you can see how it works', () => {
    render(<App />)
    expect((screen.getByLabelText(/what did you find/i) as HTMLTextAreaElement).value).toMatch(/discount is applied twice/i)
    expect(screen.getByRole('button', { name: /^example: double discount$/i })).toBeTruthy()
    expect(document.querySelectorAll('.pick').length).toBeGreaterThan(0)
  })

  test('each suggestion says why it matters', async () => {
    render(<App />)
    await userEvent.click(screen.getByRole('button', { name: /^\+ new bug/i }))
    await userEvent.type(screen.getByLabelText(/what did you find/i), 'something broke')
    expect(screen.getByText(/same mistake is often copied/i)).toBeTruthy()
  })

  test('every panel has a plain hint on what to do', async () => {
    render(<App />)
    expect(screen.getByText(/one tab per bug/i)).toBeTruthy()
    expect(screen.getByText(/click a suggestion to add it to your plan/i)).toBeTruthy()
    await userEvent.click(screen.getByRole('button', { name: /^\+ new bug/i }))
    expect(screen.getByText(/nothing in your plan yet/i)).toBeTruthy()
  })

  test('each suggestion group shows how many queries it holds', async () => {
    render(<App />)
    await userEvent.click(screen.getByRole('button', { name: /^\+ new bug/i }))
    await userEvent.type(screen.getByLabelText(/what did you find/i), 'login fails')
    const heading = screen.getByRole('heading', { name: /same bug, other places/i })
    const shown = heading.parentElement!.querySelectorAll('.pick').length
    expect(heading.textContent).toMatch(new RegExp(`${shown}$`))
    expect(shown).toBeGreaterThan(0)
  })

  test('a suggestion carries a query mark that is hidden from screen readers', async () => {
    render(<App />)
    await userEvent.type(screen.getByLabelText(/what did you find/i), 'login fails')
    const mark = document.querySelector('.pick .query')
    expect(mark?.getAttribute('aria-hidden')).toBe('true')
  })
})
