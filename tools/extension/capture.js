// Injected into the page when you press "Start capturing". It only listens from that moment on.
// Nothing leaves the page: the errors stay in memory until you press "Copy report".
;(() => {
  if (window.__qaNotebookCapture) return
  const errors = []
  const MAX_KEPT = 200
  const keep = (text) => {
    if (errors.length < MAX_KEPT) errors.push(text)
  }
  const stripQuery = (name) => String(name || '').replace(/[?#].*$/, '')
  const describe = (value) => {
    if (value instanceof Error) return `${value.name}: ${value.message}`
    if (typeof value === 'string') return value
    try {
      return JSON.stringify(value)
    } catch {
      return String(value)
    }
  }
  window.addEventListener('error', (event) => {
    const where = event.filename ? ` (${stripQuery(event.filename)}:${event.lineno})` : ''
    keep(`${event.message}${where}`)
  })
  window.addEventListener('unhandledrejection', (event) => {
    keep(`Unhandled promise rejection: ${describe(event.reason)}`)
  })
  const original = console.error
  console.error = function (...args) {
    try {
      keep(args.map(describe).join(' '))
    } catch {
      // Never let capturing break the page.
    }
    return original.apply(this, args)
  }
  window.__qaNotebookCapture = { errors }
})()
