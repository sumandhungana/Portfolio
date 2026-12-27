/*
 * Bikram Sambat calendar and panchanga calculations. No dependencies, no DOM.
 * Dates are plain {year, month, day} objects with months counted from 1.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.NepaliCalendar = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var DAY = 86400000;
  var NEPAL_OFFSET = 345 * 60000; // UTC+5:45
  var FIRST_YEAR = 2000;
  var EPOCH = Date.UTC(1943, 3, 14); // 1 Baisakh 2000 BS

  // One group per year from 2000 BS, one digit per month: 9 = 29 days, 0 = 30, 1 = 31, 2 = 32.
  // Month lengths follow no formula; the almanac committee fixes them, so later years may change.
  var LENGTHS = (
    '021210009091 112111090900 112210090900 121210009901 021210009091 ' +
    '112111090900 112210090900 121210009901 111211900991 112111090900 ' +
    '112210090900 121210009901 111211900900 112111090900 112210090900 ' +
    '121210009901 111211900900 112111090900 121210090900 121210009091 ' +
    '111211090900 112111090900 121210009900 121210009091 111211090900 ' +
    '112111090900 121210009901 021210009091 112111090900 112120090900 ' +
    '121210009901 021210009091 112111090900 112210090900 121210009901 ' +
    '021211900991 112111090900 112210090900 121210009901 111211900900 ' +
    '112111090900 112210090900 121210009901 111211900900 112111090900 ' +
    '121210090900 121210009901 111211090900 112111090900 121210009900 ' +
    '121210009091 111211090900 112111090900 121210009900 121210009091 ' +
    '112111090900 112120090900 121210009901 021210009091 112111090900 ' +
    '112210090900 121210009901 021211909091 112111090900 112210090900 ' +
    '121210009901 111211900991 112111090900 112210090900 121210009901 ' +
    '111211900900 112111090900 121210090900 121210009901 111211090900 ' +
    '112111090900 121210009900 121210009091 111211090900 112111090900 ' +
    '121210009900 121210009091 112111090900 112111090900 112110009000 ' +
    '121201009000 021210009000 112111009000 012201009000 021210009000 ' +
    '021210009000'
  ).split(' ').map(function (row) {
    return row.split('').map(function (d) { return d === '9' ? 29 : 30 + Number(d); });
  });
  var LAST_OFFICIAL_YEAR = 2083; // raise once a later year's lengths are checked against the official calendar
  var LAST_YEAR = FIRST_YEAR + LENGTHS.length - 1;

  var MONTHS = ['Baisakh', 'Jestha', 'Ashadh', 'Shrawan', 'Bhadra', 'Ashwin', 'Kartik', 'Mangsir', 'Poush', 'Magh', 'Falgun', 'Chaitra'];
  var MONTHS_NE = ['वैशाख', 'जेठ', 'असार', 'साउन', 'भदौ', 'असोज', 'कात्तिक', 'मंसिर', 'पुस', 'माघ', 'फागुन', 'चैत'];
  var WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var WEEKDAYS_NE = ['आइतबार', 'सोमबार', 'मंगलबार', 'बुधबार', 'बिहीबार', 'शुक्रबार', 'शनिबार'];
  var TITHI = ['Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi'];
  var TITHI_NE = ['प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पञ्चमी', 'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी', 'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी'];
  var NAKSHATRA = ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'];
  var NAKSHATRA_NE = ['अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा', 'पुनर्वसु', 'पुष्य', 'आश्लेषा', 'मघा', 'पूर्वाफाल्गुनी', 'उत्तराफाल्गुनी', 'हस्त', 'चित्रा', 'स्वाती', 'विशाखा', 'अनुराधा', 'ज्येष्ठा', 'मूल', 'पूर्वाषाढा', 'उत्तराषाढा', 'श्रवण', 'धनिष्ठा', 'शतभिषा', 'पूर्वाभाद्रपदा', 'उत्तराभाद्रपदा', 'रेवती'];

  var RASHI = ['Mesh', 'Vrish', 'Mithun', 'Karkat', 'Simha', 'Kanya', 'Tula', 'Vrishchik', 'Dhanu', 'Makar', 'Kumbha', 'Meen'];
  var RASHI_NE = ['मेष', 'वृष', 'मिथुन', 'कर्कट', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुम्भ', 'मीन'];

  // Traditional first syllables for a name, one for each of the four padas of a nakshatra.
  var SYLLABLES = ('चु चे चो ला|लि लु ले लो|अ इ उ ए|ओ वा वि वु|वे वो का कि|कु घ ङ छ|के को हा हि|हु हे हो डा|डि डु डे डो|' +
    'मा मि मु मे|मो टा टि टु|टे टो पा पि|पु ष ण ठ|पे पो रा रि|रु रे रो ता|ति तु ते तो|ना नि नु ने|नो या यि यु|' +
    'ये यो भा भि|भु धा फा ढा|भे भो जा जि|खि खु खे खो|गा गि गु गे|गो सा सि सु|से सो दा दि|दु थ झ ञ|दे दो चा चि')
    .split('|').map(function (group) { return group.split(' '); });

  function digits(value) {
    return String(value).replace(/\d/g, function (d) { return '०१२३४५६७८९'[d]; });
  }

  function daysInMonth(year, month) {
    var row = LENGTHS[year - FIRST_YEAR];
    return row && row[month - 1];
  }

  function sum(row) { return row.reduce(function (a, b) { return a + b; }, 0); }

  /** AD to BS. Returns null for impossible dates and dates outside the table. */
  function toBS(ad) {
    var ts = Date.UTC(ad.year, ad.month - 1, ad.day);
    var check = new Date(ts);
    if (check.getUTCFullYear() !== ad.year || check.getUTCMonth() !== ad.month - 1 || check.getUTCDate() !== ad.day) return null;
    var left = Math.round((ts - EPOCH) / DAY);
    if (!(left >= 0)) return null;
    for (var y = 0; y < LENGTHS.length; y++) {
      for (var m = 0; m < 12; m++) {
        if (left < LENGTHS[y][m]) return { year: FIRST_YEAR + y, month: m + 1, day: left + 1 };
        left -= LENGTHS[y][m];
      }
    }
    return null;
  }

  /** BS to AD, with the weekday (0 = Sunday). Returns null for impossible dates. */
  function toAD(bs) {
    var length = daysInMonth(bs.year, bs.month);
    if (!length || !(bs.day >= 1 && bs.day <= length) || bs.day % 1) return null;
    var days = bs.day - 1;
    for (var y = FIRST_YEAR; y < bs.year; y++) days += sum(LENGTHS[y - FIRST_YEAR]);
    for (var m = 1; m < bs.month; m++) days += daysInMonth(bs.year, m);
    var d = new Date(EPOCH + days * DAY);
    return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate(), weekday: d.getUTCDay() };
  }

  /** Today's AD date in Nepal, wherever the visitor is. */
  function todayAD() {
    var d = new Date(Date.now() + NEPAL_OFFSET);
    return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
  }

  // ---- Astronomy (truncated series from Meeus, Astronomical Algorithms) ----

  var RAD = Math.PI / 180;
  function sin(x) { return Math.sin(x * RAD); }
  function cos(x) { return Math.cos(x * RAD); }
  function norm(x) { return ((x % 360) + 360) % 360; }
  // Julian centuries since J2000, with about 70 seconds added for dynamical time.
  function centuries(ts) { return (ts / DAY + 2440587.5 + 70 / 86400 - 2451545) / 36525; }

  function sunLongitude(T) {
    var M = 357.52911 + 35999.05029 * T;
    return norm(280.46646 + 36000.76983 * T + (1.914602 - 0.004817 * T) * sin(M) +
      0.019993 * sin(2 * M) + 0.000289 * sin(3 * M) - 0.00569);
  }

  // [coefficient, D, M, M', F]
  var MOON = [
    [6.288774, 0, 0, 1, 0], [1.274027, 2, 0, -1, 0], [0.658314, 2, 0, 0, 0], [0.213618, 0, 0, 2, 0],
    [-0.185116, 0, 1, 0, 0], [-0.114332, 0, 0, 0, 2], [0.058793, 2, 0, -2, 0], [0.057066, 2, -1, -1, 0],
    [0.053322, 2, 0, 1, 0], [0.045758, 2, -1, 0, 0], [-0.040923, 0, 1, -1, 0], [-0.03472, 1, 0, 0, 0],
    [-0.030383, 0, 1, 1, 0], [0.015327, 2, 0, 0, -2], [-0.012528, 0, 0, 1, 2], [0.01098, 0, 0, 1, -2],
    [0.010675, 4, 0, -1, 0], [0.010034, 0, 0, 3, 0], [0.008548, 4, 0, -2, 0], [-0.007888, 2, 1, -1, 0],
    [-0.006766, 2, 1, 0, 0], [-0.005163, 1, 0, -1, 0], [0.004987, 1, 1, 0, 0], [0.004036, 2, -1, 1, 0]
  ];

  function moonLongitude(T) {
    var D = 297.8501921 + 445267.1114034 * T, M = 357.5291092 + 35999.0502909 * T;
    var Mp = 134.9633964 + 477198.8675055 * T, F = 93.272095 + 483202.0175233 * T;
    return norm(MOON.reduce(function (total, t) {
      return total + t[0] * sin(t[1] * D + t[2] * M + t[3] * Mp + t[4] * F);
    }, 218.3164477 + 481267.88123421 * T));
  }

  function elongation(ts) {
    var T = centuries(ts);
    return norm(moonLongitude(T) - sunLongitude(T));
  }

  // Sidereal, using an approximate Lahiri ayanamsa.
  function ayanamsa(T) { return 23.853 + 1.3969 * T; }
  function siderealMoon(ts) {
    var T = centuries(ts);
    return norm(moonLongitude(T) - ayanamsa(T));
  }
  function siderealSun(ts) {
    var T = centuries(ts);
    return norm(sunLongitude(T) - ayanamsa(T));
  }

  /** Sunrise and sunset in Kathmandu as UTC timestamps. */
  function sunTimes(ad) {
    var LAT = 27.7172, LON = 85.324;
    var noon = Date.UTC(ad.year, ad.month - 1, ad.day, 12) - LON * 240000;
    var T = centuries(noon), L = sunLongitude(T);
    var tilt = 23.4393 - 0.013 * T;
    var decl = Math.asin(sin(tilt) * sin(L)) / RAD;
    var ra = Math.atan2(cos(tilt) * sin(L), cos(L)) / RAD;
    var eqTime = norm(280.46646 + 36000.76983 * T - 0.0057 - ra + 180) - 180;
    var half = Math.acos((sin(-0.833) - sin(LAT) * sin(decl)) / (cos(LAT) * cos(decl))) / RAD;
    var transit = noon - eqTime * 240000;
    return { sunrise: transit - half * 240000, sunset: transit + half * 240000 };
  }

  // When a steadily increasing angle next crosses a multiple of `size` degrees.
  function endOf(angle, size, start) {
    var target = (Math.floor(angle(start) / size) + 1) * size;
    var lo = start, hi = start + 30 * 3600000;
    while (hi - lo > 20000) {
      var mid = (lo + hi) / 2;
      if (norm(angle(mid) - target + 180) < 180) lo = mid; else hi = mid;
    }
    return hi;
  }

  function tithiAt(ts) {
    var index = Math.floor(elongation(ts) / 12); // 0-14 waxing, 15-29 waning
    var n = index % 15, bright = index < 15;
    return {
      index: index,
      name: n === 14 ? (bright ? 'Purnima' : 'Aunsi') : TITHI[n],
      nameNe: n === 14 ? (bright ? 'पूर्णिमा' : 'औंसी') : TITHI_NE[n],
      paksha: bright ? 'Shukla' : 'Krishna',
      pakshaNe: bright ? 'शुक्ल' : 'कृष्ण'
    };
  }

  /** Sidereal positions in degrees at one moment, with the rashi and nakshatra they fall in. */
  function sky(ts) {
    var sun = siderealSun(ts), moon = siderealMoon(ts);
    return {
      sun: sun, moon: moon, elongation: elongation(ts), tithi: tithiAt(ts),
      sunRashi: Math.floor(sun / 30), moonRashi: Math.floor(moon / 30), nakshatra: Math.floor(moon / (360 / 27))
    };
  }

  /** UTC timestamp of a clock time in Nepal. The clock was UTC+5:30 until the end of 1985. */
  function nepalTime(ad, minutes) {
    var offset = ad.year < 1986 ? 330 * 60000 : NEPAL_OFFSET;
    return Date.UTC(ad.year, ad.month - 1, ad.day) + minutes * 60000 - offset;
  }

  /**
   * Birth rashi and nakshatra. With minutes null the time is unknown, and every rashi and
   * nakshatra of that day is returned. nearChange: a boundary is within ten minutes.
   */
  function birthChart(ad, minutes) {
    var known = minutes !== null, rashis = [], nakshatras = [];
    var times = known ? [minutes] : Array.from({ length: 49 }, function (_, i) { return i * 30; });
    times.forEach(function (time) {
      var s = sky(nepalTime(ad, time));
      if (rashis.indexOf(s.moonRashi) < 0) rashis.push(s.moonRashi);
      if (nakshatras.indexOf(s.nakshatra) < 0) nakshatras.push(s.nakshatra);
    });
    var result = { rashis: rashis, nakshatras: nakshatras };
    if (known) {
      var ts = nepalTime(ad, minutes), pada = function (t) { return Math.floor(siderealMoon(t) / (10 / 3)); };
      result.pada = pada(ts) % 4 + 1;
      result.syllable = SYLLABLES[nakshatras[0]][result.pada - 1];
      result.nearChange = pada(ts - 600000) !== pada(ts + 600000);
    }
    return result;
  }

  /** Panchanga for one AD day: the tithi and nakshatra in force at sunrise in Kathmandu. */
  function panchanga(ad) {
    var sun = sunTimes(ad);
    var tithi = tithiAt(sun.sunrise);
    tithi.ends = endOf(elongation, 12, sun.sunrise);
    var n = Math.floor(siderealMoon(sun.sunrise) / (360 / 27));
    return {
      sunrise: sun.sunrise, sunset: sun.sunset, tithi: tithi,
      nakshatra: { name: NAKSHATRA[n], nameNe: NAKSHATRA_NE[n], ends: endOf(siderealMoon, 360 / 27, sun.sunrise) }
    };
  }

  return {
    FIRST_YEAR: FIRST_YEAR, LAST_YEAR: LAST_YEAR, LAST_OFFICIAL_YEAR: LAST_OFFICIAL_YEAR, NEPAL_OFFSET: NEPAL_OFFSET,
    MONTHS: MONTHS, MONTHS_NE: MONTHS_NE, WEEKDAYS: WEEKDAYS, WEEKDAYS_NE: WEEKDAYS_NE,
    RASHI: RASHI, RASHI_NE: RASHI_NE, NAKSHATRA: NAKSHATRA, NAKSHATRA_NE: NAKSHATRA_NE, sky: sky, birthChart: birthChart,
    digits: digits, daysInMonth: daysInMonth, toBS: toBS, toAD: toAD, todayAD: todayAD,
    tithiAt: tithiAt, panchanga: panchanga
  };
});
