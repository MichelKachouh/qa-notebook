import { describe, expect, test } from 'vitest'
import { CONTENT_SECURITY_POLICY } from '../csp'

const directives = Object.fromEntries(
  CONTENT_SECURITY_POLICY.split(';').map((d) => {
    const [name, ...values] = d.trim().split(/\s+/)
    return [name, values]
  }),
)

describe('content security policy', () => {
  test('never allows inline or eval code', () => {
    expect(CONTENT_SECURITY_POLICY).not.toMatch(/unsafe-inline|unsafe-eval/)
  })

  test('only runs scripts from this site', () => {
    expect(directives['script-src']).toEqual(["'self'"])
  })

  test('blocks every network request the page itself could make', () => {
    expect(directives['connect-src']).toEqual(["'none'"])
  })

  test('blocks plugins, base tag changes and form posts', () => {
    expect(directives['object-src']).toEqual(["'none'"])
    expect(directives['base-uri']).toEqual(["'none'"])
    expect(directives['form-action']).toEqual(["'none'"])
  })

  test('falls back to nothing for anything not listed', () => {
    expect(directives['default-src']).toEqual(["'none'"])
  })
})
