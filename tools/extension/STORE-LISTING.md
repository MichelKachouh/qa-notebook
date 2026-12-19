# Chrome Web Store listing text

Written for you to paste in. You do the sign-in and the upload yourself.

## Name
QA Notebook: Bug Capture

## Short description (under 132 characters)
Turn the page, browser and console errors into a bug report draft in one click. Private: nothing leaves your device.

## Detailed description
Chasing a bug and forgetting what the page, the browser or the console said? Bug Capture builds the start of a bug report for you.

How it works
1. Open the page with the bug and click the icon.
2. Press Start capturing, then close the window.
3. Reproduce the bug.
4. Click the icon again and press Copy report.

You get a Markdown draft with the page title and address, your browser and system, and the console errors that happened while you were capturing, plus empty sections for the steps and for expected versus actual. Paste it into QA Notebook, Jira, GitHub, or any ticket.

Private by design
- No account, no tracking, no network requests. It works only on your device.
- It works only on the tab you click it on.
- The part of the address after ? and # is removed by default, because it can hold tokens. You can choose to keep it.
- Open source (MIT).

Limits: it cannot see errors from before you press Start capturing, and it does not work on browser pages or the Chrome Web Store.

## Category
Developer Tools

## Single purpose (the store asks for this)
Build a bug report draft from the current page, the browser details and the console errors captured while the user reproduces a bug.

## Permission justifications
- activeTab: to read the title and address of the tab the user clicked on, only when they click.
- scripting: to add a small listener to that tab when the user presses Start capturing, and to read the errors it collected when they press Copy report.

## Data use answers
- Collects personal or user data: No.
- Sells or shares data: No.
- Remote code: No.
- Privacy policy link: point to PRIVACY.md in this folder, as it appears on GitHub.

## Screenshots to take (1280x800)
1. The popup on a page, before capturing.
2. A pasted report in QA Notebook.
