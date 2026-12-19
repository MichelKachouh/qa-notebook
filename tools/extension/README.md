# QA Notebook: Bug Capture (browser extension)

One click puts the page, your browser details and any console errors into a bug report draft. Everything happens on your device. Nothing is sent anywhere.

Works in Chrome and Edge (Manifest V3).

## How to use
1. Open the page where the bug happens and click the extension icon.
2. Press **Start capturing**, then close the small window.
3. Reproduce the bug on the page.
4. Click the icon again and press **Copy report**.
5. Paste the report into QA Notebook or your ticket. Read it before you share it.

## What it captures
- The page title and address. The part after `?` and `#` is removed by default because it can hold tokens. Tick the box to keep it. A user name and password in an address are always removed.
- Your browser and system, for example "Chrome 131 on Windows".
- Console errors, uncaught errors and unhandled promise rejections that happen **after** you press Start capturing. The browser does not let any extension see errors from before that.

Long errors are cut at 300 characters, repeated errors are counted, and at most 20 different ones are listed.

## Permissions (only two)
- `activeTab`: lets it work on the tab you clicked, only when you click.
- `scripting`: lets it add a tiny listener to that tab when you press Start capturing.

It has no access to your other tabs or your browsing history, runs nothing in the background, and makes no network requests.

## Install from the zip (no store needed)
1. Download `qa-extension.zip` from the Releases page and unzip it.
2. Open `chrome://extensions` (or `edge://extensions`) and turn on **Developer mode**.
3. Press **Load unpacked** and choose the unzipped folder.

## Limits
- It cannot run on browser pages (`chrome://...`), the Chrome Web Store, or some protected pages.
- Error messages can contain private details. Read the report before you share it.
