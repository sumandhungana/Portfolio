/* The Miti Bar page: a working example, drawings, and the install steps for the visitor's browser. Without this script the page lists all the steps. */
(function () {
    'use strict';

    var agent = navigator.userAgent, buttons = Array.from(document.querySelectorAll('[data-show]'));

    function detect() {
        if (/Firefox\//.test(agent)) return 'firefox';
        if (/Edg\//.test(agent)) return 'edge';
        if (navigator.brave) return 'brave';
        return /Safari\//.test(agent) && !/Chrome\//.test(agent) ? 'safari' : 'chrome';
    }

    function show(name) {
        document.querySelectorAll('[data-browser]').forEach(function (section) { section.hidden = section.id !== name; });
        buttons.forEach(function (button) { button.setAttribute('aria-pressed', String(button.dataset.show === name)); });
        progress();
    }

    // An iPad calls itself a Mac, but only it has a touch screen.
    var phone = /Android|iPhone|iPad/.test(agent) || /Macintosh/.test(agent) && navigator.maxTouchPoints > 1, send = document.getElementById('mb-send');
    document.getElementById('phone').hidden = send.hidden = !phone;
    document.getElementById('mb-get').hidden = phone;
    send.addEventListener('click', function () {
        var link = 'https://sumandhungana.com.np/install.html';
        if (navigator.share) { navigator.share({ title: 'Miti Bar', url: link }).catch(function () { /* closed without sharing */ }); return; }
        navigator.clipboard.writeText(link).then(function () { send.textContent = 'Link copied'; }, function () { send.textContent = 'sumandhungana.com.np/install.html'; });
    });
    document.getElementById('browsers').hidden = false;

    // ---- Drawings, in a 64 square ----

    var PINE = '#12372f', GOLD = '#f0c566', RED = '#c0232c', GREEN = '#2f8a6f', BLUE = '#3a6fb5', GREY = '#c9d3ce';
    function rect(x, y, w, h, fill, r, more) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 0) + '" fill="' + fill + '" ' + (more || '') + '/>'; }
    function circle(x, y, r, fill) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '"/>'; }
    function line(d, color, w) { return '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
    function path(d, fill) { return '<path d="' + d + '" fill="' + fill + '"/>'; }
    function word(x, y, text, size, fill) { return '<text x="' + x + '" y="' + y + '" font-size="' + size + '" font-weight="800" text-anchor="middle" fill="' + fill + '">' + text + '</text>'; }
    function frame(inner) { return rect(6, 10, 52, 44, '#fff', 5, 'stroke="#9fb0a9" stroke-width="2"') + path('M6 20V15A5 5 0 0 1 11 10H53A5 5 0 0 1 58 15V20Z', PINE) + circle(12, 15, 1.7, RED) + circle(17, 15, 1.7, GOLD) + circle(22, 15, 1.7, '#5fb08a') + inner; }
    var hand = path('M0 0V17L4.5 13L7.5 20L11 18.5L8 12H14Z', '#17211e').replace('/>', ' stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>');
    function point(x, y) { return '<g transform="translate(' + x + ' ' + y + ')">' + hand + '</g>'; }
    var folder = path('M10 18H27L32 24H54V50H10Z', '#d99a2b') + path('M10 28H54V47A3 3 0 0 1 51 50H13A3 3 0 0 1 10 47Z', GOLD);
    var puzzle = 'M24 24H29A4.5 4.5 0 1 1 37 24H42V30A4.5 4.5 0 1 1 42 38V44H24V38A4.5 4.5 0 1 0 24 30Z';
    var bs = NepaliCalendar.toBS(NepaliCalendar.todayAD()), day = NepaliCalendar.digits(bs ? bs.day : 1);
    var ART = {
        download: line('M32 10V38M20 27L32 39L44 27', GREEN, 6) + line('M12 42V52H52V42', PINE, 5),
        unzip: folder + [0, 1, 2, 3].map(function (i) { return rect(i % 2 ? 32 : 28, 30 + i * 4, 4, 3, PINE); }).join('') + line('M44 14L52 8M48 20L58 17', GREEN, 3),
        address: frame(rect(12, 26, 40, 11, '#eef3f0', 5, 'stroke="#0d6350" stroke-width="2"') + line('M17 31.5H36', PINE, 2.5) + line('M16 45H42', GREY, 3)),
        developer: frame(line('M12 31H28M12 43H24', GREY, 3) + rect(34, 26, 19, 11, GREEN, 5.5) + circle(47.5, 31.5, 4, '#fff') + point(43, 34)),
        settings: frame([0, 1, 2].map(function (i) { return line('M13 ' + (28 + i * 9) + 'H51', GREY, 3) + circle([40, 22, 33][i], 28 + i * 9, 4, [GREEN, GOLD, BLUE][i]); }).join('')),
        load: folder + line('M32 44V33M27 37L32 32L37 37', PINE, 3.5) + point(42, 38),
        pin: '<g transform="translate(-15 -12) scale(1.35)">' + path(puzzle, '#7a5aa8') + '</g>' + '<g transform="translate(50 13) rotate(30)">' + path('M-6 -8H6L4 0L8 6H-8L-4 0Z', RED) + line('M0 6V14', PINE, 2.5) + '</g>',
        day: rect(10, 10, 44, 44, PINE, 9) + word(32, 42, day, 27, '#fff'),
        red: rect(10, 10, 44, 44, RED, 9) + word(32, 42, 'शनि', 20, '#fff'),
        month: rect(8, 10, 48, 46, '#fff', 5, 'stroke="#9fb0a9" stroke-width="2"') + path('M8 21V15A5 5 0 0 1 13 10H51A5 5 0 0 1 56 15V21Z', RED) + Array.from({ length: 15 }, function (_, i) { return rect(13 + i % 5 * 8, 27 + Math.floor(i / 5) * 9, 6, 6, i === 7 ? GOLD : i % 5 === 4 ? '#e9a3a3' : '#cfe0d8', 1.5); }).join(''),
        sun: circle(25, 27, 11, GOLD) + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { var a = i * Math.PI / 4; return line('M' + (25 + 15 * Math.cos(a)).toFixed(1) + ' ' + (27 + 15 * Math.sin(a)).toFixed(1) + 'L' + (25 + 19 * Math.cos(a)).toFixed(1) + ' ' + (27 + 19 * Math.sin(a)).toFixed(1), '#d99a2b', 3); }).join('') + path('M49 31A12 12 0 1 0 58 48A10 10 0 0 1 49 31Z', '#4a5796'),
        swap: rect(6, 12, 24, 27, RED, 4) + word(18, 32, '१', 19, '#fff') + rect(34, 25, 24, 27, BLUE, 4) + word(46, 45, '1', 19, '#fff') + line('M36 15H50M46 11L50 15L46 19M28 49H14M18 45L14 49L18 53', GREEN, 3),
        offline: path('M32 7L53 15V32C53 45 43 53 32 58C21 53 11 45 11 32V15Z', GREEN) + line('M22 32L29 40L43 24', '#fff', 5.5)
    };
    function draw(node, name) { node.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">' + ART[name] + '</svg>'); }
    document.querySelectorAll('[data-art]').forEach(function (node) { draw(node, node.dataset.art); });

    // ---- Steps that can be ticked off, because installing means going back and forth between windows ----

    var bar = document.getElementById('mb-progress');
    document.querySelectorAll('.mb-steps').forEach(function (list) {
        Array.from(list.children).forEach(function (step, i) {
            draw(step, step.dataset.step);
            var label = document.createElement('label'), box = document.createElement('input');
            box.type = 'checkbox'; box.setAttribute('aria-label', 'Step ' + (i + 1) + ' done');
            box.addEventListener('change', progress);
            label.className = 'mb-tick'; label.append(box, 'Done'); step.append(label);
        });
    });
    function progress() {
        var boxes = Array.from(document.querySelectorAll('[data-browser]:not([hidden]) .mb-tick input')), next = boxes.find(function (b) { return !b.checked; }), done = boxes.filter(function (b) { return b.checked; }).length;
        document.querySelectorAll('.mb-steps > li').forEach(function (li) { var b = li.querySelector('.mb-tick input'); li.classList.toggle('mb-done', b.checked); li.classList.toggle('mb-next', b === next); });
        bar.hidden = !done;
        bar.textContent = next ? done + ' of ' + boxes.length + ' steps done' : 'All done. Look for today’s date on your toolbar.';
    }
    document.querySelectorAll('a[href$=".zip"]').forEach(function (link) {
        link.addEventListener('click', function () {
            var first = document.querySelector('[data-browser]:not([hidden]) .mb-tick input');
            first.checked = true; progress();
            if (link.id === 'mb-get') document.getElementById('steps').scrollIntoView();
        });
    });

    // ---- The working example: the extension's own popup, under today's own icon ----

    var tryIt = document.getElementById('mb-try'), icon = document.getElementById('mb-icon'), popup = document.getElementById('mb-popup'), view = popup.firstElementChild;
    if (bs) {
        icon.firstElementChild.src = 'extension/icons/days/' + (PatroDays.isOff(bs) ? 'off' : 'work') + '-' + bs.day + '-48.png';
        icon.setAttribute('aria-label', 'Miti Bar, ' + PatroDays.formatBS(bs));
        icon.title = PatroDays.formatBSNe(bs) + '\n' + PatroDays.formatAD(NepaliCalendar.todayAD());
    } else { icon.firstElementChild.src = 'extension/icons/48.png'; icon.setAttribute('aria-label', 'Miti Bar'); }
    tryIt.hidden = false;
    icon.addEventListener('click', function () {
        popup.hidden = !popup.hidden;
        document.getElementById('mb-closed').hidden = !popup.hidden;
        icon.setAttribute('aria-expanded', String(!popup.hidden));
    });
    function fit() { // the popup is always 400 wide, so small screens see it a little smaller
        var scale = Math.min(1, (tryIt.clientWidth - 16) / 400);
        view.style.transform = scale < 1 ? 'scale(' + scale + ')' : '';
        popup.style.width = 400 * scale + 'px'; popup.style.height = view.offsetHeight * scale + 'px';
    }
    function watch() {
        var inside;
        try { inside = view.contentDocument && view.contentDocument.body; } catch (e) { return; }
        if (!inside || !inside.offsetHeight) return;
        new ResizeObserver(function () { view.style.height = Math.max(380, inside.offsetHeight) + 'px'; fit(); }).observe(inside);
    }
    view.addEventListener('load', watch);
    if (view.contentDocument && view.contentDocument.readyState === 'complete') watch();
    window.addEventListener('resize', fit);
    fit();

    show(detect());

    buttons.forEach(function (button) { button.addEventListener('click', function () { show(button.dataset.show); }); });

    // Pages may not link to browser settings, so the address has to be copied.
    document.querySelectorAll('[data-copy]').forEach(function (button) {
        button.addEventListener('click', function () {
            navigator.clipboard.writeText(button.dataset.copy).then(function () { button.textContent = 'Copied'; }, function () {
                getSelection().selectAllChildren(button.previousElementSibling); // copying was blocked: select it instead
            });
        });
    });
})();
