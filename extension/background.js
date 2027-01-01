/* Shows today's Nepali date on the toolbar icon and changes it at midnight in Nepal. */
// Chrome runs this as a service worker. Firefox runs it as a page and loads these files from the manifest.
if (typeof importScripts === 'function') importScripts('nepali-calendar.js', 'holidays.js', 'days.js');

var DAY = 86400000;

function update() {
    chrome.alarms.create('midnight', { when: (Math.floor((Date.now() + NepaliCalendar.NEPAL_OFFSET) / DAY) + 1) * DAY - NepaliCalendar.NEPAL_OFFSET + 1000 });

    var ad = NepaliCalendar.todayAD(), bs = NepaliCalendar.toBS(ad);
    if (!bs) return; // past the last year in the table: keep the plain icon
    var weekday = NepaliCalendar.WEEKDAYS_NE[NepaliCalendar.toAD(bs).weekday];
    chrome.action.setTitle({
        title: [PatroDays.formatBSNe(bs) + ', ' + weekday, PatroDays.formatAD(ad)].concat(PatroDays.holidaysOn(bs).map(PatroDays.holidayText)).join('\n')
    });

    // Ready-made images: drawing the digits here sometimes froze the extension in Edge.
    var icon = 'icons/days/' + (PatroDays.isOff(bs) ? 'off' : 'work') + '-' + bs.day + '-';
    chrome.action.setIcon({ path: { 16: icon + '16.png', 32: icon + '32.png', 48: icon + '48.png' } });
}

// The listeners are what make the browser start this worker; each start runs update() below.
chrome.runtime.onInstalled.addListener(function () {});
chrome.runtime.onStartup.addListener(function () {});
chrome.alarms.onAlarm.addListener(update); // the worker may still be running from before midnight
update();
