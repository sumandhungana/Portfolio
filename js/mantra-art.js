/* A drawing for every mantra, looked up by its title. Built from the shapes in puja-art.js, in a 480 by 180 frame. */
(function () {
    'use strict';

    var Kit = window.PujaArt.kit, at = Kit.at, each = Kit.each, path = Kit.path, circle = Kit.circle, line = Kit.line;
    var GOLD = '#f0c566', CREAM = '#fff6e0', INK = '#1b1f33', used = 0;

    // ---- Backgrounds ----

    function fade(kind, stops, more) {
        var id = 'mantra-art-' + used++;
        return { fill: 'url(#' + id + ')', def: '<' + kind + 'Gradient id="' + id + '" ' + (more || 'x1="0" y1="0" x2="0" y2="1"') + '>' + stops.map(function (color, i) {
            return '<stop offset="' + i / (stops.length - 1) + '" stop-color="' + color + '"/>';
        }).join('') + '</' + kind + 'Gradient>' };
    }
    function sky() { var g = fade('linear', Array.from(arguments)); return g.def + '<rect width="480" height="180" fill="' + g.fill + '"/>'; }
    function spread(i, n) { var x = Math.sin(i * 127.1 + n) * 43758.5; return x - Math.floor(x); }
    function stars(n, low) { return each(n, function (i) { return circle((spread(i, 1) * 480).toFixed(0), (spread(i, 7) * (low || 180)).toFixed(0), (0.6 + spread(i, 3) * 1.1).toFixed(1), '#fff8e6'); }); }
    function rays(x, y, from, to, n, color) {
        return at(x, y, each(n, function (i) { return '<path d="M-3 ' + -from + 'L0 ' + -to + 'L3 ' + -from + 'Z" fill="' + color + '" transform="rotate(' + i * 360 / n + ')"/>'; }));
    }
    function halo(x, y, r) { return circle(x, y, r, 'rgba(255, 214, 130, .13)') + circle(x, y, r * 0.74, 'rgba(255, 214, 130, .16)'); }
    function sun(x, y, r) { return halo(x, y, r * 2.4) + rays(x, y, r * 1.15, r * 1.6, 20, '#ffd27a') + circle(x, y, r, '#ffc24a'); }
    function moon(x, y, r) { return halo(x, y, r * 2) + circle(x, y, r, '#fbf4df'); }
    function hills(back, front, snow) {
        return path('M0 150L60 84L104 120L168 50L226 116L272 74L336 128L396 62L480 140V180H0Z', back) +
            (snow ? path('M168 50L147 74L160 70L168 80L178 70L190 76ZM396 62L376 84L388 80L396 90L406 80L418 84ZM60 84L46 100L56 97L62 104L70 95Z', snow) : '') +
            path('M0 160C80 128 150 164 240 146S400 134 480 158V180H0Z', front);
    }
    function river(y, color, shine) {
        return '<rect y="' + y + '" width="480" height="' + (180 - y) + '" fill="' + color + '"/>' + each(9, function (i) {
            var x = spread(i, 5) * 420, row = y + 8 + i % 4 * ((172 - y) / 4);
            return line('M' + x.toFixed(0) + ' ' + row + 'q14 -5 28 0t28 0', shine, 1.8);
        });
    }

    // ---- Shapes around 0 0 ----

    function lotus(color, tip) {
        return [-72, 72, -48, 48, -24, 24, 0].map(function (turn, i) { return '<path d="M0 0C-17 -14 -15 -36 0 -50C15 -36 17 -14 0 0Z" fill="' + (i % 4 < 2 ? color : tip) + '" stroke="rgba(120, 30, 60, .25)" transform="rotate(' + turn + ')"/>'; }).join('') +
            '<ellipse cx="0" cy="1" rx="34" ry="6" fill="#3f7d4a"/>';
    }
    function pinkLotus() { return lotus('#e98aa0', '#f9c3cd'); }
    function om(size, color) { return '<text text-anchor="middle" dominant-baseline="central" font-size="' + size + '" font-weight="700" fill="' + (color || GOLD) + '">ॐ</text>'; }
    function word(text, size, color) { return '<text text-anchor="middle" dominant-baseline="central" font-size="' + size + '" font-weight="700" fill="' + color + '">' + text + '</text>'; }
    function crescent(color) { return path('M-15 -7A16 16 0 0 0 15 -7A17 13 0 0 1 -15 -7Z', color || '#fbf4df'); }
    // A calm seated figure, without a face.
    var SEATED = 'M-14 -20C-30 -14 -28 10 -34 24C-54 28 -56 46 -40 48H40C56 46 54 28 34 24C28 10 30 -14 14 -20Z';
    function seated(color, knot) { return circle(0, -34, 13, color) + (knot === false ? '' : circle(0, -50, 7, color)) + path(SEATED, color); }
    function shiva(color) { return seated(color) + at(12, -50, crescent(), 0.55); }
    function trishul(color) { return line('M0 66V-46', color, 5) + line('M-22 -52C-22 -26 -12 -20 0 -20S22 -26 22 -52', color, 5) + path('M0 -66L7 -46H-7ZM-22 -66L-16 -48H-28ZM22 -66L28 -48H16Z', color); }
    function damaru() { return path('M-24 -16H24L5 0L24 16H-24L-5 0Z', '#b5562b') + '<ellipse cx="0" cy="-16" rx="24" ry="5" fill="' + CREAM + '"/><ellipse cx="0" cy="16" rx="24" ry="5" fill="' + CREAM + '"/>' + line('M-5 0H5M5 0C16 4 20 0 24 6', GOLD, 3) + circle(25, 8, 3.5, GOLD); }
    function serpent(color) {
        return line('M-46 34C-20 48 30 44 30 24S-28 20 -24 0S0 -14 0 -26', color, 9) + path('M0 -58C20 -54 18 -30 0 -20C-18 -30 -20 -54 0 -58Z', color) + circle(-5, -43, 2.2, GOLD) + circle(5, -43, 2.2, GOLD);
    }
    function linga() { return at(-50, -50, Kit.raw.rudri); }
    function chakra(color) { return at(0, 0, rays(0, 0, 34, 46, 16, color) + '<circle r="33" fill="none" stroke="' + color + '" stroke-width="6"/><circle r="9" fill="' + color + '"/>' + each(8, function (i) { return '<path d="M0 -8V-32" stroke="' + color + '" stroke-width="3" transform="rotate(' + i * 45 + ')"/>'; })); }
    function item(name) { return at(-50, -50, Kit.raw[name]); }
    function gada() { return line('M0 0V70', '#c98f2e', 8) + circle(0, -16, 26, GOLD) + line('M-12 -38C-20 -24 -20 -8 -12 6M12 -38C20 -24 20 -8 12 6M0 -42V10', '#c98f2e', 3) + path('M0 -58L7 -40H-7Z', '#c98f2e') + circle(0, 72, 7, GOLD); }
    function bow() { return line('M-30 -56C26 -40 26 40 -30 56', '#c98f2e', 6) + line('M-30 -56V56', CREAM, 1.8) + line('M-48 0H50', CREAM, 3) + path('M62 0L46 -8V8Z', GOLD); }
    function flute() { return '<g transform="rotate(-18)"><rect x="-80" y="-6" width="160" height="12" rx="6" fill="#d9a441"/>' + each(6, function (i) { return circle(-20 + i * 15, 0, 2.8, '#6d431f'); }) + '<rect x="-66" y="-6" width="6" height="12" fill="#c4231f"/><rect x="62" y="-6" width="6" height="12" fill="#c4231f"/></g>'; }
    function feather() { return line('M0 60C4 30 2 10 0 -10', '#7fae5a', 3) + path('M0 24C-34 4 -30 -46 0 -60C30 -46 34 4 0 24Z', '#2f8f6b') + '<ellipse cy="-22" rx="17" ry="22" fill="#d9a441"/><ellipse cy="-20" rx="12" ry="16" fill="#2aa7b8"/><ellipse cy="-17" rx="7" ry="10" fill="#1d2f7a"/>'; }
    function book() { return path('M0 -14C-18 -28 -46 -28 -62 -20V28C-46 20 -18 20 0 34C18 20 46 20 62 28V-20C46 -28 18 -28 0 -14Z', CREAM, 'stroke="#c98f2e" stroke-width="3" stroke-linejoin="round"') + line('M0 -14V34M-50 -10C-36 -14 -22 -12 -12 -6M-50 2C-36 -2 -22 0 -12 6M50 -10C36 -14 22 -12 12 -6M50 2C36 -2 22 0 12 6', '#c9a56a', 2); }
    function veena() { return '<g transform="rotate(-24)">' + line('M-92 0H84', '#8a4b20', 9) + circle(-72, 14, 26, '#c9752f') + circle(-72, 14, 15, '#e39a4d') + circle(56, 14, 19, '#c9752f') + line('M-92 -3H84M-92 1H84', CREAM, 1.2) + each(9, function (i) { return line('M' + (-34 + i * 11) + ' -7V7', GOLD, 2.5); }) + line('M84 0C100 -2 102 -18 90 -20', '#8a4b20', 7) + '</g>'; }
    function coins(n) { return each(n, function (i) { return at((spread(i, 2) * 150 - 75).toFixed(0), (spread(i, 9) * 22).toFixed(0), '<ellipse rx="11" ry="7" fill="' + GOLD + '" stroke="#b98a14" stroke-width="1.5"/>'); }); }
    function palms() {
        function palm(flip) {
            return '<g transform="scale(' + flip + ' 1) translate(8 0)">' + each(4, function (i) { return '<rect x="' + (2 + i * 13) + '" y="' + [-46, -56, -54, -42][i] + '" width="11.5" height="60" rx="5.75" fill="#e0a27a" stroke="#c47f55"/>'; }) +
                path('M2 0H54C56 28 46 50 28 50S0 34 2 0Z', '#e0a27a') + path('M52 14C64 6 72 -6 76 -12C84 -8 76 18 50 34Z', '#e0a27a', 'stroke="#c47f55"') + line('M10 12C22 20 36 18 46 10M12 26C22 32 32 32 40 26', '#c47f55', 1.8) + '</g>';
        }
        return palm(-1) + palm(1);
    }
    function namaste() { return path('M-1 -60C-14 -50 -18 -10 -22 10C-26 28 -22 48 -14 58H-1Z', '#e0a27a', 'stroke="#c47f55" stroke-width="1.5"') + path('M1 -60C14 -50 18 -10 22 10C26 28 22 48 14 58H1Z', '#eab38f', 'stroke="#c47f55" stroke-width="1.5"') + path('M-18 46H18L24 66H-24Z', '#c4231f') + line('M-19 50H19', GOLD, 3); }
    function eye(color) { return path('M-34 0C-16 -20 16 -20 34 0C16 14 -16 14 -34 0Z', CREAM, 'stroke="' + INK + '" stroke-width="3"') + circle(0, -3, 11, color || INK) + circle(3, -6, 3, '#fff'); }
    function thirdEye() { return '<g transform="rotate(90)">' + eye('#c4231f') + '</g>'; }
    function pagoda() {
        return path('M-52 60H52V34H-52Z', '#8a3b22') + path('M-34 34H34V8H-34Z', '#a34a2a') + path('M-20 -4H20V-22H-20Z', '#a34a2a') + path('M-74 38C-50 34 -40 22 -34 10H34C40 22 50 34 74 38Z', GOLD) + path('M-48 0C-32 -4 -24 -14 -18 -24H18C24 -14 32 -4 48 0Z', GOLD) +
            path('M0 -56L7 -24H-7Z', GOLD) + circle(0, -40, 5, '#ffe9a8') + path('M-10 60V42H10V60Z', '#3d1a10') + line('M-30 60V44M30 60V44', GOLD, 3) + path('M-64 60H64V68H-64Z', '#6b5a50');
    }
    function tree() { return path('M-9 60C-4 30 -8 10 -4 -6H6C10 10 6 30 12 60Z', '#6d431f') + [[-40, -14, 27], [40, -14, 27], [-18, -36, 30], [20, -36, 30], [0, -12, 30]].map(function (c, i) { return circle(c[0], c[1], c[2], i % 2 ? '#3f7d4a' : '#357040'); }).join('') + line('M-34 6V30M-22 12V40M28 12V36M38 6V28', '#5a7a3c', 2.5); }
    function ganesh() {
        return '<ellipse cx="-36" cy="-4" rx="24" ry="30" fill="#e58b52"/><ellipse cx="36" cy="-4" rx="24" ry="30" fill="#e58b52"/><ellipse cx="-36" cy="-2" rx="14" ry="20" fill="#f4b58a"/><ellipse cx="36" cy="-2" rx="14" ry="20" fill="#f4b58a"/>' +
            circle(0, -6, 30, '#ec9a62') + line('M0 6C0 30 -4 44 8 50S28 46 24 36', '#ec9a62', 17) + line('M-6 22H6M-5 32H6M-1 42L8 36', '#cf7a45', 2) + path('M-16 14C-20 26 -26 28 -30 28C-26 22 -24 16 -24 10Z', CREAM) + path('M16 14C20 22 24 24 28 24C26 20 24 16 24 10Z', CREAM) +
            circle(-12, -8, 3.2, INK) + circle(12, -8, 3.2, INK) + line('M-10 -24H10M-9 -19H9', '#c4231f', 2.5) + path('M-24 -28C-18 -50 -8 -54 0 -72C8 -54 18 -50 24 -28C10 -34 -10 -34 -24 -28Z', GOLD) + circle(0, -44, 4, '#c4231f');
    }
    function person(color) { return circle(0, -20, 7, color) + path('M-9 -10C-6 -13 6 -13 9 -10L12 24H-12Z', color); }
    function diyo() { return at(0, 0, Kit.lamp); }
    function bolt(color) { return path('M6 -34L-14 6H0L-8 36L18 -8H4L16 -34Z', color); }
    function cloud(color) { return circle(-24, 0, 16, color) + circle(0, -10, 22, color) + circle(26, -2, 17, color) + '<rect x="-38" y="-2" width="80" height="18" rx="9" fill="' + color + '"/>'; }
    function flames(r, n) { return each(n, function (i) { return '<g transform="rotate(' + i * 360 / n + ') translate(0 ' + -r + ')">' + Kit.flame + '</g>'; }) + '<circle r="' + r + '" fill="none" stroke="#e8792f" stroke-width="4"/>'; }

    function planet(stops, r) { var g = fade('radial', stops, 'cx=".35" cy=".32" r=".8"'); return g.def + circle(0, 0, r, g.fill); }
    function space(a, b) { return sky(a, b) + stars(60) + line('M-10 150C120 60 340 40 490 96', 'rgba(255, 255, 255, .16)', 1.5); }

    // ---- One scene for each title ----

    var night = ['#0d1330', '#2b2f63'], dawn = ['#3b3a78', '#d9735a', '#ffc66e'], ice = ['#16264a', '#4a78a8'];
    var ganga = ['#2f7fa8', 'rgba(255, 255, 255, .55)'];

    var SCENES = {
        'Gayatri mantra': function () { return sky.apply(null, dawn) + sun(240, 104, 34) + hills('#5c4a7d', '#43375f', '#ffe3cf') + river(154, '#6b4f7a', '#ffd9a0'); },
        'On waking': function () { return sky('#5b3f73', '#f0a07a') + halo(240, 96, 88) + rays(240, 60, 60, 84, 24, 'rgba(255, 226, 160, .6)') + at(240, 112, palms()) + at(240, 72, pinkLotus(), 0.6); },
        'Before stepping on the earth': function () { return sky('#8fc7e0', '#e8f2d8') + sun(400, 40, 16) + hills('#6e93a8', '#5d9a4f', '#ffffff') + each(18, function (i) { return line('M' + (20 + i * 26) + ' 176q-3 -9 -7 -13M' + (20 + i * 26) + ' 176q2 -10 6 -14', '#2f6b34', 2); }) + at(240, 146, pinkLotus(), 0.7); },
        'While bathing': function () { return sky('#f4b26a', '#fbe3b4') + sun(240, 74, 24) + path('M0 100H110V112H132V124H154V180H0ZM480 100H370V112H348V124H326V180H480Z', '#b98a62') + at(54, 60, pagoda(), 0.6) + river(118, ganga[0], ganga[1]) + at(180, 146, diyo(), 0.5) + at(300, 152, diyo(), 0.5) + at(240, 150, pinkLotus(), 0.55); },
        'Before eating': function () {
            return sky('#7c3a1c', '#c9752f') + '<ellipse cx="240" cy="104" rx="128" ry="62" fill="#8a5a17"/><ellipse cx="240" cy="98" rx="128" ry="62" fill="' + GOLD + '"/><ellipse cx="240" cy="98" rx="108" ry="50" fill="#e0ae49"/>' + path('M204 104C210 72 270 72 276 104C262 114 218 114 204 104Z', '#fffdf5') +
                [[166, 88, '#eab11f'], [190, 66, '#4f9a48'], [240, 58, '#c4452a'], [290, 66, '#fffaf0'], [314, 88, '#8a4b20']].map(function (b) { return '<ellipse cx="' + b[0] + '" cy="' + b[1] + '" rx="19" ry="11" fill="#c98f2e"/><ellipse cx="' + b[0] + '" cy="' + (b[1] - 2) + '" rx="15" ry="8" fill="' + b[2] + '"/>'; }).join('') + line('M226 68C220 56 232 50 226 38M250 70C244 58 256 52 250 40', 'rgba(255, 255, 255, .6)', 2.5) + at(56, 140, diyo()) + at(424, 140, diyo());
        },
        'Lighting the lamp': function () { return sky('#22142e', '#6b2d3a') + stars(24, 70) + halo(240, 86, 92) + at(240, 118, diyo(), 2.3) + [70, 130, 350, 410].map(function (x) { return at(x, 150, diyo(), 0.8); }).join(''); },

        'Maha Mrityunjaya mantra': function () { return sky.apply(null, ice) + stars(30, 90) + hills('#6f93b8', '#2d4468', '#ffffff') + halo(240, 88, 80) + at(240, 92, trishul(GOLD), 1.05) + at(240, 98, damaru(), 0.7) + at(150, 132, linga(), 0.85) + line('M330 46C360 40 392 52 404 76', '#5a7a3c', 4) + at(372, 98, circle(0, 0, 20, '#e8792f') + line('M0 -20V-50M-10 -17C-15 0 -10 14 -4 19M10 -17C15 0 10 14 4 19', '#b94e0e', 2)); },
        'Peace for everyone': function () { return sky('#79b8d6', '#fdf0c8') + sun(240, 84, 26) + path('M0 150C120 116 360 116 480 150V180H0Z', '#5d9a4f') + ['#c4231f', '#e8792f', '#eab11f', '#2f7d4c', '#2b6fa8', '#6b3f8a', '#b5562b', '#2b3a78', '#c4231f'].map(function (c, i) { var x = 80 + i * 40, y = 138 - Math.sin(i / 8 * Math.PI) * 12; return (i < 8 ? line('M' + (x + 8) + ' ' + (y + 2) + 'q12 8 24 0', '#e0a27a', 4) : '') + at(x, y, person(c)); }).join(''); },
        'From darkness to light': function () { var g = fade('linear', ['#080b1c', '#2a2350', '#e58b52', '#ffe3a0'], 'x1="0" y1="0" x2="1" y2="0"'); return g.def + '<rect width="480" height="180" fill="' + g.fill + '"/>' + at(0, 0, stars(34), '.45 1') + sun(400, 84, 30) + path('M0 180C120 150 240 160 384 96L396 98C300 150 220 176 200 180Z', 'rgba(255, 236, 190, .75)') + at(150, 146, person('#0d1330')) + at(56, 154, diyo(), 0.7); },
        'Fullness': function () { return sky('#101a3d', '#33508a') + stars(40, 100) + moon(240, 70, 38) + river(122, '#1d3563', 'rgba(255, 246, 220, .5)') + '<ellipse cx="240" cy="148" rx="38" ry="14" fill="#fbf4df" opacity=".75"/>' + '<circle cx="240" cy="70" r="52" fill="none" stroke="' + GOLD + '" stroke-width="2"/>'; },
        'Mani mantra': function () { return sky('#2b5f8a', '#a8d0dc') + hills('#7fa3bd', '#40688a', '#ffffff') + line('M0 22C120 56 360 56 480 22', '#e8e0cc', 2) + each(15, function (i) { var x = 14 + i * 32, y = 24 + 25 * Math.sin((x / 480) * Math.PI); return path('M' + x + ' ' + y.toFixed(0) + 'h22v22h-22Z', ['#2b6fa8', '#fffaf0', '#c4231f', '#2f8f4c', '#eab11f'][i % 5]); }) + halo(240, 116, 56) + at(240, 158, pinkLotus(), 1.25) + at(240, 88, path('M0 -20L18 -4L0 22L-18 -4Z', '#3fb6c9') + path('M0 -20L7 -4L0 22L-7 -4Z', '#a6ecf5')); },

        'Vakratunda': function () { return sky('#8a1f1a', '#e8792f') + rays(240, 92, 74, 150, 36, 'rgba(255, 224, 150, .35)') + halo(240, 92, 84) + at(240, 100, ganesh(), 1.15) + at(100, 150, pinkLotus(), 0.8) + at(380, 150, pinkLotus(), 0.8); },
        'Ganesh mantra': function () { return sky('#5b1d3a', '#b5452f') + halo(170, 92, 80) + at(170, 100, ganesh(), 1.05) + at(320, 104, item('Dubo'), 0.85) + at(400, 132, path('M-30 10C-24 -8 24 -8 30 10Z', '#c98f2e') + [[-12, -4], [12, -4], [0, -18]].map(function (p) { return at(p[0], p[1], path('M0 -14C10 -4 14 6 10 12H-10C-14 6 -10 -4 0 -14Z', '#ffe9c4', 'stroke="#d8b47c"')); }).join('')); },

        'Before studying': function () { return sky('#1f4a6b', '#7fc0c9') + halo(240, 90, 80) + at(240, 104, book(), 1.15) + at(240, 66, Kit.flame, 1.2) + at(84, 152, pinkLotus(), 0.85) + at(400, 104, line('M-20 44L26 -50', '#8a4b20', 4) + path('M26 -50C40 -30 26 0 -2 8C4 -14 10 -34 26 -50Z', '#fffaf0')); },
        'Saraswati mantra': function () { return sky('#e9f1f6', '#b9d6e2') + circle(240, 90, 78, '#ffffff') + at(240, 100, veena(), 1.05) + at(90, 152, lotus('#e4ebf2', '#ffffff')) + at(392, 152, lotus('#e4ebf2', '#ffffff')) + river(162, '#7fb0c6', '#ffffff'); },
        'Honouring the teacher': function () { return sky('#e8b45e', '#fbe6b8') + path('M0 150C160 136 320 136 480 150V180H0Z', '#7d9a4a') + at(240, 72, tree(), 1.35) + halo(240, 104, 40) + at(240, 124, seated('#b5562b', false), 0.62) + at(120, 146, item('Diyo'), 0.5) + at(360, 148, pinkLotus(), 0.6); },
        'Teacher and student together': function () { return sky('#f3c98a', '#fdf0d0') + sun(240, 56, 18) + path('M0 146C160 134 320 134 480 146V180H0Z', '#8aa656') + at(140, 114, seated('#b5562b', false), 0.95) + at(340, 128, seated('#2b6fa8', false), 0.68) + at(240, 142, book(), 0.6); },

        'Mahalakshmi mantra': function () { return sky('#7a1840', '#d1527a') + rays(240, 90, 60, 140, 32, 'rgba(255, 220, 150, .3)') + halo(240, 92, 80) + at(240, 146, pinkLotus(), 2) + at(120, 142, coins(9), 0.8) + at(360, 142, coins(9), 0.8) + each(8, function (i) { return circle(100 + i * 40, 24 + i % 3 * 16, 5, GOLD); }); },
        'Lakshmi Gayatri': function () { return sky('#43205c', '#c9688a') + stars(20, 60) + at(140, 84, chakra(GOLD), 0.9) + at(340, 84, item('Shankha'), 1.05) + halo(240, 104, 56) + at(240, 142, pinkLotus(), 1.4) + river(150, '#5b3a7a', '#f3c5d3'); },
        'Kubera mantra': function () { return sky('#4d3608', '#b98a14') + halo(240, 90, 82) + at(240, 152, coins(26), 1.7) + at(240, 100, path('M-34 -34H34L28 -22C58 -12 60 34 32 50H-32C-60 34 -58 -12 -28 -22Z', '#c98f2e') + '<ellipse cy="-36" rx="34" ry="11" fill="' + GOLD + '"/>' + coins(0) + line('M-44 10C-20 22 20 22 44 10', '#c4231f', 5) + [[-16, -42], [0, -48], [16, -42]].map(function (p) { return at(p[0], p[1], '<ellipse rx="11" ry="7" fill="#ffe08a" stroke="#b98a14"/>'); }).join('')) + each(7, function (i) { var x = 40 + (i < 4 ? i * 22 : 240 + i * 22); return line('M' + x + ' 178C' + x + ' 140 ' + (x + 6) + ' 110 ' + (x + 12) + ' 92', '#e8d48a', 3) + '<ellipse cx="' + (x + 13) + '" cy="86" rx="5" ry="14" fill="#f2d061"/>'; }); },

        'Sarva mangala': function () { return sky('#a3201c', '#f0915a') + rays(240, 80, 64, 150, 30, 'rgba(255, 230, 160, .32)') + halo(240, 88, 78) + at(240, 96, item('Kalash'), 1.45) + at(104, 150, pinkLotus()) + at(376, 150, pinkLotus()); },
        'Ya Devi': function () { return sky('#6b1030', '#c4322a') + halo(240, 90, 88) + at(178, 96, eye(), 1.35) + at(302, 96, eye(), 1.35) + line('M128 70C150 54 196 54 222 70M258 70C284 54 330 54 352 70', INK, 5) + circle(240, 62, 11, '#ffd76a') + circle(240, 62, 6, '#c4231f') + line('M240 104C234 124 232 130 240 134C246 134 250 132 252 128', 'rgba(255, 240, 214, .7)', 3) + circle(256, 134, 5, GOLD) + [34, 446].map(function (x) { return at(x, 150, diyo(), 0.8); }).join(''); },
        'Durga mantra': function () { return sky('#3d0f1c', '#c4231f') + at(240, 90, flames(62, 14), 1.05) + at(240, 92, trishul(GOLD)) + at(100, 92, chakra(CREAM), 0.85) + at(380, 92, item('Shankha'), 0.95); },
        'Hanuman prayer': function () { return sky('#e8701a', '#ffd48a') + sun(340, 62, 26) + hills('#c4672f', '#8a3f1c') + at(170, 78, gada(), 1.1) + [70, 260, 420].map(function (x, i) { return at(x, 36 + i * 14, cloud('rgba(255, 250, 235, .75)'), 0.6); }).join('') + line('M200 40q24 -8 48 0M206 60q30 -8 60 0M204 80q20 -6 40 0', '#fff6e0', 3); },

        'Vishnu': function () { return sky('#0f2a5c', '#3f7fc4') + halo(240, 84, 86) + at(90, 80, chakra(GOLD), 0.85) + at(190, 84, item('Shankha'), 0.9) + at(290, 72, gada(), 0.75) + at(390, 112, pinkLotus(), 1.1) + river(146, '#1d5a94', 'rgba(255, 255, 255, .6)'); },
        'Krishna': function () { return sky('#101c4a', '#3a5b9a') + stars(36, 110) + moon(390, 46, 22) + path('M0 156C160 140 320 144 480 156V180H0Z', '#1f4a3a') + at(236, 110, flute(), 1.3) + at(180, 78, feather(), 0.95); },
        'Hare Krishna mahamantra': function () { return sky('#7a4a10', '#f0b04a') + halo(240, 90, 80) + at(240, 92, item('Rudraksha mala'), 1.45) + at(110, 92, feather(), 0.95) + at(376, 90, bow(), 0.9) + at(240, 82, word('हरे', 34, '#7c1f16')); },

        'Panchakshara, the five syllables': function () { return sky.apply(null, night) + stars(36, 90) + hills('#4a5a8c', '#262c52', '#e8eefc') + ['न', 'मः', 'शि', 'वा', 'य'].map(function (s, i) { return at(80 + i * 80, 88 - (2 - Math.abs(i - 2)) * 10, halo(0, 0, 38) + circle(0, 0, 26, GOLD) + circle(0, 0, 23, '#1b2150') + word(s, 26, CREAM)); }).join(''); },
        'Pashupati mantra': function () { return sky('#e58b52', '#ffe0a3') + sun(240, 60, 28) + hills('#b9794f', '#6e8a4a') + at(240, 88, pagoda(), 1.2) + river(162, '#5a7f92', '#ffffff'); },
        'Rudra mantra': function () { return sky('#161a2b', '#4a4f6e') + [[80, 40], [180, 30], [310, 34], [410, 44]].map(function (p, i) { return at(p[0], p[1], cloud(i % 2 ? '#5d6484' : '#72799a'), 1.1); }).join('') + at(110, 100, bolt('#ffe08a'), 1.1) + at(380, 104, bolt('#ffe08a'), 0.95) + halo(240, 96, 66) + at(240, 100, trishul(GOLD), 1.05) + at(240, 104, damaru(), 0.7); },
        'Eight names of Shiva': function () { return sky('#1c1838', '#4b3a72') + stars(26) + '<circle cx="240" cy="90" r="66" fill="none" stroke="' + GOLD + '" stroke-width="1.5"/>' + ['#8a5a2f', '#3a8fc4', '#e8541f', '#bcd8dc', '#7a6fd0', '#ffc24a', '#f4f0e0', '#e98aa0'].map(function (c, i) { var a = i * Math.PI / 4; return circle((240 + 66 * Math.sin(a)).toFixed(1), (90 - 66 * Math.cos(a)).toFixed(1), 14, GOLD) + circle((240 + 66 * Math.sin(a)).toFixed(1), (90 - 66 * Math.cos(a)).toFixed(1), 11.5, c); }).join('') + at(240, 92, linga(), 0.72); },
        'Rudra Gayatri': function () { return sky('#2a0f2e', '#8a2a3a') + rays(240, 90, 58, 150, 28, 'rgba(255, 210, 130, .3)') + halo(240, 90, 74) + at(240, 90, thirdEye(), 1.6) + at(110, 100, trishul(GOLD), 0.9) + at(370, 100, trishul(GOLD), 0.9); },
        'From the Shri Rudram': function () { return sky.apply(null, dawn) + hills('#6b5688', '#3f3560', '#ffe9d6') + halo(240, 96, 78) + at(240, 100, linga(), 1.4) + at(110, 146, diyo(), 0.8) + at(370, 146, diyo(), 0.8); },
        'Meditation on Shiva': function () { return sky.apply(null, ice) + stars(36, 80) + path('M110 160L240 14L370 160Z', '#dfe8f2') + path('M240 14L276 54L252 48L240 64L226 48L204 54Z', '#ffffff') + path('M0 160C120 140 360 140 480 160V180H0Z', '#31527a') + at(240, 164, pinkLotus(), 0.9) + at(240, 98, shiva('#4a5f86'), 0.9); },
        'Salutation to Umapati': function () { return sky('#26204e', '#8a5a94', '#f0b48a') + sun(70, 50, 18) + moon(410, 50, 18) + hills('#6b5f94', '#3b3464', '#f7efff') + halo(240, 96, 72) + at(204, 104, shiva('#dfe4f2'), 0.88) + at(286, 112, seated('#e8a13a'), 0.72); },
        'Offering bel leaves': function () { return sky('#12372f', '#4f8a5a') + halo(170, 92, 74) + at(170, 100, linga(), 1.25) + at(330, 92, item('Belpatra'), 1.4) + [[60, 60, 0.4], [262, 40, 0.36], [430, 40, 0.42]].map(function (l) { return at(l[0], l[1], item('Belpatra'), l[2]); }).join(''); },
        'Karpura gauram': function () { return sky('#1b2445', '#5d6f9c') + stars(20, 80) + halo(240, 74, 78) + halo(240, 74, 48) + at(240, 118, '<ellipse rx="72" ry="13" fill="#c98f2e"/><ellipse cy="-3" rx="64" ry="9" fill="' + GOLD + '"/>' + path('M0 -92C30 -56 28 -14 0 -6C-28 -14 -30 -56 0 -92Z', '#dcecff') + path('M0 -62C16 -40 15 -14 0 -8C-15 -14 -16 -40 0 -62Z', '#ffffff')) + line('M312 116C350 116 366 128 384 138', '#c98f2e', 10); },
        'Asking forgiveness': function () { return sky('#2b2150', '#a8627a') + stars(26, 80) + moon(380, 44, 20) + halo(240, 92, 80) + at(240, 94, namaste(), 1.2) + at(100, 150, diyo(), 0.8) + at(380, 152, pinkLotus(), 0.7); },

        'Shiva Panchakshara Stotra (all five verses)': function () { return sky('#14213f', '#3f6590') + stars(30, 80) + hills('#6483a8', '#263c60', '#ffffff') + at(130, 104, serpent('#3f8f6b')) + at(240, 92, shiva('#dfe8f2'), 1.05) + at(350, 100, damaru(), 1.25); },
        'Pashupati Ashtakam': function () { return sky('#151a3a', '#4a3a6e') + stars(40, 80) + moon(80, 40, 17) + at(240, 84, pagoda(), 1.15) + river(150, '#27335c', 'rgba(255, 220, 150, .5)') + [90, 150, 330, 400].map(function (x) { return at(x, 156, diyo(), 0.55); }).join(''); },
        'Lingashtakam': function () { return sky('#43205c', '#a8487a') + rays(240, 88, 70, 140, 30, 'rgba(255, 226, 170, .28)') + halo(240, 92, 78) + at(240, 98, linga(), 1.45) + each(9, function (i) { return at(80 + i * 40, 164 + i % 2 * 5, i % 2 ? Kit.flower('#f6a821', '#c4560f', 12) : Kit.flower('#fff3dc', '#eab11f', 12)); }); },
        'Rudrashtakam': function () { return sky('#070a1e', '#1d2a5e') + '<g transform="rotate(-18 240 90)"><ellipse cx="240" cy="60" rx="300" ry="30" fill="rgba(150, 140, 230, .16)"/><ellipse cx="240" cy="60" rx="260" ry="13" fill="rgba(230, 210, 255, .18)"/></g>' + stars(110) + path('M0 164C140 140 340 140 480 164V180H0Z', '#0d1230') + halo(240, 104, 54) + at(240, 116, shiva('#c9d4ee'), 0.7); },
        'Shiva Tandava Stotra': function () { return sky('#2b0a12', '#8a2414') + at(240, 92, flames(62, 18), 1.1) + at(240, 92, trishul(GOLD), 0.8) + at(206, 84, damaru(), 0.62) + at(276, 102, serpent('#3f8f6b'), 0.6) + at(84, 96, damaru(), 1.1) + at(396, 96, damaru(), 1.1); },
        'Shiva Manasa Puja': function () { return sky('#5c2350', '#e08a8a') + path('M240 168C130 104 150 20 206 24C226 26 236 40 240 50C244 40 254 26 274 24C330 20 350 104 240 168Z', 'rgba(255, 236, 214, .22)', 'stroke="' + GOLD + '" stroke-width="2.5"') + halo(240, 92, 48) + at(240, 88, linga(), 0.72) + at(240, 148, pinkLotus(), 0.55) + at(90, 148, diyo(), 0.8) + at(390, 148, diyo(), 0.8); },
        'Nirvana Shatkam': function () { return sky('#1d2454', '#8f86c9', '#fbe6c4') + stars(30, 70) + each(6, function (i) { return '<circle cx="240" cy="92" r="' + (28 + i * 18) + '" fill="none" stroke="rgba(255, 244, 214, ' + (0.7 - i * 0.1).toFixed(1) + ')" stroke-width="1.5"/>'; }) + at(240, 100, seated('rgba(255, 255, 255, .85)')); },
        'Ardhanarishvara Stotra': function () { return '<rect width="240" height="180" fill="#2d4a78"/><rect x="240" width="240" height="180" fill="#b5562b"/>' + halo(240, 92, 84) + at(240, 100, '<svg x="-60" y="-64" width="60" height="120" viewBox="-60 -64 60 120">' + seated('#e6ecf6') + '</svg><svg x="0" y="-64" width="60" height="120" viewBox="0 -64 60 120">' + seated('#ffc95e') + '</svg>', 1.2) + at(110, 96, trishul('#e6ecf6'), 0.9) + at(370, 126, pinkLotus(), 1.2) + at(110, 34, crescent(), 1); },
        'Dakshinamurti': function () { return sky('#2f5a5a', '#c9d28a') + path('M0 152C160 140 320 140 480 152V180H0Z', '#4d6b3a') + at(240, 62, tree(), 1.55) + halo(240, 108, 42) + at(240, 122, shiva('#f0e6d0'), 0.66) + [110, 160, 320, 370].map(function (x) { return at(x, 146, seated('#8a4b20', false), 0.36); }).join(''); },
        'Twelve Jyotirlingas': function () { return sky('#120f33', '#533a7a') + stars(34) + each(12, function (i) { var a = Math.PI * (1 - i / 11); return at((240 + 190 * Math.cos(a)).toFixed(1), (156 - 126 * Math.sin(a)).toFixed(1), halo(0, -10, 20) + Kit.flame, 0.95); }) + halo(240, 110, 60) + at(240, 116, linga(), 1.05); },

        'Sun सूर्य': function () { return space('#2b0d12', '#8a2a14') + halo(240, 90, 110) + rays(240, 90, 58, 84, 28, '#ffb84a') + at(240, 90, planet(['#fff3b8', '#ffc24a', '#e8541f'], 52)); },
        'Moon चन्द्र': function () { return space('#0c1530', '#38568a') + moon(240, 80, 50) + [[222, 66, 9], [254, 92, 12], [262, 58, 6], [230, 100, 6], [246, 74, 4]].map(function (c) { return circle(c[0], c[1], c[2], 'rgba(150, 150, 170, .28)'); }).join('') + river(146, '#c9d8ea', '#ffffff'); },
        'Mars मङ्गल': function () { return space('#1c0a10', '#5c1a18') + at(240, 90, planet(['#f0915a', '#c4452a', '#6b1a14'], 52)) + path('M206 74C222 66 238 80 256 72C266 68 276 72 284 70C288 80 262 90 246 86S214 92 206 74Z', 'rgba(90, 20, 14, .35)') + '<ellipse cx="240" cy="43" rx="17" ry="5" fill="#ffe9dc"/>' + at(110, 92, bolt('#ffd76a')) + at(374, 92, bolt('#ffd76a')); },
        'Mercury बुध': function () { return space('#071a18', '#1c5a42') + halo(240, 90, 84) + at(240, 90, planet(['#b6e8a4', '#4f9a5a', '#14402c'], 48)) + [[224, 74, 8], [256, 98, 10], [234, 106, 5], [262, 70, 5]].map(function (c) { return circle(c[0], c[1], c[2], 'rgba(10, 50, 34, .3)'); }).join('') + at(110, 128, at(-50, -50, Kit.raw.Belpatra), 0.7) + at(370, 128, at(-50, -50, Kit.raw.Belpatra), 0.7); },
        'Jupiter बृहस्पति': function () {
            var g = fade('linear', ['#c98f2e', '#ffe9b0', '#d9a441', '#fff3cf', '#c4782e', '#ffe2a0', '#b9791f']), shade = fade('radial', ['rgba(60, 20, 0, 0)', 'rgba(60, 20, 0, 0)', 'rgba(60, 20, 0, .55)'], 'cx=".36" cy=".34" r=".85"');
            return space('#1f1408', '#6b4a10') + halo(240, 90, 100) + g.def + shade.def + circle(240, 90, 62, g.fill) + '<ellipse cx="262" cy="108" rx="13" ry="7" fill="#b5452a"/>' + circle(240, 90, 62, shade.fill) + [[130, 66, 4], [152, 116, 3], [338, 70, 5], [366, 112, 3.5]].map(function (m) { return circle(m[0], m[1], m[2], '#ffe9b0'); }).join('');
        },
        'Venus शुक्र': function () { return space('#1c1236', '#8a5a94') + halo(240, 86, 112) + halo(240, 86, 76) + at(240, 86, planet(['#ffffff', '#fdeccb', '#d8a886'], 48)) + [70, 130, 350, 410].map(function (x, i) { return at(x, 146 - i % 2 * 16, Kit.flower('#ffffff', '#ffd76a', 17)); }).join(''); },
        'Saturn शनि': function () {
            var ring = function (half) { return '<svg x="-120" y="' + (half ? 0 : -50) + '" width="240" height="50" viewBox="-120 ' + (half ? 0 : -50) + ' 240 50"><ellipse rx="96" ry="25" fill="none" stroke="#b9c3e6" stroke-width="13"/><ellipse rx="112" ry="30" fill="none" stroke="#7a86b8" stroke-width="4"/></svg>'; };
            return space('#080b1c', '#232c5c') + '<g transform="translate(240 90) rotate(-14)">' + ring(false) + planet(['#a9b6e6', '#4a5aa0', '#141b40'], 47) + ring(true) + '</g>';
        },
        'Rahu राहु': function () { return space('#05060c', '#2b2438') + halo(240, 90, 108) + rays(240, 90, 50, 92, 40, 'rgba(255, 214, 140, .5)') + circle(240, 90, 54, '#ffd98a') + circle(240, 90, 51, '#0b0c14') + circle(284, 60, 6, '#ffffff') + rays(284, 60, 5, 20, 4, '#ffffff'); },
        'Ketu केतु': function () { return space('#120c1a', '#4a2a2a') + path('M300 112C220 70 120 34 20 26C110 62 190 104 286 138Z', 'rgba(255, 170, 110, .35)') + path('M302 116C230 86 150 60 70 52C150 84 220 112 292 134Z', 'rgba(255, 226, 180, .55)') + halo(304, 124, 44) + at(304, 124, planet(['#ffffff', '#ffc27a', '#c4452a'], 20)); }
    };

    /** The drawing for a mantra, or null. It only decorates the text, so screen readers skip it. */
    // Shapes shared with patro-art.js.
    window.MantraKit = { fade: fade, spread: spread, rays: rays, halo: halo, sun: sun, moon: moon, pinkLotus: pinkLotus, lotus: lotus, om: om, word: word, crescent: crescent, seated: seated, trishul: trishul, damaru: damaru, linga: linga, flute: flute, feather: feather, book: book, veena: veena, coins: coins, pagoda: pagoda, tree: tree, ganesh: ganesh, person: person, diyo: diyo, cloud: cloud, planet: planet, item: item };

    // These share the drawing of a related mantra.
    var SHARED = { 'Water for the Sun': 'Gayatri mantra', 'Before sleep': 'Moon चन्द्र', 'Peace in all things': 'Peace for everyone', 'Ganesh Gayatri': 'Ganesh mantra', 'Saraswati vandana': 'Saraswati mantra', 'Hanuman mantra': 'Hanuman prayer', 'Shantakaram': 'Vishnu', 'Krishna and Govinda': 'Krishna', 'Dashain blessing for women': 'Durga mantra', 'Dashain blessing for men': 'Sarva mangala' };

    window.MantraArt = function (title) {
        title = SHARED[title] || title;
        return SCENES[title] ? Kit.picture('0 0 480 180', '', SCENES[title]()) : null;
    };
})();
