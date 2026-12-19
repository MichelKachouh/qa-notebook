// Builds the bug report draft. Pure functions, no browser APIs, easy to test.

const MAX_ERRORS = 20
const MAX_LENGTH = 300

export function escapeMarkdown(text) {
  return String(text ?? '')
    .replace(/\s*[\r\n]+\s*/g, ' ')
    .replace(/[\\`*_[\]<>&|]/g, '\\$&')
    .trim()
}

// Removes anything that could hold a secret. A user name and password are always removed.
export function cleanUrl(url, keepParts) {
  if (!url || typeof url !== 'string') return '(address unavailable)'
  let parsed
  try {
    parsed = new URL(url)
  } catch {
    return '(address unavailable)'
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return '(not a web page)'
  parsed.username = ''
  parsed.password = ''
  if (!keepParts) {
    parsed.search = ''
    parsed.hash = ''
  }
  return parsed.toString()
}

export function describeBrowser(userAgent) {
  if (!userAgent) return '(unknown browser)'
  let os = ''
  if (/Windows NT/.test(userAgent)) os = 'Windows'
  else if (/Android/.test(userAgent)) os = 'Android'
  else if (/Mac OS X/.test(userAgent)) os = 'macOS'
  else if (/Linux/.test(userAgent)) os = 'Linux'
  const found =
    userAgent.match(/Edg\/(\d+)/) && ['Edge', userAgent.match(/Edg\/(\d+)/)[1]] ||
    userAgent.match(/Chrome\/(\d+)/) && ['Chrome', userAgent.match(/Chrome\/(\d+)/)[1]] ||
    userAgent.match(/Firefox\/(\d+)/) && ['Firefox', userAgent.match(/Firefox\/(\d+)/)[1]] ||
    userAgent.match(/Version\/(\d+).*Safari/) && ['Safari', userAgent.match(/Version\/(\d+).*Safari/)[1]]
  if (!found) return userAgent.slice(0, 200)
  return `${found[0]} ${found[1]}${os ? ` on ${os}` : ''}`
}

function summariseErrors(errors) {
  const counts = new Map()
  for (const raw of Array.isArray(errors) ? errors : []) {
    let text = String(raw ?? '').replace(/`/g, "'").trim()
    if (!text) continue
    if (text.length > MAX_LENGTH) text = `${text.slice(0, MAX_LENGTH)}…`
    counts.set(text, (counts.get(text) ?? 0) + 1)
  }
  const entries = [...counts.entries()]
  const shown = entries.slice(0, MAX_ERRORS).map(([text, n]) => (n > 1 ? `${text} (×${n})` : text))
  return { shown, left: entries.length - shown.length }
}

export function buildReport({ url, title, userAgent, errors, keepUrlParts } = {}) {
  const { shown, left } = summariseErrors(errors)
  const errorBlock = shown.length
    ? `\`\`\`\n${shown.join('\n')}${left > 0 ? `\n… and ${left} more` : ''}\n\`\`\``
    : '_No errors were captured. If you expected some, start capturing before you reproduce the bug._'
  return [
    '# Bug report',
    '',
    '## Summary',
    '_Describe the problem in one or two sentences._',
    '',
    '## Where it happened',
    `- **Page:** ${escapeMarkdown(title) || '(no title)'}`,
    `- **Address:** \`${cleanUrl(url, Boolean(keepUrlParts))}\``,
    `- **Browser:** ${escapeMarkdown(describeBrowser(userAgent))}`,
    '',
    '## Steps to reproduce',
    '1. ',
    '2. ',
    '3. ',
    '',
    '## Expected vs actual',
    '**Expected:** ',
    '**Actual:** ',
    '',
    '## Console errors',
    errorBlock,
    '',
  ].join('\n')
}
