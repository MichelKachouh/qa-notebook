# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
QA engineers and testers, from juniors to experienced, often working alone and rarely credited when the bugs they stop never ship. They use QA Notebook while chasing one specific bug: the window sits beside the application under test (a narrow or half-width window), and they glance at it between clicks. Their recurring pain is forgetting to check something connected to the bug they are chasing.

## Product Purpose
A free, in-browser notebook that helps a QA engineer think out loud while chasing a bug. They write in plain words; fixed rules written by people (no AI) suggest what else to check, grouped as same bug in other places, change one thing, what it touches, and try to break the fix. They pick suggestions into a plan, tick them off, and the notebook turns notes and plan into an editable Markdown bug report. Success: a QA engineer misses fewer linked checks and writes a better report faster.

## Positioning
Predictable and private: no AI, no account, no server, nothing leaves the device. Suggestions come from plain files anyone can extend by pull request. It sits beside downloadable QA tools (templates, test data generator, browser extension) from the same project.

## Operating Context
Used in a browser next to the app being tested. Several bugs can be open at once (saved in the browser, exportable as a JSON backup). Light and dark themes. Works on a phone too.

## Capabilities and Constraints
Static React/Vite app on GitHub Pages. Everything in the browser, strict Content Security Policy (no inline scripts, no external requests, no web fonts from other sites). Keep all current behaviour and the 197 tests. Suggestions carry a one-line "why it matters". First visit opens an example bug. Zero budget: no paid services or assets.

## Brand Commitments
Name: QA Notebook. Voice: plain words, friendly and direct, written for people who are good at their job and short on time. Both light and dark themes must stay.

## Evidence on Hand
Real content: 9 topic files with 108 suggestions (each with a why line), 3 starter kits, the example bug. No testimonials or usage numbers exist; none may be invented.

## Product Principles
1. Help without noise: every element should either help the next decision or get out of the way.
2. Predictable beats clever: rules a person can read and trust, not magic.
3. Made for glancing: it is read between clicks in a narrow window, so scanning must be effortless.
4. Private by default and honest about limits.
5. Respect people who are good at their job: never gamified, never patronising.

## Accessibility & Inclusion
Keep the contrast, keyboard and screen-reader work already done (checked in tests). Respect reduced motion. Must work at narrow widths.
