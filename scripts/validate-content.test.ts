import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, test } from 'vitest'
import { validateContent } from './validate-content'

const topic = (id: string, suggestionId = `${id}-1`) =>
  `id: ${id}\ntitle: T\ntriggers: [${id}]\nsuggestions:\n  - id: ${suggestionId}\n    group: same-bug\n    text: A question?\n`
const kit = (topics: string) => `id: k\ntitle: K\ntopics: [${topics}]\nplanItems: [Check?]\n`

let root = ''
function makeRoot(files: Record<string, string>): string {
  root = mkdtempSync(join(tmpdir(), 'qa-content-'))
  for (const [path, text] of Object.entries(files)) {
    const full = join(root, path)
    mkdirSync(join(full, '..'), { recursive: true })
    writeFileSync(full, text)
  }
  return root
}
afterEach(() => root && rmSync(root, { recursive: true, force: true }))

describe('validateContent', () => {
  test('returns no errors for valid content', () => {
    const dir = makeRoot({ 'general/a.yaml': topic('a'), 'kits/k.yaml': kit('a') })
    expect(validateContent(dir)).toEqual([])
  })

  test('names the file when a topic is invalid', () => {
    const dir = makeRoot({ 'general/bad.yaml': 'id: x\ntitle: T\n' })
    const errors = validateContent(dir)
    expect(errors).toHaveLength(1)
    expect(errors[0]).toContain('general/bad.yaml')
  })

  test('names the file when the YAML cannot be parsed', () => {
    const dir = makeRoot({ 'general/broken.yaml': '::: [not valid' })
    expect(validateContent(dir)[0]).toContain('general/broken.yaml')
  })

  test('reports a suggestion id used in two files', () => {
    const dir = makeRoot({ 'general/a.yaml': topic('a', 'same'), 'domains/b.yaml': topic('b', 'same') })
    expect(validateContent(dir).join('\n')).toMatch(/duplicate suggestion id "same"/i)
  })

  test('reports a topic id used twice', () => {
    const dir = makeRoot({ 'general/a.yaml': topic('a'), 'domains/a2.yaml': topic('a', 'a-2') })
    expect(validateContent(dir).join('\n')).toMatch(/duplicate topic id "a"/i)
  })

  test('reports a kit that points at a missing topic', () => {
    const dir = makeRoot({ 'general/a.yaml': topic('a'), 'kits/k.yaml': kit('a, ghost') })
    expect(validateContent(dir).join('\n')).toMatch(/kits\/k\.yaml.*ghost/i)
  })

  test('reports a file that is not .yaml', () => {
    const dir = makeRoot({ 'general/a.yaml': topic('a'), 'general/notes.txt': 'hi' })
    expect(validateContent(dir).join('\n')).toContain('general/notes.txt')
  })
})
