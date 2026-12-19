# Security

QA Notebook is a static web page. It has no server, no database, no accounts and makes no network requests. Everything you type stays in your own browser.

## What protects it
- A strict Content Security Policy blocks inline code, eval, outside scripts and every network request the page could make.
- The bug report preview shows pasted HTML as plain text. Nothing you type or import is ever run as code.
- Imported backup files are checked against a strict schema, and unknown fields are dropped.
- The deploy workflow only builds and publishes static files, with minimal permissions and pinned versions of every GitHub Action.
- Dependencies are checked with `npm audit` and kept up to date by Dependabot.

## The downloadable tools
The tools in `tools/` follow the same rules. None of them makes a network request or runs remote code, and a test checks that. The browser extension asks only for `activeTab` and `scripting`, has no background page, and removes the part of a page address after `?` and `#` by default. The generator uses only Python's standard library.

## Reporting a problem
Please do not open a public issue for a security problem. Use GitHub's "Report a vulnerability" button on the Security tab of this repository (private vulnerability reporting). Include what you did, what you expected, and what happened. You will get a reply as soon as the maintainer can.

## Limits
The page's security policy is set with a meta tag because GitHub Pages does not allow custom headers, so it cannot stop other sites from showing this page inside a frame. Because everything is stored locally, the impact is low.

Anyone with access to your browser profile or device can read the notes saved in it, as with any local web app. Do not put passwords, customer data or other secrets in your notes.
