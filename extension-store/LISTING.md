# Chrome Web Store listing for Miti Bar

Copy these into the [Developer Dashboard](https://chrome.google.com/webstore/devconsole).

## Package

Upload `miti-bar-1.0.0.zip`. For a later release, raise `version` in
`extension/manifest.json`, run `node extension-store/pack.js`, and upload the new zip.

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
