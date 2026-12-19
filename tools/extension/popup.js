import { buildReport } from './report.js'

const status = document.getElementById('status')
const say = (text) => {
  status.textContent = text
}

async function activeTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  return tab
}

document.getElementById('start').addEventListener('click', async () => {
  try {
    const tab = await activeTab()
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['capture.js'], world: 'MAIN' })
    say('Capturing has started. Close this window, reproduce the bug, then open it again and press Copy report.')
  } catch {
    say('This page cannot be captured. Browser pages and some store pages are off limits.')
  }
})

document.getElementById('copy').addEventListener('click', async () => {
  try {
    const tab = await activeTab()
    const [result] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      world: 'MAIN',
      func: () => (window.__qaNotebookCapture ? window.__qaNotebookCapture.errors.slice() : null),
    })
    const errors = result.result
    const report = buildReport({
      url: tab.url,
      title: tab.title,
      userAgent: navigator.userAgent,
      errors: errors ?? [],
      keepUrlParts: document.getElementById('keep').checked,
    })
    await navigator.clipboard.writeText(report)
    say(errors === null ? 'Copied. Capturing was not started on this page, so no errors are included.' : 'Copied. Paste it into QA Notebook or your ticket, and read it first.')
  } catch {
    say('Could not copy from this page. Browser pages and some store pages are off limits.')
  }
})
