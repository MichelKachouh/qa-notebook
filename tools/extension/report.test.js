// @vitest-environment node
import { readFileSync, readdirSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { buildReport, cleanUrl, describeBrowser, escapeMarkdown } from './report.js'

const here = (name) => new URL(`./${name}`, import.meta.url)

describe('cleanUrl', () => {
  test('drops the query string and fragment by default, because they can hold tokens', () => {
    expect(cleanUrl('https://shop.example.com/cart?token=abc123#access_token=xyz', false)).toBe('https://shop.example.com/cart')
  })

  test('keeps them only when asked to', () => {
    expect(cleanUrl('https://shop.example.com/cart?item=4#top', true)).toBe('https://shop.example.com/cart?item=4#top')
  })

  test('always removes a user name and password from the address', () => {
    expect(cleanUrl('https://admin:secret@shop.example.com/cart', true)).toBe('https://shop.example.com/cart')
    expect(cleanUrl('https://admin:secret@shop.example.com/cart', false)).toBe('https://shop.example.com/cart')
  })

  test('says so when the page is not a web page', () => {
    expect(cleanUrl('chrome://extensions', false)).toBe('(not a web page)')
    expect(cleanUrl('file:///C:/secret/report.html', false)).toBe('(not a web page)')
  })

  test('copes with missing or invalid input', () => {
    expect(cleanUrl('', false)).toBe('(address unavailable)')
    expect(cleanUrl(undefined, false)).toBe('(address unavailable)')
    expect(cleanUrl('not a url', false)).toBe('(address unavailable)')
  })
})

describe('escapeMarkdown', () => {
  test('stops HTML and Markdown in a page title from being interpreted', () => {
    const out = escapeMarkdown('<script>alert(1)</script> *bold* [x](y) `code`')
    expect(out).not.toContain('<script>')
    expect(out).toContain('\\<script\\>')
    expect(out).toContain('\\*bold\\*')
    expect(out).toContain('\\[x\\]')
  })

  test('turns line breaks into spaces', () => {
    expect(escapeMarkdown('one\ntwo\r\nthree')).toBe('one two three')
  })

  test('copes with undefined', () => {
    expect(escapeMarkdown(undefined)).toBe('')
  })
})

describe('describeBrowser', () => {
  test('names Chrome on Windows', () => {
    const ua = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
    expect(describeBrowser(ua)).toBe('Chrome 131 on Windows')
  })

  test('names Edge before Chrome, because Edge also says Chrome', () => {
    const ua = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.2903.51'
    expect(describeBrowser(ua)).toBe('Edge 131 on Windows')
  })

  test('names a Mac and Linux', () => {
    expect(describeBrowser('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36')).toBe('Chrome 120 on macOS')
    expect(describeBrowser('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/119.0.0.0 Safari/537.36')).toBe('Chrome 119 on Linux')
  })

  test('falls back to a short piece of the raw text for an unknown browser', () => {
    expect(describeBrowser('SomethingNew/1.0').length).toBeLessThanOrEqual(200)
    expect(describeBrowser('')).toBe('(unknown browser)')
  })
})

describe('buildReport', () => {
  const base = { url: 'https://shop.example.com/cart?token=1', title: 'Cart', userAgent: 'Chrome/131.0.0.0 (Windows NT 10.0)', errors: [], keepUrlParts: false }

  test('has the fixed sections a bug report needs', () => {
    const md = buildReport(base)
    for (const heading of ['# Bug report', '## Summary', '## Where it happened', '## Steps to reproduce', '## Expected vs actual', '## Console errors']) {
      expect(md).toContain(heading)
    }
    expect(md).toContain('https://shop.example.com/cart')
    expect(md).not.toContain('token=1')
  })

  test('says clearly when no errors were captured', () => {
    expect(buildReport(base)).toMatch(/No errors were captured/)
  })

  test('lists errors inside a code block', () => {
    const md = buildReport({ ...base, errors: ['TypeError: x is undefined'] })
    expect(md).toContain('```\nTypeError: x is undefined\n```')
  })

  test('cuts a very long error message to 300 characters', () => {
    const md = buildReport({ ...base, errors: ['E'.repeat(5000)] })
    expect(md).not.toContain('E'.repeat(301))
    expect(md).toContain('E'.repeat(300) + '…')
  })

  test('shows at most 20 errors and says how many were left out', () => {
    const errors = Array.from({ length: 27 }, (_, i) => `error number ${i}`)
    const md = buildReport({ ...base, errors })
    expect(md).toContain('error number 19')
    expect(md).not.toContain('error number 20\n')
    expect(md).toContain('and 7 more')
  })

  test('collapses repeated identical errors into one line with a count', () => {
    const md = buildReport({ ...base, errors: ['boom', 'boom', 'boom', 'other'] })
    expect(md).toContain('boom (×3)')
    expect(md).toContain('other')
  })

  test('backticks in an error cannot break out of the code block', () => {
    const md = buildReport({ ...base, errors: ['bad ``` fence'] })
    expect(md.match(/```/g)).toHaveLength(2)
  })

  test('escapes the page title', () => {
    // The tag may appear, but only after a backslash, so Markdown shows it as plain text.
    expect(buildReport({ ...base, title: '<img src=x onerror=alert(1)>' })).not.toMatch(/(^|[^\\])<img/)
  })

  test('copes with missing fields', () => {
    expect(() => buildReport({})).not.toThrow()
    expect(buildReport({})).toContain('(address unavailable)')
  })
})

describe('manifest and privacy rules', () => {
  const manifest = JSON.parse(readFileSync(here('manifest.json'), 'utf8'))

  test('is Manifest V3', () => {
    expect(manifest.manifest_version).toBe(3)
  })

  test('asks for exactly activeTab and scripting', () => {
    expect(manifest.permissions).toEqual(['activeTab', 'scripting'])
  })

  test('has no host permissions, background page, or always-on content scripts', () => {
    expect(manifest.host_permissions).toBeUndefined()
    expect(manifest.optional_host_permissions).toBeUndefined()
    expect(manifest.background).toBeUndefined()
    expect(manifest.content_scripts).toBeUndefined()
  })

  test('has a popup and a clear name', () => {
    expect(manifest.action.default_popup).toBe('popup.html')
    expect(manifest.name).toMatch(/QA Notebook/)
  })

  test('no source file makes network calls or runs remote code', () => {
    const files = readdirSync(new URL('./', import.meta.url)).filter((f) => /\.(js|html)$/.test(f) && !f.endsWith('.test.js'))
    for (const file of files) {
      const text = readFileSync(here(file), 'utf8')
      expect(text, file).not.toMatch(/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|\beval\s*\(|new Function|importScripts|https?:\/\/(?!www\.w3\.org)/)
    }
  })
})
