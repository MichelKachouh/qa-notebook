// @vitest-environment node
import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'

const read = (name: string) => readFileSync(new URL(`./${name}`, import.meta.url), 'utf8')

// A small CSV reader that understands quotes, commas and line breaks inside quotes.
function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"'
        i++
      } else if (ch === '"') quoted = false
      else cell += ch
    } else if (ch === '"') quoted = true
    else if (ch === ',') {
      row.push(cell)
      cell = ''
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++
      row.push(cell)
      rows.push(row)
      row = []
      cell = ''
    } else cell += ch
  }
  if (cell || row.length) {
    row.push(cell)
    rows.push(row)
  }
  return rows
}

describe('test-case sheet', () => {
  const rows = parseCsv(read('test-case-sheet.csv'))

  test('has exactly the expected columns', () => {
    expect(rows[0]).toEqual(['id', 'title', 'preconditions', 'steps', 'expected', 'actual', 'status', 'notes'])
  })

  test('has at least three example rows', () => {
    expect(rows.length - 1).toBeGreaterThanOrEqual(3)
  })

  test('every row has the same number of columns and no blank lines', () => {
    for (const row of rows) expect(row).toHaveLength(8)
    expect(rows.every((r) => r.some((c) => c.trim() !== ''))).toBe(true)
  })

  test('example ids are unique', () => {
    const ids = rows.slice(1).map((r) => r[0])
    expect(new Set(ids).size).toBe(ids.length)
  })

  test('the Markdown version lists the same columns', () => {
    const md = read('test-case-sheet.md')
    for (const column of rows[0]) expect(md.toLowerCase()).toContain(column)
  })
})

describe('release checklist', () => {
  const md = read('release-checklist.md')

  test('has before, during and after sections', () => {
    expect(md).toMatch(/^## Before the release$/m)
    expect(md).toMatch(/^## During the release$/m)
    expect(md).toMatch(/^## After the release$/m)
  })

  test('items are checkboxes written as questions', () => {
    const items = md.split('\n').filter((l) => l.startsWith('- [ ] '))
    expect(items.length).toBeGreaterThanOrEqual(15)
    for (const item of items) expect(item.trim().endsWith('?')).toBe(true)
  })

  test('the CSV version has the same items', () => {
    const rows = parseCsv(read('release-checklist.csv'))
    expect(rows[0]).toEqual(['phase', 'check', 'done', 'notes'])
    const items = md.split('\n').filter((l) => l.startsWith('- [ ] ')).length
    expect(rows.length - 1).toBe(items)
  })
})

describe('readme', () => {
  test('explains how to use the pack', () => {
    expect(read('README.md')).toMatch(/how to use/i)
  })
})
