/*
 * The panchanga of one moment at one place. No DOM. Limbs, lagna, grahas, ghadi since sunrise, hora, choghadiya,
 * the muhurta of the day, tara and chandra bala, and the next sankranti, Ekadashi, Purnima and Aunsi.
 */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory;
    else root.PanchangaNow = factory(root.NepaliCalendar, root.Kundali, root.SkyGuide);
})(typeof self !== 'undefined' ? self : this, function (C, K, S) {
    'use strict';

    var MINUTE = 60000, HOUR = 3600000, DAY = 86400000;
    // Day lords of the hora, from the slowest to the fastest: Saturn, Jupiter, Mars, Sun, Venus, Mercury, Moon (index in kundali.js)
    var SPEED = [6, 4, 2, 0, 5, 3, 1], DAY_LORD = [0, 1, 2, 3, 4, 5, 6];
    var CHOGHADIYA = { Udveg: ['उद्वेग', -1, 'worry, though official work is allowed'], Char: ['चर', 0, 'travel and movement'], Labh: ['लाभ', 1, 'trade, study and gain'], Amrit: ['अमृत', 1, 'anything good'], Kaal: ['काल', -1, 'delay'], Shubh: ['शुभ', 1, 'ceremonies and good work'], Rog: ['रोग', -1, 'strain and quarrels'] };
    var BY_DAY = ['Udveg', 'Char', 'Labh', 'Amrit', 'Kaal', 'Shubh', 'Rog'], BY_NIGHT = ['Shubh', 'Amrit', 'Char', 'Rog', 'Kaal', 'Labh', 'Udveg'];
    // First choghadiya of the day and of the night, Sunday to Saturday
    var FIRST_DAY = ['Udveg', 'Amrit', 'Rog', 'Labh', 'Shubh', 'Char', 'Kaal'], FIRST_NIGHT = ['Shubh', 'Char', 'Kaal', 'Udveg', 'Amrit', 'Rog', 'Labh'];
    // Which eighth of the day, Sunday to Saturday
    var RAHU = [8, 2, 7, 5, 6, 4, 3], YAMA = [5, 4, 3, 2, 1, 7, 6], GULIKA = [7, 6, 5, 4, 3, 2, 1];
    var TARA = [['Janma', 'जन्म', 0, 'Take it gently and avoid big starts.'], ['Sampat', 'सम्पत्', 1, 'Good for money and work.'], ['Vipat', 'विपत्', -1, 'Go carefully and double-check.'], ['Kshema', 'क्षेम', 1, 'Good for health and home.'], ['Pratyari', 'प्रत्यरि', -1, 'Expect obstacles, so keep plans simple.'], ['Sadhaka', 'साधक', 1, 'Good for reaching a goal.'], ['Vadha', 'वध', -1, 'Rest, and leave important matters for another day.'], ['Mitra', 'मित्र', 1, 'Good for friends and agreements.'], ['Ati Mitra', 'अति मित्र', 1, 'Very friendly. A good day to ask for help.']];
    // Nature of each nakshatra, Ashwini to Revati
    var NATURE = { s: ['Swift', 'क्षिप्र', 'trade, travel, study and short tasks'], u: ['Fierce', 'उग्र', 'bold or difficult tasks, not ceremonies'], m: ['Mixed', 'मिश्र', 'routine work'], f: ['Fixed', 'ध्रुव', 'lasting things, such as foundations, planting and moving in'], t: ['Tender', 'मृदु', 'friendship, arts, love and new clothes'], h: ['Sharp', 'तीक्ष्ण', 'breaking a habit or finishing something hard'], c: ['Movable', 'चर', 'travel, vehicles and gardens'] };
    var NATURE_OF = 'sumfthcshuufstcmthhufcccuft';
    var TITHI = [['Nanda', 'नन्दा', 'joy and celebration'], ['Bhadra', 'भद्रा', 'health and steady work'], ['Jaya', 'जया', 'contests and overcoming difficulty'], ['Rikta', 'रिक्ता', 'clearing and finishing, not new beginnings'], ['Purna', 'पूर्णा', 'completing and beginning good work']];

    function norm(x) { return (x % 360 + 360) % 360; }
    function dayOf(ts) { var d = new Date(ts); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() }; }
    function weekday(ad) { return new Date(Date.UTC(ad.year, ad.month - 1, ad.day)).getUTCDay(); }
    function lords(first, n) { var at = SPEED.indexOf(first); return Array.from({ length: n }, function (_, i) { return SPEED[(at + i) % 7]; }); }

    /** When something that is true for a while stops being the same, to within half a minute. */
    function change(read, ts, step, limit) {
        var was = read(ts), a = ts, b = ts;
        do { a = b; b += step; if (b > ts + limit) return null; } while (read(b) === was);
        while (b - a > MINUTE / 2) { var m = (a + b) / 2; if (read(m) === was) a = m; else b = m; }
        return b;
    }

    var STEP = [DAY, DAY / 4, 2 * DAY, DAY / 2, 5 * DAY, DAY, 10 * DAY, 10 * DAY, 10 * DAY];
    function graha(i, ts) {
        var lon = K.longitude(i, ts), back = i > 6 || i > 1 && norm(K.longitude(i, ts + DAY / 4) - K.longitude(i, ts - DAY / 4)) > 180;
        return { index: i, lon: lon, rashi: Math.floor(lon / 30), degrees: lon % 30, nakshatra: Math.floor(lon / (360 / 27)), pada: Math.floor(lon / (10 / 3)) % 4 + 1, back: back };
    }
    /** When a graha leaves its rashi. It may come back if it turns retrograde. */
    function leaves(i, ts) { return change(function (t) { return Math.floor(K.longitude(i, t) / 30); }, ts, STEP[i], 1200 * DAY); }

    /** place: { lat, lon, zone }. */
    function read(ts, place) {
        var shift = S.offset(place.zone, ts) * MINUTE, civil = dayOf(ts + shift), sun = C.sunTimes(civil, place);
        if (!isFinite(sun.sunrise + sun.sunset)) return null;
        // The Hindu day runs from sunrise to sunrise.
        var hindu = ts < sun.sunrise ? dayOf(ts + shift - DAY) : civil, own = ts < sun.sunrise ? C.sunTimes(hindu, place) : sun, next = ts < sun.sunrise ? sun.sunrise : C.sunTimes(dayOf(ts + shift + DAY), place).sunrise;
        var w = weekday(hindu), cw = weekday(civil), light = ts < own.sunset, from = light ? own.sunrise : own.sunset, to = light ? own.sunset : next;

        var parts = function (names, a, b, n) { return names.map(function (x, i) { var start = a + (b - a) * i / n, end = a + (b - a) * (i + 1) / n; return { name: x, start: start, end: end, now: ts >= start && ts < end }; }); };
        var all = lords(DAY_LORD[w], 24), hora = parts(all.slice(0, 12), own.sunrise, own.sunset, 12).concat(parts(all.slice(12), own.sunset, next, 12));
        var turn = function (list, first) { var at = list.indexOf(first); return Array.from({ length: 8 }, function (_, i) { return list[(at + i) % 7]; }); };
        var choghadiya = parts(turn(BY_DAY, FIRST_DAY[w]), own.sunrise, own.sunset, 8).concat(parts(turn(BY_NIGHT, FIRST_NIGHT[w]), own.sunset, next, 8));

        // The muhurta of the calendar day, so that someone awake before dawn sees the day ahead.
        var eighth = (sun.sunset - sun.sunrise) / 8, slot = function (name, ne, kind, n, about) { return { name: name, ne: ne, kind: kind, start: sun.sunrise + eighth * (n - 1), end: sun.sunrise + eighth * n, about: about }; }, fifteenth = (sun.sunset - sun.sunrise) / 15;
        var muhurta = [
            { name: 'Brahma muhurta', ne: 'ब्रह्म मुहूर्त', kind: 1, start: sun.sunrise - 96 * MINUTE, end: sun.sunrise - 48 * MINUTE, about: 'Meditation, prayer and study.' },
            { name: 'Abhijit muhurta', ne: 'अभिजित् मुहूर्त', kind: cw === 3 ? 0 : 1, start: sun.sunrise + 7 * fifteenth, end: sun.sunrise + 8 * fifteenth, about: cw === 3 ? 'Usually not counted on a Wednesday.' : 'The middle of the day, good for most work.' },
            slot('Rahu Kaal', 'राहु काल', -1, RAHU[cw], 'Tradition avoids starting new things.'), slot('Yamaganda', 'यमगण्ड', -1, YAMA[cw], 'Tradition avoids travel and new work.'), slot('Gulika Kaal', 'गुलिक काल', 0, GULIKA[cw], 'What is done now is said to repeat, so choose well.')
        ].sort(function (a, b) { return a.start - b.start; });
        muhurta.forEach(function (m) { m.now = ts >= m.start && ts < m.end; });

        var limbs = C.limbs(ts), moon = norm(C.sky(ts).moon), rising = function (t) { return Math.floor(K.lagna(t, place) / 30); }, lagna = K.lagna(ts, place);
        return {
            ts: ts, civil: civil, hindu: hindu, weekday: w, civilWeekday: cw, sunrise: sun.sunrise, sunset: sun.sunset, dayStart: own.sunrise, light: light, part: { start: from, end: to },
            limbs: limbs, lagna: { lon: lagna, rashi: Math.floor(lagna / 30), degrees: lagna % 30, until: change(rising, ts, 4 * MINUTE, 12 * HOUR) },
            grahas: Array.from({ length: 9 }, function (_, i) { return graha(i, ts); }), hora: hora, choghadiya: choghadiya, muhurta: muhurta,
            bhadra: /^Vishti/.test(limbs.karana.name), panchak: moon >= 300, panchakUntil: moon >= 300 ? change(function (t) { return norm(C.sky(t).moon) >= 300; }, ts, DAY / 4, 8 * DAY) : null,
            nature: NATURE[NATURE_OF[limbs.nakshatra.index]], tithiKind: TITHI[limbs.tithi.index % 15 % 5]
        };
    }

    /** What the Moon's place means for someone born with the Moon at a nakshatra and rashi. */
    function personal(birth, ts) {
        var moon = C.sky(ts), tara = (moon.nakshatra - birth.nakshatra + 27) % 9, place = (moon.moonRashi - birth.rashi + 12) % 12 + 1;
        return { tara: TARA[tara], place: place, moon: [1, 3, 6, 7, 10, 11].indexOf(place) >= 0 ? 1 : place === 8 ? -1 : [4, 12].indexOf(place) >= 0 ? -1 : 0 };
    }

    /** The next start of each: { name, ne, ts }. */
    function ahead(ts) {
        var tithi = function (wanted, name, ne) { for (var t = ts, i = 0; i < 32; i++) { var end = C.limbs(t).tithi.end; t = end + MINUTE; if (wanted.indexOf(C.tithiAt(t).index) >= 0) return { name: name, ne: ne, ts: end }; } };
        var sankranti = change(function (t) { return C.sky(t).sunRashi; }, ts, DAY, 33 * DAY), rashi = C.sky(sankranti + MINUTE).sunRashi;
        return [{ name: C.RASHI[rashi] + ' Sankranti', ne: C.RASHI_NE[rashi] + ' सङ्क्रान्ति', ts: sankranti }, tithi([10, 25], 'Ekadashi', 'एकादशी'), tithi([14], 'Purnima', 'पूर्णिमा'), tithi([29], 'Aunsi', 'औंसी')].sort(function (a, b) { return a.ts - b.ts; });
    }

    return { read: read, personal: personal, ahead: ahead, leaves: leaves, CHOGHADIYA: CHOGHADIYA };
});
