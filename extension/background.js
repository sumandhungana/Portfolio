/* Draws today's Nepali date on the toolbar icon and redraws it at midnight in Nepal. */
// Chrome runs this as a service worker. Firefox runs it as a page and loads these files from the manifest.
if (typeof importScripts === 'function') importScripts('nepali-calendar.js', 'holidays.js', 'days.js');

var DAY = 86400000;

function drawIcon(size, text, color) {
    var ctx = new OffscreenCanvas(size, size).getContext('2d');
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(0, 0, size, size, size * 0.18);
    ctx.fill();

    // Scale the digits to fill the icon, since they are only 16 pixels tall on most screens.
    var font = function (px) { return '700 ' + px + 'px "Nirmala UI", "Kohinoor Devanagari", "Noto Sans Devanagari", sans-serif'; };
    ctx.font = font(100);
    var box = ctx.measureText(text);
    var width = box.actualBoundingBoxLeft + box.actualBoundingBoxRight, height = box.actualBoundingBoxAscent + box.actualBoundingBoxDescent;
    var scale = size * 0.84 / Math.max(width, height);
    ctx.font = font(100 * scale);
    ctx.fillStyle = '#fff';
    ctx.fillText(text, (size - width * scale) / 2 + box.actualBoundingBoxLeft * scale, (size - height * scale) / 2 + box.actualBoundingBoxAscent * scale);
    return ctx.getImageData(0, 0, size, size);
}

function update() {
    chrome.alarms.create('midnight', { when: (Math.floor((Date.now() + NepaliCalendar.NEPAL_OFFSET) / DAY) + 1) * DAY - NepaliCalendar.NEPAL_OFFSET + 1000 });

    var ad = NepaliCalendar.todayAD(), bs = NepaliCalendar.toBS(ad);
    if (!bs) return; // past the last year in the table: keep the plain icon
    var color = PatroDays.isOff(bs) ? '#c0232c' : '#12372f', images = {};
    [16, 24, 32, 48].forEach(function (size) { images[size] = drawIcon(size, NepaliCalendar.digits(bs.day), color); });
    chrome.action.setIcon({ imageData: images });

    var weekday = NepaliCalendar.WEEKDAYS_NE[NepaliCalendar.toAD(bs).weekday];
    chrome.action.setTitle({
        title: [PatroDays.formatBSNe(bs) + ', ' + weekday, PatroDays.formatAD(ad)].concat(PatroDays.holidaysOn(bs).map(PatroDays.holidayText)).join('\n')
    });
}

// The listeners are what make the browser start this worker; each start runs update() below.
chrome.runtime.onInstalled.addListener(function () {});
chrome.runtime.onStartup.addListener(function () {});
chrome.alarms.onAlarm.addListener(update); // the worker may still be running from before midnight
update();
