/* The portfolio page: its drawings, the payment journey, and where each skill was used. All the facts are in portfolio.html. */
(function () {
    'use strict';

    var GOLD = '#f0c566', CREAM = '#fff6e0', RED = '#d3423b', INK = '#17211e', PINE = '#12372f', GREEN = '#2f8a6f', BLUE = '#3a6fb5', SKIN = '#c98f68';

    function $(id) { return document.getElementById(id); }
    function el(tag, className, text) { var e = document.createElement(tag); if (className) e.className = className; if (text) e.textContent = text; return e; }
    function rect(x, y, w, h, fill, r, more) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 0) + '" fill="' + fill + '" ' + (more || '') + '/>'; }
    function circle(x, y, r, fill, more) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '" ' + (more || '') + '/>'; }
    function path(d, fill, more) { return '<path d="' + d + '" fill="' + fill + '" ' + (more || '') + '/>'; }
    function line(d, color, w) { return '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
    function word(x, y, text, size, fill, more) { return '<text x="' + x + '" y="' + y + '" font-size="' + size + '" font-weight="700" text-anchor="middle" fill="' + fill + '" ' + (more || '') + '>' + text + '</text>'; }
    function at(x, y, inner, s) { return '<g transform="translate(' + x + ' ' + y + ')' + (s ? ' scale(' + s + ')' : '') + '">' + inner + '</g>'; }
    function each(n, fn) { return Array.from({ length: n }, function (_, i) { return fn(i); }).join(''); }
    /** An even but unordered number from 0 to 1, the same on every visit. */
    function spread(i, n) { var v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); }

    // ---- Shared pieces ----

    /** A picture of a QR code. It is only a pattern and holds no data. */
    function qr(s) {
        var eye = function (x, y) { return rect(x, y, 7, 7, INK) + rect(x + 1, y + 1, 5, 5, '#fff') + rect(x + 2, y + 2, 3, 3, INK); };
        return '<g transform="scale(' + s / 21 + ')">' + rect(-1.5, -1.5, 24, 24, '#fff', 1.5) + each(441, function (i) {
            var x = i % 21, y = Math.floor(i / 21);
            return (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12) || spread(i, 4) < .52 ? '' : rect(x, y, 1, 1, INK);
        }) + eye(0, 0) + eye(14, 0) + eye(0, 14) + '</g>';
    }
    function card(color) { return rect(-30, -19, 60, 38, color, 5) + rect(-30, -11, 60, 8, INK) + rect(-23, 3, 11, 8, GOLD, 2) + circle(14, 8, 6, RED) + circle(21, 8, 6, GOLD, 'opacity=".9"'); }
    function person(x, y, color, s) { return at(x, y, path('M-17 30C-17 8 -9 4 0 4S17 8 17 30Z', color) + circle(0, -7, 10, SKIN) + path('M-10 -7C-11 -22 11 -22 10 -7C6 -13 -6 -13 -10 -7Z', INK), s); }
    function hexagon(r, fill, more) { return '<polygon points="' + [0, 1, 2, 3, 4, 5].map(function (i) { var a = (i * 60 - 90) * Math.PI / 180; return (r * Math.cos(a)).toFixed(1) + ',' + (r * Math.sin(a)).toFixed(1); }).join(' ') + '" fill="' + fill + '" ' + (more || '') + '/>'; }
    function tile(color, inner) { return rect(2, 2, 96, 96, color, 20) + inner; }
    function code(x, y, rows, s) {
        var c = [GOLD, '#7fd0b4', '#ef9a84', '#a9c6ee', '#e3ece8'];
        return rows.map(function (row, i) { var left = x + row[0] * s; return row.slice(1).map(function (w, k) { var r = rect(left, y + i * s * 1.5, w * s, s * .62, c[(i * 2 + k) % 5], s * .3); left += (w + .7) * s; return r; }).join(''); }).join('');
    }
    var ROWS = [[0, 4, 7, 3], [1, 3, 5], [2, 6, 3, 4], [2, 4, 8], [3, 5, 2, 5], [2, 3], [1, 7, 4], [1, 4, 3, 3], [0, 2]];

    // ---- Small pictures, in a 100 square ----

    var ART = {
        erp: function () { return tile('#dcebe4', rect(18, 20, 64, 46, PINE, 5) + rect(22, 24, 56, 38, '#fff', 2) + rect(28, 46, 8, 12, GREEN) + rect(40, 38, 8, 20, GOLD) + rect(52, 42, 8, 16, BLUE) + rect(64, 30, 8, 28, RED) + rect(44, 66, 12, 9, PINE) + rect(32, 75, 36, 5, PINE, 2)); },
        migrate: function () { return tile('#fbe8cf', rect(14, 38, 26, 36, '#b9a68c', 4) + word(27, 63, '8', 21, '#fff') + rect(60, 26, 27, 48, GREEN, 4) + word(73.5, 57, '21', 20, '#fff') + line('M44 56H54M50 51L55 56L50 61', RED, 4) + line('M20 32C17 27 24 25 21 19M30 32C27 27 34 25 31 19', '#b9a68c', 3)); },
        team: function () { return tile('#dfe8f6', person(28, 48, BLUE) + person(72, 48, RED) + person(50, 56, PINE, 1.2) + path('M50 10L53 18H62L55 23L58 31L50 26L42 31L45 23L38 18H47Z', GOLD)); },
        qr: function () { return tile('#efe7f6', rect(28, 10, 44, 80, INK, 8) + rect(32, 18, 36, 62, '#fff', 3) + at(37, 26, qr(26)) + rect(37, 62, 26, 9, GREEN, 4)); },
        hexagon: function () { return tile('#dcebe4', at(50, 50, hexagon(38, GREEN) + hexagon(24, GOLD) + hexagon(11, '#fff')) + [[50, 12], [83, 31], [83, 69], [50, 88], [17, 69], [17, 31]].map(function (p) { return circle(p[0], p[1], 5, PINE); }).join('')); },
        terminal: function () { return tile('#fbe3de', at(58, 26, '<g transform="rotate(-14)">' + card(BLUE) + '</g>') + rect(24, 34, 42, 56, INK, 7) + rect(29, 39, 32, 15, '#bfe6d8', 2) + each(9, function (i) { return rect(30 + i % 3 * 11, 59 + Math.floor(i / 3) * 9, 8, 6, i === 8 ? '#4f9a48' : '#dfe5e2', 2); })); },
        seed: function () { return tile('#e6f0d8', path('M26 62H74L68 88H32Z', '#b5602a') + rect(23, 56, 54, 9, '#c9742f', 3) + line('M50 56V28', '#4f8f3a', 4) + path('M50 40C34 42 26 32 25 20C40 20 50 27 50 40Z', '#6bb04a') + path('M50 34C52 20 62 14 75 15C75 29 65 36 50 34Z', '#4f9a48')); },
        interns: function () { return tile('#e6f0d8', [[24, 26], [50, 26], [76, 26], [24, 58], [50, 58], [76, 58]].map(function (p, i) { return person(p[0], p[1], [GREEN, RED, BLUE, GOLD, PINE, '#8a5aa8'][i], .8); }).join('')); },
        pay: function () { return tile('#fbe8cf', at(40, 62, '<g transform="rotate(-10)">' + card(PINE) + '</g>') + rect(58, 14, 28, 46, INK, 5) + rect(61, 19, 22, 35, '#fff', 2) + at(64, 24, qr(16))); },
        // projects
        compiler: function () { return rect(0, 0, 320, 160, '#1d1833') + each(30, function (i) { return circle((spread(i, 2) * 320).toFixed(0), (spread(i, 5) * 160).toFixed(0), 1, '#8f7fd0'); }) + rect(20, 38, 84, 84, '#2c2550', 8) + code(30, 52, [[0, 4, 3], [1, 5], [1, 2, 4], [2, 5], [0, 3]], 6.5) + line('M112 80H130M124 73L131 80L124 87', GOLD, 4) + at(162, 80, hexagon(27, '#7b5ae0', 'stroke="#c9b8ff" stroke-width="3"') + word(0, 6, 'IR', 18, '#fff')) + line('M193 80H211M205 73L212 80L205 87', GOLD, 4) + each(4, function (i) { return rect(229 + i * 17, 44, 5, 74, '#8f9bb0') + rect(222, 51 + i * 17, 74, 5, '#8f9bb0'); }) + rect(228, 50, 62, 62, '#3c4660', 7) + rect(240, 62, 38, 38, GOLD, 4) + word(259, 88, '01', 20, INK); },
        ports: function () { return rect(0, 0, 320, 160, '#d9ebe3') + at(160, 80, hexagon(62, GREEN) + hexagon(40, GOLD) + word(0, 5, 'use cases', 14, INK)) + line('M62 46H102M62 114H102M218 46H258M218 114H258', PINE, 4) + at(38, 46, circle(0, 0, 22, BLUE) + word(0, 5, 'HTTP', 13, '#fff')) + at(38, 114, circle(0, 0, 22, RED) + word(0, 5, 'tests', 13, '#fff')) + [46, 114].map(function (y, i) { return at(282, y, path('M-20 -14V14C-20 22 20 22 20 14V-14Z', i ? '#7a5aa8' : PINE) + '<ellipse cy="-14" rx="20" ry="7" fill="' + (i ? '#a48ccb' : '#3d7a68') + '"/>' + word(0, 10, i ? 'queue' : 'data', 12, '#fff')); }).join(''); },
        rings: function () { return rect(0, 0, 320, 160, '#fbe8cf') + circle(160, 80, 70, '#e0822c') + circle(160, 80, 50, '#f2b84a') + circle(160, 80, 28, '#fff6e0') + path('M150 77V70C150 57 170 57 170 70V77', 'none', 'stroke="' + INK + '" stroke-width="4"') + rect(146, 76, 28, 21, PINE, 3) + circle(160, 86, 3, GOLD) + line('M250 30L222 58M232 57L222 58L223 48M70 130L98 102M88 103L98 102L97 112', PINE, 4) + person(266, 104, BLUE, 1.1) + person(50, 48, RED, 1.1); },
        patro: function () { return rect(0, 0, 320, 160, '#2b3468') + each(26, function (i) { return circle((spread(i, 3) * 320).toFixed(0), (spread(i, 8) * 90).toFixed(0), 1.2, CREAM); }) + circle(262, 40, 19, CREAM) + circle(270, 35, 17, '#2b3468') + path('M0 130L52 84L88 112L140 62L190 110L232 82L320 132V160H0Z', '#4a5796') + path('M232 82L214 94L224 92L233 99L242 91L252 93Z', '#fff') + at(62, 156, stupa(), .75) + rect(128, 34, 76, 92, '#fff', 7) + path('M128 54V41A7 7 0 0 1 135 34H197A7 7 0 0 1 204 41V54Z', RED) + word(166, 102, '१', 50, RED) + rect(143, 27, 6, 14, '#8a7a6a', 3) + rect(183, 27, 6, 14, '#8a7a6a', 3); },
        files: function () { var sheet = function (x, c, t, a) { return '<g transform="translate(' + x + ' 82) rotate(' + a + ')">' + path('M-28 -38H14L28 -24V38H-28Z', '#fff') + path('M14 -38V-24H28Z', '#c9d3ce') + rect(-28, 10, 56, 19, c) + word(0, 25, t, 15, '#fff') + line('M-18 -18H8M-18 -8H18M-18 2H12', '#c9d3ce', 4) + '</g>'; }; return rect(0, 0, 320, 160, '#dfe8f6') + sheet(78, RED, 'PDF', -7) + sheet(242, BLUE, 'DOCX', 7) + line('M128 68H190M181 59L191 68L181 77', GREEN, 6) + line('M192 98H130M139 89L129 98L139 107', GOLD, 6); },
        // skills
        languages: function () { return tile('#1d1833', word(50, 64, '{ }', 40, GOLD)); },
        frameworks: function () { return tile('#dcebe4', rect(20, 58, 28, 24, GREEN, 3) + rect(52, 58, 28, 24, BLUE, 3) + rect(36, 30, 28, 24, GOLD, 3) + each(2, function (i) { return rect(25 + i * 32, 53, 6, 6, i ? BLUE : GREEN) + rect(37 + i * 32, 53, 6, 6, i ? BLUE : GREEN); }) + rect(41, 25, 6, 6, GOLD) + rect(53, 25, 6, 6, GOLD)); },
        messaging: function () { return tile('#efe7f6', rect(14, 30, 48, 34, '#8a5aa8', 4) + line('M16 33L38 50L60 33', '#fff', 3) + line('M68 40H86M68 52H80', '#8a5aa8', 4) + rect(36, 54, 48, 30, GOLD, 4) + line('M38 57L60 71L82 57', '#fff', 3)); },
        data: function () { return tile('#dfe8f6', each(3, function (i) { var y = 66 - i * 19; return path('M22 ' + y + 'V' + (y + 13) + 'C22 ' + (y + 23) + ' 78 ' + (y + 23) + ' 78 ' + (y + 13) + 'V' + y + 'Z', [PINE, GREEN, BLUE][i]) + '<ellipse cx="50" cy="' + y + '" rx="28" ry="8" fill="' + ['#2b5a4e', '#56ab91', '#6b9ad6'][i] + '"/>'; })); },
        cloud: function () { return tile('#cfe6f5', path('M28 68C12 68 12 46 28 46C28 26 56 22 61 40C78 34 88 50 80 60C78 66 74 68 70 68Z', '#fff') + line('M38 76V86M50 74V88M62 76V86', BLUE, 4)); },
        architecture: function () { return ART.hexagon(); },
        practices: function () { return tile('#fbe8cf', rect(24, 18, 52, 66, '#fff', 5) + rect(38, 12, 24, 12, PINE, 4) + each(3, function (i) { return line('M32 ' + (40 + i * 15) + 'l4 4l7 -8', GREEN, 4) + line('M50 ' + (40 + i * 15) + 'H67', '#b9c4bf', 4); })); },
        // education
        degree: function () { return tile('#dfe8f6', path('M50 24L92 42L50 60L8 42Z', PINE) + path('M27 53V68C34 78 66 78 73 68V53L50 63Z', '#1d5a4c') + line('M84 46V66', GOLD, 3) + circle(84, 69, 5, GOLD)); },
        college: function () { return tile('#fbe3de', path('M50 16L86 38H14Z', '#8a2f2a') + rect(18, 38, 64, 42, CREAM) + each(4, function (i) { return rect(23 + i * 15, 42, 7, 34, '#c9742f'); }) + rect(12, 78, 76, 7, '#8a2f2a')); },
        book: function () { return tile('#e6f0d8', path('M50 32C38 22 24 22 14 27V74C26 70 38 70 50 79Z', '#fff') + path('M50 32C62 22 76 22 86 27V74C74 70 62 70 50 79Z', CREAM) + line('M50 32V79M22 38C30 36 37 37 43 41M22 49C30 47 37 48 43 52M57 41C63 37 70 36 78 38M57 52C63 48 70 47 78 49', GREEN, 3)); },
        // payment steps
        shopper: function () { return tile('#fbe8cf', person(36, 42, RED, 1.5) + at(66, 46, qr(24)) + line('M66 76H90', '#8a5a2f', 5) + line('M78 72V88', '#8a5a2f', 5)); },
        engine: function () { return tile('#dcebe4', each(3, function (i) { return rect(20, 20 + i * 21, 60, 17, PINE, 4) + circle(29, 28.5 + i * 21, 3, '#7fe0b0') + circle(38, 28.5 + i * 21, 3, GOLD) + line('M50 ' + (28.5 + i * 21) + 'H72', '#5f8479', 3); })); },
        'switch': function () { return tile('#efe7f6', line('M20 50H50M50 50L80 22M50 50H82M50 50L80 78', '#8a5aa8', 5) + circle(50, 50, 13, GOLD) + circle(18, 50, 8, PINE) + circle(82, 21, 8, GREEN) + circle(84, 50, 8, BLUE) + circle(82, 79, 8, RED)); },
        bank: function () { return ART.college().replace('#fbe3de', '#dfe8f6').replace(/#8a2f2a/g, PINE).replace(/#c9742f/g, '#3d7a68') + circle(50, 30, 6, GOLD); },
        sms: function () { return tile('#dfe8f6', rect(14, 26, 34, 58, INK, 6) + rect(18, 32, 26, 44, '#fff', 2) + path('M38 14H84A5 5 0 0 1 89 19V43A5 5 0 0 1 84 48H56L46 58V48H43A5 5 0 0 1 38 43Z', GREEN) + line('M53 31L61 39L75 22', '#fff', 5)); },
        settle: function () { return tile('#fbe8cf', each(4, function (i) { return '<ellipse cx="34" cy="' + (76 - i * 11) + '" rx="18" ry="7" fill="' + GOLD + '" stroke="#a5741f" stroke-width="2.5"/>'; }) + line('M56 54H80M72 46L81 54L72 62', GREEN, 5) + rect(60, 68, 28, 18, PINE, 3) + line('M66 77H82', '#fff', 3)); },
        checkout: function () { return tile('#cfe6f5', rect(12, 20, 76, 48, INK, 5) + rect(17, 25, 66, 38, '#fff', 2) + path('M30 33H35L40 48H55L59 37H37', 'none', 'stroke="' + RED + '" stroke-width="3.5" stroke-linejoin="round"') + circle(42, 54, 3, RED) + circle(53, 54, 3, RED) + rect(63, 51, 16, 8, GREEN, 3) + rect(6, 68, 88, 7, '#8f9bb0', 3)); },
        gateway: function () { return tile('#dcebe4', path('M50 12L82 23V48C82 68 66 82 50 89C34 82 18 68 18 48V23Z', GREEN) + line('M35 49L46 60L66 37', '#fff', 7)); }
    };
    Object.assign(ART, {
        mail: function () { return tile('#fbe3de', rect(14, 28, 72, 48, '#fff', 6) + path('M14 34L50 60L86 34V32A6 6 0 0 0 80 28H20A6 6 0 0 0 14 32Z', RED) + circle(74, 68, 9, GOLD)); },
        phone: function () { return tile('#dcebe4', path('M30 18L42 16L48 34L39 40C43 50 50 57 60 61L66 52L84 58L82 70C80 82 70 84 62 82C38 76 24 62 18 38C16 30 18 20 30 18Z', GREEN) + line('M58 20C70 22 78 30 80 42M58 32C64 33 68 37 69 43', GOLD, 5)); },
        network: function () { return tile('#dfe8f6', line('M50 34L26 66M50 34L74 66M30 72H70', '#8aa6cc', 4) + person(50, 30, PINE, .85) + person(24, 68, RED, .75) + person(76, 68, BLUE, .75)); },
        resume: function () { return tile('#fbe8cf', rect(24, 12, 52, 76, '#fff', 5) + person(38, 30, GREEN, .55) + line('M54 24H68M54 34H66M32 56H68M32 66H68M32 76H56', '#b9c4bf', 4)); },
        place: function () { return tile('#cfe6f5', path('M8 76L34 44L50 60L68 36L94 76Z', '#6d7fb5') + path('M68 36L58 50L66 47L72 53L78 50Z', '#fff') + path('M44 74C30 55 26 48 26 39A18 18 0 0 1 62 39C62 48 58 55 44 74Z', RED) + circle(44, 39, 7, '#fff')); }
    });
    /** Kathmandu valley at dusk, with a paper plane on its way. */
    function valley() {
        var flags = function (x, y, w, n) { return line('M' + x + ' ' + y + 'Q' + (x + w / 2) + ' ' + (y + 34) + ' ' + (x + w) + ' ' + y, 'rgba(255,255,255,.7)', 1.5) + each(n, function (i) { var t = (i + .5) / n; return path('M' + (x + w * t - 6).toFixed(0) + ' ' + (y + 68 * t * (1 - t)).toFixed(0) + 'h13l-1 15h-12Z', [BLUE, '#fff', RED, '#4f9a48', GOLD][i % 5]); }); };
        return '<defs><linearGradient id="pf-dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f3a75"/><stop offset=".6" stop-color="#b8658a"/><stop offset="1" stop-color="#f6b56a"/></linearGradient></defs>' + rect(0, 0, 1440, 260, 'url(#pf-dusk)')
            + each(44, function (i) { return circle((spread(i, 2) * 1440).toFixed(0), (spread(i, 6) * 110).toFixed(0), 1.3, CREAM); }) + circle(1090, 78, 46, '#ffe0a0', 'opacity=".3"') + circle(1090, 78, 30, '#ffe9bd')
            + at(-20, 0, peaks(760, 200, 130)) + path('M739 128L870 216H739Z', '#6d7fb5') + at(700, 0, peaks(780, 205, 110)) + path('M0 214C240 180 420 226 720 204S1180 190 1440 212V260H0Z', '#3f6f5d')
            + each(26, function (i) { var x = 560 + i * 27 + spread(i, 9) * 8, t = 18 + spread(i, 3) * 30; return rect(x.toFixed(0), (232 - t).toFixed(0), 23, 40, ['#8a4a3a', '#b5704a', '#70412f', '#a05a3c'][i % 4]) + rect((x + 5).toFixed(0), (239 - t).toFixed(0), 5, 6, GOLD) + rect((x + 14).toFixed(0), (239 - t).toFixed(0), 5, 6, i % 3 ? GOLD : '#5a3226'); })
            + at(400, 238, stupa(), 1.5) + flags(400, 95, 250, 11) + path('M0 240C300 222 700 250 1000 238S1320 232 1440 242V261H0Z', PINE)
            + '<path d="M690 130C760 60 820 150 880 96S950 60 985 62" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="3 9" stroke-linecap="round" opacity=".8"/>' + at(1000, 58, '<g transform="rotate(-12)">' + path('M-22 8L34 -16L8 22L0 10Z', '#fff') + path('M0 10L34 -16L4 24Z', '#c9d3ea') + '</g>');
    }
    ART.payments = ART.pay;

    function stupa() { // stands on 0 0
        return rect(-46, -12, 92, 12, '#e8e2d2') + path('M-38 -12C-38 -50 38 -50 38 -12Z', '#fff') + rect(-13, -58, 26, 19, GOLD) + circle(-5, -49, 2.2, INK) + circle(5, -49, 2.2, INK) + line('M-9 -53Q-5 -56 -1 -53M1 -53Q5 -56 9 -53', INK, 1.3) + path('M-11 -58L0 -92L11 -58Z', '#d99a2b') + circle(0, -95, 3.5, GOLD);
    }
    function peaks(w, y, h) { return path('M0 ' + y + 'L' + w * .1 + ' ' + (y - h * .5) + 'L' + w * .2 + ' ' + (y - h * .2) + 'L' + w * .38 + ' ' + (y - h) + 'L' + w * .54 + ' ' + (y - h * .3) + 'L' + w * .7 + ' ' + (y - h * .8) + 'L' + w * .86 + ' ' + (y - h * .25) + 'L' + w + ' ' + (y - h * .55) + 'V' + (y + 60) + 'H0Z', '#6d7fb5') + [[.38, 1], [.7, .8]].map(function (p) { var x = w * p[0], t = y - h * p[1], s = h * .3; return path('M' + x + ' ' + t + 'L' + (x - s * .85) + ' ' + (t + s) + 'L' + (x - s * .3) + ' ' + (t + s * .75) + 'L' + x + ' ' + (t + s * 1.15) + 'L' + (x + s * .35) + ' ' + (t + s * .7) + 'L' + (x + s * .85) + ' ' + (t + s) + 'Z', '#fff'); }).join(''); }

    // ---- The opening picture: a desk in Kathmandu at sunset ----

    function desk() {
        return '<defs><linearGradient id="pf-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#39417f"/><stop offset=".55" stop-color="#b8658a"/><stop offset="1" stop-color="#f6b56a"/></linearGradient><clipPath id="pf-window"><rect x="52" y="24" width="456" height="246" rx="10"/></clipPath></defs>'
            + rect(0, 0, 560, 430, '#1d4a40', 22) + rect(42, 14, 476, 266, '#8a5a2f', 14)
            + '<g clip-path="url(#pf-window)">' + rect(52, 24, 456, 246, 'url(#pf-sky)') + each(20, function (i) { return circle((60 + spread(i, 2) * 440).toFixed(0), (30 + spread(i, 6) * 70).toFixed(0), 1.2, CREAM); }) + circle(330, 130, 34, '#ffe0a0', 'opacity=".35"') + circle(330, 130, 24, '#ffe9bd') + at(52, 0, peaks(456, 220, 120)) + path('M52 232C140 200 220 236 300 218S440 210 508 228V270H52Z', '#3f6f5d') + at(122, 250, stupa(), 1.05)
            + line('M122 152C190 182 250 180 320 150', 'rgba(255,255,255,.7)', 1.5) + each(8, function (i) { var t = (i + 1) / 9, x = 122 + 198 * t, y = 152 + 82 * t * (1 - t) * 1.1; return path('M' + x.toFixed(0) + ' ' + y.toFixed(0) + 'h13l-1 13h-12Z', [BLUE, '#fff', RED, '#4f9a48', GOLD][i % 5]); })
            + each(5, function (i) { var x = 420 + i * 20, h = 26 + i % 3 * 12; return rect(x, 246 - h, 17, h + 24, ['#8a4a3a', '#b5704a', '#70412f'][i % 3]) + rect(x + 5, 254 - h, 5, 6, GOLD); }) + '</g>'
            + rect(0, 352, 560, 20, '#b5793f') + path('M0 372H560V408A22 22 0 0 1 538 430H22A22 22 0 0 1 0 408Z', '#7a4a24')
            // the screen
            + rect(262, 326, 36, 22, '#8f9bb0') + rect(234, 345, 92, 8, '#b9c4d0', 4) + rect(152, 164, 256, 166, INK, 10) + rect(161, 173, 238, 148, '#1d1833', 4) + code(174, 186, ROWS, 9) + rect(330, 184, 56, 62, '#2c2550', 6) + at(341, 196, qr(34))
            // on the desk
            + at(468, 352, rect(-22, -76, 44, 78, INK, 8) + rect(-18, -69, 36, 62, '#fff', 3) + circle(0, -44, 13, GREEN) + line('M-6 -44L-1 -39L7 -49', '#fff', 3.5) + rect(-12, -23, 24, 5, '#c9d3ce', 2))
            + at(524, 343, '<g transform="rotate(-8)">' + card(BLUE) + '</g>', .7)
            + at(96, 352, path('M-19 -30H19L14 2H-14Z', RED) + line('M19 -24C32 -24 30 -6 16 -8', RED, 5) + line('M-7 -38C-12 -46 -2 -50 -7 -58M6 -38C1 -46 11 -50 6 -58', 'rgba(255,255,255,.65)', 3))
            + at(36, 352, path('M-20 -24H20L15 2H-15Z', '#c9742f') + path('M0 -24C-24 -34 -24 -62 -14 -72C-2 -62 2 -44 0 -24Z', '#4f9a48') + path('M0 -24C22 -32 26 -54 18 -66C4 -58 -2 -42 0 -24Z', '#6bb04a'))
            // someone at work, seen from behind
            + path('M196 430C198 352 226 330 280 330S362 352 364 430Z', GREEN) + rect(266, 306, 28, 34, '#b97a52', 8) + path('M242 284C238 232 322 232 318 284C318 312 302 324 280 324S242 312 242 284Z', INK) + line('M240 286C236 228 324 228 320 286', GOLD, 7) + rect(231, 272, 17, 34, GOLD, 8) + rect(312, 272, 17, 34, GOLD, 8);
    }

    // ---- The climb: one flag for each role ----

    var HALO = 'stroke="#2f5742" stroke-width="4" stroke-linejoin="round" paint-order="stroke"';
    function climb() {
        var jobs = Array.from(document.querySelectorAll('#experience .job')).reverse();
        var spots = [[88, 262], [226, 232], [364, 204], [502, 170], [640, 136], [778, 104], [912, 64]];
        var art = '<defs><linearGradient id="pf-dawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fbfe6"/><stop offset="1" stop-color="#fdf0d5"/></linearGradient></defs>' + rect(0, 0, 1000, 330, 'url(#pf-dawn)', 14)
            + circle(130, 70, 30, '#ffe29a') + [[300, 60], [520, 48], [660, 30]].map(function (p) { return at(p[0], p[1], path('M-34 10C-44 -6 -20 -14 -14 -6C-8 -22 16 -20 18 -6C32 -12 42 6 30 10Z', '#fff', 'opacity=".85"')); }).join('')
            + path('M300 330L430 170L520 220L640 96L740 160L912 26L1000 110V316A14 14 0 0 1 986 330Z', '#9db2cf') + path('M912 26L868 60L890 58L904 82L922 60L940 76L958 70Z', '#fff') + path('M640 96L610 127L630 122L642 138L655 120L672 128Z', '#fff')
            + path('M0 292C120 270 240 250 364 222S640 150 780 122S920 74 1000 62V316A14 14 0 0 1 986 330H14A14 14 0 0 1 0 316Z', '#5d8f6a') + path('M0 312C240 290 420 262 620 220S900 160 1000 150V316A14 14 0 0 1 986 330H14A14 14 0 0 1 0 316Z', '#3f6f52')
            + '<path d="M' + spots.map(function (s) { return s[0] + ' ' + (s[1] + 12); }).join('L') + '" fill="none" stroke="#fff6e0" stroke-width="5" stroke-dasharray="2 12" stroke-linecap="round"/>';
        jobs.forEach(function (job, i) {
            var s = spots[i], last = i === jobs.length - 1, color = [GREEN, GREEN, GREEN, GREEN, GREEN, BLUE, RED][i], label = job.dataset.flag.split('|'), x = Math.min(s[0], 930);
            art += '<a href="#' + job.id + '">' + rect(s[0] - 60, s[1] - 52, 120, 110, 'transparent') + line('M' + s[0] + ' ' + (s[1] + 12) + 'V' + (s[1] - 42), '#5a3a1e', 4) + path('M' + s[0] + ' ' + (s[1] - 44) + 'h42l-10 12l10 12h-42Z', color) + circle(s[0], s[1] + 12, 7, last ? GOLD : '#fff', 'stroke="#5a3a1e" stroke-width="3"')
                + word(s[0] + 17, s[1] - 27, label[2], 13, '#fff') + word(x, s[1] + 41, label[0], 15, '#fff', HALO) + word(x, s[1] + 58, label[1], 13, '#fff', HALO) + '</a>';
        });
        return art;
    }

    function picture(name, box, inner) { return '<svg viewBox="' + box + '" aria-hidden="true" focusable="false">' + (inner || ART[name]()) + '</svg>'; }
    document.querySelectorAll('[data-art]').forEach(function (spot) {
        var name = spot.dataset.art;
        if (name === 'desk') spot.innerHTML = picture(name, '0 0 560 430', desk());
        else if (name === 'valley') spot.innerHTML = picture(name, '0 0 1440 260', valley()).replace('<svg', '<svg preserveAspectRatio="xMidYMax slice"');
        else spot.innerHTML = picture(name, spot.classList.contains('cover') ? '0 0 320 160' : '0 0 100 100');
    });
    $('climb').innerHTML = '<svg viewBox="0 0 1000 330" role="group" aria-label="Career path, from intern to senior software engineer">' + climb() + '</svg>';
    $('climb').hidden = false;

    // ---- How a payment travels. "mine" is what the experience list says was built. ----

    var ROUTES = {
        qr: [
            ['shopper', 'Scan', 'The customer scans the shop’s QR code with a phone and enters the amount.'],
            ['engine', 'QR engine', 'The payment reaches the QR engine, which checks it and sends it on.', 'I was technical lead for SmartQR. I added Redis caching for high load, and ran the QR engine on multiple instances.'],
            ['switch', 'Switch', 'The switch finds the right bank and passes the request on.'],
            ['bank', 'Bank', 'The bank checks the balance, moves the money and answers yes or no.'],
            ['sms', 'Message', 'The shop is told at once that the money has come, so the customer can leave.', 'I built the SMS service for merchants’ QR payments.']
        ],
        card: [
            ['terminal', 'Terminal', 'The customer taps or inserts a card at the payment terminal.'],
            ['switch', 'Switch', 'The terminal sends a compact ISO message. The switch has to read every field of it correctly.', 'I wrote the parser for ISO messages sent from finPOS terminals to the switch.'],
            ['bank', 'Bank', 'The bank that issued the card approves or declines the payment.'],
            ['gateway', 'Bank portal', 'The bank signs in to a secure portal to follow its payments.', 'I added JWT security to the finPOS server and bank portal.'],
            ['settle', 'Settlement', 'Later, all the approved payments are added up and paid to the shop.', 'I built card auto-settlement.']
        ],
        web: [
            ['checkout', 'Checkout', 'The customer pays on a website.'],
            ['engine', 'E-commerce engine', 'The shop’s payment engine prepares the order and its amount.', 'I built e-commerce payment engines with reactive programming.'],
            ['gateway', 'Gateway', 'A gateway such as CyberSource handles the card details safely.', 'I integrated CyberSource for web checkout payments.'],
            ['bank', 'Bank', 'The customer’s bank approves or declines the payment.'],
            ['sms', 'Result', 'The answer goes back to the website, and the order is confirmed.']
        ]
    };
    var route = 'qr', step = 0;

    function drawRoute() {
        var list = $('pay-steps'), steps = ROUTES[route];
        list.replaceChildren.apply(list, steps.map(function (s, i) {
            var item = el('li', i <= step ? 'reached' : ''), button = el('button');
            button.type = 'button';
            button.innerHTML = picture(s[0], '0 0 100 100');
            button.append(el('span', '', s[1]));
            if (s[3]) button.append(el('small', '', 'my work'));
            if (i === step) button.setAttribute('aria-current', 'step');
            button.addEventListener('click', function () { go(i, true); });
            item.append(button);
            return item;
        }));
        var s = steps[step], box = $('pay-about');
        box.replaceChildren(el('h3', '', (step + 1) + '. ' + s[1]), el('p', '', s[2]));
        if (s[3]) { var mine = el('p', 'mine'); mine.append(el('strong', '', 'What I did:'), ' ' + s[3]); box.append(mine); }
        $('pay-next').textContent = step === steps.length - 1 ? 'Start again' : 'Next step';
        document.querySelectorAll('#pay-routes button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.route === route); });
    }
    function go(i, focus) { step = i; drawRoute(); if (focus) $('pay-steps').children[i].firstChild.focus({ preventScroll: true }); }
    document.querySelectorAll('#pay-routes button').forEach(function (b) { b.addEventListener('click', function () { route = b.dataset.route; go(0); }); });
    $('pay-next').addEventListener('click', function () { go((step + 1) % ROUTES[route].length); });
    drawRoute();
    $('payments').hidden = false;

    // ---- Skills: each one that a job or project mentions can show where ----

    var places = Array.from(document.querySelectorAll('[data-skills]')), about = $('skill-about');
    function usedIn(skill) { return places.filter(function (p) { return p.dataset.skills.split(', ').indexOf(skill) >= 0; }); }
    document.querySelectorAll('#skills dd').forEach(function (dd) {
        dd.replaceChildren.apply(dd, dd.textContent.split(', ').map(function (skill) {
            var found = usedIn(skill);
            if (!found.length) return el('span', 'chip', skill);
            var chip = el('button', 'chip', skill);
            chip.type = 'button';
            chip.setAttribute('aria-pressed', 'false');
            chip.addEventListener('click', function () {
                var on = chip.getAttribute('aria-pressed') === 'true';
                document.querySelectorAll('#skills .chip[aria-pressed]').forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
                about.replaceChildren();
                if (on) return;
                chip.setAttribute('aria-pressed', 'true');
                var list = el('ul');
                found.forEach(function (p) {
                    var li = el('li'), link = el('a', '', p.querySelector('h3').textContent), org = p.querySelector('.org'), when = p.querySelector('.when');
                    link.href = '#' + p.id;
                    li.append(link, el('small', '', org ? org.textContent + ', ' + when.textContent : 'Project'));
                    list.append(li);
                });
                about.append(el('h3', '', 'Where I used ' + skill), list);
            });
            return chip;
        }));
    });
    $('skill-hint').hidden = false;

    // ---- Contact: the time in Kathmandu, and a message opened in the visitor's own email app ----

    var EMAIL = document.querySelector('.email a').textContent;
    function tellTime() {
        var now = new Date(), zone = { timeZone: 'Asia/Kathmandu' };
        var hour = Number(now.toLocaleString('en-US', Object.assign({ hour: 'numeric', hourCycle: 'h23' }, zone)));
        $('ct-time').textContent = 'It is ' + now.toLocaleString('en-US', Object.assign({ hour: 'numeric', minute: '2-digit' }, zone)).replace('AM', 'am').replace('PM', 'pm') + ' in Kathmandu now.' + (hour < 7 || hour >= 21 ? ' It is late for a call, so please write instead.' : '');
        setTimeout(tellTime, 60050 - now.getTime() % 60000); // again when the minute changes
    }
    tellTime();
    $('ct-time').hidden = false;
    function letter() {
        var topic = document.querySelector('[name="ct-topic"]:checked').value, name = $('ct-name').value.trim(), text = $('ct-text').value.trim();
        return 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(topic + (name ? ', from ' + name : '')) + '&body=' + encodeURIComponent((text + (name ? '\n\n' + name : '')).replace(/\n/g, '\r\n'));
    }
    $('ct-form').hidden = false;
    $('ct-form').addEventListener('submit', function (event) {
        event.preventDefault();
        if (!$('ct-text').value.trim()) { $('ct-note').textContent = 'Please write a message first.'; $('ct-text').focus(); return; }
        var link = el('a');
        link.href = letter();
        link.click();
        $('ct-note').textContent = 'Your email app should open now. If it does not, write to ' + EMAIL + '.';
    });

    // ---- Copy the email address ----

    var copy = $('copy-email');
    if (navigator.clipboard) {
        copy.hidden = false;
        copy.addEventListener('click', function () {
            navigator.clipboard.writeText(document.querySelector('.email a').textContent).then(function () { copy.textContent = 'Copied'; }, function () { copy.textContent = 'Could not copy'; });
            setTimeout(function () { copy.textContent = 'Copy email'; }, 2500);
        });
    }
})();
