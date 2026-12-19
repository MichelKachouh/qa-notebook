# QA Notebook

A free notebook for QA engineers. While you chase a bug, write what you found in plain words and get small nudges about what else to check. Pick the ones that matter, work through them as a plan, and turn it all into an editable bug report draft.

```
 What did you find?  > discount applied twice when I split the bill

 Have you checked...
  SAME BUG, OTHER PLACES   Does it also happen at the bar, at a table, on takeaway?
  CHANGE ONE THING         What happens with a percentage discount, a fixed one, a free item?
  WHAT IT TOUCHES          Do the screen total, the receipt and the daily report match?
  TRY TO BREAK THE FIX     What happens if you press pay twice, or refresh halfway?
```

## Why it exists
When you are deep in one bug it is easy to forget to check something connected to it. This tool asks the questions a careful colleague would.

## What it is, and is not
- **No AI.** The suggestions are fixed rules written by people, so they are predictable and you can trust them.
- **Private.** No account, no server, no tracking. Everything stays in your browser and nothing leaves your device. See [PRIVACY.md](PRIVACY.md).
- **Yours to extend.** Suggestions live in plain text files. Adding a topic is one small pull request. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Downloadable tools
Small tools for QA engineers, free to use on their own. Download them from the [Releases page](https://github.com/MichelKachouh/qa-notebook/releases).
- **Templates pack** (`qa-templates.zip`): a test case sheet and a release checklist as Markdown and CSV.
- **Test data generator** (`qa-testdata.zip`): one Python file that makes names, emails, dates, special characters and edge-case numbers on your own computer.
- **Bug Capture browser extension** (`qa-extension.zip`): puts the page, browser details and console errors into a bug report draft. Only two permissions, nothing sent anywhere.

Each tool has its own README inside `tools/`.

## Run it locally
```
npm install
npm run dev
```
Other useful commands: `npm test`, `npm run lint`, `npm run validate` (checks the content files) and `npm run build`.

## More
[SECURITY.md](SECURITY.md) · [THIRD_PARTY.md](THIRD_PARTY.md) · [Design](docs/superpowers/specs/2026-12-19-qa-notebook-design.md)

Licence: MIT
