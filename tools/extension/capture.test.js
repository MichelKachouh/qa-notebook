// The test loads the script text and runs it like a page would; eval is the simplest way and this file is test-only.
/* oxlint-disable no-eval */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

const source = readFileSync(join(import.meta.dirname, 'capture.js'), 'utf8')
const run = () => (0, eval)(source)
const originalError = console.error

beforeEach(() => {
  delete window.__qaNotebookCapture
  console.error = originalError
})
afterEach(() => {
  console.error = originalError
})

describe('capture.js', () => {
  test('records nothing until it is started', () => {
    expect(window.__qaNotebookCapture).toBeUndefined()
  })

  test('records console.error calls after it starts and still prints them', () => {
    const spy = vi.fn()
    console.error = spy
    run()
    console.error('Failed to load', { id: 4 })
    expect(window.__qaNotebookCapture.errors).toEqual(['Failed to load {"id":4}'])
    expect(spy).toHaveBeenCalledWith('Failed to load', { id: 4 })
  })

  test('records uncaught errors with the script name but not its query string', () => {
    run()
    window.dispatchEvent(new ErrorEvent('error', { message: 'x is not defined', filename: 'app.js?token=secret#frag', lineno: 12 }))
    expect(window.__qaNotebookCapture.errors).toEqual(['x is not defined (app.js:12)'])
  })

  test('records unhandled promise rejections', () => {
    run()
    const event = new Event('unhandledrejection')
    event.reason = new TypeError('nope')
    window.dispatchEvent(event)
    expect(window.__qaNotebookCapture.errors).toEqual(['Unhandled promise rejection: TypeError: nope'])
  })

  test('running it twice does not record everything twice', () => {
    run()
    run()
    window.dispatchEvent(new ErrorEvent('error', { message: 'once', filename: '', lineno: 0 }))
    expect(window.__qaNotebookCapture.errors).toEqual(['once'])
  })

  test('keeps at most 200 errors so a noisy page cannot use all the memory', () => {
    run()
    for (let i = 0; i < 500; i++) window.dispatchEvent(new ErrorEvent('error', { message: `e${i}`, filename: '', lineno: 0 }))
    expect(window.__qaNotebookCapture.errors).toHaveLength(200)
  })

  test('a value that cannot be turned into text does not break the page', () => {
    run()
    const circular = {}
    circular.self = circular
    expect(() => console.error(circular)).not.toThrow()
  })
})
