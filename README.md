# byespace 🪒

A tiny Chrome extension (Manifest V3) that **strips trailing whitespace from each line** whenever you copy text to the clipboard.

## Features

- Removes trailing spaces, tabs, and non-breaking spaces from every line of copied text.
- Preserves line endings (`\n`, `\r\n`, `\r`).
- Works on every site (`<all_urls>`) and inside iframes.
- One-click on/off toggle from the popup. State syncs across your Chrome profile.
- Best-effort HTML trim so rich-text paste is also tidier.
- Zero remote network calls. No tracking.

## Install (developer mode)

1. Open `chrome://extensions`.
2. Toggle **Developer mode** (top-right).
3. Click **Load unpacked** and select the `trim-copy-extension` folder.
4. Pin the extension and click the icon to toggle.

## How it works

A content script registers a `copy` event listener in the capture phase. When fired, it grabs the current selection, strips `[ \t\u00A0]+` immediately before any line break or end-of-string, and writes the cleaned value back to `clipboardData` before the page handlers run.

## Files

| File          | Purpose                                          |
| ------------- | ------------------------------------------------ |
| manifest.json | MV3 manifest                                     |
| content.js    | The actual trimming logic                        |
| popup.html    | Toggle UI                                        |
| popup.css     | Walmart-flavored styling                         |
| popup.js      | Reads/writes the toggle state via chrome.storage |
| icons/        | Extension icons (16/48/128)                      |

