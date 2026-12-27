(function () {
    'use strict';

    var C = window.NepaliCalendar;
    var AD_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    var $ = function (id) { return document.getElementById(id); };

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

    function weekday(ad) { return new Date(Date.UTC(ad.year, ad.month - 1, ad.day)).getUTCDay(); }
    function formatAD(ad) { return C.WEEKDAYS[weekday(ad)] + ', ' + ad.day + ' ' + AD_MONTHS[ad.month - 1] + ' ' + ad.year; }
    function formatBS(bs) { return bs.day + ' ' + C.MONTHS[bs.month - 1] + ' ' + bs.year; }
    function formatBSNe(bs) { return C.digits(bs.year) + ' ' + C.MONTHS_NE[bs.month - 1] + ' ' + C.digits(bs.day); }

    // Clock time in Nepal, with the date added when it falls on another day.
    function formatTime(ts, ad) {
        var d = new Date(ts + C.NEPAL_OFFSET);
        var hours = d.getUTCHours();
        var text = (hours % 12 || 12) + ':' + String(d.getUTCMinutes()).padStart(2, '0') + (hours < 12 ? ' am' : ' pm');
        return d.getUTCDate() === ad.day ? text : text + ', ' + d.getUTCDate() + ' ' + AD_MONTHS[d.getUTCMonth()].slice(0, 3);
    }

    // ---- Converter ----

    function readDate(prefix) {
        return { year: Number($(prefix + '-year').value), month: Number($(prefix + '-month').value), day: Number($(prefix + '-day').value) };
    }

    function writeDate(prefix, date) {
        ['year', 'month', 'day'].forEach(function (part) { $(prefix + '-' + part).value = date[part]; });
    }

    function projected(bs) { return bs.year > C.LAST_OFFICIAL_YEAR ? ' (projected, may shift by a day or so)' : ''; }

    function showResult(output, main, sub, ne) {
        output.replaceChildren(el('strong', '', main), el('span', '', sub));
        if (ne) output.append(el('span', '', ne, 'ne'));
    }

    function convertAD() {
        var ad = readDate('ad'), bs = C.toBS(ad);
        if (bs) showResult($('ad-result'), formatBS(bs) + ' BS', C.WEEKDAYS[weekday(ad)] + projected(bs), formatBSNe(bs) + ', ' + C.WEEKDAYS_NE[weekday(ad)]);
        else showResult($('ad-result'), 'No matching date', 'Enter a valid date from 14 April 1943 to ' + lastAD + '.');
    }

    function convertBS() {
        var bs = readDate('bs'), ad = C.toAD(bs), length = C.daysInMonth(bs.year, bs.month);
        if (ad) showResult($('bs-result'), ad.day + ' ' + AD_MONTHS[ad.month - 1] + ' ' + ad.year + ' AD', C.WEEKDAYS[ad.weekday] + projected(bs), formatBSNe(bs) + ', ' + C.WEEKDAYS_NE[ad.weekday]);
        else if (length) showResult($('bs-result'), 'No matching date', C.MONTHS[bs.month - 1] + ' ' + bs.year + ' has ' + length + ' days.');
        else showResult($('bs-result'), 'No matching date', 'Enter a year from ' + C.FIRST_YEAR + ' to ' + C.LAST_YEAR + '.');
    }

    // ---- Calendar ----

    var today = C.toBS(C.todayAD()) || { year: C.FIRST_YEAR, month: 1, day: 1 };
    var selected = today;

    function holidaysIn(year, month) {
        return ((window.NEPALI_HOLIDAYS || {})[year] || []).map(function (h) {
            var end = h[4] || [h[0], h[1]];
            return { name: h[2], scope: h[3], start: h[0] * 100 + h[1], end: end[0] * 100 + end[1], month: h[0], day: h[1], endMonth: end[0], endDay: end[1] };
        }).filter(function (h) { return h.month <= month && h.endMonth >= month; });
    }

    function holidaysOn(bs) {
        var key = bs.month * 100 + bs.day;
        return holidaysIn(bs.year, bs.month).filter(function (h) { return h.start <= key && key <= h.end; });
    }

    function holidayText(h) { return h.name + (h.scope ? ' (' + h.scope + ')' : ''); }

    function dayButton(bs) {
        var ad = C.toAD(bs), tithi = C.panchanga(ad).tithi, holidays = holidaysOn(bs);
        var button = el('button', 'day');
        button.type = 'button';
        button.dataset.day = bs.day;
        if (ad.weekday === 6 || holidays.some(function (h) { return !h.scope; })) button.classList.add('off');
        if (holidays.length) button.classList.add('holiday');
        if (bs.year === today.year && bs.month === today.month && bs.day === today.day) button.setAttribute('aria-current', 'date');
        button.setAttribute('aria-pressed', String(bs.day === selected.day));
        button.setAttribute('aria-label', [formatBS(bs), formatAD(ad), tithi.name].concat(holidays.map(holidayText)).join(', '));
        button.append(el('span', 'ad', ad.day), el('span', 'bs', C.digits(bs.day), 'ne'), el('span', 'tithi', tithi.nameNe, 'ne'));
        return button;
    }

    function renderMonth() {
        var year = selected.year, month = selected.month, length = C.daysInMonth(year, month);
        var first = C.toAD({ year: year, month: month, day: 1 }), last = C.toAD({ year: year, month: month, day: length });

        $('month-title').replaceChildren(C.MONTHS[month - 1] + ' ' + year + ' ', el('span', '', C.MONTHS_NE[month - 1] + ' ' + C.digits(year), 'ne'));
        $('month-ad').textContent = AD_MONTHS[first.month - 1] + (first.year !== last.year ? ' ' + first.year : '') + ' to ' + AD_MONTHS[last.month - 1] + ' ' + last.year + projected(selected);
        $('cal-year').value = year;
        $('cal-month').value = month;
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

        var list = $('holidays'), holidays = holidaysIn(year, month);
        list.replaceChildren();
        holidays.forEach(function (h) {
            var when = h.start === h.end ? String(h.day) :
                h.day + (h.month !== h.endMonth ? ' ' + C.MONTHS[h.month - 1] : '') + ' to ' + h.endDay + (h.month !== h.endMonth ? ' ' + C.MONTHS[h.endMonth - 1] : '');
            var item = el('li');
            item.append(el('b', '', when), ' ' + holidayText(h));
            list.append(item);
        });
        if (!holidays.length) {
            list.append(el('li', '', (window.NEPALI_HOLIDAYS || {})[year] ? 'No dated public holidays.' : 'Holidays are listed for 2083 only.'));
        }
        renderDetail();
    }

    function renderDetail() {
        var ad = C.toAD(selected), p = C.panchanga(ad), box = $('day-detail'), facts = el('dl');
        box.replaceChildren(el('p', 'detail-ne', formatBSNe(selected) + ', ' + C.WEEKDAYS_NE[ad.weekday], 'ne'), el('p', 'detail-ad', formatAD(ad)));
        holidaysOn(selected).forEach(function (h) { box.append(el('p', 'detail-holiday', holidayText(h))); });
        [
            ['Tithi', p.tithi.paksha + ' ' + p.tithi.name, 'until about ' + formatTime(p.tithi.ends, ad)],
            ['Nakshatra', p.nakshatra.name, 'until about ' + formatTime(p.nakshatra.ends, ad)],
            ['Sunrise', formatTime(p.sunrise, ad)],
            ['Sunset', formatTime(p.sunset, ad)]
        ].forEach(function (fact) {
            var row = el('div'), value = el('dd', '', fact[1]);
            if (fact[2]) value.append(el('small', '', fact[2]));
            row.append(el('dt', '', fact[0]), value);
            facts.append(row);
        });
        box.append(facts);
    }

    function showMonth(year, month) {
        selected = { year: year, month: month, day: year === today.year && month === today.month ? today.day : 1 };
        renderMonth();
    }

    function step(by) {
        var index = selected.year * 12 + selected.month - 1 + by;
        showMonth(Math.floor(index / 12), index % 12 + 1);
    }

    // ---- Astrology wheel ----

    function svg(tag, attrs, text) {
        var node = document.createElementNS('http://www.w3.org/2000/svg', tag);
        Object.keys(attrs).forEach(function (name) { node.setAttribute(name, attrs[name]); });
        if (text) node.textContent = text;
        return node;
    }

    // Mesh starts at the top and the zodiac runs anticlockwise.
    function point(degrees, radius) {
        var a = (degrees + 90) * Math.PI / 180;
        return (200 + radius * Math.cos(a)).toFixed(2) + ' ' + (200 - radius * Math.sin(a)).toFixed(2);
    }

    function segment(from, to, inner, outer, className) {
        return svg('path', {
            'class': className,
            d: 'M' + point(from, outer) + 'A' + outer + ' ' + outer + ' 0 0 0 ' + point(to, outer) +
                'L' + point(to, inner) + 'A' + inner + ' ' + inner + ' 0 0 1 ' + point(from, inner) + 'Z'
        });
    }

    // Lit part of the moon as seen from Nepal: right side when waxing, left when waning.
    function moonPhase(elongation, r) {
        var waxing = elongation < 180, bend = Math.cos(elongation * Math.PI / 180);
        var edge = waxing ? (bend > 0 ? 0 : 1) : (bend > 0 ? 1 : 0);
        return svg('path', {
            'class': 'moon-lit',
            d: 'M200 ' + (200 - r) + 'A' + r + ' ' + r + ' 0 0 ' + (waxing ? 1 : 0) + ' 200 ' + (200 + r) +
                'A' + (r * Math.abs(bend)).toFixed(2) + ' ' + r + ' 0 0 ' + edge + ' 200 ' + (200 - r) + 'Z'
        });
    }

    function body(degrees, className, label) {
        var at = point(degrees, 106).split(' ');
        var group = svg('g', { 'class': className });
        group.append(svg('circle', { cx: at[0], cy: at[1], r: 15 }), svg('text', { x: at[0], y: at[1], lang: 'ne' }, label));
        return group;
    }

    function renderSky() {
        var s = C.sky(Date.now()), wheel = $('sky-wheel'), i, at;
        wheel.replaceChildren();
        for (i = 0; i < 27; i++) wheel.append(segment(i * 360 / 27, (i + 1) * 360 / 27, 182, 196, i === s.nakshatra ? 'slice on' : 'slice'));
        for (i = 0; i < 12; i++) {
            at = point(i * 30 + 15, 154).split(' ');
            wheel.append(segment(i * 30, i * 30 + 30, 128, 180, i === s.moonRashi ? 'slice on' : 'slice'),
                svg('text', { 'class': i === s.moonRashi ? 'rashi on' : 'rashi', x: at[0], y: at[1], lang: 'ne' }, C.RASHI_NE[i]));
        }
        wheel.append(svg('circle', { 'class': 'moon-dark', cx: 200, cy: 200, r: 56 }), moonPhase(s.elongation, 56),
            body(s.sun, 'sun', 'सू'), body(s.moon, 'moon', 'चं'));

        $('sky-ne').textContent = s.tithi.pakshaNe + ' ' + s.tithi.nameNe + ', ' + C.NAKSHATRA_NE[s.nakshatra] + ' नक्षत्र';
        $('sky-text').textContent = 'The sky now: Moon in ' + C.RASHI[s.moonRashi] + ' rashi, ' + C.NAKSHATRA[s.nakshatra] + ' nakshatra. Sun in ' + C.RASHI[s.sunRashi] + ' rashi.';
        $('sky').hidden = false;
    }

    // ---- Rashi finder ----

    function birthCalendar() { return document.querySelector('[name="birth-calendar"]:checked').value; }

    function fillBirthMonths() {
        var month = $('birth-month').value || 1;
        $('birth-month').replaceChildren();
        fillSelect($('birth-month'), birthCalendar() === 'bs' ? monthLabels : AD_MONTHS, 1);
        $('birth-month').value = month;
    }

    function names(indexes, list) { return indexes.map(function (i) { return list[i]; }).join(' or '); }

    function showRashi() {
        var output = $('birth-result'), date = readDate('birth'), isBS = birthCalendar() === 'bs';
        if (!date.year || !date.day) return showResult(output, 'Enter your date of birth', 'Your rashi appears here.');

        var bs = isBS ? date : C.toBS(date), ad = bs && C.toAD(bs), now = C.todayAD();
        if (!ad || Date.UTC(ad.year, ad.month - 1, ad.day) > Date.UTC(now.year, now.month - 1, now.day)) {
            return showResult(output, 'Check the date', 'Enter a past date from ' + (isBS ? '1 Baisakh 2000 BS.' : '14 April 1943.'));
        }

        var time = $('birth-time').value.split(':'), known = time.length > 1;
        var chart = C.birthChart(ad, known ? time[0] * 60 + Number(time[1]) : null);
        var ne = chart.rashis.map(function (i) { return C.RASHI_NE[i]; }).join(' वा ') + ' राशि';
        output.replaceChildren(el('strong', 'ne', ne, 'ne'), el('span', 'rashi-name', names(chart.rashis, C.RASHI)));

        var facts = el('dl');
        [
            ['Born', formatAD(ad) + ', ' + formatBS(bs) + ' BS'],
            ['Nakshatra', chart.nakshatras.map(function (i) { return C.NAKSHATRA[i] + ' ' + C.NAKSHATRA_NE[i]; }).join(' or ') + (known ? ', pada ' + chart.pada : '')]
        ].concat(known ? [['Name begins', chart.syllable]] : []).forEach(function (fact) {
            var row = el('div');
            row.append(el('dt', '', fact[0]), el('dd', '', fact[1]));
            facts.append(row);
        });
        output.append(facts);

        var note = '';
        if (!known) note = chart.rashis.length > 1 ? 'The Moon changed rashi that day. Add your time of birth to see which is yours.' : 'The rashi was the same all day. Add your time of birth for the exact nakshatra.';
        else if (chart.nearChange) note = 'You were born within minutes of a change, so a published almanac may differ. Ask an astrologer to confirm.';
        if (note) output.append(el('p', '', note));
    }

    // ---- Start ----

    var end = C.toAD({ year: C.LAST_YEAR, month: 12, day: C.daysInMonth(C.LAST_YEAR, 12) });
    var lastAD = end.day + ' ' + AD_MONTHS[end.month - 1] + ' ' + end.year;
    var monthLabels = C.MONTHS.map(function (name, i) { return name + ' ' + C.MONTHS_NE[i]; });
    var years = [];
    for (var y = C.FIRST_YEAR; y <= C.LAST_YEAR; y++) years.push(y);

    fillSelect($('ad-month'), AD_MONTHS, 1);
    fillSelect($('bs-month'), monthLabels, 1);
    fillSelect($('cal-month'), monthLabels, 1);
    fillSelect($('cal-year'), years, C.FIRST_YEAR);
    C.WEEKDAYS_NE.forEach(function (name, i) {
        var th = el('th', i === 6 ? 'off' : '');
        th.scope = 'col';
        th.append(el('span', '', name.replace('बार', ''), 'ne'), el('small', '', C.WEEKDAYS[i].slice(0, 3)));
        $('weekdays').append(th);
    });

    writeDate('ad', C.todayAD());
    writeDate('bs', today);
    convertAD();
    convertBS();
    renderMonth();
    fillBirthMonths();
    showRashi();
    renderSky();
    setInterval(renderSky, 60000);

    // One tool at a time, chosen by the address (#calendar, #converter, ...).
    function showTool() {
        var panels = Array.from(document.querySelectorAll('.panel'));
        var current = panels.find(function (panel) { return '#' + panel.id === location.hash; }) || panels[0];
        panels.forEach(function (panel) { panel.hidden = panel !== current; });
        document.querySelectorAll('.tools a').forEach(function (link) {
            if (link.hash === '#' + current.id) link.setAttribute('aria-current', 'page');
            else link.removeAttribute('aria-current');
        });
    }
    showTool();
    window.addEventListener('hashchange', function () { showTool(); window.scrollTo(0, 0); });

    [['ad', convertAD], ['bs', convertBS]].forEach(function (pair) {
        $(pair[0] + '-form').addEventListener('input', pair[1]);
        $(pair[0] + '-form').addEventListener('submit', function (event) { event.preventDefault(); });
    });
    $('birth-form').addEventListener('input', function (event) {
        if (event.target.name === 'birth-calendar') fillBirthMonths();
        showRashi();
    });
    $('birth-form').addEventListener('submit', function (event) { event.preventDefault(); });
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
