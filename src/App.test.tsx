import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test } from 'vitest'
import App from './App'

const notesBox = () => screen.getByLabelText(/what did you find/i)

describe('notes and suggestions', () => {
  test('shows general suggestions straight away, before anything is typed', () => {
    render(<App />)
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
    const text = /^does the same bug happen on the other screens/i
    await userEvent.click(screen.getByRole('button', { name: text }))
    expect(screen.queryByRole('button', { name: text })).toBeNull()
  })

  test('a chosen suggestion lands in the plan', async () => {
    render(<App />)
    await userEvent.click(screen.getByRole('button', { name: /^does the same bug happen on the other screens/i }))
    expect(screen.getByDisplayValue(/does the same bug happen on the other screens/i)).toBeTruthy()
  })

  test('dismissing a suggestion hides it', async () => {
    render(<App />)
    const text = /^does the same bug happen on the other screens/i
    const item = screen.getByRole('button', { name: text }).closest('li')!
    await userEvent.click(item.querySelector('button[aria-label^="Dismiss"]')!)
    expect(screen.queryByRole('button', { name: text })).toBeNull()
  })

  test('suggestions are grouped under plain headings', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: /same bug, other places/i })).toBeTruthy()
    expect(screen.getByRole('heading', { name: /change one thing/i })).toBeTruthy()
  })

  test('whitespace-only notes do not crash', async () => {
    render(<App />)
    await userEvent.type(notesBox(), '   ')
    expect(screen.getByText(/does the same bug happen on the other screens/i)).toBeTruthy()
  })
})
