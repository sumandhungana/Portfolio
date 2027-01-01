/* Drawings for the Converter page: the scene, one picture for each tool, and small ones for the editing buttons. */
(function () {
    'use strict';

    var GOLD = '#f0c566', RED = '#d3423b', BLUE = '#3a6fb5', GREEN = '#2f8a6f', PINE = '#12372f', INK = '#17211e', GREY = '#c9d3ce', VIOLET = '#7a5aa8';

    function rect(x, y, w, h, fill, r, more) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 0) + '" fill="' + fill + '" ' + (more || '') + '/>'; }
    function circle(x, y, r, fill, more) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '" ' + (more || '') + '/>'; }
    function path(d, fill, more) { return '<path d="' + d + '" fill="' + fill + '" ' + (more || '') + '/>'; }
    function line(d, color, w) { return '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
    function word(x, y, text, size, fill) { return '<text x="' + x + '" y="' + y + '" font-size="' + size + '" font-weight="800" text-anchor="middle" fill="' + fill + '">' + text + '</text>'; }
    function at(x, y, inner, scale, turn) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (turn || 0) + ') scale(' + (scale || 1) + ')">' + inner + '</g>'; }
    function each(n, fn) { return Array.from({ length: n }, function (_, i) { return fn(i); }).join(''); }
    function spread(i, n) { var v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); }

    /** A sheet of paper around 0 0, 44 by 58, with a coloured name on it. */
    function sheet(color, name, plain) {
        return path('M-22 -29H11L22 -18V29H-22Z', '#fff', 'stroke="#b9c4bf" stroke-width="1.5"') + path('M11 -29V-18H22Z', GREY) + (plain ? line('M-14 -14H4M-14 -4H14M-14 6H14M-14 16H6', GREY, 3.5) : line('M-14 -15H3M-14 -7H14', GREY, 3)) + (name ? rect(-22, 4, 44, 17, color) + word(0, 17, name, 13, '#fff') : '');
    }
    /** A small photograph around 0 0, 48 by 38. */
    function photo() { return rect(-24, -19, 48, 38, '#fff', 3, 'stroke="#b9c4bf" stroke-width="1.5"') + rect(-20, -15, 40, 30, '#a9d3ec') + circle(9, -7, 4.5, GOLD) + path('M-20 15V6L-8 -6L2 5L8 0L20 11V15Z', GREEN); }
    function tile(color, inner) { return rect(2, 2, 96, 96, color, 20) + inner; }

    var TOOLS = {
        'pdf-to-word': function () { return tile('#dfe8f6', at(33, 38, sheet(RED, 'PDF'), .85, -6) + at(68, 62, sheet(BLUE, 'W'), .85, 6) + line('M58 20C72 18 80 24 80 32M73 27L80 33L86 26', GOLD, 5)); },
        'pdf-editor': function () { return tile('#fbe3de', at(44, 50, sheet(RED, '', true), 1.2) + at(68, 58, rect(-6, -32, 12, 44, GOLD) + path('M-6 12H6L0 25Z', '#f3dfb8') + path('M-2 20L0 25L2 20Z', INK) + rect(-6, -39, 12, 8, RED, 2), .95, 32)); },
        'pdf-pages': function () { return tile('#efe7f6', at(30, 44, sheet('', '', true), .8, -10) + at(50, 40, sheet('', '', true), .8) + at(70, 44, sheet('', '', true), .8, 10) + line('M26 82H74M34 75L26 82L34 89M66 75L74 82L66 89', VIOLET, 5)); },
        'pdf-to-jpeg': function () { return tile('#dcebe4', at(30, 36, sheet(RED, 'PDF'), .8, -6) + at(64, 66, photo(), 1.05, 5) + line('M52 26C66 24 74 30 74 40M67 35L74 41L80 34', GOLD, 5)); },
        'image-editor': function () { return tile('#fbe8cf', at(50, 50, photo(), 1.55) + rect(28, 34, 30, 30, '#fff', 4, 'opacity=".92"') + word(43, 58, 'अ', 26, RED) + line('M66 32V68M61 32H71M61 68H71', INK, 3.5)); },
        'image-compressor': function () { return tile('#dcebe4', at(50, 50, photo(), .95) + line('M12 12L24 24M24 14V24H14M88 12L76 24M76 14V24H86M12 88L24 76M24 86V76H14M88 88L76 76M76 86V76H86', GREEN, 5)); },
        'jpeg-to-pdf': function () { return tile('#fbe8cf', at(34, 34, photo(), .85, -8) + at(42, 44, photo(), .85, 4) + at(68, 64, sheet(RED, 'PDF'), .9, 5) + line('M22 66C22 80 32 84 42 80M34 76L43 80L37 88', GREEN, 5)); },
        any: function () { return tile('#dcebe4', path('M12 34H38L45 42H88V84H12Z', '#d99a2b') + at(34, 40, sheet(RED, 'PDF'), .62, -8) + at(64, 40, photo(), .75, 6) + path('M12 50H88V80A5 5 0 0 1 83 85H17A5 5 0 0 1 12 80Z', GOLD)); }
    };

    // ---- The scene: files hung like prayer flags ----

    function scene() {
        var ropes = [[96, 36, 480, 30, 70], [480, 30, 866, 40, 74]], files = [
            function () { return sheet(RED, 'PDF'); }, function () { return photo(); }, function () { return sheet(BLUE, 'DOCX'); }, function () { return sheet('', '', true); }, function () { return sheet(VIOLET, 'PNG'); },
            function () { return photo(); }, function () { return sheet(RED, 'PDF'); }, function () { return sheet(GREEN, 'JPG'); }, function () { return sheet('', '', true); }, function () { return photo(); }];
        var art = '<defs><linearGradient id="cv-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fa3d6"/><stop offset="1" stop-color="#fdeccb"/></linearGradient></defs>' + rect(0, 0, 960, 220, 'url(#cv-sky)')
            + circle(770, 54, 40, '#fff3c9', 'opacity=".5"') + circle(770, 54, 26, '#ffe08a') + path('M0 172L90 96L150 140L250 52L340 134L420 92L520 158L640 64L730 136L820 88L960 166V220H0Z', '#8fa6cc')
            + [[250, 52], [640, 64], [90, 96], [820, 88]].map(function (p) { return path('M' + p[0] + ' ' + p[1] + 'l-28 26l12 -4l9 10l9 -12l10 9l16 -3Z', '#fff'); }).join('')
            + path('M0 186C160 150 330 196 500 176S800 158 960 184V220H0Z', '#5d8f6a') + path('M0 204C220 184 420 212 640 198S880 196 960 204V220H0Z', '#3f6f52');
        art += [[96, 36], [480, 30], [866, 40]].map(function (p) { return line('M' + p[0] + ' ' + p[1] + 'V208', '#7a4a24', 7) + circle(p[0], p[1] - 4, 7, GOLD); }).join('');
        ropes.forEach(function (r, k) {
            var mid = (r[0] + r[2]) / 2, low = (r[1] + r[3]) / 2 + r[4];
            art += line('M' + r[0] + ' ' + r[1] + 'Q' + mid + ' ' + low + ' ' + r[2] + ' ' + r[3], '#fff6e0', 2.5);
            art += each(5, function (i) {
                var t = (i + .6) / 5.2, x = (1 - t) * (1 - t) * r[0] + 2 * t * (1 - t) * mid + t * t * r[2], y = (1 - t) * (1 - t) * r[1] + 2 * t * (1 - t) * low + t * t * r[3], n = k * 5 + i;
                return at(x.toFixed(0), (y + 33).toFixed(0), files[n]() + rect(-3, n === 1 || n === 5 || n === 9 ? -25 : -36, 6, 12, ['#8a5a2f', RED, BLUE][n % 3], 2), 1.05, (spread(n, 3) * 12 - 6).toFixed(1));
            });
        });
        return art;
    }

    // ---- Small pictures for the editing buttons, in a 24 square ----

    var SMALL = {
        edit: line('M4 20L6 15L16 5L19 8L9 18Z', BLUE, 2.2) + line('M13 20H20', BLUE, 2.2), text: line('M5 7V4H19V7M12 4V20M9 20H15', PINE, 2.4), picture: rect(3, 5, 18, 14, '#a9d3ec', 2) + circle(16, 9, 2, GOLD) + path('M3 19V16L9 10L14 16L17 13L21 17V19Z', GREEN),
        draw: line('M3 17C6 6 10 6 9 13S13 18 15 12S18 10 21 13', RED, 2.4), mark: rect(3, 14, 18, 6, '#ffe45c', 1) + path('M8 13L14 3L19 6L13 15Z', '#d99a2b'), cover: rect(3, 7, 18, 10, '#fff', 2, 'stroke="#7f8f89" stroke-width="2"') + line('M6 12H18', GREY, 2.5),
        undo: line('M8 5L4 9L8 13M4 9H14A5 5 0 0 1 14 19H9', GREEN, 2.4), redo: line('M16 5L20 9L16 13M20 9H10A5 5 0 0 0 10 19H15', GREEN, 2.4), save: line('M12 4V15M7 10L12 15L17 10M4 20H20', GOLD, 2.6)
    };

    function svg(box, inner, className, slice) { return '<svg viewBox="' + box + '" class="' + className + '" aria-hidden="true" focusable="false"' + (slice ? ' preserveAspectRatio="xMidYMid slice"' : '') + '>' + inner + '</svg>'; }
    function tool(id, className) { return svg('0 0 100 100', TOOLS[id](), className); }

    document.getElementById('cv-scene').innerHTML = svg('0 0 960 220', scene(), '', true);
    document.querySelectorAll('.tools a').forEach(function (a) { a.insertAdjacentHTML('afterbegin', tool(a.hash.slice(1), 'cv-tab')); });
    document.querySelectorAll('.panel.files').forEach(function (panel) { panel.querySelector('.drop input').insertAdjacentHTML('afterend', tool(panel.id, 'cv-drop')); });
    document.querySelector('#any-drop input').insertAdjacentHTML('afterend', tool('any', 'cv-drop'));
    document.querySelectorAll('.ed-tools [data-mode], .ed-tools [id$="-undo"], .ed-tools [id$="-redo"], .ed-tools [id$="-save"], .ed-pick').forEach(function (b) {
        var art = SMALL[b.dataset.mode || (b.id ? b.id.split('-').pop() : 'picture')];
        if (art) b.insertAdjacentHTML('afterbegin', svg('0 0 24 24', art, 'cv-small'));
    });

    window.ConverterArt = { tool: tool };
})();
