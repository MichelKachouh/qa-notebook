import { describe, expect, test } from 'vitest'
import { createSession } from '../state/sessions'
import type { Session } from '../state/types'
import { buildReport } from './build'

const base = (): Session => createSession('Discount applied twice')

describe('buildReport', () => {
  test('an empty session still has every heading and a placeholder', () => {
    const report = buildReport(createSession(''))
    expect(report).toContain('# Untitled bug')
    for (const h of ['Summary', 'Steps to reproduce', 'Expected vs actual', 'What I tried', 'Ruled out', 'Notes']) {
      expect(report).toContain(`## ${h}`)
    }
  })

  test('uses the session title as the heading', () => {
    expect(buildReport(base())).toContain('# Discount applied twice')
  })

  test('puts done items under What I tried and ruled-out items under Ruled out', () => {
    const s = base()
    s.plan = [
      { id: '1', text: 'Split in 3', state: 'done' },
      { id: '2', text: 'Other coupon', state: 'ruled-out' },
      { id: '3', text: 'Check receipt', state: 'open' },
    ]
    const report = buildReport(s)
    const tried = report.split('## What I tried')[1].split('## Ruled out')[0]
    const ruled = report.split('## Ruled out')[1].split('## Notes')[0]
    expect(tried).toContain('- Split in 3')
    expect(tried).not.toContain('Other coupon')
    expect(ruled).toContain('- Other coupon')
    expect(report).not.toContain('Check receipt')
  })

  test('uses the first line of the notes as the summary and keeps all notes', () => {
    const s = base()
    s.notes = 'Discount applied twice when I split the bill\nonly with 3 people'
    const report = buildReport(s)
    expect(report.split('## Summary')[1].split('##')[0]).toContain('Discount applied twice when I split the bill')
    expect(report.split('## Notes')[1]).toContain('only with 3 people')
  })

  test('copies Markdown and HTML in notes verbatim', () => {
    const s = base()
    s.notes = '<b>bold</b>\n# not a real heading'
    const report = buildReport(s)
    expect(report).toContain('<b>bold</b>')
    expect(report).toContain('# not a real heading')
  })
})
