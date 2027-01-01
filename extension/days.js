/* Holiday lookups and date wording, shared by the popup and the toolbar icon. */
var PatroDays = (function () {
    'use strict';

    var C = NepaliCalendar;
    var AD_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

    function holidaysOn(bs) {
        var key = bs.month * 100 + bs.day;
        return (NEPALI_HOLIDAYS[bs.year] || []).filter(function (h) {
            var end = h[4] || h;
            return h[0] * 100 + h[1] <= key && key <= end[0] * 100 + end[1];
        }).map(function (h) { return { name: h[2], scope: h[3] }; });
    }

    /** Saturdays and holidays that apply to everyone. */
    function isOff(bs) {
        return C.toAD(bs).weekday === 6 || holidaysOn(bs).some(function (h) { return !h.scope; });
    }

    /** The first holiday to start after a day, or null when none is listed. */
    function nextHoliday(bs) {
        var from = C.toAD(bs), found = null;
        [bs.year, bs.year + 1].forEach(function (year) {
            (NEPALI_HOLIDAYS[year] || []).forEach(function (h) {
                var start = { year: year, month: h[0], day: h[1] };
                var days = daysBetween(from, C.toAD(start));
                if (days > 0 && (!found || days < found.days)) found = { name: h[2], scope: h[3], date: start, days: days };
            });
        });
        return found;
    }

    /** Every holiday of this year that is running or still to come, in order. `days` is 0 or less while it is running. */
    function comingHolidays(bs) {
        var from = C.toAD(bs);
        return (NEPALI_HOLIDAYS[bs.year] || []).map(function (h) {
            var start = { year: bs.year, month: h[0], day: h[1] }, end = h[4] ? { year: bs.year, month: h[4][0], day: h[4][1] } : start;
            return { name: h[2], scope: h[3], date: start, end: end, days: daysBetween(from, C.toAD(start)), left: daysBetween(from, C.toAD(end)) };
        }).filter(function (h) { return h.left >= 0; });
    }

    function daysBetween(a, b) {
        return Math.round((Date.UTC(b.year, b.month - 1, b.day) - Date.UTC(a.year, a.month - 1, a.day)) / 86400000);
    }

    return {
        AD_MONTHS: AD_MONTHS, holidaysOn: holidaysOn, isOff: isOff, nextHoliday: nextHoliday, comingHolidays: comingHolidays, daysBetween: daysBetween,
        holidayText: function (h) { return h.name + (h.scope ? ' (' + h.scope + ')' : ''); },
        formatBS: function (bs) { return bs.day + ' ' + C.MONTHS[bs.month - 1] + ' ' + bs.year; },
        formatBSNe: function (bs) { return C.digits(bs.year) + ' ' + C.MONTHS_NE[bs.month - 1] + ' ' + C.digits(bs.day); },
        formatAD: function (ad) { return ad.day + ' ' + AD_MONTHS[ad.month - 1] + ' ' + ad.year; }
    };
})();
