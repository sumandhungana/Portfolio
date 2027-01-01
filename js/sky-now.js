/* Sky now: a live wheel of the zodiac with the panchanga of the moment. Calculations are in panchanga-now.js. */
(function () {
    'use strict';

    var P = window.PanchangaNow, C = window.NepaliCalendar, K = window.Kundali, S = window.SkyGuide, UI = window.PatroUI, el = UI.el, svg = UI.svg, KEY = 'universe-place';
    var $ = function (id) { return document.getElementById(id); };
    var MINUTE = 60000, HOUR = 3600000, DAY = 86400000;
    // What each graha stands for, Sun to Ketu
    var MEANS = ['self, father and authority', 'mind, mother and mood', 'courage, energy and brothers', 'speech, study and trade', 'wisdom, teachers and children', 'love, art and comfort', 'patience, work and time', 'desire, change and far places', 'letting go and inner search'];
    var HORA = ['official matters and leadership', 'travel, home and public work', 'courage, sport and machines. Avoid quarrels', 'study, writing, accounts and trade', 'learning, ceremonies and advice', 'love, art and buying nice things', 'slow, steady work and repairs'];
    var place = S.places[0], fixed = null, now = null, chosen = 1, drawn = 0, clockTimer = 0;

    function remembered() { try { return S.places.find(function (p) { return p.name === localStorage.getItem(KEY); }); } catch (error) { return null; } }

    // ---- Words ----

    function local(ts) { return new Date(ts + S.offset(place.zone, ts) * MINUTE); }
    function clock(ts) { var d = local(ts), h = d.getUTCHours(); return (h % 12 || 12) + ':' + String(d.getUTCMinutes()).padStart(2, '0') + (h < 12 ? ' am' : ' pm'); }
    function adOf(ts) { var d = local(ts); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() }; }
    function bsText(ad) { var bs = C.toBS(ad); return bs ? UI.formatBS(bs) + ' BS' : ''; }
    /** A time, with the day when it is not the one shown. */
    function when(ts) {
        var a = adOf(ts), b = now.civil, days = Math.round((Date.UTC(a.year, a.month - 1, a.day) - Date.UTC(b.year, b.month - 1, b.day)) / DAY);
        return clock(ts) + (days === 0 ? '' : days === 1 ? ' tomorrow' : days === -1 ? ' yesterday' : ', ' + a.day + ' ' + UI.AD_MONTHS[a.month - 1].slice(0, 3) + (a.year === b.year ? '' : ' ' + a.year));
    }
    function left(ms) { var m = Math.max(0, Math.round(ms / MINUTE)); return m < 60 ? m + ' min' : m < 2880 ? Math.floor(m / 60) + ' h ' + m % 60 + ' min' : Math.round(m / 1440) + ' days'; }
    function degree(x) { var m = Math.floor(x * 60); return Math.floor(m / 60) + '° ' + String(m % 60).padStart(2, '0') + '′'; }
    function two(en, ne) { var f = document.createDocumentFragment(); f.append(en + ' ', el('span', '', ne, 'ne')); return f; }

    // ---- The wheel ----

    function spotAt(degrees, r) { return UI.point(degrees, r).split(' ').map(Number); }

    /** Places nine grahas so that close ones sit on inner rings instead of on top of each other. */
    function settle(grahas) {
        var placed = [], rings = [113, 90, 67];
        return grahas.slice().sort(function (a, b) { return a.lon - b.lon; }).map(function (g) {
            for (var nudge = 0; nudge < 8; nudge++) for (var r = 0; r < 3; r++) {
                var at = spotAt(g.lon + nudge * 5, rings[r]);
                if (placed.every(function (q) { return Math.hypot(q[0] - at[0], q[1] - at[1]) > 22.5; })) { placed.push(at); return { g: g, at: at }; }
            }
            return { g: g, at: spotAt(g.lon, rings[0]) };
        });
    }

    function drawWheel() {
        var wheel = $('sky-wheel'), held = wheel.contains(document.activeElement), moon = now.grahas[1], parts = [], i;
        for (i = 0; i < 27; i++) parts.push(UI.segment(i * 360 / 27, (i + 1) * 360 / 27, 182, 196, i === moon.nakshatra ? 'slice on' : 'slice'));
        for (i = 0; i < 12; i++) {
            var at = spotAt(i * 30 + 15, 154), on = i === moon.rashi, icon = window.RashiIcon(i, on ? 'on' : '');
            [['x', at[0] - 9], ['y', at[1] - 19], ['width', 18], ['height', 18]].forEach(function (a) { icon.setAttribute(a[0], a[1]); });
            parts.push(UI.segment(i * 30, i * 30 + 30, 128, 180, on ? 'slice on' : 'slice'), svg('text', { 'class': on ? 'rashi on' : 'rashi', x: at[0], y: at[1] + 10, lang: 'ne' }, C.RASHI_NE[i]), icon);
        }
        parts.push(svg('circle', { 'class': 'moon-dark', cx: 200, cy: 200, r: 46 }), UI.moonPhase(now.limbs.tithi.index === undefined ? 0 : C.sky(now.ts).elongation, 46));
        // The rising point, on the eastern horizon
        var inner = spotAt(now.lagna.lon, 126), outer = spotAt(now.lagna.lon, 198);
        parts.push(svg('path', { 'class': 'lagna-line', d: 'M' + inner.join(' ') + 'L' + outer.join(' ') }), svg('circle', { 'class': 'lagna-dot', cx: outer[0], cy: outer[1], r: 4 }));
        settle(now.grahas).forEach(function (x) {
            var g = x.g, name = K.GRAHA[g.index], node = svg('g', { 'class': 'sky-graha g' + g.index + (g.index === chosen ? ' on' : ''), role: 'button', tabindex: 0, 'data-graha': g.index, 'aria-pressed': g.index === chosen, 'aria-label': name.name + ' in ' + C.RASHI[g.rashi] + ', ' + Math.floor(g.degrees) + ' degrees' });
            node.append(svg('circle', { cx: x.at[0], cy: x.at[1], r: 11 }), svg('text', { x: x.at[0], y: x.at[1], lang: 'ne' }, name.short));
            node.addEventListener('click', function () { choose(g.index); });
            node.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(g.index); } });
            parts.push(node);
        });
        wheel.replaceChildren.apply(wheel, parts);
        if (held) { var again = wheel.querySelector('[data-graha="' + chosen + '"]'); if (again) again.focus({ preventScroll: true }); }
    }

    function choose(i) { chosen = i; drawWheel(); about(); rows(); }

    function about() {
        var g = now.grahas[chosen], name = K.GRAHA[chosen], until = P.leaves(chosen, now.ts), box = $('sky-about'), title = el('strong');
        title.append(two(name.name, name.nameNe));
        box.replaceChildren(title, el('span', '', 'In ' + C.RASHI[g.rashi] + ' at ' + degree(g.degrees) + ', ' + C.NAKSHATRA[g.nakshatra] + ' nakshatra, pada ' + g.pada + (g.back && chosen < 7 ? ', moving backwards (वक्री)' : '') + '.'),
            el('span', '', 'Stands for ' + MEANS[chosen] + '.' + (until ? ' Leaves this rashi at ' + when(until) + '.' : '')));
    }

    // ---- The panels beside it ----

    function running() {
        var L = now.limbs, box = $('sky-limbs'), row = function (title, ne, en, neName, start, end, note) {
            var node = el('div'), dt = el('dt'), dd = el('dd'), bar = el('progress'), value = el('strong');
            dt.append(two(title, ne)); value.append(two(en, neName));
            bar.max = 1; bar.value = (now.ts - start) / (end - start); bar.setAttribute('aria-label', title + ', part that has passed');
            dd.append(value, bar, el('small', '', 'until ' + when(end) + ', ' + left(end - now.ts) + ' left'));
            if (note) dd.append(el('small', '', note));
            node.append(dt, dd); return node;
        };
        box.replaceChildren(
            row('Tithi', 'तिथि', L.tithi.paksha + ' ' + L.tithi.name, L.tithi.pakshaNe + ' ' + L.tithi.nameNe, L.tithi.start, L.tithi.end, now.tithiKind[0] + ' ' + now.tithiKind[1] + ' tithi, for ' + now.tithiKind[2] + '.'),
            row('Nakshatra', 'नक्षत्र', L.nakshatra.name, L.nakshatra.nameNe, L.nakshatra.start, L.nakshatra.end, now.nature[0] + ' ' + now.nature[1] + ' nakshatra, for ' + now.nature[2] + '.'),
            row('Yoga', 'योग', L.yoga.name, L.yoga.nameNe, L.yoga.start, L.yoga.end), row('Karana', 'करण', L.karana.name, L.karana.nameNe, L.karana.start, L.karana.end, now.bhadra ? 'Bhadra is running. Tradition puts off ceremonies until it ends.' : ''),
            row('Lagna', 'लग्न', C.RASHI[now.lagna.rashi] + ' rising', C.RASHI_NE[now.lagna.rashi], now.ts - now.lagna.degrees / 30 * (now.lagna.until - now.ts) / Math.max(.02, 1 - now.lagna.degrees / 30), now.lagna.until, 'The rashi on the eastern horizon, the gold line on the wheel.'));
    }

    function period() {
        var h = now.hora.find(function (x) { return x.now; }), c = now.choghadiya.find(function (x) { return x.now; }), info = P.CHOGHADIYA[c.name], box = $('sky-periods'), item = function (title, ne, value, text, tone) {
            var node = el('div', tone > 0 ? 'good' : tone < 0 ? 'hard' : ''), head = el('h4'); head.append(two(title, ne)); node.append(head, value, el('p', '', text)); return node;
        };
        var strong = function (en, ne) { var s = el('strong'); s.append(two(en, ne)); return s; }, out = [
            item('Hora', 'होरा', strong(K.GRAHA[h.name].name, K.GRAHA[h.name].nameNe), 'Until ' + when(h.end) + '. Suits ' + HORA[h.name] + '.', 0),
            item('Choghadiya', 'चौघडिया', strong(c.name, info[0]), 'Until ' + when(c.end) + '. Linked with ' + info[2] + '.', info[1])];
        now.muhurta.filter(function (m) { return m.now; }).forEach(function (m) { out.push(item('Running now', 'अहिले', strong(m.name, m.ne), 'Until ' + when(m.end) + '. ' + m.about, m.kind)); });
        if (now.panchak) out.push(item('Panchak', 'पञ्चक', strong('Running', ''), 'Until ' + when(now.panchakUntil) + '. The Moon is in the last stretch of the zodiac. Some families put off roofing, travel south and cremation rites without a special puja.', -1));
        box.replaceChildren.apply(box, out);
    }

    function day() {
        var table = function (head, list) {
            var t = el('table'), h = el('tr'), body = el('tbody'), top = el('thead');
            head.forEach(function (x) { var th = el('th', '', x); th.scope = 'col'; h.append(th); }); top.append(h);
            list.forEach(function (r) { var tr = el('tr', r.now ? 'now' : ''); r.cells.forEach(function (x, i) { var td = el(i ? 'td' : 'th'); if (!i) td.scope = 'row'; td.append(x); tr.append(td); }); body.append(tr); });
            t.append(top, body); return t;
        };
        var span = function (x) { return clock(x.start) + ' to ' + clock(x.end) + (x.now ? ', now' : ''); };
        $('sky-day-title').textContent = 'The day, ' + C.WEEKDAYS[now.civilWeekday];
        $('sky-sun').textContent = 'Sunrise ' + clock(now.sunrise) + ', sunset ' + clock(now.sunset) + '. The day is ' + left(now.sunset - now.sunrise) + ' long.';
        $('sky-muhurta').replaceChildren(table(['Muhurta', 'Time', 'In tradition'], now.muhurta.map(function (m) { return { now: m.now, cells: [two(m.name, m.ne), span(m), m.about] }; })));
        $('sky-choghadiya').replaceChildren(table(['Choghadiya', 'Time', 'Linked with'], now.choghadiya.map(function (c, i) { return { now: c.now, cells: [two(c.name, P.CHOGHADIYA[c.name][0]), span(c) + (i > 7 ? ', night' : ''), P.CHOGHADIYA[c.name][2]] }; })));
        $('sky-hora').replaceChildren(table(['Hora', 'Time', 'Suits'], now.hora.map(function (h) { return { now: h.now, cells: [two(K.GRAHA[h.name].name, K.GRAHA[h.name].nameNe), span(h), HORA[h.name]] }; })));
    }

    function rows() {
        var body = $('sky-grahas');
        body.replaceChildren.apply(body, now.grahas.map(function (g) {
            var tr = el('tr', g.index === chosen ? 'now' : ''), th = el('th'), b = el('button', 'plain'), cells = [el('td'), el('td', '', degree(g.degrees)), el('td')], until = P.leaves(g.index, now.ts);
            th.scope = 'row'; b.type = 'button'; b.append(two(K.GRAHA[g.index].name, K.GRAHA[g.index].nameNe)); b.addEventListener('click', function () { choose(g.index); $('sky').scrollIntoView({ block: 'nearest' }); });
            th.append(b); cells[0].append(two(C.RASHI[g.rashi], C.RASHI_NE[g.rashi]), g.back && g.index < 7 ? ' वक्री' : ''); cells[2].append(two(C.NAKSHATRA[g.nakshatra], C.NAKSHATRA_NE[g.nakshatra]), ' ' + g.pada);
            tr.append(th, cells[0], cells[1], cells[2], el('td', '', until ? when(until) : '')); return tr;
        }));
    }

    function yours() {
        var birth = window.KundaliUI.readBirth('birth'), box = $('sky-yours');
        if (birth.problem || birth.minutes === null) {
            var ask = el('p'), link = el('a', '', 'Rashi and Kundali'); link.href = '#rashi';
            ask.append('Enter your date and time of birth under ', link, ' to see how the Moon stands for you.');
            box.replaceChildren(ask); return;
        }
        var chart = C.birthChart(birth.ad, birth.minutes, birth.place ? birth.place.offset : undefined), mine = P.personal({ nakshatra: chart.nakshatras[0], rashi: chart.rashis[0] }, now.ts), t = mine.tara, line = el('p'), second = el('p');
        line.append(el('strong', '', 'Tara bala: '), two(t[0], t[1]), '. ' + t[3]);
        second.append(el('strong', '', 'Chandra bala: '), 'the Moon is in place ' + mine.place + ' from your rashi, ' + C.RASHI[chart.rashis[0]] + '. ' + (mine.moon > 0 ? 'That supports you.' : mine.moon < 0 ? 'That asks for rest and patience.' : 'That is neutral.'));
        box.replaceChildren(line, second, el('p', 'meta', 'Both change when the Moon moves on, so a slow day is soon followed by a better one.'));
    }

    function ahead() {
        $('sky-ahead').replaceChildren.apply($('sky-ahead'), P.ahead(now.ts).map(function (a) { var li = el('li'), s = el('strong'); s.append(two(a.name, a.ne)); li.append(s, ' begins at ' + when(a.ts) + ', in ' + left(a.ts - now.ts)); return li; }));
    }

    // ---- The clock ----

    function current() { return fixed === null ? Date.now() : fixed; }

    /** Time since sunrise, as it was told with a water clock: 60 ghadi in a day, 60 pala in a ghadi, 60 bipala in a pala. */
    function tell() {
        var ts = current(), bipala = Math.floor((ts - now.dayStart) / 400), pad = function (n) { return String(n).padStart(2, '0'); }, d = local(ts);
        $('sky-ghadi').textContent = C.digits(Math.floor(bipala / 3600)) + ' घडी ' + C.digits(Math.floor(bipala / 60) % 60) + ' पला' + (fixed === null ? ' ' + C.digits(bipala % 60) + ' विपला' : '');
        $('sky-clock').textContent = pad(d.getUTCHours() % 12 || 12) + ':' + pad(d.getUTCMinutes()) + (fixed === null ? ':' + pad(d.getUTCSeconds()) : '') + (d.getUTCHours() < 12 ? ' am' : ' pm') + ' in ' + place.name;
    }

    function render() {
        now = P.read(current(), place); drawn = Math.floor(current() / MINUTE);
        $('sky-error').textContent = now ? '' : 'The Sun does not rise there on that day.';
        if (!now) return;
        var t = now.limbs.tithi;
        $('sky-ne').textContent = t.pakshaNe + ' ' + t.nameNe + ', ' + now.limbs.nakshatra.nameNe + ' नक्षत्र';
        $('sky-text').textContent = 'Moon in ' + C.RASHI[now.grahas[1].rashi] + ' rashi, Sun in ' + C.RASHI[now.grahas[0].rashi] + ' rashi, ' + C.RASHI[now.lagna.rashi] + ' rising.';
        $('sky-date').textContent = C.WEEKDAYS[now.civilWeekday] + ' ' + C.WEEKDAYS_NE[now.civilWeekday] + ', ' + UI.formatAD(now.civil).replace(/^[A-Za-z]+, /, '') + (bsText(now.civil) ? ', ' + bsText(now.civil) : '');
        $('sky-live').textContent = fixed === null ? 'Live' : 'Back to now'; $('sky-live').setAttribute('aria-pressed', String(fixed === null));
        var d = local(now.ts).toISOString();
        if (document.activeElement !== $('sky-set-date')) $('sky-set-date').value = d.slice(0, 10);
        if (document.activeElement !== $('sky-set-time')) $('sky-set-time').value = d.slice(11, 16);
        drawWheel(); about(); running(); period(); day(); rows(); yours(); ahead(); tell();
        $('sky').hidden = false;
    }

    function tick() {
        if (fixed !== null || document.hidden) return;
        if (Math.floor(Date.now() / MINUTE) !== drawn) render(); else if (now) tell();
    }

    // ---- Controls ----

    function jump(ms) { fixed = Math.min(Date.UTC(2090, 0, 1), Math.max(Date.UTC(1944, 0, 1), current() + ms)); render(); }
    [['sky-day-back', -DAY], ['sky-hour-back', -HOUR], ['sky-hour-on', HOUR], ['sky-day-on', DAY]].forEach(function (x) { $(x[0]).addEventListener('click', function () { jump(x[1]); }); });
    $('sky-live').addEventListener('click', function () { fixed = null; render(); });
    function typed() {
        var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec($('sky-set-date').value), t = /^(\d\d):(\d\d)/.exec($('sky-set-time').value);
        if (!m || !t || m[1] < 1944 || m[1] > 2089) return;
        var wall = Date.UTC(m[1], m[2] - 1, m[3], t[1], t[2]), ts = wall - S.offset(place.zone, wall) * MINUTE;
        fixed = wall - S.offset(place.zone, ts) * MINUTE; // twice, for the days when clocks change
        render();
    }
    $('sky-set-date').addEventListener('change', typed); $('sky-set-time').addEventListener('change', typed);
    S.places.forEach(function (p) { $('now-place').append(new Option(p.name, p.name)); });
    $('now-place').addEventListener('change', function () {
        place = S.places.find(function (p) { return p.name === $('now-place').value; });
        try { localStorage.setItem(KEY, place.name); } catch (error) { /* the place is not remembered */ }
        render();
    });

    /** Runs only while the section is open. */
    function open() {
        clearInterval(clockTimer);
        if ($('sky-now').hidden) return;
        place = remembered() || place; $('now-place').value = place.name;
        render();
        clockTimer = setInterval(tick, 1000);
    }
    window.addEventListener('hashchange', open);
    document.addEventListener('visibilitychange', function () { if (!document.hidden && !$('sky-now').hidden) tick(); });
    open();
    window.SkyNow = { set: function (ts) { fixed = ts; render(); }, state: function () { return now; } };
})();
