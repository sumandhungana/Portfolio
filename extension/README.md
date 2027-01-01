# Nepali Patro browser extension

Works in Chrome, Edge, Brave and other Chromium browsers.

## Install

1. Open `chrome://extensions` (or `edge://extensions`).
2. Turn on Developer mode.
3. Choose "Load unpacked" and select this `extension` folder.
4. Pin Nepali Patro to keep today's date in view on the toolbar.

## Update the calendar data

`nepali-calendar.js` and `holidays.js` are copies of the site's files, because an
extension cannot load files from outside its folder. After changing them in `js/`, run
this from the repository root, then raise `version` in `manifest.json`:

    cp js/nepali-calendar.js js/holidays.js extension/
