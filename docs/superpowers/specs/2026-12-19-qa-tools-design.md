# QA Notebook tools: design

Status: waiting for approval. Nothing in this document has been built.

## Intent
QA engineers are shadowed: when they do their job well, nobody sees the bugs that never shipped. They often work alone and need small, honest helpers. QA Notebook already helps while chasing a bug. This adds a small set of **downloadable tools** that QA engineers can use on their own, with no account and no cloud. They are released together as v2.0.0.

## Goals
- Three tools in the first release, one of each kind: a script, a set of templates, and a browser extension.
- Each tool works on its own. None needs the web app.
- Everything runs on the user's device. Nothing is sent anywhere.
- Usable by two kinds of people: command-line users, and people who just double-click a file.
- Works on Windows, Mac and Linux.

## Non-goals
- No AI, no accounts, no analytics, no server.
- No paid services. The only fee involved (the Chrome Web Store developer fee) is already paid by Michel.
- No tool for any one industry. Examples may use POS or e-commerce, but the tools are general.

## Anti-goals (what would make this a failure even if it works)
- An extension that asks for broad permissions and is rejected or distrusted.
- A tool that needs setup before it does anything useful.
- Output the user cannot edit before sharing it.

## Where it lives (approaches considered)
1. **Same repo, in a `tools/` folder, one zip per tool on the Releases page.** Chosen. Stars, PRs and Discussions stay in one place, one CI, one licence, and contributors learn one repo. Cost: the repo mixes a web app and tools, so each tool needs its own folder, README and tests.
2. A separate repo per tool. Cleaner separation, but it splits the stars and the community across repos and triples the upkeep. Rejected.
3. A monorepo with workspaces and shared packages. More machinery than three small tools justify. Rejected.

## The three tools

### 1. Test-data generator (script)
- One Python file, standard library only, no install beyond Python.
- Produces realistic fake data for testing: names (with accents and right-to-left examples), emails, phone numbers, dates, long strings, strings with special characters, numbers at boundaries, and empty or space-only values.
- Command line: `python testdata.py --kind email --count 20 --format csv`. Formats: plain text, CSV, JSON.
- Double-click version: running it with no arguments opens a small menu that asks what to generate, so people who avoid the command line can use it.
- A seed option makes output repeatable, so a bug report can say exactly what data was used.
- Everything is generated locally from built-in word lists. No network.

### 2. Templates pack
- A test-case sheet and a release checklist, as Markdown and CSV, in one zip. CSV opens in Excel or Google Sheets without any conversion.
- The test-case sheet has: id, title, preconditions, steps, expected result, actual result, status, notes.
- The release checklist covers before release, during release, and after release, written as questions in the same style as the notebook.
- Each file starts with a short "how to use this" note.

### 3. Browser extension (Chrome, Manifest V3; Edge works too)
- Press the toolbar button on the bug page, press **Start capturing**, reproduce the bug, press **Copy report**.
- Captured on the device: page address, page title, browser and system details, and console errors that happened after capturing started.
- Output is a Markdown bug report draft built from a fixed template, copied to the clipboard. It pastes straight into QA Notebook or any ticket.
- Permissions: only `activeTab` and `scripting`, so it can touch only the tab the user clicked, and only on click. No broad host permissions, no background page that watches browsing, no remote code.
- Console errors cannot be read from before capture started. The tool says so on screen.
- Addresses can hold secrets (tokens in a query string). The extension removes the query string and fragment by default, with a visible checkbox to keep them.
- Distribution: a zip on the GitHub Release (load unpacked), and the Chrome Web Store. I write the store listing text and the privacy statement. Michel does the sign-in and upload.

## Release and packaging
- Each tool has its own folder under `tools/`, with a README, a licence line and tests.
- CI runs every tool's tests. A tag builds one zip per tool and attaches them to the Release.
- v1.0.5 is the redesign of the web app. v2.0.0 is the web app plus these tools.

## Testing
- Generator: unit tests for each kind and format, and a repeatability test with a fixed seed.
- Templates: a check that the CSV has the expected columns and opens as valid CSV.
- Extension: unit tests for the report builder and the address cleaning, plus a manual check on a test page with a deliberate console error.

## Legal and security
- Only original text and code. Word lists written by us, so no third-party data licences.
- The extension's permissions and privacy statement are reviewed before packaging.
- Same checks as the web app: licence review, no network calls, no stored data beyond the tab session.

## Left to the builder
- Exact file names, menu wording and word lists for the generator.
- Visual style of the extension popup, which should match the notebook's copper look.
- Zip layout and the store listing wording, within the rules above.
