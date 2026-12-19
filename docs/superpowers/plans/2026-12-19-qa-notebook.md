# QA Notebook Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship version 1 of a free, in-browser notebook that suggests related checks while a QA engineer chases a bug, turns the chosen ones into a plan, and produces an editable bug report draft.

**Architecture:** A static React single-page app. Suggestions come from YAML content files matched by plain keywords (no AI). Sessions live in localStorage. The report is built from notes and plan, then edited as Markdown with a safe live preview. Deployed to GitHub Pages by GitHub Actions.

**Tech Stack:** Vite, React 18, TypeScript, Vitest, `yaml`, `zod`, `react-markdown`, GitHub Actions and Pages.

**Spec:** `docs/superpowers/specs/2026-12-19-qa-notebook-design.md`

## Global Constraints

- Total cost is zero: GitHub Pages and Actions on a public repo only, no paid services, no custom domain, no paid APIs.
- No AI or language model anywhere. No server, database or accounts.
- All data stays in the browser (localStorage). No network requests at runtime.
- Works on laptop and phone, light and dark theme. Open source, MIT licence.
- General QA tool: general topics in `content/general/`, industry topics in `content/domains/`.
- Every small change gets its own commit (Michel's rule).
- Every change reaches `main` through a GitHub PR, never a direct push.

## Review Focus

- Empty or whitespace-only notes: no suggestions, no crash.
- Trigger words with regex characters, and 100,000-character pasted notes: matched literally and fast.
- Corrupted, old-version or over-quota localStorage: app starts clean, shows a message, never loses the export option.
- Imported session file of the wrong shape or containing `<script>`: rejected, or shown only as text, never run.
- Report text containing Markdown or HTML: preview shows it safely, copy gives the raw text.

---

### Task 1: Repo, scaffold and docs

**Files:**
- Create: repo `qa-notebook` (working name, public, MIT), Vite React TS scaffold, `LICENSE`, `README.md`, `docs/superpowers/specs/2026-12-19-qa-notebook-design.md`, `docs/superpowers/plans/2026-12-19-qa-notebook.md`
- Test: `src/smoke.test.ts`

**Produces:** a repo whose `npm test` and `npm run build` both pass.

- [ ] **Step 1:** Ask Michel to confirm the repo name and that it is public, then `gh repo create` with that name, clone into `C:\Users\Michel Kachouh\Projects\Repos\`, and set the noreply commit email.
- [ ] **Step 2:** Scaffold Vite React TypeScript, add Vitest. Test `smoke.test.ts`: `expect(1 + 1).toBe(2)`. Run `npm test`, expect PASS.
- [ ] **Step 3:** Add MIT `LICENSE`, a short README (what it is, "nothing leaves your device"), and the spec and plan files under `docs/`.
- [ ] **Step 4:** Commit each of those separately (scaffold, test setup, licence, README, docs). Push `main` once, then branch for later work.

### Task 2: Content types, schema and loader

**Files:**
- Create: `src/content/types.ts`, `src/content/schema.ts`, `src/content/load.ts`, `content/general/_always.yaml`
- Test: `src/content/load.test.ts`

**Interfaces:**
- Produces: `type Group = 'same-bug' | 'one-thing-different' | 'what-it-touches' | 'break-the-fix'`; `interface Suggestion { id: string; group: Group; text: string }`; `interface Topic { id: string; title: string; always?: boolean; triggers: string[]; suggestions: Suggestion[] }`; `interface Kit { id: string; title: string; topics: string[]; planItems: string[] }`; `parseTopic(yamlText: string): Topic`; `parseKit(yamlText: string): Kit`; `loadContent(): { topics: Topic[]; kits: Kit[] }`.

- [ ] **Step 1:** Write failing tests: a valid topic parses; missing `title` throws; unknown `group` throws; duplicate suggestion ids within a topic throw; `loadContent()` returns the always-on topic.
- [ ] **Step 2:** Run, expect FAIL. Implement with `zod` schemas and `yaml`; load files with `import.meta.glob('/content/**/*.yaml', { query: '?raw', eager: true })`.
- [ ] **Step 3:** Write `_always.yaml` with the four general bug-chasing groups (at least three questions each, phrased "what happens if...?"). Run tests, expect PASS.
- [ ] **Step 4:** Commit types, schema, loader and content as separate commits.

### Task 3: Suggestion matcher

**Files:**
- Create: `src/engine/match.ts`
- Test: `src/engine/match.test.ts`

**Interfaces:**
- Consumes: `Topic`, `Suggestion` from Task 2.
- Produces: `suggest(notes: string, topics: Topic[], hidden: ReadonlySet<string>): { topic: Topic; suggestions: Suggestion[] }[]` — always-on topics first, then triggered topics in file order; suggestions whose id is in `hidden` are omitted.

- [ ] **Step 1:** Failing tests: matches "Login" for trigger `login`; matches plural "logins"; does not match "loginx"; trigger `file+upload (v2)` matches literally; empty and whitespace notes return only always-on topics; hidden ids are omitted; a 100,000-character note returns in under 200 ms.
- [ ] **Step 2:** Run, expect FAIL. Implement with word-boundary matching built from escaped trigger text and optional trailing `s`/`es`; no fuzzy matching.
- [ ] **Step 3:** Run, expect PASS. Commit tests, then implementation.

### Task 4: Seed content

**Files:**
- Create: `content/general/{login,forms,search,file-upload,payments-checkout,permissions,notifications,lists-pagination}.yaml`, `content/domains/pos.yaml`
- Test: `src/content/seed.test.ts`

- [ ] **Step 1:** Failing test: every seed topic loads, has at least 3 triggers and 8 suggestions across at least 3 groups, and all suggestion ids are unique across the whole set.
- [ ] **Step 2:** Write the files as questions. Commit one topic per commit (nine commits).
- [ ] **Step 3:** Run, expect PASS.

### Task 5: Starter kits

**Files:**
- Create: `content/kits/{checkout-flow,login-flow,form-flow}.yaml`
- Test: `src/content/kits.test.ts`

- [ ] **Step 1:** Failing test: every kit's `topics` ids exist in `loadContent().topics`, and `planItems` are non-empty.
- [ ] **Step 2:** Write the three kits. Run, expect PASS. One commit per kit.

### Task 6: Session storage

**Files:**
- Create: `src/state/types.ts`, `src/state/storage.ts`, `src/state/sessions.ts`
- Test: `src/state/storage.test.ts`, `src/state/sessions.test.ts`

**Interfaces:**
- Produces: `interface PlanItem { id: string; text: string; state: 'open' | 'done' | 'ruled-out' }`; `interface Session { id: string; title: string; notes: string; plan: PlanItem[]; hidden: string[]; report: string; updatedAt: number }`; `loadSessions(): { sessions: Session[]; warning?: string }`; `saveSessions(s: Session[]): { ok: boolean; warning?: string }`; `exportSessions(s: Session[]): string`; `importSessions(json: string): Session[]` (throws `Error` on wrong shape); storage key `qa-notebook:v1`.

- [ ] **Step 1:** Failing tests: round trip; corrupted JSON returns empty list plus a warning; unknown version returns empty plus warning; a `QuotaExceededError` on save returns `{ ok: false }`; import rejects wrong shape; import of text containing `<script>` is accepted as plain text only.
- [ ] **Step 2:** Run, expect FAIL. Implement with a `zod` schema for validation.
- [ ] **Step 3:** Run, expect PASS. Commit storage, sessions and each test file separately.

### Task 7: Report builder

**Files:**
- Create: `src/report/build.ts`
- Test: `src/report/build.test.ts`

**Interfaces:**
- Consumes: `Session`, `PlanItem` from Task 6.
- Produces: `buildReport(s: Session): string` — Markdown with sections Title, Summary, Steps to reproduce, Expected vs actual, What I tried, Ruled out, Notes. "What I tried" lists done items; "Ruled out" lists ruled-out items.

- [ ] **Step 1:** Failing tests: empty session gives all headings with placeholder lines; done and ruled-out items land in the right sections; text with `<b>` and `# heading` is copied verbatim.
- [ ] **Step 2:** Implement, run, expect PASS. Commit test, then implementation.

### Task 8: App shell and notes with suggestions

**Files:**
- Create: `src/App.tsx`, `src/main.tsx`, `src/components/Notes.tsx`, `src/components/Suggestions.tsx`, `src/styles.css`
- Test: `src/components/Suggestions.test.tsx`

- [ ] **Step 1:** Failing test (React Testing Library): typing "login" into Notes shows the login topic's suggestions; clicking a suggestion calls `onChoose(suggestion)`; chosen ones stop appearing.
- [ ] **Step 2:** Implement the two-column layout (stacked on phones), plain-language labels, no required setup. Run, expect PASS.
- [ ] **Step 3:** Commit shell, Notes, Suggestions and styles separately.

### Task 9: Plan checklist

**Files:**
- Create: `src/components/Plan.tsx`
- Test: `src/components/Plan.test.tsx`

- [ ] **Step 1:** Failing tests: chosen suggestions appear as open items; items can be ticked, ruled out, edited, removed and added by typing.
- [ ] **Step 2:** Implement, run, expect PASS. Commit.

### Task 10: Sessions menu, backup and starter kits

**Files:**
- Create: `src/components/SessionList.tsx`, `src/components/KitMenu.tsx`
- Test: `src/components/SessionList.test.tsx`, `src/components/KitMenu.test.tsx`

- [ ] **Step 1:** Failing tests: create, rename and delete a session; export downloads a JSON file; importing a bad file shows an error and changes nothing; loading a kit fills the plan and does not duplicate items already there; a storage warning from Task 6 is shown.
- [ ] **Step 2:** Implement, run, expect PASS. Commit each component separately.

### Task 11: Report editor

**Files:**
- Create: `src/components/ReportEditor.tsx`
- Test: `src/components/ReportEditor.test.tsx`

- [ ] **Step 1:** Failing tests: "Build from notes" fills the editor from `buildReport`; edits persist to the session; preview renders `<script>alert(1)</script>` as text with no script element; "Copy as Markdown" and "Copy as plain text" copy the raw edited text.
- [ ] **Step 2:** Implement with a textarea plus `react-markdown` preview (never `dangerouslySetInnerHTML`). Run, expect PASS. Commit.

### Task 12: Polish and accessibility

**Files:**
- Modify: `src/styles.css`, components as needed
- Test: `src/a11y.test.tsx`

- [ ] **Step 1:** Failing tests: every button and field has an accessible name; the whole flow works by keyboard alone.
- [ ] **Step 2:** Add light and dark themes (follow system, with a toggle), readable contrast, phone layout, and a first-open hint line. Run, expect PASS. Commit each change.

### Task 13: CI, Pages deploy and contributor kit

**Files:**
- Create: `scripts/validate-content.ts`, `.github/workflows/ci.yml`, `.github/workflows/pages.yml`, `CONTRIBUTING.md`, `.github/ISSUE_TEMPLATE/{bug,new-topic}.md`, `.github/pull_request_template.md`, `.github/dependabot.yml`

- [ ] **Step 1:** `validate-content.ts` loads every YAML file with the Task 2 schema and exits non-zero with the file name on any error. Run `npm run validate`, expect exit 0.
- [ ] **Step 2:** `ci.yml` runs install, test, validate, build with `permissions: contents: read`. `pages.yml` deploys `dist` to GitHub Pages with minimal permissions; pin each action to a version.
- [ ] **Step 3:** Add CONTRIBUTING (how to add a topic in one YAML file), issue and PR templates, Dependabot. Commit each separately.
- [ ] **Step 4:** Turn on Discussions and Pages in the repo settings with `gh`, and open a PR for this branch; merge it on GitHub.

### Task 14: Legal and security review

**Files:**
- Create: `SECURITY.md`, `PRIVACY.md` (short), `THIRD_PARTY.md`
- Modify: `index.html` (a Content-Security-Policy meta tag)

- [ ] **Step 1:** Run `npm audit` and a licence check on all dependencies; record every dependency's licence in `THIRD_PARTY.md`. Expect no copyleft or unknown licences, otherwise replace the package.
- [ ] **Step 2:** Add a CSP that allows only same-origin scripts and styles, and confirm the built app makes no third-party network requests (check in the browser).
- [ ] **Step 3:** Check content for risk: no copied text from books, ISTQB, or other projects; no trademarks used as branding; contributions licence stated in CONTRIBUTING (contributions are MIT); no personal data or employer-specific information in the POS topic.
- [ ] **Step 4:** Write `SECURITY.md` (how to report a problem) and `PRIVACY.md` ("nothing leaves your device"). Commit each.
- [ ] **Step 5:** Account and repo sweep (read only): scan Michel's local repos for committed secrets and keys, and list findings; check recommended GitHub settings (two-factor, secret scanning, branch protection on `main`) and report what is off. Do not change any account setting without asking.

### Task 15: First release

- [ ] **Step 1:** Verify the live Pages site loads, the full flow works in a real browser (type, choose, plan, report, copy), and on a phone-width window. Fix anything found as separate commits.
- [ ] **Step 2:** Tag `v0.1.0` and write release notes. Report to Michel with the link.
