(function () {
    'use strict';

    var C = NepaliCalendar, P = PatroDays;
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
        box.replaceChildren(el('p', 'date', C.WEEKDAYS[ad.weekday] + ', ' + P.formatBS(selected) + ' · ' + P.formatAD(ad)));
        P.holidaysOn(selected).forEach(function (h) { box.append(el('p', 'holiday', P.holidayText(h))); });
        box.append(
            el('p', 'facts', p.tithi.paksha + ' ' + p.tithi.name + ' until ' + formatTime(p.tithi.end, ad)),
            el('p', 'facts', p.nakshatra.name + ' nakshatra until ' + formatTime(p.nakshatra.end, ad)),
            el('p', 'facts', 'Kathmandu sunrise ' + formatTime(p.sunrise, ad) + ', sunset ' + formatTime(p.sunset, ad))
        );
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

    $('today-ne').textContent = known ? P.formatBSNe(today) + ', ' + C.WEEKDAYS_NE[C.toAD(today).weekday] : 'नेपाली पात्रो';
    $('today-ad').textContent = P.formatAD(todayAD);
    var next = known && P.nextHoliday(today);
    if (next) {
        $('next-holiday').textContent = 'Next: ' + next.name + ', ' + next.date.day + ' ' + C.MONTHS[next.date.month - 1] + (next.days === 1 ? ' (tomorrow)' : ' (in ' + next.days + ' days)');
        $('next-holiday').title = P.holidayText(next);
    }

    writeDate('ad', todayAD);
    writeDate('bs', today);
    convertAD();
    convertBS();
    renderMonth();

    document.querySelector('nav').addEventListener('click', function (event) {
        var chosen = event.target.closest('button');
        if (!chosen) return;
        document.querySelectorAll('nav button').forEach(function (button) {
            button.setAttribute('aria-pressed', String(button === chosen));
            $(button.dataset.view).hidden = button !== chosen;
        });
    });
    [['ad', convertAD], ['bs', convertBS]].forEach(function (pair) {
        $(pair[0] + '-form').addEventListener('input', pair[1]);
        $(pair[0] + '-form').addEventListener('submit', function (event) { event.preventDefault(); });
    });
    $('prev').addEventListener('click', function () { step(-1); });
    $('next').addEventListener('click', function () { step(1); });
    $('go-today').addEventListener('click', function () { showMonth(today.year, today.month); });
    ['cal-year', 'cal-month'].forEach(function (id) {
        $(id).addEventListener('change', function () { showMonth(Number($('cal-year').value), Number($('cal-month').value)); });
    });
    $('days').addEventListener('click', function (event) {
        var button = event.target.closest('button');
        if (!button) return;
        $('days').querySelector('[aria-pressed="true"]').setAttribute('aria-pressed', 'false');
        button.setAttribute('aria-pressed', 'true');
        selected = { year: selected.year, month: selected.month, day: Number(button.dataset.day) };
        renderDetail();
    });
})();
