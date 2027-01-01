/* Reads a date as people write it, in English or Nepali. No DOM. */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory;
    else root.DateReader = factory(root.NepaliCalendar);
})(typeof self !== 'undefined' ? self : this, function (C) {
    'use strict';

    var BS = ['baisakh baishakh vaisakh vaishakh बैशाख वैशाख', 'jestha jeth jyestha jeshtha जेठ जेष्ठ ज्येष्ठ', 'asar asadh ashad ashadh aasar असार आषाढ अषाढ', 'shrawan saun sawan shravan srawan साउन श्रावण सावन', 'bhadra bhadau bhadra भदौ भाद्र', 'ashwin asoj aswin ashoj asoja असोज आश्विन अश्विन', 'kartik kattik kartika कात्तिक कार्तिक', 'mangsir marga mangshir mansir मंसिर मङ्सिर मार्ग', 'poush push paush pus पुस पौष पुष', 'magh माघ', 'falgun phalgun fagun फागुन फाल्गुन', 'chaitra chait chaita चैत चैत्र'].map(function (x) { return x.split(' '); });
    var AD = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
    BS.forEach(function (names, i) { names.push(C.MONTHS[i].toLowerCase(), C.MONTHS_NE[i]); });

    function plain(text) { return text.replace(/[०-९]/g, function (d) { return String('०१२३४५६७८९'.indexOf(d)); }).toLowerCase(); }
    function month(word) {
        var i = BS.findIndex(function (names) { return names.indexOf(word) >= 0; });
        if (i >= 0) return ['bs', i + 1];
        i = word.length >= 3 ? AD.findIndex(function (name) { return name.indexOf(word) === 0 || word === 'sept' && name === 'september'; }) : -1;
        return i >= 0 ? ['ad', i + 1] : null;
    }
    function valid(cal, d) { return cal === 'bs' ? !!C.toAD(d) : !!C.toBS(d); }

    /** Every way to read the text as a date that exists: [{ calendar: 'bs' or 'ad', year, month, day }]. Nepali readings come first. */
    function read(text) {
        var t = ' ' + plain(text).trim() + ' ', said = /(^|[^a-z])(b\.?\s?s\.?|v\.?s\.?)([^a-z]|$)|वि\.?\s?सं|बि\.?\s?सं/.test(t) ? 'bs' : /(^|[^a-z])(a\.?\s?d\.?|c\.?e\.?)([^a-z]|$)|ई\.?\s?सं|इ\.?\s?सं/.test(t) ? 'ad' : '';
        var numbers = (t.match(/\d+/g) || []).map(Number), words = t.replace(/[०-९\d.,\/\-]+/g, ' ').split(/\s+/).filter(Boolean), named = words.map(month).find(Boolean), out = [];
        var add = function (cal, y, m, d) { var x = { year: y, month: m, day: d }; if ((!said || said === cal) && valid(cal, x) && !out.some(function (o) { return o.calendar === cal && o.year === y && o.month === m && o.day === d; })) out.push({ calendar: cal, year: y, month: m, day: d }); };
        if (named) {
            var year = numbers.find(function (n) { return n > 99; }), day = numbers.find(function (n) { return n < 33; });
            if (numbers.length === 2 && year && day) add(named[0], year, named[1], day);
            return out;
        }
        var n = numbers;
        if (n.length !== 3) return out;
        ['bs', 'ad'].forEach(function (cal) {
            if (n[0] > 99) add(cal, n[0], n[1], n[2]); // year first
            else if (n[2] > 99) { add(cal, n[2], n[1], n[0]); if (n[1] > 12) add(cal, n[2], n[0], n[1]); } // day first, as in Nepal, unless that is impossible
        });
        return out;
    }

    return { read: read };
});
