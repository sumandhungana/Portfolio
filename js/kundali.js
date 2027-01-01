/*
 * Janma kundali calculations. No DOM. Sidereal zodiac with the Lahiri ayanamsa and whole-sign houses.
 * Sun, Moon and panchanga come from nepali-calendar.js, the planets from Astronomy Engine (lib/astronomy).
 */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory;
    else root.Kundali = factory(root.NepaliCalendar, root.Astronomy);
})(typeof self !== 'undefined' ? self : this, function (C, Astronomy) {
    'use strict';

    var DAY = 86400000, RAD = Math.PI / 180, NAK = 360 / 27;
    var DASHA_YEAR = 365.25 * DAY;

    var GRAHA = [
        { key: 'Sun', name: 'Surya', nameNe: 'सूर्य', short: 'सू' },
        { key: 'Moon', name: 'Chandra', nameNe: 'चन्द्र', short: 'चं' },
        { key: 'Mars', name: 'Mangal', nameNe: 'मङ्गल', short: 'मं' },
        { key: 'Mercury', name: 'Budha', nameNe: 'बुध', short: 'बु' },
        { key: 'Jupiter', name: 'Brihaspati', nameNe: 'बृहस्पति', short: 'बृ' },
        { key: 'Venus', name: 'Shukra', nameNe: 'शुक्र', short: 'शु' },
        { key: 'Saturn', name: 'Shani', nameNe: 'शनि', short: 'श' },
        { key: 'Rahu', name: 'Rahu', nameNe: 'राहु', short: 'रा' },
        { key: 'Ketu', name: 'Ketu', nameNe: 'केतु', short: 'के' }
    ];
    var SUN = 0, MOON = 1, MARS = 2, MERCURY = 3, JUPITER = 4, VENUS = 5, SATURN = 6, RAHU = 7, KETU = 8;

    var RASHI_LORD = [MARS, VENUS, MERCURY, MOON, SUN, MERCURY, VENUS, MARS, JUPITER, SATURN, SATURN, JUPITER];
    // Vimshottari order with years. Nakshatra lords repeat in the same order.
    var DASHA = [[KETU, 7], [VENUS, 20], [SUN, 6], [MOON, 10], [MARS, 7], [RAHU, 18], [JUPITER, 16], [SATURN, 19], [MERCURY, 17]];

    var VARNA = [['Kshatriya', 'क्षत्रिय'], ['Vaishya', 'वैश्य'], ['Shudra', 'शूद्र'], ['Brahmin', 'ब्राह्मण']]; // fire, earth, air, water
    var GANA = { D: ['Deva', 'देव'], M: ['Manushya', 'मनुष्य'], R: ['Rakshasa', 'राक्षस'] };
    var GANA_OF = 'DMRMDMDDRRMMDRDRDRRMMDRRMMD';
    var NADI = [['Aadi', 'आदि'], ['Madhya', 'मध्य'], ['Antya', 'अन्त्य']];
    var NADI_OF = [0, 1, 2, 2, 1, 0];
    var YONI = {
        horse: ['Horse', 'अश्व'], elephant: ['Elephant', 'गज'], sheep: ['Sheep', 'मेष'], serpent: ['Serpent', 'सर्प'], dog: ['Dog', 'श्वान'],
        cat: ['Cat', 'मार्जार'], rat: ['Rat', 'मूषक'], cow: ['Cow', 'गौ'], buffalo: ['Buffalo', 'महिष'], tiger: ['Tiger', 'व्याघ्र'],
        deer: ['Deer', 'मृग'], monkey: ['Monkey', 'वानर'], mongoose: ['Mongoose', 'नकुल'], lion: ['Lion', 'सिंह']
    };
    var YONI_OF = ('horse elephant sheep serpent serpent dog cat sheep cat rat rat cow buffalo tiger buffalo tiger deer deer dog ' +
        'monkey mongoose monkey lion horse lion cow elephant').split(' ');

    function norm(x) { return ((x % 360) + 360) % 360; }
    function julianCenturies(ts) { return (ts / DAY + 2440587.5 - 2451545) / 36525; }

    /** Tropical longitude of the point of the ecliptic that is rising. */
    function ascendant(ts, place) {
        var T = julianCenturies(ts), tilt = (23.4393 - 0.013 * T) * RAD, lat = place.lat * RAD;
        var ramc = norm(280.46061837 + 360.98564736629 * T * 36525 + place.lon) * RAD;
        return norm(Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(tilt) + Math.tan(lat) * Math.sin(tilt))) / RAD);
    }

    function longitude(index, ts) {
        if (index === SUN) return C.sky(ts).sun;
        if (index === MOON) return C.sky(ts).moon;
        if (index >= RAHU) { // mean node
            return norm(125.04452 - 1934.136261 * julianCenturies(ts) + (index === KETU ? 180 : 0) - C.ayanamsa(ts));
        }
        var vector = Astronomy.GeoVector(Astronomy.Body[GRAHA[index].key], new Date(ts), true);
        return norm(Astronomy.Ecliptic(vector).elon - C.ayanamsa(ts));
    }

    function describe(lon) {
        return {
            lon: lon, rashi: Math.floor(lon / 30), degrees: lon % 30,
            nakshatra: Math.floor(lon / NAK), pada: Math.floor(lon / (NAK / 4)) % 4 + 1,
            navamsa: Math.floor(lon / (30 / 9)) % 12
        };
    }

    // Nine periods in Vimshottari order from `first`, each `total` long in proportion to its years.
    function periods(first, start, total) {
        return DASHA.map(function (_, i) {
            var entry = DASHA[(first + i) % 9], length = total * entry[1] / 120;
            var period = { order: (first + i) % 9, lord: entry[0], start: start, end: start + length, length: length };
            start += length;
            return period;
        });
    }

    function dasha(moon, birth) {
        var first = Math.floor(moon / NAK) % 9, used = moon % NAK / NAK;
        return periods(first, birth - used * DASHA[first][1] * DASHA_YEAR, 120 * DASHA_YEAR).map(function (period) {
            period.sub = periods(period.order, period.start, period.length);
            return period;
        });
    }

    /**
     * ad: birth date, minutes: clock time after midnight, place: {lat, lon, offset} with offset in
     * minutes ahead of UTC, or without offset for Nepal. Returns null where the sun does not rise.
     */
    function compute(ad, minutes, place) {
        var birth = C.birthTime(ad, minutes, place.offset);
        function shifted(days) {
            var d = new Date(Date.UTC(ad.year, ad.month - 1, ad.day + days));
            return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
        }

        // The Hindu day runs from sunrise to sunrise.
        var back = birth < C.sunTimes(ad, place).sunrise ? -1 : 0;
        var day = shifted(back), sun = C.sunTimes(day, place), next = C.sunTimes(shifted(back + 1), place).sunrise;
        if (!isFinite(sun.sunrise + sun.sunset + next)) return null;

        var lagna = describe(norm(ascendant(birth, place) - C.ayanamsa(birth)));
        var graha = GRAHA.map(function (g, i) {
            var position = describe(longitude(i, birth));
            position.graha = g;
            position.signLord = RASHI_LORD[position.rashi];
            // Houses this graha is lord of, counted from the lagna. Rahu and Ketu rule none.
            position.rules = RASHI_LORD.map(function (lord, sign) { return lord === i ? (sign - lagna.rashi + 12) % 12 + 1 : 0; })
                .filter(Boolean).sort(function (a, b) { return a - b; });
            position.house = (position.rashi - lagna.rashi + 12) % 12 + 1;
            position.retrograde = i >= RAHU || norm(longitude(i, birth + DAY / 4) - longitude(i, birth - DAY / 4)) > 180;
            return position;
        });
        var moon = graha[MOON], n = moon.nakshatra;

        return {
            birth: birth, day: day, weekday: new Date(Date.UTC(day.year, day.month - 1, day.day)).getUTCDay(),
            sunrise: sun.sunrise, sunset: sun.sunset, nextSunrise: next,
            ishta: birth - sun.sunrise, dayLength: sun.sunset - sun.sunrise, nightLength: next - sun.sunset,
            limbs: C.limbs(birth), lagna: lagna, graha: graha, ayanamsa: C.ayanamsa(birth),
            traits: {
                rashiLord: GRAHA[RASHI_LORD[moon.rashi]], nakshatraLord: GRAHA[DASHA[n % 9][0]], lagnaLord: GRAHA[RASHI_LORD[lagna.rashi]],
                varna: VARNA[moon.rashi % 4], gana: GANA[GANA_OF[n]], nadi: NADI[NADI_OF[n % 6]], yoni: YONI[YONI_OF[n]],
                syllable: C.syllables[n][moon.pada - 1]
            },
            dasha: dasha(moon.lon, birth)
        };
    }

    return { GRAHA: GRAHA, RASHI_LORD: RASHI_LORD, VARNA: VARNA, longitude: longitude, lagna: function (ts, place) { return norm(ascendant(ts, place) - C.ayanamsa(ts)); }, compute: compute };
});
