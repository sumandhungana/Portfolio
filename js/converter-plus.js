/*
 * The illustrated side of the Date converter: the day in pictures, typed dates and lists, places under their own sky, a live Unix
 * clock and the stages of a life. The conversions themselves are in patro.js and time-converter.js.
 */
(function () {
    'use strict';

    var C = window.NepaliCalendar, UI = window.PatroUI, Art = window.PatroArt, T = window.TimeTools, Reader = window.DateReader, el = UI.el, AD_MONTHS = UI.AD_MONTHS, DAY = 86400000;
    var $ = function (id) { return document.getElementById(id); };

    function number(ad) { return Date.UTC(ad.year, ad.month - 1, ad.day) / DAY; }
    function fromNumber(n) { var d = new Date(n * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() }; }
    function adText(ad) { return ad.day + ' ' + AD_MONTHS[ad.month - 1] + ' ' + ad.year; }
    function button(text, action) { var b = el('button', 'plain', text); b.type = 'button'; b.addEventListener('click', action); return b; }
    function two(en, ne) { var f = document.createDocumentFragment(); f.append(en + ' ', el('span', '', ne, 'ne')); return f; }
    function away(days) { var years = Math.floor(Math.abs(days) / 365.25); if (years >= 2) return days > 0 ? 'In ' + years + ' years' : years + ' years ago'; return days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : days === -1 ? 'Yesterday' : days > 0 ? 'In ' + T.plural(days, 'day') : T.plural(-days, 'day') + ' ago'; }
    /** A picture with words beside it. */
    function tile(picture, title, lines, className) { var node = el('div', 'art-tile ' + (className || '')), words = el('div'); words.append(title instanceof Node ? title : el('strong', '', title)); lines.filter(Boolean).forEach(function (t) { words.append(t instanceof Node ? t : el('span', '', t)); }); if (picture) node.append(picture); node.append(words); return node; }

    // ---- Date: the day in pictures ----

    var RITU = [['Basanta', 'वसन्त', 'spring'], ['Grishma', 'ग्रीष्म', 'summer'], ['Barsha', 'वर्षा', 'rains'], ['Sharad', 'शरद्', 'autumn'], ['Hemanta', 'हेमन्त', 'early winter'], ['Shishir', 'शिशिर', 'winter']], RITU_OF = [0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 0];
    var current = null;

    function setDate(ad) {
        var bs = C.toBS(ad);
        if (!bs) return;
        [['ad', ad], ['bs', bs]].forEach(function (x) { ['year', 'month', 'day'].forEach(function (p) { $(x[0] + '-' + p).value = x[1][p]; }); });
        $('ad-form').dispatchEvent(new Event('input')); $('bs-form').dispatchEvent(new Event('input'));
        showDay(ad);
    }

    function leaf(top, day, bottom, color, ne) { var node = el('div', 'date-leaf'); node.style.setProperty('--leaf', color); node.append(el('span', 'leaf-top', top, ne ? 'ne' : undefined), el('strong', '', day, ne ? 'ne' : undefined), el('span', '', bottom, ne ? 'ne' : undefined)); return node; }

    /** Fiscal years in Nepal run from Shrawan to Asar. */
    function fiscal(bs) { var start = bs.month >= 4 ? bs.year : bs.year - 1, month = (bs.month + 8) % 12 + 1; return 'Fiscal year ' + start + '/' + String((start + 1) % 100).padStart(2, '0') + ', month ' + month + ', ' + ['first', 'second', 'third', 'last'][Math.floor((month - 1) / 3)] + ' quarter'; }

    function showDay(ad) {
        var box = $('day-card'), bs = ad && C.toBS(ad);
        box.hidden = !bs;
        if (!bs) { current = null; return; }
        current = ad;
        var w = UI.weekday(ad), p = C.panchanga(ad), ritu = RITU[RITU_OF[bs.month - 1]], today = number(C.todayAD()), days = number(ad) - today, leaves = el('div', 'date-leaves'), facts = el('div', 'art-tiles'), of = 0, length = 0;
        for (var m = 1; m <= 12; m++) { var n = C.daysInMonth(bs.year, m); if (m < bs.month) of += n; length += n; }
        leaves.append(leaf(C.MONTHS_NE[bs.month - 1] + ' ' + C.digits(bs.year), C.digits(bs.day), C.WEEKDAYS_NE[w], '#c4231f', true), el('span', 'leaf-is', '='), leaf(AD_MONTHS[ad.month - 1] + ' ' + ad.year, String(ad.day), C.WEEKDAYS[w], '#24466e'));
        facts.append(
            tile(window.PatroCalendar.moon(ad), two(p.tithi.paksha + ' ' + p.tithi.name, p.tithi.pakshaNe + ' ' + p.tithi.nameNe), [p.nakshatra.name + ' nakshatra']),
            tile(Art.small(days > 0 ? 'hourglass' : 'clock'), away(days), ['Day ' + (of + bs.day) + ' of ' + length + ' in ' + bs.year + ' BS', fiscal(bs)]),
            tile(Art.small({ 0: 'flower', 1: 'sun', 2: 'rudri', 3: 'tika', 4: 'laddu', 5: 'flags' }[RITU_OF[bs.month - 1]]), two(ritu[0], ritu[1]), ['The season of ' + ritu[2]]));
        window.PatroCalendar.events(bs, ad).forEach(function (e) { facts.append(tile(Art.small(e.art) || Art.small('star'), e.ne ? two(e.name, e.ne) : e.name, [e.off ? 'Public holiday' : ''], e.off ? 'off' : '')); });
        var row = el('div', 'form-buttons');
        row.append(button('−1 day', function () { setDate(fromNumber(number(ad) - 1)); }), button('Today', function () { setDate(C.todayAD()); }), button('+1 day', function () { setDate(fromNumber(number(ad) + 1)); }),
            button('Open in the calendar', function () { location.hash = '#calendar'; window.PatroCalendar.show(bs.year, bs.month, bs.day); }), T.copyButton(UI.formatBS(bs) + ' BS = ' + adText(ad) + ' AD, ' + C.WEEKDAYS[w], 'both dates'));
        box.replaceChildren(Art.scene('calendar', bs.month), leaves, facts, row);
    }

    // Changing one side fills in the other, so both forms and the card always show the same day.
    function follow(other, date, ad) { if (date) { ['year', 'month', 'day'].forEach(function (p) { $(other + '-' + p).value = date[p]; }); $(other + '-form').dispatchEvent(new Event('input')); } showDay(ad); }
    $('ad-form').addEventListener('input', function (e) { if (e.target === this) return; var ad = UI.readDate('ad'), bs = C.toBS(ad); follow('bs', bs, bs ? ad : null); });
    $('bs-form').addEventListener('input', function (e) { if (e.target === this) return; var ad = C.toAD(UI.readDate('bs')); ad = ad && { year: ad.year, month: ad.month, day: ad.day }; follow('ad', ad, ad); });

    // ---- Typed dates and lists ----

    function toAD(x) { var ad = x.calendar === 'bs' ? C.toAD(x) : x; return { year: ad.year, month: ad.month, day: ad.day }; }
    $('date-typed').addEventListener('input', function () {
        var text = this.value.trim(), box = $('typed-result'), found = text ? Reader.read(text) : [];
        box.replaceChildren();
        if (!text) return;
        if (!found.length) { box.append(el('span', 'meta', 'Not a date yet. Try 17 Poush 2083, २०८३/९/१७ or 1 Jan 2027.')); return; }
        if (found.length === 1) { setDate(toAD(found[0])); box.append(el('span', 'meta', 'Read as ' + (found[0].calendar === 'bs' ? UI.formatBS(found[0]) + ' BS.' : adText(found[0]) + ' AD.'))); return; }
        box.append(el('span', 'meta', 'This can be read in more than one way:'));
        found.forEach(function (x) { box.append(button(x.calendar === 'bs' ? UI.formatBS(x) + ' BS' : adText(x) + ' AD', function () { setDate(toAD(x)); })); });
    });

    var table = [];
    function many() {
        var first = document.querySelector('[name="many-first"]:checked').value, lines = $('many-dates').value.split(/\n/).map(function (t) { return t.trim(); }).filter(Boolean).slice(0, 2000), body = el('tbody'), box = $('many-result'), wrong = 0;
        table = lines.map(function (text) {
            var found = Reader.read(text), x = found.find(function (f) { return f.calendar === first; }) || found[0];
            if (!x) { wrong++; return [text, '', '', '']; }
            var ad = toAD(x), bs = C.toBS(ad), pad = function (d) { return d.year + '-' + String(d.month).padStart(2, '0') + '-' + String(d.day).padStart(2, '0'); };
            return [text, pad(bs), pad(ad), C.WEEKDAYS[UI.weekday(ad)]];
        });
        box.hidden = !table.length;
        if (!table.length) return;
        table.forEach(function (r) { var tr = el('tr', r[1] ? '' : 'wrong'); r.forEach(function (x, i) { tr.append(el('td', '', x || (i === 1 ? 'Not a date' : ''))); }); body.append(tr); });
        $('many-table').tBodies[0].replaceWith(body);
        $('many-count').textContent = T.plural(table.length - wrong, 'date') + ' converted' + (wrong ? ', ' + wrong + ' could not be read' : '') + '.';
    }
    $('many-dates').addEventListener('input', many);
    document.querySelectorAll('[name="many-first"]').forEach(function (r) { r.addEventListener('change', many); });
    function sheet(mark) { return [['Written', 'BS', 'AD', 'Day']].concat(table).map(function (r) { return r.map(function (x) { return mark === ',' ? '"' + (/^[=+@-]/.test(x) ? "'" : '') + x.replace(/"/g, '""') + '"' : x.replace(/\t/g, ' '); }).join(mark); }).join('\r\n'); }
    $('many-copy').addEventListener('click', function () { var b = this; Promise.resolve().then(function () { return navigator.clipboard.writeText(sheet('\t')); }).then(function () { b.textContent = 'Copied'; }, function () { b.textContent = 'Not allowed'; }).then(function () { setTimeout(function () { b.textContent = 'Copy for Excel'; }, 1800); }); });
    $('many-save').addEventListener('click', function () { var link = el('a'); link.href = URL.createObjectURL(new Blob(['\ufeff' + sheet(',')], { type: 'text/csv' })); link.download = 'dates.csv'; link.click(); setTimeout(function () { URL.revokeObjectURL(link.href); }, 1000); });

    // ---- Time zones: every place under its own sky ----

    var PLACES = [['nepal', 'Kathmandu', 'Asia/Kathmandu'], ['india', 'Delhi', 'Asia/Kolkata'], ['qatar', 'Doha', 'Asia/Qatar'], ['uae', 'Dubai', 'Asia/Dubai'], ['malaysia', 'Kuala Lumpur', 'Asia/Kuala_Lumpur'], ['japan', 'Tokyo', 'Asia/Tokyo'], ['sydney', 'Sydney', 'Australia/Sydney'], ['london', 'London', 'Europe/London'], ['newyork', 'New York', 'America/New_York'], ['losangeles', 'Los Angeles', 'America/Los_Angeles'], ['utc', 'UTC', 'UTC']];
    function state(h) { return h >= 22 || h < 6 ? ['Probably asleep', 'sleep'] : h >= 9 && h < 17 ? ['Working hours', 'work'] : ['Awake', 'awake']; }

    function world() {
        var clock = T.readClock('zone-time'), from = $('zone-from').value, to = $('zone-to').value, box = $('world');
        $('world-part').hidden = isNaN(clock);
        if (isNaN(clock)) return;
        var ts = T.moment(clock, from).ts, base = Math.floor(T.wall(ts, from).getTime() / DAY);
        box.replaceChildren.apply(box, PLACES.map(function (p) {
            var d = T.wall(ts, p[2]), hour = d.getUTCHours() + d.getUTCMinutes() / 60, s = state(hour), card = el('button', 'place' + (p[2] === to ? ' on' : '')), apart = Math.floor(d.getTime() / DAY) - base, words = el('span', 'place-words');
            card.type = 'button'; card.setAttribute('aria-pressed', String(p[2] === to)); card.setAttribute('aria-label', p[1] + ', ' + T.time(d) + ', ' + C.WEEKDAYS[d.getUTCDay()] + '. ' + s[0] + '. Convert to this place.');
            words.append(el('strong', '', p[1]), el('b', '', T.time(d)), el('small', '', C.WEEKDAYS[d.getUTCDay()].slice(0, 3) + ' ' + d.getUTCDate() + ' ' + AD_MONTHS[d.getUTCMonth()].slice(0, 3) + (apart ? apart > 0 ? ', next day' : ', day before' : '')), el('small', 'state ' + s[1], s[0]));
            card.append(Art.place(p[0], hour), words);
            card.addEventListener('click', function () { $('zone-to').value = p[2]; $('zone-form').dispatchEvent(new Event('input')); });
            return card;
        }));
        call(ts, from, to);
    }

    /** Both days side by side, with the hours when people in both places are awake. */
    function call(ts, from, to) {
        var start = T.moment(Math.floor(T.wall(ts, from).getTime() / DAY) * DAY, from).ts, strip = $('call-strip'), good = [], names = [$('zone-from').selectedOptions[0].text, $('zone-to').selectedOptions[0].text], lanes = [el('div', 'lane'), el('div', 'lane')], now = Math.floor((ts - start) / 3600000);
        for (var i = 0; i < 24; i++) {
            var moment = start + i * 3600000, a = T.wall(moment, from), b = T.wall(moment, to), ah = a.getUTCHours(), bh = b.getUTCHours() + b.getUTCMinutes() / 60, ok = ah >= 7 && ah <= 20 && bh >= 7 && bh <= 20;
            if (ok) good.push(i);
            [[a, ah], [b, bh]].forEach(function (x, n) { var cell = el('span', state(x[1])[1] + (ok ? ' ok' : '') + (i === now ? ' now' : ''), String(x[0].getUTCHours() % 12 || 12)); cell.title = T.time(x[0]); lanes[n].append(cell); });
        }
        var runs = []; good.forEach(function (h) { var last = runs[runs.length - 1]; if (last && last[1] === h) last[1] = h + 1; else runs.push([h, h + 1]); });
        var say = function (h, zone) { return T.time(T.wall(start + h * 3600000, zone)); };
        $('call-text').textContent = from === to ? 'Both places share the same clock.' : runs.length ? 'Good time to call: ' + runs.map(function (r) { return say(r[0], from) + ' to ' + say(r[1], from) + ' in ' + names[0] + ', which is ' + say(r[0], to) + ' to ' + say(r[1], to) + ' in ' + names[1]; }).join('; or ') + '.' : 'There is no hour when both places are between 7 am and 9 pm. Someone has to get up early or stay up late.';
        strip.replaceChildren(el('small', '', names[0]), lanes[0], el('small', '', names[1]), lanes[1]);
    }
    $('zone-form').addEventListener('input', world);
    ['zone-now', 'zone-swap'].forEach(function (id) { $(id).addEventListener('click', world); });

    // ---- Unix time ----

    var MARKS = [[0, 'The beginning', 'Midnight UTC on 1 January 1970, when Unix time starts.', 'new-year'], [1e9, 'One billion', 'Programmers held parties for this second.', 'cake'], [1234567890, '1234567890', 'All ten digits in a row.', 'star'], [1.7e9, '1.7 billion', 'Passed in November 2023.', 'clock'], [2e9, 'Two billion', 'The next big round number.', 'cake'], [2147483647, 'The year 2038 problem', 'The last second that fits in 32 bits. Old programs will fail after it.', 'computer']];
    function marks() {
        $('unix-marks').replaceChildren.apply($('unix-marks'), MARKS.map(function (m) {
            var d = T.wall(m[0] * 1000, 'Asia/Kathmandu'), node = tile(Art.small(m[3]), m[1], [m[0].toLocaleString('en-US'), UI.formatAD(T.parts(d)) + ', ' + T.time(d, true) + ' in Nepal (' + T.relative(m[0] * 1000) + ')', m[2]]);
            node.append(button('Use', function () { $('unix-stamp').value = m[0]; $('stamp-form').dispatchEvent(new Event('input')); $('unix-stamp').focus(); })); return node;
        }));
    }
    function live() { if (!$('unix-live').offsetParent || document.hidden) return; $('unix-live').textContent = Math.floor(Date.now() / 1000).toLocaleString('en-US'); }

    // ---- Age: the stages of a life ----

    function isBS() { return document.querySelector('[name="span-calendar"]:checked').value === 'bs'; }
    /** The same Nepali or English date in another year. The 32nd of a short month, or 29 February, moves to the last day. */
    function yearsOn(ad, years, nepali) {
        if (nepali) { var bs = C.toBS(ad), n = bs && C.daysInMonth(bs.year + years, bs.month), x = n && C.toAD({ year: bs.year + years, month: bs.month, day: Math.min(bs.day, n) }); return x && { year: x.year, month: x.month, day: x.day }; }
        var last = new Date(Date.UTC(ad.year + years, ad.month, 0)).getUTCDate(); return { year: ad.year + years, month: ad.month, day: Math.min(ad.day, last) };
    }

    function life() {
        var part = $('life'), read = function (who) { var d = UI.readDate(who), x = isBS() ? C.toAD(d) : d, c = x && new Date(Date.UTC(x.year, x.month - 1, x.day)); return x && x.year > 1000 && c.getUTCMonth() === x.month - 1 && c.getUTCDate() === x.day ? { year: x.year, month: x.month, day: x.day } : null; }, a = read('start'), b = read('end'), today = number(C.todayAD());
        // Only when the end is today and the start could be a birth
        part.hidden = !a || !b || number(b) !== today || number(a) >= today || today - number(a) > 125 * 365.25;
        if (part.hidden) return;
        var born = number(a), age = 0, nepali = !!C.toBS(a); while (age < 130) { var n = yearsOn(a, age + 1, false); if (number(n) > today) break; age++; }
        var at = age < 3 ? 0 : age < 13 ? 1 : age < 25 ? 2 : age < 60 ? 3 : 4, names = [['Baby', 'शिशु', 3], ['Child', 'बालक', 13], ['Youth', 'युवा', 25], ['Adult', 'वयस्क', 60], ['Elder', 'ज्येष्ठ', 0]], starts = [0, 3, 13, 25, 60];
        $('life-stages').replaceChildren.apply($('life-stages'), names.map(function (s, i) { var li = el('li', i === at ? 'now' : i < at ? 'past' : ''), words = el('span'); words.append(two(s[0], s[1])); li.append(Art.stage(i), words, el('small', '', (s[2] ? starts[i] + ' to ' + (s[2] - 1) : '60 and over') + (i === at ? ', now' : ''))); return li; }));

        var next = function (nep) { for (var y = 1; y < 130; y++) { var d = yearsOn(a, y, nep); if (d && number(d) >= today) return { d: d, turns: y }; } return null; }, tiles = [], when = function (d) { var bs = C.toBS(d); return adText(d) + (bs ? ', ' + UI.formatBS(bs) + ' BS' : ''); };
        var english = next(false), local = nepali && next(true);
        if (english) tiles.push(tile(Art.small('cake'), 'English birthday', [away(number(english.d) - today) + ', turning ' + english.turns, when(english.d)]));
        if (local) tiles.push(tile(Art.small('tika'), 'Nepali birthday', [away(number(local.d) - today) + ', turning ' + local.turns, when(local.d)]));
        tiles.push(tile(Art.small('new-year'), 'Born on a ' + C.WEEKDAYS[UI.weekday(a)], [C.WEEKDAYS_NE[UI.weekday(a)], when(a)]), tile(Art.small('moon'), 'About ' + Math.floor((today - born) / 29.530588).toLocaleString('en-US') + ' full Moons', ['have passed since the day of birth']));
        var round = (Math.floor((today - born) / 1000) + 1) * 1000; tiles.push(tile(Art.small('star'), 'Day ' + round.toLocaleString('en-US') + ' of life', [away(born + round - today), when(fromNumber(born + round))]));
        $('life-tiles').replaceChildren.apply($('life-tiles'), tiles);

        // Steps of a life in Nepal. The ages are those in law or long custom.
        var steps = [[16, 'Citizenship card', 'नागरिकता', 'Can be applied for from 16.', 'card'], [18, 'Right to vote', 'मताधिकार', 'From 18.', 'vote'], [20, 'Legal age of marriage', 'विवाहको उमेर', 'From 20, for both.', 'bibah'], [84, 'Chaurasi puja', 'चौरासी पूजा', 'A long life is honoured near the 84th birthday, after about a thousand full Moons.', 'moon']];
        $('life-steps').replaceChildren.apply($('life-steps'), steps.map(function (s) { var d = yearsOn(a, s[0], nepali) || yearsOn(a, s[0], false), left = number(d) - today; return tile(Art.small(s[4]), two(s[1], s[2]), [s[3], when(d) + ' (' + away(left).toLowerCase() + ')'], left <= 0 ? 'done-step' : ''); }));
    }
    $('span-form').addEventListener('input', life);

    // ---- Start ----

    setDate(C.todayAD()); world(); marks(); life();
    setInterval(live, 1000);
    document.querySelector('[data-view="view-unix"]').addEventListener('click', function () { setTimeout(live, 0); });
    window.addEventListener('hashchange', live); live();
    window.ConverterPlus = { setDate: setDate, stage: function () { return current; } };
})();
