import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import type { Kit } from '../content/schema'
import { KitMenu } from './KitMenu'

const kits: Kit[] = [
  { id: 'a', title: 'Checkout flow', topics: [], planItems: ['x?'] },
  { id: 'b', title: 'Login flow', topics: [], planItems: ['y?'] },
]

test('choosing a kit and pressing Load calls onLoad with that kit', async () => {
  const onLoad = vi.fn()
  render(<KitMenu kits={kits} onLoad={onLoad} />)
  await userEvent.selectOptions(screen.getByLabelText(/starter kit/i), 'b')
  await userEvent.click(screen.getByRole('button', { name: /load kit/i }))
  expect(onLoad).toHaveBeenCalledWith(kits[1])
})

test('Load is disabled until a kit is chosen', () => {
  render(<KitMenu kits={kits} onLoad={() => {}} />)
  expect((screen.getByRole('button', { name: /load kit/i }) as HTMLButtonElement).disabled).toBe(true)
})
