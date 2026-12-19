import type { Session } from '../state/types'

const EMPTY_SUMMARY = '_Describe the bug in one or two sentences._'
const EMPTY_STEPS = '1. \n2. \n3. '
const EMPTY_EXPECTED = '**Expected:** \n**Actual:** '

function bullets(texts: string[], empty: string): string {
  return texts.length ? texts.map((t) => `- ${t}`).join('\n') : empty
}

export function buildReport(session: Session): string {
  const notes = session.notes.trim()
  const firstLine = notes.split('\n').find((line) => line.trim() !== '')?.trim()
  const tried = session.plan.filter((p) => p.state === 'done').map((p) => p.text)
  const ruledOut = session.plan.filter((p) => p.state === 'ruled-out').map((p) => p.text)

  return [
    `# ${session.title.trim() || 'Untitled bug'}`,
    `## Summary\n${firstLine ?? EMPTY_SUMMARY}`,
    `## Steps to reproduce\n${EMPTY_STEPS}`,
    `## Expected vs actual\n${EMPTY_EXPECTED}`,
    `## What I tried\n${bullets(tried, '_Nothing ticked off yet._')}`,
    `## Ruled out\n${bullets(ruledOut, '_Nothing ruled out yet._')}`,
    `## Notes\n${notes || '_No notes yet._'}`,
  ].join('\n\n') + '\n'
}
