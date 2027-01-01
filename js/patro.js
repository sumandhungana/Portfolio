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

    function formatGhadi(ms) {
        var g = C.ghadiPala(ms);
        return g.ghadi + ' ghadi ' + g.pala + ' pala';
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

    var today = C.toBS(C.todayAD()) || { year: C.FIRST_YEAR, month: 1, day: 1 };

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

    // ---- Start ----

    var end = C.toAD({ year: C.LAST_YEAR, month: 12, day: C.daysInMonth(C.LAST_YEAR, 12) });
    var lastAD = end.day + ' ' + AD_MONTHS[end.month - 1] + ' ' + end.year;
    // Shared with kundali-view.js.
    window.PatroUI = {
        el: el, svg: svg, fillSelect: fillSelect, readDate: readDate, showResult: showResult,
        formatAD: formatAD, formatBS: formatBS, formatGhadi: formatGhadi, AD_MONTHS: AD_MONTHS, formatBSNe: formatBSNe, formatTime: formatTime, projected: projected, weekday: weekday,
        point: point, segment: segment, moonPhase: moonPhase // the wheel of sky-now.js
    };

    var monthLabels = C.MONTHS.map(function (name, i) { return name + ' ' + C.MONTHS_NE[i]; });

    fillSelect($('ad-month'), AD_MONTHS, 1);
    fillSelect($('bs-month'), monthLabels, 1);
    writeDate('ad', C.todayAD());
    writeDate('bs', today);
    convertAD();
    convertBS();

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

    // Tools that share a tab: each button shows the view it names.
    document.querySelectorAll('.views').forEach(function (group) {
        group.addEventListener('click', function (event) {
            var chosen = event.target.closest('button');
            if (!chosen) return;
            group.querySelectorAll('button').forEach(function (button) {
                button.setAttribute('aria-pressed', button === chosen);
                $(button.dataset.view).hidden = button !== chosen;
            });
        });
    });
    window.addEventListener('hashchange', function () { showTool(); window.scrollTo(0, 0); });

    [['ad', convertAD], ['bs', convertBS]].forEach(function (pair) {
        $(pair[0] + '-form').addEventListener('input', pair[1]);
        $(pair[0] + '-form').addEventListener('submit', function (event) { event.preventDefault(); });
    });

})();
