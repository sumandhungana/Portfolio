/* Time zone, Unix timestamp and date difference tools, shown next to the date converter. */
(function () {
    'use strict';

    var C = window.NepaliCalendar, UI = window.PatroUI, el = UI.el;
    var $ = function (id) { return document.getElementById(id); };
    var DAY = 86400000, NEPAL = 'Asia/Kathmandu';

    // ---- Zones ----

    var ZONES = [
        ['Common', [['Nepal (NPT)', NEPAL], ['UTC / GMT', 'UTC'], ['India (IST)', 'Asia/Kolkata']]],
        ['Asia and the Gulf', [['Bangladesh, Dhaka', 'Asia/Dhaka'], ['China, Beijing', 'Asia/Shanghai'], ['Hong Kong', 'Asia/Hong_Kong'], ['Israel, Jerusalem', 'Asia/Jerusalem'],
            ['Japan, Tokyo', 'Asia/Tokyo'], ['Kuwait', 'Asia/Kuwait'], ['Malaysia, Kuala Lumpur', 'Asia/Kuala_Lumpur'], ['Pakistan, Karachi', 'Asia/Karachi'],
            ['Qatar, Bahrain', 'Asia/Qatar'], ['Saudi Arabia, Riyadh', 'Asia/Riyadh'], ['Singapore', 'Asia/Singapore'], ['South Korea, Seoul', 'Asia/Seoul'],
            ['Thailand, Bangkok', 'Asia/Bangkok'], ['UAE, Oman', 'Asia/Dubai']]],
        ['Europe', [['UK, London', 'Europe/London'], ['Portugal, Lisbon', 'Europe/Lisbon'], ['Germany, France, Italy', 'Europe/Berlin'], ['Finland, Helsinki', 'Europe/Helsinki'], ['Turkey, Istanbul', 'Europe/Istanbul'], ['Russia, Moscow', 'Europe/Moscow']]],
        ['Americas', [['US Eastern, New York', 'America/New_York'], ['US Central, Chicago', 'America/Chicago'], ['US Mountain, Denver', 'America/Denver'], ['US Pacific, Los Angeles', 'America/Los_Angeles'],
            ['Canada, Toronto', 'America/Toronto'], ['Canada, Vancouver', 'America/Vancouver'], ['Brazil, Sao Paulo', 'America/Sao_Paulo']]],
        ['Australia, New Zealand, Africa', [['Australia, Sydney', 'Australia/Sydney'], ['Australia, Brisbane', 'Australia/Brisbane'], ['Australia, Adelaide', 'Australia/Adelaide'], ['Australia, Perth', 'Australia/Perth'],
            ['New Zealand, Auckland', 'Pacific/Auckland'], ['South Africa, Johannesburg', 'Africa/Johannesburg']]]
    ];
    // Shown under the result, so one conversion answers for the usual places.
    var ALSO = [['Nepal', NEPAL], ['UTC', 'UTC'], ['Qatar', 'Asia/Qatar'], ['UAE', 'Asia/Dubai'], ['Malaysia', 'Asia/Kuala_Lumpur'], ['Japan', 'Asia/Tokyo'], ['Sydney', 'Australia/Sydney'], ['London', 'Europe/London'], ['New York', 'America/New_York'], ['Los Angeles', 'America/Los_Angeles']];

    function fillZones(select, value) {
        ZONES.forEach(function (group) {
            var list = el('optgroup');
            list.label = group[0];
            group[1].forEach(function (zone) { list.append(new Option(zone[0], zone[1])); });
            select.append(list);
        });
        select.value = value;
    }

    var formats = {};
    /** The clock in a zone at a moment, as if it were UTC. Read it with the getUTC methods. */
    function wall(ts, zone) {
        var format = formats[zone] = formats[zone] || new Intl.DateTimeFormat('en-US', {
            timeZone: zone, hourCycle: 'h23', era: 'short', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric'
        });
        var p = {};
        format.formatToParts(new Date(ts)).forEach(function (part) { p[part.type] = part.value; });
        var date = new Date(0);
        date.setUTCFullYear(p.era === 'BC' ? 1 - p.year : Number(p.year), p.month - 1, Number(p.day));
        date.setUTCHours(Number(p.hour), Number(p.minute), Number(p.second));
        return date;
    }

    function offset(ts, zone) { return wall(ts, zone).getTime() - Math.floor(ts / 1000) * 1000; }

    /** The moment a zone's clock shows `clock`. A clock change can skip or repeat an hour, and `note` says so. */
    function moment(clock, zone) {
        var before = offset(clock - DAY, zone), after = offset(clock + DAY, zone);
        var found = [clock - before, clock - after].filter(function (ts) { return wall(ts, zone).getTime() === clock; });
        if (!found.length) return { ts: clock - before, note: 'The clocks went forward and skipped this time, so the result uses the time just after.' };
        if (found.length === 2 && found[0] !== found[1]) return { ts: Math.min(found[0], found[1]), note: 'The clocks went back, so this time happened twice. This is the first one.' };
        return { ts: found[0], note: '' };
    }

    // ---- Words ----

    function two(n) { return String(n).padStart(2, '0'); }

    function parts(date) { return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() }; }

    function time(date, seconds) {
        var h = date.getUTCHours();
        return (h % 12 || 12) + ':' + two(date.getUTCMinutes()) + (seconds ? ':' + two(date.getUTCSeconds()) : '') + (h < 12 ? ' am' : ' pm');
    }

    function utcOffset(ms) {
        var minutes = Math.round(Math.abs(ms) / 60000);
        return 'UTC' + (ms < 0 ? '−' : '+') + Math.floor(minutes / 60) + (minutes % 60 ? ':' + two(minutes % 60) : '');
    }

    function bsDate(date) {
        var bs = C.toBS(parts(date));
        return bs ? UI.formatBS(bs) + ' BS' : '';
    }

    function plural(n, word) { return n.toLocaleString('en-US') + ' ' + word + (n === 1 ? '' : 's'); }

    function relative(ts) {
        var left = Math.round(Math.abs(ts - Date.now()) / 1000), unit = [['year', 31556952], ['month', 2629746], ['day', 86400], ['hour', 3600], ['minute', 60], ['second', 1]].find(function (u) { return left >= u[1]; });
        if (!unit) return 'now';
        var text = plural(Math.floor(left / unit[1]), unit[0]);
        return ts > Date.now() ? 'in ' + text : text + ' ago';
    }

    function copyButton(text, label) {
        var button = el('button', 'plain copy', 'Copy');
        button.type = 'button';
        button.setAttribute('aria-label', 'Copy ' + label);
        button.addEventListener('click', function () {
            function done(word) {
                button.textContent = word;
                setTimeout(function () { button.textContent = 'Copy'; }, 1500);
            }
            if (!navigator.clipboard) return done('Not allowed');
            navigator.clipboard.writeText(text).then(function () { done('Copied'); }, function () { done('Not allowed'); });
        });
        return button;
    }

    // Rows of [label, value, can be copied].
    function rows(list, items) {
        list.replaceChildren.apply(list, items.filter(function (item) { return item[1]; }).map(function (item) {
            var row = el('div'), value = el('dd', '', item[1]);
            if (item[2]) value.append(copyButton(item[1], item[0]));
            row.append(el('dt', '', item[0]), value);
            return row;
        }));
    }

    /** Reads a date and time field as if it were UTC, or NaN. */
    function readClock(id) { return $(id).value ? Date.parse($(id).value + 'Z') : NaN; }
    function writeClock(id, date, length) { $(id).value = date.toISOString().slice(0, length); }

    // ---- Time zones ----

    function convertZone() {
        var clock = readClock('zone-time'), from = $('zone-from').value, to = $('zone-to').value;
        $('zone-also').hidden = isNaN(clock);
        if (isNaN(clock)) return UI.showResult($('zone-result'), 'Enter a date and time', 'The converted time appears here.');
        var at = moment(clock, from), there = wall(at.ts, to), here = wall(at.ts, from), gap = (there - here) / 60000;
        var hours = Math.floor(Math.abs(gap) / 60), minutes = Math.abs(gap) % 60;
        var apart = [hours && plural(hours, 'hour'), minutes && plural(minutes, 'minute')].filter(Boolean).join(' ');
        var name = $('zone-to').selectedOptions[0].text;
        UI.showResult($('zone-result'), time(there), UI.formatAD(parts(there)));
        $('zone-result').append(
            el('span', '', [bsDate(there), utcOffset(offset(at.ts, to))].filter(Boolean).join(', ')),
            el('span', '', apart ? name + ' is ' + apart + (gap > 0 ? ' ahead.' : ' behind.') : 'Both places have the same time.'));
        if (at.note) $('zone-result').append(el('span', '', at.note));
        rows($('zone-list'), ALSO.filter(function (zone) { return zone[1] !== to && zone[1] !== from; }).map(function (zone) {
            var date = wall(at.ts, zone[1]);
            return [zone[0], time(date) + ', ' + C.WEEKDAYS[date.getUTCDay()].slice(0, 3) + ' ' + date.getUTCDate() + ' ' + UI.AD_MONTHS[date.getUTCMonth()].slice(0, 3)];
        }));
    }

    // ---- Unix timestamp ----

    var UNITS = [['seconds', 1e11, 1000], ['milliseconds', 1e14, 1], ['microseconds', 1e17, 1e-3], ['nanoseconds', Infinity, 1e-6]];

    function readStamp() {
        var text = $('unix-stamp').value.replace(/[\s,_]/g, ''), output = $('unix-result');
        $('unix-list').replaceChildren();
        if (!text) return UI.showResult(output, 'Enter a timestamp', 'Seconds, milliseconds, microseconds and nanoseconds all work.');
        var value = /^[-+]?\d+(\.\d+)?$/.test(text) ? Number(text) : NaN;
        var unit = UNITS.find(function (u) { return Math.abs(value) < u[1]; }), ts = unit ? Math.floor(value * unit[2] + 1e-6) : NaN;
        if (!(Math.abs(ts) <= 8.64e15 - DAY)) return UI.showResult(output, 'Not a timestamp', 'Enter a number, such as 1700000000.');
        var nepal = wall(ts, NEPAL), utc = new Date(ts);
        UI.showResult(output, time(nepal, true) + ' in Nepal', UI.formatAD(parts(nepal)));
        output.append(el('span', '', [bsDate(nepal), 'read as ' + unit[0]].filter(Boolean).join(', ')));
        rows($('unix-list'), [['UTC', time(utc, true) + ', ' + utc.getUTCDate() + ' ' + UI.AD_MONTHS[utc.getUTCMonth()].slice(0, 3) + ' ' + utc.getUTCFullYear()], ['ISO 8601', utc.toISOString(), true], ['Relative', relative(ts)]]);
    }

    function makeStamp() {
        var clock = readClock('unix-time'), list = $('stamp-list');
        list.replaceChildren();
        if (isNaN(clock)) return UI.showResult($('stamp-result'), 'Enter a date and time', 'The timestamp appears here.');
        var at = moment(clock, $('unix-zone').value);
        UI.showResult($('stamp-result'), String(at.ts / 1000), 'Seconds since 1 January 1970, UTC');
        if (at.note) $('stamp-result').append(el('span', '', at.note));
        rows(list, [['Seconds', String(at.ts / 1000), true], ['Milliseconds', String(at.ts), true], ['ISO 8601', new Date(at.ts).toISOString(), true]]);
    }

    // ---- Days between ----

    function isBS() { return document.querySelector('[name="span-calendar"]:checked').value === 'bs'; }

    function monthDays(year, month) { return isBS() ? C.daysInMonth(year, month) : new Date(Date.UTC(year, month, 0)).getUTCDate(); }

    function fillMonths() {
        ['start', 'end'].forEach(function (who) {
            var select = $(who + '-month'), month = select.value || 1;
            select.replaceChildren();
            UI.fillSelect(select, isBS() ? C.MONTHS.map(function (name, i) { return name + ' ' + C.MONTHS_NE[i]; }) : UI.AD_MONTHS, 1);
            select.value = month;
        });
    }

    function writeDate(who, date) { ['year', 'month', 'day'].forEach(function (part) { $(who + '-' + part).value = date[part]; }); }

    // Day number of a date in the chosen calendar, or NaN.
    function dayNumber(date) {
        if (isBS()) date = C.toAD(date);
        if (!date || !(date.year >= 1000 && date.year <= 9999)) return NaN;
        var d = new Date(Date.UTC(date.year, date.month - 1, date.day));
        return d.getUTCMonth() === date.month - 1 && d.getUTCDate() === date.day ? d.getTime() / DAY : NaN;
    }

    function countDays() {
        var a = UI.readDate('start'), b = UI.readDate('end'), from = dayNumber(a), to = dayNumber(b), output = $('span-result');
        $('span-list').replaceChildren();
        if (!a.year || !a.day || !b.year || !b.day) return UI.showResult(output, 'Enter two dates', 'For an age, enter the date of birth and leave today as the end.');
        if (isNaN(from) || isNaN(to)) {
            return UI.showResult(output, 'Check the ' + (isNaN(from) ? 'start' : 'end') + ' date', isBS() ? 'Enter a valid date from ' + C.FIRST_YEAR + ' to ' + C.LAST_YEAR + ' BS.' : 'Enter a valid date with a four-digit year.');
        }
        if (from > to) { var swap = a; a = b; b = swap; }
        var days = Math.abs(to - from), months = (b.year - a.year) * 12 + b.month - a.month, rest = b.day - a.day;
        if (rest < 0) { // the last month is not complete
            months--;
            var last = b.month === 1 ? monthDays(b.year - 1, 12) : monthDays(b.year, b.month - 1);
            rest = Math.max(0, last - a.day) + b.day;
        }
        var years = Math.floor(months / 12);
        var text = [years && plural(years, 'year'), months % 12 && plural(months % 12, 'month'), rest && plural(rest, 'day')].filter(Boolean).join(', ') || 'Same day';
        UI.showResult(output, text, from > to ? 'The end date is before the start date.' : 'The end date itself is not counted.');
        if (days) {
            rows($('span-list'), [['Total days', days.toLocaleString('en-US')], ['Weeks', plural(Math.floor(days / 7), 'week') + (days % 7 ? ', ' + plural(days % 7, 'day') : '')], ['Hours', (days * 24).toLocaleString('en-US')]]);
        }
    }

    function changeCalendar() {
        // Keep the same days when switching between BS and AD.
        ['start', 'end'].forEach(function (who) {
            var date = UI.readDate(who), other = isBS() ? C.toBS(date) : C.toAD(date);
            if (other) writeDate(who, other);
            else ['year', 'day'].forEach(function (part) { $(who + '-' + part).value = ''; });
        });
        var values = ['start', 'end'].map(function (who) { return $(who + '-month').value; });
        fillMonths();
        ['start', 'end'].forEach(function (who, i) { $(who + '-month').value = values[i]; });
    }

    // ---- Start ----

    fillZones($('zone-from'), NEPAL);
    fillZones($('zone-to'), 'UTC');
    fillZones($('unix-zone'), NEPAL);
    fillMonths();
    writeDate('end', C.toBS(C.todayAD()));

    function zoneNow() { writeClock('zone-time', wall(Date.now(), $('zone-from').value), 16); convertZone(); }
    function stampNow() { $('unix-stamp').value = Math.floor(Date.now() / 1000); readStamp(); }
    function clockNow() { writeClock('unix-time', wall(Date.now(), $('unix-zone').value), 19); makeStamp(); }
    zoneNow();
    stampNow();
    clockNow();
    countDays();

    $('zone-now').addEventListener('click', zoneNow);
    $('stamp-now').addEventListener('click', stampNow);
    $('clock-now').addEventListener('click', clockNow);
    $('zone-swap').addEventListener('click', function () {
        var from = $('zone-from').value, to = $('zone-to').value, clock = readClock('zone-time');
        if (!isNaN(clock)) writeClock('zone-time', wall(moment(clock, from).ts, to), 16); // the same moment, seen from the other side
        $('zone-from').value = to;
        $('zone-to').value = from;
        convertZone();
    });
    [['zone-form', convertZone], ['stamp-form', readStamp], ['clock-form', makeStamp], ['span-form', countDays]].forEach(function (pair) {
        $(pair[0]).addEventListener('input', function (event) {
            if (event.target.name === 'span-calendar') changeCalendar();
            pair[1]();
        });
        $(pair[0]).addEventListener('submit', function (event) { event.preventDefault(); });
    });
})();
