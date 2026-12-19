import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, test } from 'vitest'
import type { PlanItem } from '../state/types'
import { Plan } from './Plan'

function Harness({ initial }: { initial: PlanItem[] }) {
  const [items, setItems] = useState(initial)
  return <Plan items={items} onChange={setItems} />
}

const two: PlanItem[] = [
  { id: 'a', text: 'Split in 3', state: 'open' },
  { id: 'b', text: 'Check receipt', state: 'open' },
]

describe('Plan accessibility', () => {
  test('the Ruled out button name contains its visible text', () => {
    render(<Harness initial={two} />)
    expect(screen.getByRole('button', { name: /^ruled out: split in 3/i }).textContent).toMatch(/ruled out/i)
  })

  test('each text field has its own distinct accessible name', () => {
    render(<Harness initial={two} />)
    const names = screen.getAllByRole('textbox', { name: /^check \d/i }).map((e) => e.getAttribute('aria-label'))
    expect(new Set(names).size).toBe(2)
  })

  test('after removing an item, focus moves to a remaining item, not the top of the page', async () => {
    render(<Harness initial={two} />)
    await userEvent.click(screen.getByRole('button', { name: /remove: split in 3/i }))
    expect(document.activeElement).not.toBe(document.body)
  })
})

describe('Plan', () => {
  test('shows an empty message when there are no items', () => {
    render(<Harness initial={[]} />)
    expect(screen.getByText(/pick suggestions to build your plan/i)).toBeTruthy()
  })

  test('ticking an item marks it done', async () => {
    render(<Harness initial={two} />)
    const box = screen.getByRole('checkbox', { name: /done: split in 3/i }) as HTMLInputElement
    await userEvent.click(box)
    expect(box.checked).toBe(true)
  })

  test('ruling an item out toggles it and can be undone', async () => {
    render(<Harness initial={two} />)
    const rule = screen.getByRole('button', { name: /ruled out: split in 3/i })
    await userEvent.click(rule)
    expect(rule.getAttribute('aria-pressed')).toBe('true')
    await userEvent.click(rule)
    expect(rule.getAttribute('aria-pressed')).toBe('false')
  })

  test('an item can be edited', async () => {
    render(<Harness initial={two} />)
    const field = screen.getByDisplayValue('Split in 3')
    await userEvent.clear(field)
    await userEvent.type(field, 'Split in 5')
    expect(screen.getByDisplayValue('Split in 5')).toBeTruthy()
  })

  test('an item can be removed', async () => {
    render(<Harness initial={two} />)
    await userEvent.click(screen.getByRole('button', { name: /remove: split in 3/i }))
    expect(screen.queryByDisplayValue('Split in 3')).toBeNull()
    expect(screen.getByDisplayValue('Check receipt')).toBeTruthy()
  })

  test('typing a new check and pressing Enter adds it', async () => {
    render(<Harness initial={[]} />)
    await userEvent.type(screen.getByLabelText(/add your own check/i), 'Try on mobile{Enter}')
    expect(screen.getByDisplayValue('Try on mobile')).toBeTruthy()
  })

  test('a blank new check is ignored', async () => {
    render(<Harness initial={[]} />)
    await userEvent.type(screen.getByLabelText(/add your own check/i), '   {Enter}')
    expect(screen.getByText(/pick suggestions to build your plan/i)).toBeTruthy()
  })
})
