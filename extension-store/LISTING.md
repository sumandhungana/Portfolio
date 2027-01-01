# Store listings for Miti Bar

The same zip and description work for every store. The sections below follow the Chrome
[Developer Dashboard](https://chrome.google.com/webstore/devconsole), which also covers Brave.
Firefox, Edge and Safari are at the end.

## Package

Upload `miti-bar-1.0.0.zip`. For a later release, raise `version` in
`extension/manifest.json`, run `node extension-store/pack.js`, and upload the new zip.
Also update the "Download extension" link in `index.html`, `portfolio.html` and `converter.html`.

## Store listing

The title and short summary come from `manifest.json`.

**Description**

> See today's Nepali date on your browser toolbar, and open the full Nepali calendar with one click.
>
> - Today's Nepali day on the toolbar icon, in red on Saturdays and public holidays
> - Month calendar with Nepali and English dates and the tithi of each day
> - Tithi, nakshatra, sunrise and sunset for any day, calculated for Kathmandu
> - Public holidays for 2083 BS, and the next one coming up
> - Date converter, English to Nepali and Nepali to English, from 2000 to 2090 BS
>
> Works offline. No account, no ads, no tracking.
>
> Dates after 2083 BS are projected and may shift by a day or so once the official calendar is published. This extension is independent and is not affiliated with any other patro app or website.

**Category:** Tools

**Language:** English

**Store icon:** `extension/icons/128.png`

**Screenshots:** `screenshot-1-calendar.jpg`, `screenshot-2-holidays.jpg`, `screenshot-3-converter.jpg`

**Small promo tile:** `promo-440x280.jpg`

**Homepage URL:** https://sumandhungana.com.np/

**Support URL:** https://sumandhungana.com.np/portfolio.html#contact

## Privacy

**Single purpose**

> Show the Nepali (Bikram Sambat) calendar and convert dates between it and the English calendar.

**Why `alarms` is needed**

> The toolbar icon shows today's Nepali date. One alarm redraws it at midnight in Nepal.

**Remote code:** No, I am not using remote code.

**Data usage:** Tick none of the data types. The extension makes no network requests and stores
nothing. Then tick the certification statements after reading them.

**Privacy policy**, if the dashboard asks for one: the extension collects, stores and sends no data.

## Firefox

Submit at [addons.mozilla.org](https://addons.mozilla.org/developers/) and choose to list it on the site.

- **Package:** the same zip as Chrome.
- **Platform:** Firefox for desktop. It has not been tested on Android.
- **Source code:** answer No. The code is not minified, bundled or generated.
- **Summary:** the `description` in `manifest.json`.
- **Description and screenshots:** the same as above.
- **Data collection:** none, already declared in the manifest.
- **Validation:** two warnings are expected. One says Firefox ignores `service_worker`, which is there for Chrome. The other is about Firefox for Android.

Do not change the add-on ID (`miti-bar@sumandhungana.com.np`) in the manifest after publishing, or
Firefox will treat it as a different add-on.

## Microsoft Edge

Edge users can already install from the Chrome Web Store. A separate Edge listing is optional and
makes the extension show up in Edge’s own store. Submit it in
[Partner Center](https://partner.microsoft.com/dashboard/microsoftedge/) with a Microsoft account.

- **Package:** the same zip as Chrome.
- **Store logo:** `logo-300.png`.
- **Description, screenshots and small promo tile:** the same as above.
- **Privacy answers:** the same as above. It collects no personal data.

## Safari (Mac, iPhone and iPad)

Try it in Safari on a Mac first (see `extension/README.md`). It has not been run in Safari itself.

Safari extensions are sold through the App Store, so this needs a paid Apple Developer Program
membership. A Mac is not required:

1. Create an app in [App Store Connect](https://appstoreconnect.apple.com/).
2. Open its Xcode Cloud tab, find the Safari web extension packager, and upload the same zip.
   Some developers report that the packager is missing there; Apple support can help.
3. Test the result with TestFlight, then submit it for review.

- **Description and privacy answers:** the same as above.
- **Screenshots:** the App Store needs its own sizes, taken on a Mac, iPhone or iPad.
- **Privacy policy:** the App Store asks for a web address, so a short page saying that no data is collected is needed.
