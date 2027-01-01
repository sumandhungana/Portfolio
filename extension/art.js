/* Drawings for the popup: a header for each month, the Moon as it looks that evening, and a small picture for each holiday. */
var MitiArt = (function () {
    'use strict';

    var GOLD = '#f0c566', RED = '#c0232c', GREEN = '#2f8a6f', PINE = '#12372f', BLUE = '#3a6fb5', CREAM = '#fff6e0';

    /** An SVG element from drawing text. Only the fixed drawings below go in here, never anything typed. */
    function picture(box, inner, className) {
        var node = document.importNode(new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + box + '">' + inner + '</svg>', 'image/svg+xml').documentElement, true);
        node.setAttribute('aria-hidden', 'true');
        if (className) node.setAttribute('class', className);
        return node;
    }
    function rect(x, y, w, h, fill, r) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 0) + '" fill="' + fill + '"/>'; }
    function circle(x, y, r, fill) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '"/>'; }
    function path(d, fill) { return '<path d="' + d + '" fill="' + fill + '"/>'; }
    function line(d, color, w) { return '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
    function at(x, y, inner, s) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')">' + inner + '</g>'; }
    function each(n, fn) { return Array.from({ length: n }, function (_, i) { return fn(i); }).join(''); }
    function spread(i, n) { var v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); }

    // ---- The header, 400 by 70. The left side stays dark, because the date is written there. ----

    var FLOWER = each(5, function (i) { var a = i * 72 * Math.PI / 180; return circle((4 * Math.cos(a)).toFixed(1), (4 * Math.sin(a)).toFixed(1), 3.2, '#d8456a'); }) + circle(0, 0, 2.4, GOLD);
    var LAMP = path('M-8 0H8C7 7 -7 7 -8 0Z', '#b5602a') + path('M0 -11C4 -6 4 -2 0 0C-4 -2 -4 -6 0 -11Z', '#ffb13d');
    var KITE = path('M0 -10L8 0L0 12L-8 0Z', '#d3423b') + path('M0 -10L8 0L0 0Z', GOLD) + line('M0 12C5 18 -4 22 2 28', '#e3ece8', 1);
    var STUPA = rect(-20, -5, 40, 6, '#b8bdc9') + path('M-16 -5C-16 -22 16 -22 16 -5Z', '#e6e8ee') + rect(-6, -26, 12, 9, '#d9a23a') + circle(-2.5, -21.5, 1, PINE) + circle(2.5, -21.5, 1, PINE) + path('M-5 -26L0 -41L5 -26Z', '#d9a23a');
    var SEASONS = { // colours of the sky, and what is in it
        spring: [['#1b3550', '#4f5f8f'], function () { return each(7, function (i) { return at(200 + i * 30, 60 - i % 2 * 5, FLOWER, .9); }); }],
        summer: [['#16405a', '#3f7f93'], function () { return circle(262, 18, 10, GOLD); }],
        rain: [['#1c2f42', '#3f5d70'], function () { return at(24, 0, path('M206 22C196 20 198 8 210 10C214 0 234 2 236 12C246 10 250 22 240 24H210Z', '#6f8796')) + each(22, function (i) { var x = 222 + spread(i, 2) * 174, y = 8 + spread(i, 5) * 44; return line('M' + x.toFixed(0) + ' ' + y.toFixed(0) + 'l-3 8', '#a9c6d6', 1.1); }); }],
        kites: [['#1a4468', '#4a86ab'], function () { return at(228, 18, KITE, .9) + at(272, 30, KITE, .65) + at(372, 14, KITE, .6); }],
        lamps: [['#1a1b3c', '#4a3160'], function () { return each(16, function (i) { return circle((222 + spread(i, 3) * 174).toFixed(0), (4 + spread(i, 7) * 30).toFixed(0), .9, CREAM); }) + each(7, function (i) { return at(200 + i * 29, 62, LAMP, .8); }); }],
        winter: [['#1a2947', '#4f6088'], function () { return each(26, function (i) { return circle((222 + spread(i, 3) * 176).toFixed(0), (3 + spread(i, 8) * 60).toFixed(0), (.8 + spread(i, 4)).toFixed(1), '#e8eefc'); }); }]
    };
    var OF_MONTH = ['spring', 'summer', 'rain', 'rain', 'summer', 'kites', 'lamps', 'winter', 'winter', 'winter', 'spring', 'spring'];

    function header(month) {
        var s = SEASONS[OF_MONTH[month - 1]];
        var art = '<defs><linearGradient id="sky" x1="0" y1="0" x2="1" y2=".25"><stop offset=".25" stop-color="' + s[0][0] + '"/><stop offset="1" stop-color="' + s[0][1] + '"/></linearGradient></defs>' + rect(0, 0, 400, 70, 'url(#sky)')
            + path('M130 70L190 44L222 56L268 24L306 50L344 30L400 58V70Z', '#31466b') + path('M268 24L250 36.500L258 35L266 41L274 34L284 35Z', '#dfe6f4') + path('M344 30L330 37L338 37L345 42L352 36L359 38Z', '#dfe6f4')
            + path('M0 70V66C120 54 260 66 400 56V70Z', PINE) + s[1]() + at(284, 64, STUPA, .9);
        var node = picture('0 0 400 70', art, 'scene');
        node.setAttribute('preserveAspectRatio', 'xMaxYMax slice');
        return node;
    }

    /** The lit part of the Moon. `angle` is its distance from the Sun in degrees: 0 is new, 180 is full. */
    function moon(angle) {
        var a = ((angle % 360) + 360) % 360, r = 9, rx = Math.abs(Math.cos(a * Math.PI / 180)) * r, growing = a < 180, gibbous = a > 90 && a < 270;
        var lit = 'M0 ' + -r + 'A' + r + ' ' + r + ' 0 0 ' + (growing ? 1 : 0) + ' 0 ' + r + 'A' + rx.toFixed(2) + ' ' + r + ' 0 0 ' + (growing === gibbous ? 1 : 0) + ' 0 ' + -r + 'Z';
        return picture('-12 -12 24 24', circle(0, 0, 11.500, '#14233f') + circle(0, 0, r, '#33466b') + path(lit, '#fbf3d9'), 'icon');
    }

    // ---- Small pictures, in a 32 square ----

    var SMALL = {
        star: circle(16, 16, 15, '#4a3160') + path('M16 5L19 13H27L20.500 18L23 26L16 21L9 26L11.500 18L5 13H13Z', GOLD),
        sun: each(8, function (i) { var a = i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a); return line('M' + (16 + 10 * c).toFixed(1) + ' ' + (16 + 10 * s).toFixed(1) + 'L' + (16 + 14 * c).toFixed(1) + ' ' + (16 + 14 * s).toFixed(1), '#d99a2b', 2.4); }) + circle(16, 16, 7.500, GOLD),
        flag: line('M8 3V29', '#7a4a24', 2.4) + '<path d="M9 4L26 13H16L26 24H9Z" fill="' + RED + '" stroke="#1d3f8f" stroke-width="1.8" stroke-linejoin="round"/>' + circle(14, 11, 1.8, '#fff') + circle(14, 19.500, 2.3, '#fff'),
        tika: circle(16, 16, 14, '#fbe3de') + circle(16, 17, 7, RED) + each(6, function (i) { return circle(12.500 + i % 3 * 3.5, 15 + Math.floor(i / 3) * 4, 1.1, '#fff'); }) + line('M6 11C5 6 8 4 9 2M10 9C10 5 12 4 13 2', '#6bb04a', 2),
        lamp: at(16, 19, LAMP, 1.5),
        buddha: circle(16, 11, 9, '#fde9b8') + circle(16, 10, 4, '#c98f4a') + circle(16, 5.500, 1.8, '#5a3a1e') + path('M8 27C8 15 24 15 24 27Z', '#d9822b') + path('M4 29C8 23 24 23 28 29Z', '#b5602a'),
        thread: '<circle cx="16" cy="16" r="10" fill="none" stroke="' + RED + '" stroke-width="3"/><circle cx="16" cy="16" r="10" fill="none" stroke="' + GOLD + '" stroke-width="3" stroke-dasharray="4 4"/>' + at(16, 7, FLOWER, .9),
        flute: line('M5 26L27 8', '#b5793f', 4) + circle(12, 20.500, 1, PINE) + circle(16, 17, 1, PINE) + circle(20, 14, 1, PINE) + path('M22 12C16 2 26 0 29 5C30 9 26 11 22 12Z', GREEN) + circle(26, 5.500, 2, '#2450a0'),
        trident: line('M16 30V8M8 6V12C8 18 24 18 24 12V6M16 3V12', '#5f6f86', 2.8) + path('M11 20H21L16 23.500L21 27H11L16 23.500Z', RED),
        colours: [[10, 11, '#d8456a'], [22, 10, '#3a8fd0'], [16, 21, '#f0b429'], [25, 22, '#4f9a48'], [7, 23, '#7a5aa8']].map(function (c) { return circle(c[0], c[1], 6, c[2]); }).join(''),
        tree: path('M16 2L24 13H20L27 22H5L12 13H8Z', GREEN) + rect(14, 22, 4, 7, '#7a4a24') + circle(16, 3, 2, GOLD) + circle(13, 17, 1.5, RED) + circle(19, 18, 1.5, GOLD),
        lhosar: [BLUE, '#fff', RED, '#4f9a48', GOLD].map(function (c, i) { return path('M' + (2 + i * 5.700) + ' ' + [8, 11, 12, 11, 8][i] + 'h5v10l-2.500 -2.500l-2.500 2.500Z', c).replace('/>', ' stroke="#b9c4bf" stroke-width=".5"/>'); }).join('') + line('M1 7Q16 15 31 7', '#7a4a24', 1.4),
        people: circle(10, 11, 4, '#c98f68') + path('M3 27C3 16 17 16 17 27Z', BLUE) + circle(22, 11, 4, '#c98f68') + path('M15 27C15 16 29 16 29 27Z', RED),
        book: path('M16 9C11 5 6 5 3 6V25C7 24 12 24 16 27Z', CREAM).replace('/>', ' stroke="#b5793f"/>') + path('M16 9C21 5 26 5 29 6V25C25 24 20 24 16 27Z', '#fff').replace('/>', ' stroke="#b5793f"/>') + line('M6 11L13 12.500M6 16L13 17.500M19 12.500L26 11M19 17.500L26 16', '#b5793f', 1.3),
        calendar: rect(3, 5, 26, 24, '#fff', 3).replace('/>', ' stroke="#9fb0a9"/>') + path('M3 12V8A3 3 0 0 1 6 5H26A3 3 0 0 1 29 8V12Z', RED) + each(6, function (i) { return rect(7 + i % 3 * 7, 15 + Math.floor(i / 3) * 6, 4.5, 4, i === 4 ? GOLD : '#cfe0d8', 1); }),
        swap: rect(2, 4, 13, 15, RED, 2.5) + rect(17, 13, 13, 15, BLUE, 2.5) + line('M18 6H28M25 3L28 6L25 9M14 26H4M7 23L4 26L7 29', GREEN, 2.2)
    };
    // The first match wins, so the more exact names come first.
    var HOLIDAY = [[/new year|lhosar/i, 'lhosar'], [/buddha/i, 'buddha'], [/republic|constitution|democracy|martyr|prithvi/i, 'flag'], [/raksha/i, 'thread'], [/krishna/i, 'flute'], [/shiva|teej/i, 'trident'], [/dashain|ghatasthapana/i, 'tika'], [/tihar/i, 'lamp'], [/chhath|sankranti|jitiya/i, 'sun'], [/christmas/i, 'tree'], [/holi\b/i, 'colours'], [/panchami/i, 'book'], [/women|disab/i, 'people']];

    return {
        header: header, moon: moon,
        small: function (name, className) { return picture('0 0 32 32', SMALL[name], className || 'icon'); },
        holiday: function (name) { var hit = HOLIDAY.find(function (h) { return h[0].test(name); }); return picture('0 0 32 32', SMALL[hit ? hit[1] : 'star'], 'icon'); }
    };
})();
