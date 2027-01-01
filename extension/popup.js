(function () {
    'use strict';

    var C = NepaliCalendar, P = PatroDays, Art = MitiArt;
    var $ = function (id) { return document.getElementById(id); };
    var end = C.toAD({ year: C.LAST_YEAR, month: 12, day: C.daysInMonth(C.LAST_YEAR, 12) });
    var todayAD = C.todayAD(), known = C.toBS(todayAD);
    var today = known || { year: C.LAST_YEAR, month: 12, day: 1 };
    var selected = today;

    function el(tag, className, text, lang) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        if (lang) node.lang = lang;
        return node;
    }

    function fillSelect(select, labels, firstValue) {
        labels.forEach(function (label, i) { select.add(new Option(label, firstValue + i)); });
    }

    function same(a, b) { return a.year === b.year && a.month === b.month && a.day === b.day; }
    function projected(bs) { return bs.year > C.LAST_OFFICIAL_YEAR ? ' (projected, may shift by a day or so)' : ''; }

    // Clock time in Nepal, with the date added when it falls on another day.
    function formatTime(ts, ad) {
        var d = new Date(ts + C.NEPAL_OFFSET), hours = d.getUTCHours();
        var text = (hours % 12 || 12) + ':' + String(d.getUTCMinutes()).padStart(2, '0') + (hours < 12 ? ' am' : ' pm');
        return d.getUTCDate() === ad.day ? text : text + ', ' + d.getUTCDate() + ' ' + P.AD_MONTHS[d.getUTCMonth()].slice(0, 3);
    }

    /** Copies text and says so on the button. */
    function copy(button, text) {
        var words = button.dataset.words = button.dataset.words || button.textContent;
        function say(answer) { button.textContent = answer; clearTimeout(button.timer); button.timer = setTimeout(function () { button.textContent = words; }, 1600); }
        try { navigator.clipboard.writeText(text).then(function () { say('Copied'); }, function () { say('Not copied'); }); } catch (error) { say('Not copied'); }
    }

    function both(bs) { return P.formatBS(bs) + ' BS (' + P.formatAD(C.toAD(bs)) + ')'; }
    function away(days) { return days <= 0 ? 'now' : days === 1 ? 'tomorrow' : 'in ' + days + ' days'; }

    // ---- Calendar ----

    function dayButton(bs) {
        var ad = C.toAD(bs), tithi = C.panchanga(ad).tithi, holidays = P.holidaysOn(bs);
        var button = el('button', 'day');
        button.type = 'button';
        button.dataset.day = bs.day;
        button.classList.toggle('off', P.isOff(bs));
        button.classList.toggle('holiday', holidays.length > 0);
        if (known && same(bs, today)) button.setAttribute('aria-current', 'date');
        button.setAttribute('aria-pressed', String(bs.day === selected.day));
        button.tabIndex = bs.day === selected.day ? 0 : -1; // one stop for the Tab key, and arrows inside
        button.setAttribute('aria-label', [P.formatBS(bs), C.WEEKDAYS[ad.weekday], P.formatAD(ad), tithi.name].concat(holidays.map(P.holidayText)).join(', '));
        button.append(el('span', 'ad', ad.day), el('span', 'bs', C.digits(bs.day), 'ne'), el('span', 'tithi', tithi.nameNe, 'ne'));
        return button;
    }

    function renderMonth() {
        var year = selected.year, month = selected.month, length = C.daysInMonth(year, month);
        var first = C.toAD({ year: year, month: month, day: 1 }), last = C.toAD({ year: year, month: month, day: length });
        $('cal-year').value = year;
        $('cal-month').value = month;
        $('month-ad').textContent = P.AD_MONTHS[first.month - 1] + (first.year !== last.year ? ' ' + first.year : '') + ' to ' + P.AD_MONTHS[last.month - 1] + ' ' + last.year + projected(selected);
        $('prev').disabled = year === C.FIRST_YEAR && month === 1;
        $('next').disabled = year === C.LAST_YEAR && month === 12;

        var body = $('days'), row;
        body.replaceChildren();
        body.classList.toggle('six', first.weekday + length > 35);
        for (var cell = 0; cell < first.weekday + length || cell % 7; cell++) {
            if (cell % 7 === 0) body.append(row = el('tr'));
            var td = el('td'), day = cell - first.weekday + 1;
            if (day >= 1 && day <= length) td.append(dayButton({ year: year, month: month, day: day }));
            row.append(td);
        }
        renderDetail();
    }

    function renderDetail() {
        var ad = C.toAD(selected), p = C.panchanga(ad), box = $('detail');
        var gap = known ? P.daysBetween(C.toAD(today), ad) : 0;
        box.replaceChildren(el('p', 'date', C.WEEKDAYS[ad.weekday] + ', ' + P.formatBS(selected) + ' · ' + P.formatAD(ad)));
        if (known) box.firstChild.append(el('small', '', gap === 0 ? 'today' : gap === 1 ? 'tomorrow' : gap === -1 ? 'yesterday' : gap > 0 ? 'in ' + gap + ' days' : -gap + ' days ago'));
        P.holidaysOn(selected).forEach(function (h) { box.append(el('p', 'holiday', P.holidayText(h))); });
        var tiles = el('div', 'tiles');
        [
            [Art.moon(C.sky(p.sunset).elongation), p.tithi.paksha + ' ' + p.tithi.name, 'until ' + formatTime(p.tithi.end, ad)],
            [Art.small('star'), p.nakshatra.name, 'until ' + formatTime(p.nakshatra.end, ad)],
            [Art.small('sun'), formatTime(p.sunrise, ad), 'sets ' + formatTime(p.sunset, ad)]
        ].forEach(function (t, i) {
            var tile = el('p', 'tile'), words = el('span');
            words.append(el('strong', '', t[1]), el('small', '', t[2]));
            tile.title = ['Tithi, and the Moon that evening', 'Nakshatra', 'Sunrise and sunset in Kathmandu'][i];
            tile.append(t[0], words); tiles.append(tile);
        });
        box.append(tiles);
        if (!NEPALI_HOLIDAYS[selected.year]) box.append(el('p', 'facts', 'Public holidays are not listed for ' + selected.year + '.'));
    }

    function showMonth(year, month) {
        selected = { year: year, month: month, day: year === today.year && month === today.month ? today.day : 1 };
        renderMonth();
    }

    function step(by) {
        var index = selected.year * 12 + selected.month - 1 + by;
        showMonth(Math.floor(index / 12), index % 12 + 1);
    }

    function pick(bs, focus) {
        var moved = bs.year !== selected.year || bs.month !== selected.month;
        selected = bs;
        if (moved) renderMonth();
        else {
            $('days').querySelectorAll('.day').forEach(function (b) { var on = Number(b.dataset.day) === bs.day; b.setAttribute('aria-pressed', String(on)); b.tabIndex = on ? 0 : -1; });
            renderDetail();
        }
        if (focus) $('days').querySelector('[aria-pressed="true"]').focus();
    }

    /** The day so many days later, or null outside the calendar. */
    function shift(bs, by) { var ad = C.toAD(bs), d = new Date(Date.UTC(ad.year, ad.month - 1, ad.day + by)); return C.toBS({ year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() }); }

    function view(name) {
        document.querySelectorAll('nav button').forEach(function (button) {
            button.setAttribute('aria-pressed', String(button.dataset.view === name));
            $(button.dataset.view).hidden = button.dataset.view !== name;
        });
    }

    // ---- Holidays ----

    function renderHolidays() {
        var list = known ? P.comingHolidays(today) : [];
        $('holidays-title').textContent = list.length ? 'Coming up in ' + today.year : 'No more holidays listed for ' + today.year;
        $('holiday-list').replaceChildren.apply($('holiday-list'), list.map(function (h) {
            var item = el('li'), button = el('button'), words = el('span', 'words'), start = C.toAD(h.date), long = !same(h.date, h.end);
            button.type = 'button';
            words.append(el('strong', '', h.name), el('small', '', C.WEEKDAYS[start.weekday].slice(0, 3) + ', ' + h.date.day + ' ' + C.MONTHS[h.date.month - 1] + (long ? ' to ' + h.end.day + ' ' + C.MONTHS[h.end.month - 1] : '') + ' · ' + start.day + ' ' + P.AD_MONTHS[start.month - 1].slice(0, 3)));
            if (h.scope) words.append(el('small', '', 'For: ' + h.scope));
            button.append(Art.holiday(h.name), words, el('em', h.days <= 7 ? 'soon' : '', h.days <= 0 ? (h.left === 0 && !long ? 'today' : 'now') : away(h.days)));
            button.addEventListener('click', function () { view('calendar'); pick(h.date, true); });
            item.append(button);
            return item;
        }));
        $('holiday-note').textContent = 'From the Government of Nepal notice for 2083 BS. Holidays without a fixed date in it, such as Eid, are not listed.';
    }

    // ---- Converter ----

    function readDate(prefix) {
        return { year: Number($(prefix + '-year').value), month: Number($(prefix + '-month').value), day: Number($(prefix + '-day').value) };
    }

    function writeDate(prefix, date) {
        ['year', 'month', 'day'].forEach(function (part) { $(prefix + '-' + part).value = date[part]; });
    }

    function showResult(output, main, sub, ne) {
        output.replaceChildren(el('strong', '', main), el('span', '', sub));
        if (ne) output.append(el('span', '', ne, 'ne'));
    }

    function convertAD() {
        var bs = C.toBS(readDate('ad'));
        if (!bs) return showResult($('ad-result'), 'No matching date', 'Enter a valid date from 14 April 1943 to ' + P.formatAD(end) + '.');
        var weekday = C.toAD(bs).weekday;
        showResult($('ad-result'), P.formatBS(bs) + ' BS', C.WEEKDAYS[weekday] + projected(bs), P.formatBSNe(bs) + ', ' + C.WEEKDAYS_NE[weekday]);
    }

    function convertBS() {
        var bs = readDate('bs'), ad = C.toAD(bs), length = C.daysInMonth(bs.year, bs.month);
        if (ad) showResult($('bs-result'), P.formatAD(ad) + ' AD', C.WEEKDAYS[ad.weekday] + projected(bs), P.formatBSNe(bs) + ', ' + C.WEEKDAYS_NE[ad.weekday]);
        else if (length) showResult($('bs-result'), 'No matching date', C.MONTHS[bs.month - 1] + ' ' + bs.year + ' has ' + length + ' days.');
        else showResult($('bs-result'), 'No matching date', 'Enter a year from ' + C.FIRST_YEAR + ' to ' + C.LAST_YEAR + '.');
    }

    // ---- Start ----

    var monthLabels = C.MONTHS.map(function (name, i) { return name + ' ' + C.MONTHS_NE[i]; }), years = [];
    for (var y = C.FIRST_YEAR; y <= C.LAST_YEAR; y++) years.push(y);
    fillSelect($('cal-month'), monthLabels, 1);
    fillSelect($('cal-year'), years, C.FIRST_YEAR);
    fillSelect($('ad-month'), P.AD_MONTHS, 1);
    fillSelect($('bs-month'), monthLabels, 1);
    C.WEEKDAYS_NE.forEach(function (name, i) {
        var th = el('th', i === 6 ? 'off' : '', name.replace('बार', ''), 'ne');
        th.scope = 'col';
        $('weekdays').append(th);
    });

    document.querySelector('header').prepend(Art.header(today.month));
    document.querySelectorAll('nav button').forEach(function (button) { button.prepend(Art.small(button.dataset.art)); });
    $('today-ne').textContent = known ? P.formatBSNe(today) + ', ' + C.WEEKDAYS_NE[C.toAD(today).weekday] : 'नेपाली पात्रो';
    $('today-ad').textContent = C.WEEKDAYS[new Date(Date.UTC(todayAD.year, todayAD.month - 1, todayAD.day)).getUTCDay()] + ', ' + P.formatAD(todayAD);
    $('copy-today').hidden = !known;
    var next = known && P.nextHoliday(today);
    if (next) {
        $('next-holiday').hidden = false;
        $('next-holiday').append(Art.holiday(next.name), 'Next: ' + next.name + ', ' + away(next.days));
        $('next-holiday').title = P.holidayText(next);
    }

    writeDate('ad', todayAD);
    writeDate('bs', today);
    convertAD();
    convertBS();
    renderMonth();
    renderHolidays();

    document.querySelector('nav').addEventListener('click', function (event) {
        var chosen = event.target.closest('button');
        if (chosen) view(chosen.dataset.view);
    });
    $('next-holiday').addEventListener('click', function () { view('holidays'); });
    $('copy-today').addEventListener('click', function () { copy(this, both(today)); });

    // Changing one side of the converter fills in the other.
    function showBoth(bs) { writeDate('bs', bs); writeDate('ad', C.toAD(bs)); convertAD(); convertBS(); }
    $('ad-form').addEventListener('input', function () { var bs = C.toBS(readDate('ad')); convertAD(); if (bs) { writeDate('bs', bs); convertBS(); } ready(); });
    $('bs-form').addEventListener('input', function () { var ad = C.toAD(readDate('bs')); convertBS(); if (ad) { writeDate('ad', ad); convertAD(); } ready(); });
    /** Nothing to copy or show while a date is not valid. */
    function ready() {
        var ad = C.toBS(readDate('ad')), bs = C.toAD(readDate('bs'));
        document.querySelector('[data-copy="ad-result"]').hidden = !ad; document.querySelector('[data-copy="bs-result"]').hidden = !bs;
        $('convert-show').disabled = !ad || !bs;
    }
    ['ad-form', 'bs-form'].forEach(function (id) { $(id).addEventListener('submit', function (event) { event.preventDefault(); }); });
    document.querySelectorAll('[data-copy]').forEach(function (button) { button.addEventListener('click', function () { copy(button, $(button.dataset.copy).querySelector('strong').textContent); }); });
    $('convert-today').addEventListener('click', function () { showBoth(today); ready(); });
    $('convert-show').addEventListener('click', function () { var bs = readDate('bs'); view('calendar'); pick(bs, true); });

    $('prev').addEventListener('click', function () { step(-1); });
    $('next').addEventListener('click', function () { step(1); });
    $('go-today').addEventListener('click', function () { showMonth(today.year, today.month); });
    ['cal-year', 'cal-month'].forEach(function (id) {
        $(id).addEventListener('change', function () { showMonth(Number($('cal-year').value), Number($('cal-month').value)); });
    });
    $('days').addEventListener('click', function (event) {
        var button = event.target.closest('button');
        if (button) pick({ year: selected.year, month: selected.month, day: Number(button.dataset.day) });
    });
    $('days').addEventListener('keydown', function (event) {
        var by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key], to = by ? shift(selected, by) : event.key === 'Home' ? today : null;
        if (!by && event.key !== 'Home' || event.ctrlKey || event.altKey || event.metaKey) return;
        event.preventDefault();
        if (to) pick(to, true);
    });
})();
