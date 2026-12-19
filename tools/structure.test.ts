// @vitest-environment node
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, test } from 'vitest'

const root = join(import.meta.dirname, '..')
const tools = readdirSync(join(root, 'tools')).filter((name) => statSync(join(root, 'tools', name)).isDirectory())

describe('tools folder', () => {
  test('contains the three first-release tools', () => {
    expect(tools.sort()).toEqual(['extension', 'templates', 'testdata'])
  })

  test.each(tools)('%s has a README that says how to use it', (name) => {
    const readme = readFileSync(join(root, 'tools', name, 'README.md'), 'utf8')
    expect(readme).toMatch(/how to use|^## Install/im)
  })

  test('the packaging script exists', () => {
    expect(existsSync(join(root, 'scripts', 'package_tools.py'))).toBe(true)
  })
})

describe('workflows are locked down', () => {
  const dir = join(root, '.github', 'workflows')
  const files = readdirSync(dir).filter((f) => f.endsWith('.yml'))

  test.each(files)('%s pins every action to a full commit SHA', (file) => {
    const uses = readFileSync(join(dir, file), 'utf8')
      .split('\n')
      .map((line) => line.match(/uses:\s*(\S+)/)?.[1])
      .filter((value): value is string => Boolean(value))
    for (const action of uses) expect(action, action).toMatch(/@[0-9a-f]{40}$/)
  })

  test('the tools release workflow only has the permission it needs', () => {
    const text = readFileSync(join(dir, 'release-tools.yml'), 'utf8')
    expect(text).toMatch(/contents:\s*write/)
    expect(text).not.toMatch(/id-token|pages:\s*write|actions:\s*write/)
    expect(text).toMatch(/persist-credentials:\s*false/)
  })

  test('the release tag name is never pasted straight into a shell command', () => {
    const text = readFileSync(join(dir, 'release-tools.yml'), 'utf8')
    expect(text).not.toMatch(/run:[^\n]*\$\{\{\s*github\.event\.release/)
  })
})
