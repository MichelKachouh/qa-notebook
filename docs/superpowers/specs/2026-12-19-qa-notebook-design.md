# QA Notebook: design (working name)

Status: draft for approval. Nothing is built yet.

## Intent and why
A small web page for QA engineers, of any level and in any kind of software, who are partway through chasing a bug and forget to check something connected to it. The user writes what they found in plain words. The page suggests related things to check, the user picks the ones that matter, and those become a plan they tick off. At the end the notes and the plan turn into an editable bug report draft.

It comes from Michel's own experience as QA and support: the moment you are chasing one bug and forget a linked check. That moment is the same in every kind of software, so the tool is general. It is not a POS tool. The suggestions are fixed rules written by people. There is no AI. That makes them predictable, free to run, and easy for others to add to.

Secondary goal: a project other people would use and contribute to, built in the open (real PRs, Issues, Discussions) so Michel can earn the GitHub achievements he is missing honestly.

## Goals
- Open the page and use it. No account, no install, no setup.
- Suggestions that are specific and easy to ignore, grouped by what is connected to the bug.
- A plan (checklist) per bug, with items that can be ticked, added, edited and removed.
- Starter kits: ready-made bundles for common areas that pre-fill suggestions and plan items.
- A bug report draft that is fully editable, copied out as Markdown or plain text.
- Anyone can add suggestions or a starter kit by opening a PR with one text file.

## Non-goals
- No AI or language model, anywhere. No cloud accounts. No server or database.
- Not tied to POS or any one industry. Domain topics (POS, e-commerce, banking and so on) are just optional topics that people can contribute.
- Not a bug tracker and not a replacement for Jira or GitHub Issues. It helps you think and write; it does not store team data.
- No faking of stars, answers, or activity. Achievements that need other people (Starstruck, Galaxy Brain) are left to happen naturally.

## Anti-goals (what would make it a failure even if it works)
- The UI is not friendly on first open.
- The suggestions are generic or noisy, so the user stops reading them.
- The report cannot be edited the way the user wants.

## Constraints
- Total cost is zero. Hosting on GitHub Pages, checks on GitHub Actions (public repo), no paid services, no custom domain, no paid APIs.
- Everything runs in the browser. User text never leaves the device. Data is kept in localStorage.
- Must work on a laptop and be usable on a phone. Light and dark theme.
- Open source, MIT licence.

## Approaches considered
- A. Plain HTML, CSS and JavaScript, no build step. Simplest to contribute to, but wiring notes, suggestions, plan and report together by hand gets messy, and the friendly editable UI is the hardest part.
- B. React with Vite and TypeScript, static output. Chosen. The four linked parts fit React state well, it is the fastest route to a polished UI, and Michel already knows some React. Cost is a build step, which contributors do not touch because they only edit content files.
- C. Desktop app (Electron). Rejected: install friction hurts sharing and stars, and conflicts with "open it and use it".

## Decisions
- Michel chose B (React, Vite, TypeScript, static site on GitHub Pages) and set the zero-cost constraint.
- Flow Michel described: write in plain words, suggestions appear, he chooses, they become a plan; he also uses starter kits as an end user.

## Design (the builder's calls are marked)
Layout: notes box and suggestions side by side, the plan below, a starter-kit menu, and a "copy as bug report draft" button.

Suggestions come from two sources:
1. General bug-chasing moves, always available: same bug elsewhere, change one thing (data, role, order, timing, device), repeat and undo, what the bug touches (receipts, reports, totals, logs), try to break the fix.
2. Topic suggestions triggered by words in the notes (for example "login" or "upload").
Suggestions are phrased as questions ("what happens if...?"). They are grouped: Same bug, other places / One thing different / What it touches / Try to break the fix.

Matching (my call): case-insensitive word and phrase matching against each topic's trigger list, with simple plural handling. No fuzzy or semantic matching. A suggestion already chosen or dismissed does not reappear.

Content format (my call): one YAML file per topic: id, title, triggers, and suggestions each with a group and a question. Starter kits are YAML files that list topics and pre-set plan items. A schema check runs in GitHub Actions on every PR so contributors get fast feedback.

Plan: a checklist per bug session. Items come from chosen suggestions or are typed in. Ticked, ruled-out and open states.

Sessions (my call): several saved bug sessions in localStorage, listed in a side menu, with delete and export/import as a JSON file for backup.

Report draft: sections for title, summary, steps to reproduce, expected vs actual, what I tried, ruled out, notes. Built from the notes and plan, then fully editable in a text editor with live preview. Copy as Markdown or plain text. Section order and wording are the user's to change.

Seed content (my call): about eight general topics that apply to almost any product: login and sessions, forms and validation, search and filters, file upload, payments and checkout, permissions and roles, notifications and email, and lists with pagination. Michel adds one POS topic (split bill, discounts, refunds) as an example of a domain topic. Topic files are organised as general/ and domains/ so contributors can add their own industry.

Open-source workflow: CONTRIBUTING guide, issue and PR templates, Discussions turned on, every change goes through a PR on GitHub.

## Left to the builder
- Repo name and visual design, within "friendly first, nothing to learn".
- Exact wording and number of general suggestions.
- Testing: unit tests for the matcher (Vitest); end-to-end tests later if time allows.
- Accessibility basics: keyboard use and readable contrast.
