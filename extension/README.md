# Miti Bar browser extension

Works in Firefox 140 or later, and in Chrome, Edge, Brave and other Chromium browsers from
version 121. The same files are prepared for Safari 17 or later, but have only been tested in
its WebKit engine on Windows, not in Safari itself.

## Install in Chrome, Brave or Edge

1. Open `chrome://extensions` (`brave://extensions` in Brave, `edge://extensions` in Edge).
2. Turn on Developer mode.
3. Choose "Load unpacked" and select this `extension` folder.
4. Pin Miti Bar to keep today's date in view on the toolbar.

## Try it in Firefox

1. Open `about:debugging#/runtime/this-firefox`.
2. Choose "Load Temporary Add-on" and select `manifest.json` in this folder.

Firefox removes it when it closes. A permanent install needs the signed version from
addons.mozilla.org.

## Try it in Safari on a Mac

1. In Safari > Settings > Advanced, turn on "Show features for web developers".
2. In the Developer tab, turn on "Allow unsigned extensions".
3. Choose "Add Temporary Extension" and select this folder.

Safari removes it after 24 hours or when it closes. A permanent install, and any install on
iPhone or iPad, needs the App Store.

## Update the calendar data

`nepali-calendar.js` and `holidays.js` are copies of the site's files, because an
extension cannot load files from outside its folder. After changing them in `js/`, run
this from the repository root, then raise `version` in `manifest.json`:

    cp js/nepali-calendar.js js/holidays.js extension/
