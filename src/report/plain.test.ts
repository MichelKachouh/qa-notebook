import { expect, test } from 'vitest'
import { toPlainText } from './plain'

test('removes heading markers and bold markers', () => {
  expect(toPlainText('# Title\n\n## Summary\n**Expected:** a')).toBe('Title\n\nSummary\nExpected: a')
})

test('keeps list dashes and ordinary text', () => {
  expect(toPlainText('- one\n- two')).toBe('- one\n- two')
})
