import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { computeAccessibleName } from 'dom-accessibility-api'
import { beforeEach, describe, expect, test } from 'vitest'
import App from './App'

beforeEach(() => {
  delete document.documentElement.dataset.theme
})

describe('accessibility', () => {
  test('every button and form field has an accessible name', async () => {
    const user = userEvent.setup()
    const { container } = render(<App />)
    await user.type(screen.getByLabelText(/what did you find/i), 'login fails')
    await user.click(screen.getByRole('button', { name: /^does the same bug happen on the other screens/i }))
    await user.selectOptions(screen.getByLabelText(/starter kit/i), 'login-flow')
    await user.click(screen.getByRole('button', { name: /load kit/i }))
    const controls = [...container.querySelectorAll('button, input, textarea, select')]
    expect(controls.length).toBeGreaterThan(10)
    for (const el of controls) expect(computeAccessibleName(el).trim(), el.outerHTML.slice(0, 80)).not.toBe('')
  })

  test('the page has one main landmark and one h1', () => {
    render(<App />)
    expect(screen.getAllByRole('main')).toHaveLength(1)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
  })

  test('the whole flow works with the keyboard alone', async () => {
    const user = userEvent.setup()
    render(<App />)
    const notes = screen.getByLabelText(/what did you find/i)
    for (let i = 0; i < 20 && document.activeElement !== notes; i++) await user.tab()
    expect(document.activeElement).toBe(notes)
    await user.keyboard('login is broken')
    const target = /^does the same bug happen on the other screens/i
    let guard = 0
    while (guard++ < 40) {
      await user.tab()
      const el = document.activeElement
      if (el && el.tagName === 'BUTTON' && target.test(computeAccessibleName(el))) break
    }
    await user.keyboard('{Enter}')
    expect(screen.getByDisplayValue(/does the same bug happen on the other screens/i)).toBeTruthy()
  })

  test('there is a skip link to the notes', () => {
    render(<App />)
    expect(screen.getByRole('link', { name: /skip to notes/i }).getAttribute('href')).toBe('#notes')
  })
})

describe('theme and first-open hint', () => {
  test('the theme toggle switches between dark and light and remembers it', async () => {
    const user = userEvent.setup()
    const first = render(<App />)
    await user.click(screen.getByRole('button', { name: /dark theme/i }))
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(localStorage.getItem('qa-notebook:theme')).toBe('dark')
    first.unmount()
    render(<App />)
    expect(document.documentElement.dataset.theme).toBe('dark')
    await user.click(screen.getByRole('button', { name: /light theme/i }))
    expect(document.documentElement.dataset.theme).toBe('light')
  })

  test('the first-open hint shows once and stays dismissed', async () => {
    const user = userEvent.setup()
    const first = render(<App />)
    expect(screen.getByText(/first time here/i)).toBeTruthy()
    await user.click(screen.getByRole('button', { name: /got it/i }))
    expect(screen.queryByText(/first time here/i)).toBeNull()
    first.unmount()
    render(<App />)
    expect(screen.queryByText(/first time here/i)).toBeNull()
  })
})
