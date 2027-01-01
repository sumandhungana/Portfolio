/* The privacy page: its drawings, and a list of what this website has saved in the visitor's own browser. Nothing is sent anywhere. */
(function () {
    'use strict';

    var PINE = '#12372f', GOLD = '#f0c566', RED = '#c0232c', GREEN = '#2f8a6f', BLUE = '#3a6fb5', GREY = '#c9d3ce', VIOLET = '#7a5aa8';
    function rect(x, y, w, h, fill, r, more) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 0) + '" fill="' + fill + '" ' + (more || '') + '/>'; }
    function circle(x, y, r, fill, more) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '" ' + (more || '') + '/>'; }
    function path(d, fill) { return '<path d="' + d + '" fill="' + fill + '"/>'; }
    function line(d, color, w) { return '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
    function lock(x, y, s) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + line('M-9 0V-9A9 9 0 0 1 9 -9V0', PINE, 5) + rect(-15, -2, 30, 24, GOLD, 4) + circle(0, 8, 3.5, PINE) + rect(-1.5, 9, 3, 7, PINE, 1) + '</g>'; }
    var screen = rect(8, 12, 48, 34, PINE, 4) + rect(12, 16, 40, 26, '#fff', 2) + rect(4, 47, 56, 5, '#8f9bb0', 2);
    var ART = {
        none: circle(32, 32, 24, '#eef3f0') + path('M32 20C20 20 13 32 13 32S20 44 32 44S51 32 51 32S44 20 32 20Z', '#fff') + circle(32, 32, 8, BLUE) + circle(32, 32, 3.5, PINE) + line('M14 50L50 14', RED, 5),
        device: screen + lock(32, 27, .6),
        cookie: circle(32, 32, 22, '#d99a2b') + [[25, 25], [39, 27], [30, 38], [41, 40], [21, 36]].map(function (p) { return circle(p[0], p[1], 3, '#6d431f'); }).join('') + line('M14 50L50 14', RED, 5),
        control: rect(10, 16, 44, 34, '#fff', 5, 'stroke="#9fb0a9" stroke-width="2"') + line('M17 26H33M17 34H29M17 42H35', GREY, 3.5) + circle(44, 36, 12, GREEN) + line('M38.5 36L42.5 40L49.5 32', '#fff', 3.5),
        tree: rect(29, 32, 6, 24, '#7a4a24') + circle(32, 20, 13, GREEN) + circle(18, 30, 10, '#4f9a48') + circle(46, 30, 10, '#4f9a48') + [[32, 18], [18, 30], [46, 30]].map(function (p) { return circle(p[0], p[1], 4.5, GOLD); }).join(''),
        notes: rect(12, 10, 40, 46, '#fff', 4, 'stroke="#9fb0a9" stroke-width="2"') + path('M12 21V14A4 4 0 0 1 16 10H48A4 4 0 0 1 52 14V21Z', RED) + line('M20 31H44M20 39H44M20 47H34', GREY, 3.5),
        mantra: circle(32, 32, 24, '#d9714f') + '<text x="32" y="42" font-size="29" font-weight="700" text-anchor="middle" fill="#fff6e0">ॐ</text>',
        puja: path('M12 40H52C50 54 14 54 12 40Z', '#b5602a') + rect(10, 36, 44, 6, '#d99a2b', 3) + path('M32 12C40 22 40 32 32 35C24 32 24 22 32 12Z', '#f28a1d') + path('M32 21C36 27 35 32 32 34C29 32 28 27 32 21Z', '#ffe58a'),
        reading: path('M32 20C24 13 14 13 7 16V50C15 47 24 47 32 53Z', '#fff6e0') + path('M32 20C40 13 50 13 57 16V50C49 47 40 47 32 53Z', '#fdeccb') + line('M32 20V53M13 25C19 24 23 25 26 27M13 34C19 33 23 34 26 36M38 27C42 24 46 24 51 25M38 36C42 33 46 33 51 34', '#b5793f', 2.5),
        place: path('M32 58C18 40 13 33 13 24A19 19 0 0 1 51 24C51 33 46 40 32 58Z', RED) + circle(32, 24, 8, '#fff'),
        letters: rect(8, 12, 48, 40, '#fff', 5, 'stroke="#9fb0a9" stroke-width="2"') + '<text x="23" y="41" font-size="25" font-weight="800" text-anchor="middle" fill="#3a6fb5">A</text><text x="43" y="41" font-size="23" font-weight="800" text-anchor="middle" fill="#c0232c">अ</text>',
        server: [0, 1, 2].map(function (i) { return rect(12, 10 + i * 15, 40, 12, PINE, 3) + circle(19, 16 + i * 15, 2.2, '#7fe0b0') + circle(26, 16 + i * 15, 2.2, GOLD) + line('M34 ' + (16 + i * 15) + 'H46', '#5f8479', 2.5); }).join(''),
        link: rect(8, 20, 30, 30, '#fff', 4, 'stroke="#9fb0a9" stroke-width="2"') + line('M28 36L52 12M38 12H52V26', VIOLET, 5),
        mail: rect(8, 16, 48, 34, '#fff', 4, 'stroke="#9fb0a9" stroke-width="2"') + path('M8 20L32 38L56 20V19A3 3 0 0 0 53 16H11A3 3 0 0 0 8 19Z', RED)
    };
    /** A laptop kept safe behind a shield, in front of the hills. */
    function scene() {
        return '<defs><linearGradient id="pv-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fbfe6"/><stop offset="1" stop-color="#fdf0d5"/></linearGradient></defs>' + rect(0, 0, 480, 200, 'url(#pv-sky)') + circle(400, 46, 22, '#ffe08a')
            + path('M0 150L70 80L120 122L200 44L270 116L330 74L400 130L440 104L480 134V200H0Z', '#8fa6cc') + path('M200 44L176 67L190 63L200 76L212 62L226 70Z', '#fff') + path('M330 74L312 90L324 88L332 97L342 87L350 92Z', '#fff') + path('M0 166C120 140 300 176 480 152V200H0Z', '#5d8f6a')
            + rect(70, 82, 150, 92, PINE, 8) + rect(78, 90, 134, 76, '#fff', 3) + rect(52, 174, 186, 10, '#8f9bb0', 4) + path('M78 98V93A3 3 0 0 1 81 90H209A3 3 0 0 1 212 93V104H78Z', RED) + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map(function (i) { return rect(88 + i % 5 * 24, 112 + Math.floor(i / 5) * 17, 17, 11, i === 8 ? GOLD : '#dcebe4', 2); }).join('')
            + path('M318 46L378 68V112C378 148 350 170 318 184C286 170 258 148 258 112V68Z', '#fff') + path('M318 54L371 74V112C371 143 347 163 318 176C289 163 265 143 265 112V74Z', GREEN) + lock(318, 110, 1.7);
    }
    document.querySelectorAll('[data-art]').forEach(function (node) {
        var wide = node.dataset.art === 'scene';
        node.insertAdjacentHTML('afterbegin', '<svg viewBox="' + (wide ? '0 0 480 200" preserveAspectRatio="xMidYMax slice' : '0 0 64 64') + '" aria-hidden="true" focusable="false">' + (wide ? scene() : ART[node.dataset.art]) + '</svg>');
    });

    // ---- What is saved in this browser. Every key the site uses is in this list. ----

    var SAVED = [
        ['tree', 'Family tree', ['bansawali', 'bansawali-backup'], 'The people and family details you entered in Bansawali', 'Delete the whole family tree from this browser? If you have no backup, it cannot be brought back.'],
        ['notes', 'Calendar notes', ['calendar-notes'], 'Notes you wrote on days of the calendar'],
        ['mantra', 'Mantras', ['mantra-saved', 'mantra-japa'], 'Mantras you saved, and your japa counts'],
        ['puja', 'Puja lists', ['samagri-ticks', 'samagri-extra'], 'What you ticked off or added in samagri lists'],
        ['reading', 'Reading', ['reading-place', 'reading-done', 'reading-saved', 'reading-look', 'reading-sarga'], 'Your place, chapters read, saved verses and text size'],
        ['place', 'Place for the sky', ['universe-place'], 'The place you chose in Sky now or Universe']
    ];
    var list = document.getElementById('pv-list'), status = document.getElementById('pv-status');
    function el(tag, text) { var e = document.createElement(tag); if (text) e.textContent = text; return e; }
    function size(chars) { return chars < 1000 ? 'less than 1 KB' : Math.round(chars / 1000) + ' KB'; }

    function show() {
        var found = [];
        try { found = SAVED.map(function (s) { return [s, s[2].reduce(function (n, key) { var v = localStorage.getItem(key); return n + (v === null ? 0 : key.length + v.length); }, 0)]; }).filter(function (x) { return x[1]; }); }
        catch (error) { list.replaceChildren(); document.getElementById('pv-empty').textContent = 'Your browser blocks saving for this site, so nothing is kept here.'; return; }
        document.getElementById('pv-empty').hidden = !!found.length;
        list.replaceChildren.apply(list, found.map(function (x) {
            var s = x[0], row = el('li'), words = el('div'), button = el('button', 'Delete');
            row.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">' + ART[s[0]] + '</svg>');
            words.append(el('strong', s[1]), el('small', s[3] + ', ' + size(x[1])));
            button.type = 'button'; button.className = 'plain danger'; button.setAttribute('aria-label', 'Delete ' + s[1]);
            button.addEventListener('click', function () {
                if (!confirm(s[4] || 'Delete this from your browser? It cannot be brought back.\n\n' + s[3] + '.')) return;
                s[2].forEach(function (key) { localStorage.removeItem(key); });
                show(); status.textContent = s[1] + ' deleted from this browser.'; status.focus();
            });
            row.append(words, button);
            return row;
        }));
    }
    document.getElementById('pv-saved').hidden = false;
    show();
    window.addEventListener('storage', show); // changed in another tab
    window.addEventListener('pageshow', show);
})();
