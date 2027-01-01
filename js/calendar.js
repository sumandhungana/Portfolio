/*
 * The calendar: a scene for each month, festivals with pictures, panchanga of the chosen day, family dates from the Bansawali and
 * your own notes. Public holidays come from holidays.js. Other festivals are worked out in puja-guide.js. Notes stay in this browser.
 */
(function () {
    'use strict';

    var C = window.NepaliCalendar, UI = window.PatroUI, Art = window.PatroArt, Guide = window.PujaGuide, el = UI.el, svg = UI.svg, AD_MONTHS = UI.AD_MONTHS, KEY = 'calendar-notes', DAY = 86400000;
    var $ = function (id) { return document.getElementById(id); };
    var today = C.toBS(C.todayAD()) || { year: C.FIRST_YEAR, month: 1, day: 1 }, selected = today, notes = {}, family = {};
    try { notes = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (error) { /* no notes */ }

    // ---- Holidays and festivals ----

    // A picture for each public holiday in holidays.js, by a word in its name
    var PICTURES = [[/New Year/, 'new-year'], [/Buddha/, 'stupa'], [/Republic|Constitution|Democracy|Prithvi/, 'flag'], [/Raksha/, 'janai'], [/Gaijatra/, 'cow'], [/Janmashtami/, 'flute'], [/Teej/, 'teej'], [/Indra/, 'mask'], [/Jitiya|Disabilities/, 'hands'], [/Ghatasthapana/, 'ghatasthapana'], [/Dashain/, 'tika'], [/Tihar/, 'laxmi'], [/Falgunanda/, 'guru'], [/Chhath/, 'chhath'], [/Yomari/, 'yomari'], [/Christmas/, 'tree'], [/Lhosar/, 'flags'], [/Maghe/, 'laddu'], [/Martyrs/, 'candle'], [/Basanta/, 'saraswati'], [/Shivaratri/, 'rudri'], [/Women/, 'flower'], [/Holi\b/, 'holi'], [/Ghode/, 'horse']];
    function pictureFor(name) { var hit = PICTURES.find(function (p) { return p[0].test(name); }); return hit ? hit[1] : 'star'; }
    function official(year) { return (window.NEPALI_HOLIDAYS || {})[year]; }

    function holidaysIn(year, month) {
        return (official(year) || []).map(function (h) {
            var end = h[4] || [h[0], h[1]];
            return { name: h[2], scope: h[3], start: h[0] * 100 + h[1], end: end[0] * 100 + end[1], month: h[0], day: h[1], endMonth: end[0], endDay: end[1] };
        }).filter(function (h) { return h.month <= month && h.endMonth >= month; });
    }
    function holidaysOn(bs) { var key = bs.month * 100 + bs.day; return holidaysIn(bs.year, bs.month).filter(function (h) { return h.start <= key && key <= h.end; }); }

    /** Everything on a day: { name, ne, art, scope, off, big }. A festival that is also a public holiday appears once. */
    function eventsOn(bs, ad) {
        var found = holidaysOn(bs).map(function (h) { return { name: h.name, scope: h.scope, art: pictureFor(h.name), off: !h.scope, big: true, official: true }; }), extra = Guide.festivals(ad, bs);
        extra.forEach(function (f) {
            var same = found.find(function (x) { return x.official && (x.art === f.art || /Dashain/.test(x.name) && /tika|flower/.test(f.art) || /Tihar/.test(x.name) && /laxmi|bhaitika/.test(f.art)); });
            if (!same) found.push({ name: f.name, ne: f.ne, art: f.art, big: f.big });
            else if (/Dashain|Tihar/.test(same.name)) { same.name = f.name; same.ne = f.ne; same.art = f.art; } // the day itself says more than the season
            else if (!same.ne) same.ne = f.ne;
        });
        return found;
    }
    function text(h) { return h.name + (h.scope ? ' (' + h.scope + ')' : ''); }
    function noteKey(bs) { return bs.year + '-' + bs.month + '-' + bs.day; }

    // ---- The month ----

    function cell(bs, ad) {
        var p = C.panchanga(ad), tithi = p.tithi, events = eventsOn(bs, ad), kin = family[bs.day] || [], button = el('button', 'day'), main = events.find(function (e) { return e.big; }), n = tithi.index;
        button.type = 'button'; button.dataset.day = bs.day;
        if (ad.weekday === 6 || events.some(function (e) { return e.off; })) button.classList.add('off');
        if (main) button.classList.add('holiday');
        if (bs.year === today.year && bs.month === today.month && bs.day === today.day) button.setAttribute('aria-current', 'date');
        var chosen = bs.day === selected.day;
        button.setAttribute('aria-pressed', String(chosen)); button.tabIndex = chosen ? 0 : -1;
        button.setAttribute('aria-label', [UI.formatBS(bs), UI.formatAD(ad), tithi.name].concat(events.map(text), kin.map(function (k) { return k.text; }), notes[noteKey(bs)] ? ['has a note'] : []).join(', '));
        var top = el('span', 'day-top'), marks = el('span', 'day-marks');
        if (kin.length) marks.append(el('i', 'mark kin')); if (notes[noteKey(bs)]) marks.append(el('i', 'mark note'));
        top.append(marks, el('span', 'ad', ad.day)); button.append(top);
        var art = main ? Art.small(main.art) : n === 14 ? Art.small('moon') : n === 29 ? Art.small('dark-moon') : null;
        if (art) { art.setAttribute('class', 'day-art' + (main ? '' : ' moon-art')); button.append(art); }
        button.append(el('span', 'bs', C.digits(bs.day), 'ne'), el('span', 'tithi', tithi.nameNe, 'ne'));
        return button;
    }

    function renderMonth(focus) {
        var year = selected.year, month = selected.month, length = C.daysInMonth(year, month), first = C.toAD({ year: year, month: month, day: 1 }), last = C.toAD({ year: year, month: month, day: length });
        family = window.Bansawali ? window.Bansawali.month(first, { year: year, month: month }, length) : {};

        $('month-scene').replaceChildren(Art.scene('calendar', month));
        $('month-title').replaceChildren(C.MONTHS[month - 1] + ' ' + year + ' ', el('span', '', C.MONTHS_NE[month - 1] + ' ' + C.digits(year), 'ne'));
        $('month-ad').textContent = AD_MONTHS[first.month - 1] + (first.year !== last.year ? ' ' + first.year : '') + ' to ' + AD_MONTHS[last.month - 1] + ' ' + last.year + UI.projected(selected);
        $('cal-year').value = year; $('cal-month').value = month;
        $('prev').disabled = year === C.FIRST_YEAR && month === 1; $('next').disabled = year === C.LAST_YEAR && month === 12;

        var body = $('days'), row, list = [];
        body.replaceChildren();
        for (var i = 0; i < first.weekday + length || i % 7; i++) {
            if (i % 7 === 0) body.append(row = el('tr'));
            var td = el('td'), day = i - first.weekday + 1;
            if (day >= 1 && day <= length) {
                var bs = { year: year, month: month, day: day }, ad = C.toAD(bs);
                td.append(cell(bs, ad));
                eventsOn(bs, ad).forEach(function (e) { list.push([day, e]); });
            }
            row.append(td);
        }
        // Days in a row with the same name become one line.
        var box = $('holidays'), lines = [];
        list.forEach(function (x) { var before = lines.find(function (l) { return l.e.name === x[1].name && l.to === x[0] - 1; }); if (before) before.to = x[0]; else lines.push({ from: x[0], to: x[0], e: x[1] }); });
        box.replaceChildren.apply(box, lines.map(function (l) {
            var item = el('li'), open = el('button', l.e.off ? 'off' : ''), words = el('span');
            open.type = 'button';
            words.append(el('b', '', l.from === l.to ? String(l.from) : l.from + ' to ' + l.to), ' ' + text(l.e));
            if (l.e.ne) words.append(el('small', '', l.e.ne, 'ne'));
            open.append(Art.small(l.e.art) || Art.small('star'), words);
            open.addEventListener('click', function () { pick(l.from, true); });
            item.append(open); return item;
        }));
        if (!lines.length) box.append(el('li', 'meta', 'Nothing special this month.'));
        $('holiday-source').textContent = official(year) ? 'Public holidays follow the government notice for ' + year + ' BS. Other festivals are worked out from the tithi.' : 'Worked out from the tithi and the Nepali date. The government list for ' + year + ' BS is not here, so a date can differ by a day.';
        detail();
        if (focus) $('days').querySelector('[data-day="' + selected.day + '"]').focus();
    }

    // ---- The chosen day ----

    /** The Moon as it looks that evening. */
    function moonPicture(ad) {
        var image = svg('svg', { viewBox: '144 144 112 112', 'class': 'day-moon', 'aria-hidden': 'true' }), ts = C.sunTimes(ad).sunset;
        image.append(svg('circle', { cx: 200, cy: 200, r: 55, fill: '#0b1a30' }), svg('circle', { cx: 200, cy: 200, r: 42, fill: '#22314f' }), UI.moonPhase(C.sky(ts).elongation, 42));
        return image;
    }

    function detail() {
        var ad = C.toAD(selected), p = C.panchanga(ad), box = $('day-detail'), facts = el('dl'), events = eventsOn(selected, ad), kin = family[selected.day] || [], head = el('div', 'detail-head'), words = el('div');
        function until(part) { return 'until ' + UI.formatTime(part.end, ad) + ' (' + UI.formatGhadi(part.end - p.sunrise) + ')'; }
        words.append(el('p', 'detail-ne', UI.formatBSNe(selected) + ', ' + C.WEEKDAYS_NE[ad.weekday], 'ne'), el('p', 'detail-ad', UI.formatAD(ad)));
        head.append(words, moonPicture(ad)); box.replaceChildren(head);
        var away = Math.round((Date.UTC(ad.year, ad.month - 1, ad.day) - Date.UTC(C.todayAD().year, C.todayAD().month - 1, C.todayAD().day)) / DAY);
        box.append(el('p', 'meta', away === 0 ? 'Today' : away === 1 ? 'Tomorrow' : away === -1 ? 'Yesterday' : away > 0 ? 'In ' + away + ' days' : -away + ' days ago'));
        events.forEach(function (e) {
            var card = el('div', 'detail-event' + (e.off ? ' off' : '')), about = el('div');
            about.append(el('strong', '', text(e))); if (e.ne) about.append(el('span', '', e.ne, 'ne'));
            if (Guide.guide[e.art]) { var go = el('button', 'plain', 'How to do the puja'); go.type = 'button'; go.addEventListener('click', function () { location.hash = '#mantra'; document.querySelector('[data-view="view-puja"]').click(); document.querySelector('.samagri-tiles [data-key="' + e.art + '"]').click(); }); about.append(go); }
            card.append(Art.small(e.art) || Art.small('star'), about); box.append(card);
        });
        kin.forEach(function (k) { var card = el('div', 'detail-event kin'); card.append(Art.small(k.art), el('strong', '', k.text)); box.append(card); });
        var day = window.PanchangaNow.read(C.birthTime(ad, 720, C.NEPAL_OFFSET / 60000), window.SkyGuide.places[0]), span = function (name) { var m = day.muhurta.find(function (x) { return x.name === name; }); return UI.formatTime(m.start, ad) + ' to ' + UI.formatTime(m.end, ad); };
        [['Tithi', p.tithi.paksha + ' ' + p.tithi.name, until(p.tithi)], ['Nakshatra', p.nakshatra.name, until(p.nakshatra)], ['Yoga', p.yoga.name, until(p.yoga)], ['Karana', p.karana.name, until(p.karana)], ['Sunrise', UI.formatTime(p.sunrise, ad)], ['Sunset', UI.formatTime(p.sunset, ad)], ['Rahu Kaal', span('Rahu Kaal')], ['Abhijit', span('Abhijit muhurta')]].forEach(function (fact) {
            var row = el('div'), value = el('dd', '', fact[1]);
            if (fact[2]) value.append(el('small', '', fact[2]));
            row.append(el('dt', '', fact[0]), value); facts.append(row);
        });
        var sky = el('button', 'plain', 'Open this day in Sky now'); sky.type = 'button';
        sky.addEventListener('click', function () { location.hash = '#sky-now'; window.SkyNow.set(C.birthTime(ad, 720, C.NEPAL_OFFSET / 60000)); });
        box.append(facts, sky);
        $('day-note').value = notes[noteKey(selected)] || '';
        $('day-note-label').textContent = 'Your note for ' + UI.formatBS(selected);
    }

    function pick(day, scroll) {
        var before = $('days').querySelector('[aria-pressed="true"]'), next = $('days').querySelector('[data-day="' + day + '"]');
        if (!next) return;
        if (before) { before.setAttribute('aria-pressed', 'false'); before.tabIndex = -1; }
        next.setAttribute('aria-pressed', 'true'); next.tabIndex = 0;
        selected = { year: selected.year, month: selected.month, day: day };
        detail();
        if (scroll) $('day-detail').scrollIntoView({ block: 'nearest' });
    }

    function showMonth(year, month, day, focus) {
        if (year < C.FIRST_YEAR || year > C.LAST_YEAR) return;
        selected = { year: year, month: month, day: Math.min(day || (year === today.year && month === today.month ? today.day : 1), C.daysInMonth(year, month)) };
        renderMonth(focus);
        if ($('year-festivals').open) yearList();
    }
    function step(by) { var i = selected.year * 12 + selected.month - 1 + by; showMonth(Math.floor(i / 12), i % 12 + 1); }

    // ---- The year ----

    var years = {};
    /** Big days of a Nepali year, in order: { bs, ad, to, e }. */
    function yearOf(year) {
        if (years[year]) return years[year];
        var out = [];
        for (var m = 1; m <= 12; m++) for (var d = 1, n = C.daysInMonth(year, m); d <= n; d++) {
            var bs = { year: year, month: m, day: d }, ad = C.toAD(bs);
            eventsOn(bs, ad).forEach(function (e) {
                if (!e.big) return;
                var last = out.slice(-4).find(function (x) { return x.e.name === e.name && Date.UTC(ad.year, ad.month - 1, ad.day) - Date.UTC(x.to.year, x.to.month - 1, x.to.day) === DAY; });
                if (last) last.to = ad; else out.push({ bs: bs, ad: ad, to: ad, e: e });
            });
        }
        return years[year] = out;
    }

    function yearList() {
        var box = $('year-list'), year = selected.year;
        $('year-name').textContent = 'Festivals of ' + year + ' BS';
        box.replaceChildren.apply(box, yearOf(year).map(function (x) {
            var item = el('li'), b = el('button', x.e.off ? 'off' : ''); b.type = 'button';
            var words = el('span'); words.append(el('strong', '', x.e.name), el('small', '', x.bs.day + ' ' + C.MONTHS[x.bs.month - 1] + ', ' + x.ad.day + ' ' + AD_MONTHS[x.ad.month - 1] + ' ' + x.ad.year));
            b.append(Art.small(x.e.art) || Art.small('star'), words);
            b.addEventListener('click', function () { showMonth(x.bs.year, x.bs.month, x.bs.day); $('calendar').scrollIntoView(); });
            item.append(b); return item;
        }));
    }

    /** The next big day from today, for the line above the calendar. */
    function coming() {
        var now = C.todayAD(), from = Date.UTC(now.year, now.month - 1, now.day), all = yearOf(today.year).concat(today.year < C.LAST_YEAR && today.month > 10 ? yearOf(today.year + 1) : []), next = all.find(function (x) { return Date.UTC(x.ad.year, x.ad.month - 1, x.ad.day) >= from; }), box = $('next-festival');
        if (!next) return;
        var days = Math.round((Date.UTC(next.ad.year, next.ad.month - 1, next.ad.day) - from) / DAY), words = el('span');
        words.append(el('strong', '', next.e.name), ' ' + (days === 0 ? 'is today' : days === 1 ? 'is tomorrow' : 'in ' + days + ' days'));
        box.replaceChildren(Art.small(next.e.art) || Art.small('star'), words); box.hidden = false;
        box.onclick = function () { if (location.hash && location.hash !== '#calendar') location.hash = '#calendar'; showMonth(next.bs.year, next.bs.month, next.bs.day); };
    }

    /** The year as a file that phone and computer calendars can open. */
    function download() {
        var stamp = function (ad, add) { return new Date(Date.UTC(ad.year, ad.month - 1, ad.day + (add || 0))).toISOString().slice(0, 10).replace(/-/g, ''); }, safe = function (t) { return t.replace(/([,;\\])/g, '\\$1'); };
        var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Nepali Patro//EN', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Nepali festivals ' + selected.year];
        yearOf(selected.year).forEach(function (x, i) { lines.push('BEGIN:VEVENT', 'UID:' + selected.year + '-' + i + '@nepali-patro', 'DTSTAMP:' + stamp(C.todayAD()) + 'T000000Z', 'DTSTART;VALUE=DATE:' + stamp(x.ad), 'DTEND;VALUE=DATE:' + stamp(x.to, 1), 'SUMMARY:' + safe(text(x.e)), 'DESCRIPTION:' + safe(UI.formatBS(x.bs) + ' BS'), 'TRANSP:TRANSPARENT', 'END:VEVENT'); });
        lines.push('END:VCALENDAR');
        var link = el('a'); link.href = URL.createObjectURL(new Blob([lines.join('\r\n') + '\r\n'], { type: 'text/calendar' })); link.download = 'nepali-festivals-' + selected.year + '.ics'; link.click();
        setTimeout(function () { URL.revokeObjectURL(link.href); }, 1000);
    }

    // ---- Start ----

    UI.fillSelect($('cal-month'), C.MONTHS.map(function (name, i) { return name + ' ' + C.MONTHS_NE[i]; }), 1);
    UI.fillSelect($('cal-year'), Array.from({ length: C.LAST_YEAR - C.FIRST_YEAR + 1 }, function (_, i) { return C.FIRST_YEAR + i; }), C.FIRST_YEAR);
    C.WEEKDAYS_NE.forEach(function (name, i) {
        var th = el('th', i === 6 ? 'off' : ''); th.scope = 'col';
        th.append(el('span', '', name.replace('बार', ''), 'ne'), el('small', '', C.WEEKDAYS[i].slice(0, 3))); $('weekdays').append(th);
    });
    $('prev').addEventListener('click', function () { step(-1); });
    $('next').addEventListener('click', function () { step(1); });
    $('go-today').addEventListener('click', function () { showMonth(today.year, today.month, today.day); });
    ['cal-year', 'cal-month'].forEach(function (id) { $(id).addEventListener('change', function () { showMonth(Number($('cal-year').value), Number($('cal-month').value)); }); });
    $('days').addEventListener('click', function (event) { var b = event.target.closest('button'); if (b) pick(Number(b.dataset.day)); });
    // Arrow keys walk through the days, also into the next month.
    $('days').addEventListener('keydown', function (event) {
        var by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key];
        if (event.key === 'PageUp' || event.key === 'PageDown') { event.preventDefault(); step(event.key === 'PageUp' ? -1 : 1); $('days').querySelector('[aria-pressed="true"]').focus(); return; }
        if (!by || event.ctrlKey || event.metaKey || event.altKey) return;
        event.preventDefault();
        var day = selected.day + by, length = C.daysInMonth(selected.year, selected.month);
        if (day >= 1 && day <= length) { pick(day); $('days').querySelector('[data-day="' + day + '"]').focus(); return; }
        var ad = C.toAD(selected), d = new Date(Date.UTC(ad.year, ad.month - 1, ad.day + by)), bs = C.toBS({ year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() });
        if (bs) showMonth(bs.year, bs.month, bs.day, true);
    });
    $('day-note').addEventListener('input', function () {
        var key = noteKey(selected), value = this.value.trim(), had = !!notes[key], b = $('days').querySelector('[data-day="' + selected.day + '"]');
        if (value) notes[key] = this.value; else delete notes[key];
        try { localStorage.setItem(KEY, JSON.stringify(notes)); $('note-status').textContent = value ? 'Saved in this browser.' : ''; } catch (error) { $('note-status').textContent = 'This browser could not save the note.'; }
        if (had !== !!value) { var mark = b.querySelector('.mark.note'); if (mark) mark.remove(); else b.querySelector('.day-marks').append(el('i', 'mark note')); }
    });
    $('year-festivals').addEventListener('toggle', function () { if ($('year-festivals').open) yearList(); });
    $('year-file').addEventListener('click', download);
    $('month-print').addEventListener('click', function () { window.print(); });
    window.addEventListener('hashchange', function () { if (!$('calendar').hidden) renderMonth(); }); // the family tree may have changed
    renderMonth(); coming();
    window.PatroCalendar = { moon: moonPicture, show: showMonth, year: yearOf, events: eventsOn };
})();
