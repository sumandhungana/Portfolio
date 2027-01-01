/*
 * What can be seen in the sky from a place, and what is coming up. No DOM. Uses Astronomy Engine (lib/astronomy).
 * Times are timestamps, angles are degrees, and azimuth runs from north through east.
 */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory;
    else root.SkyGuide = factory(root.Astronomy);
})(typeof self !== 'undefined' ? self : this, function (A) {
    'use strict';

    var DAY = 86400000, MINUTE = 60000, EYE = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'];
    var COMPASS = [['north', 'उत्तर'], ['north-east', 'उत्तरपूर्व'], ['east', 'पूर्व'], ['south-east', 'दक्षिणपूर्व'], ['south', 'दक्षिण'], ['south-west', 'दक्षिणपश्चिम'], ['west', 'पश्चिम'], ['north-west', 'उत्तरपश्चिम']];
    var PHASES = ['New Moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full Moon', 'Waning gibbous', 'Last quarter', 'Waning crescent'];

    // Shared by the Universe and Sky now
    var PLACES = [['Kathmandu', 27.717, 85.324, 1300, 'Asia/Kathmandu'], ['Pokhara', 28.21, 83.986, 820, 'Asia/Kathmandu'], ['Biratnagar', 26.455, 87.27, 80, 'Asia/Kathmandu'], ['Janakpur', 26.729, 85.926, 75, 'Asia/Kathmandu'], ['Nepalgunj', 28.05, 81.617, 150, 'Asia/Kathmandu'], ['Dhangadhi', 28.694, 80.594, 180, 'Asia/Kathmandu'], ['Jumla', 29.275, 82.184, 2500, 'Asia/Kathmandu'],
        ['Delhi', 28.614, 77.209, 215, 'Asia/Kolkata'], ['Doha', 25.285, 51.531, 10, 'Asia/Qatar'], ['Dubai', 25.205, 55.271, 5, 'Asia/Dubai'], ['Kuala Lumpur', 3.139, 101.687, 60, 'Asia/Kuala_Lumpur'], ['Seoul', 37.567, 126.978, 40, 'Asia/Seoul'], ['Tokyo', 35.677, 139.65, 40, 'Asia/Tokyo'], ['Sydney', -33.869, 151.209, 50, 'Australia/Sydney'], ['London', 51.507, -.128, 20, 'Europe/London'], ['New York', 40.713, -74.006, 10, 'America/New_York']
    ].map(function (p) { return { name: p[0], lat: p[1], lon: p[2], height: p[3], zone: p[4] }; });

    function observer(place) { return new A.Observer(place.lat, place.lon, place.height || 0); }
    function time(t) { return t ? t.date.getTime() : null; }
    function compass(azimuth) { return COMPASS[Math.round(azimuth / 45) % 8]; }

    /** Height and direction of a planet, the Moon or the Sun. */
    function spot(body, ts, obs) {
        var date = new Date(ts), eq = A.Equator(body, date, obs, true, true), h = A.Horizon(date, obs, eq.ra, eq.dec, 'normal');
        return { alt: h.altitude, az: h.azimuth };
    }
    /** The same for a star, from its J2000 right ascension in hours and declination. */
    function starSpot(ra, dec, ts, obs) {
        var a = ra * 15 * Math.PI / 180, d = dec * Math.PI / 180, when = A.MakeTime(new Date(ts));
        var h = A.HorizonFromVector(A.RotateVector(A.Rotation_EQJ_HOR(when, obs), new A.Vector(Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d), when)), 'normal');
        return { alt: h.lat, az: h.lon };
    }

    /** Minutes ahead of UTC in a time zone at a moment, daylight saving included. */
    function offset(zone, ts) {
        var p = {};
        new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(new Date(ts)).forEach(function (x) { p[x.type] = Number(x.value); });
        return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(ts / 1000) * 1000) / MINUTE);
    }

    function phaseOf(ts) {
        var angle = A.MoonPhase(new Date(ts));
        return { name: PHASES[Math.round(angle / 45) % 8], lit: A.Illumination('Moon', new Date(ts)).phase_fraction, angle: angle };
    }

    /**
     * The night that begins on the local date of ts: sunset, sunrise, the Moon and the five planets seen without a telescope.
     * Returns null where the Sun does not set or rise.
     */
    function night(ts, place) {
        var obs = observer(place), shift = offset(place.zone, ts) * MINUTE, noon = Math.floor((ts + shift) / DAY) * DAY + DAY / 2 - shift;
        var set = time(A.SearchRiseSet('Sun', obs, -1, new Date(noon), 1)), rise = set && time(A.SearchRiseSet('Sun', obs, 1, new Date(set), 1));
        if (!set || !rise) return null;
        var planets = EYE.map(function (body) {
            var margin = (body === 'Venus' ? 20 : 40) * MINUTE, low = body === 'Mercury' || body === 'Venus' ? 5 : 10, best = null, from = null, to = null;
            for (var t = set + margin; t <= rise - margin; t += 10 * MINUTE) {
                var s = spot(body, t, obs);
                if (s.alt < low) continue;
                if (from === null) from = t;
                to = t;
                if (!best || s.alt > best.alt) best = { ts: t, alt: s.alt, az: s.az };
            }
            var early = from !== null && from < set + 90 * MINUTE, late = to !== null && to > rise - 90 * MINUTE;
            return { body: body, seen: !!best, best: best, from: from, to: to, mag: A.Illumination(body, new Date(best ? best.ts : set)).mag, when: !best ? 'none' : early && late ? 'all night' : early ? 'evening' : late ? 'before dawn' : 'late' };
        });
        return {
            set: set, rise: rise, dark: set + 75 * MINUTE, planets: planets, phase: phaseOf(set + 2 * 60 * MINUTE),
            moonrise: time(A.SearchRiseSet('Moon', obs, 1, new Date(set), 1)), moonset: time(A.SearchRiseSet('Moon', obs, -1, new Date(set), 1))
        };
    }

    // ---- What is coming ----

    var SHOWERS = [['Quadrantids', 1, 4, 'after midnight, in the north-east'], ['Lyrids', 4, 22, 'after midnight'], ['Eta Aquariids', 5, 6, 'before dawn, in the east'], ['Perseids', 8, 13, 'after midnight'], ['Orionids', 10, 21, 'after midnight'], ['Leonids', 11, 18, 'before dawn'], ['Geminids', 12, 14, 'from late evening']];

    /** Events for about a year, and eclipses for two and a half: { ts, kind, title, text, bodies }. */
    function events(from, place) {
        var out = [], obs = observer(place), end = from + 365 * DAY, far = from + 913 * DAY, start = new Date(from), t, i;
        var add = function (ts, kind, title, text, bodies) { out.push({ ts: ts, kind: kind, title: title, text: text, bodies: bodies || [] }); };
        var up = function (body, ts) { return ts !== null && spot(body, ts, obs).alt > 0; };

        // Eclipses of the Moon look the same from everywhere the Moon is up.
        for (var l = A.SearchLunarEclipse(start); time(l.peak) < far; l = A.NextLunarEclipse(l.peak)) {
            t = time(l.peak);
            if (l.kind === 'penumbral') continue; // too faint to notice
            var half = l.sd_partial * MINUTE, seen = up('Moon', t - half) || up('Moon', t) || up('Moon', t + half);
            add(t, 'lunar', (l.kind === 'total' ? 'Total' : 'Partial') + ' eclipse of the Moon', seen ? (up('Moon', t) ? 'The greatest eclipse can be seen from ' + place.name + ', if the sky is clear.' : 'Part of it can be seen from ' + place.name + ', close to moonrise or moonset.') + ' It is safe to watch with your eyes.' : 'It cannot be seen from ' + place.name + '.', ['Moon']);
            out[out.length - 1].seen = seen;
        }
        for (var g = A.SearchGlobalSolarEclipse(start); time(g.peak) < far; g = A.NextGlobalSolarEclipse(g.peak)) {
            t = time(g.peak);
            var here = A.SearchLocalSolarEclipse(new Date(t - DAY), obs), mine = Math.abs(time(here.peak.time) - t) < DAY / 2 && [here.partial_begin, here.peak, here.partial_end].some(function (x) { return x.altitude > 0; });
            var shown = mine ? [here.partial_begin, here.peak, here.partial_end].filter(function (x) { return x.altitude > 0; }) : null, percent = mine ? Math.round(here.obscuration * 100) : 0;
            if (mine && percent < 1) mine = false;
            add(mine && here.peak.altitude > 0 ? time(here.peak.time) : t, 'solar', { total: 'Total', annular: 'Annular', partial: 'Partial', hybrid: 'Total' }[g.kind] + ' eclipse of the Sun', mine ? 'From ' + place.name + ' it is ' + (here.kind === 'total' ? 'total.' : 'partial, with up to ' + percent + '% of the Sun covered' + (shown.length < 3 ? ', though part of it happens below the horizon.' : '.')) : 'It cannot be seen from ' + place.name + '.', ['Sun', 'Moon']);
            out[out.length - 1].seen = mine;
        }

        for (var q = A.SearchMoonQuarter(start); time(q.time) < from + 62 * DAY; q = A.NextMoonQuarter(q)) {
            if (q.quarter === 0) add(time(q.time), 'moon', 'New Moon औंसी', 'A dark night, good for stars.', ['Moon']);
            if (q.quarter === 2) {
                var km = A.Illumination('Moon', q.time).geo_dist * A.KM_PER_AU;
                add(time(q.time), 'moon', 'Full Moon पूर्णिमा', km < 360000 ? 'The Moon is close to the Earth, so it looks a little larger than usual.' : 'The Moon rises around sunset and is up all night.', ['Moon']);
            }
        }
        var year = start.getUTCFullYear();
        for (i = year; i <= year + 1; i++) {
            var s = A.Seasons(i);
            [[s.mar_equinox, 'March equinox', 'Day and night are almost equal. Spring begins in the north.'], [s.jun_solstice, 'June solstice', 'The longest day of the year in Nepal.'], [s.sep_equinox, 'September equinox', 'Day and night are almost equal. Autumn begins in the north.'], [s.dec_solstice, 'December solstice', 'The shortest day of the year in Nepal.']].forEach(function (x) { add(time(x[0]), 'season', x[1], x[2], ['Earth']); });
            SHOWERS.forEach(function (m) {
                var when = Date.UTC(i, m[1] - 1, m[2]) - 3 * 3600000, lit = phaseOf(when).lit;
                add(when, 'meteors', m[0] + ' meteor shower', 'Best ' + m[3] + ', away from city lights. ' + (lit > .6 ? 'Bright moonlight will hide many meteors this time.' : lit > .25 ? 'The Moon gives some light, so expect fewer faint ones.' : 'The Moon is thin or away, so the sky will be dark.'), ['Earth']);
            });
        }
        ['Mars', 'Jupiter', 'Saturn'].forEach(function (b) { t = time(A.SearchRelativeLongitude(b, 0, start)); add(t, 'planet', b + ' at its best', 'It is opposite the Sun, so it is bright and up all night.', [b]); });
        ['Mercury', 'Venus'].forEach(function (b) { var e = A.SearchMaxElongation(b, start); add(time(e.time), 'planet', b + ' far from the Sun', 'A good time to find it ' + (e.visibility === 'evening' ? 'in the west after sunset.' : 'in the east before sunrise.'), [b]); });

        // Two planets close together, where they can be seen away from the Sun
        for (i = 0; i < EYE.length; i++) for (var j = 0; j < i; j++) {
            var a = EYE[j], b = EYE[i], last = Infinity, before = Infinity;
            for (t = from; t < end; t += DAY) {
                var gap = A.AngleBetween(A.GeoVector(a, new Date(t), true), A.GeoVector(b, new Date(t), true));
                if (last <= before && last < gap && last < 1.5 && A.AngleFromSun(a, new Date(t - DAY)) > 15) add(t - DAY, 'meeting', a + ' and ' + b + ' close together', 'They are about ' + (last < 1 ? 'one degree or less' : last.toFixed(1) + ' degrees') + ' apart, ' + (A.Elongation(a, new Date(t - DAY)).visibility === 'evening' ? 'in the evening sky.' : 'in the morning sky.'), [a, b]);
                before = last; last = gap;
            }
        }
        return out.filter(function (e) { return e.ts > from && e.ts < (e.kind === 'lunar' || e.kind === 'solar' ? far : end); }).sort(function (x, y) { return x.ts - y.ts; });
    }

    return { places: PLACES, observer: observer, spot: spot, starSpot: starSpot, compass: compass, offset: offset, night: night, events: events, phaseOf: phaseOf, EYE: EYE };
});
