/*
 * Kundali milan (ashtakoot, 36 guna) and rashi milan. Scores follow the common North Indian and Nepali tables.
 * The written reading is in milan-deep.js. Uses the birth form and table helpers from kundali-view.js.
 */
(function () {
    'use strict';

    var C = window.NepaliCalendar, K = window.Kundali, UI = window.PatroUI, V = window.KundaliUI, el = UI.el;
    var $ = function (id) { return document.getElementById(id); };
    var MOON = 1, MARS = 2;

    // ---- Scores. b is the bride and g the groom. ----

    var VARNA_RANK = { Brahmin: 4, Kshatriya: 3, Vaishya: 2, Shudra: 1 };

    var VASHYA = [['Four-footed', 'चतुष्पद'], ['Human', 'मानव'], ['Water', 'जलचर'], ['Forest', 'वनचर'], ['Insect', 'कीट']];
    var VASHYA_POINTS = [
        [2, 1, 1, 0.5, 1],
        [1, 2, 0.5, 0, 1],
        [1, 0.5, 2, 1, 1],
        [0.5, 0, 1, 2, 0],
        [1, 1, 1, 0, 2]
    ];
    function vashya(moon) {
        var late = moon.degrees >= 15;
        if (moon.rashi === 8) return late ? 0 : 1; // Dhanu: human, then four-footed
        if (moon.rashi === 9) return late ? 2 : 0; // Makar: four-footed, then water
        return [0, 0, 1, 2, 3, 1, 1, 4, 0, 0, 1, 2][moon.rashi];
    }

    var YONI_ORDER = ['Horse', 'Elephant', 'Sheep', 'Serpent', 'Dog', 'Cat', 'Rat', 'Cow', 'Buffalo', 'Tiger', 'Deer', 'Monkey', 'Mongoose', 'Lion'];
    var YONI_POINTS = [
        '42232221013321', '24332222312320', '23421213312031', '33242111122202', '22124212210211', '22212402213321', '22111042222212',
        '12312224303221', '03312223412221', '11121120141121', '32220323214221', '33022322212432', '22301212222342', '10121121111224'
    ];

    // Natural friendship of the seven rashi lords: F friend, N neutral, E enemy. Order as in Kundali.GRAHA.
    var FRIENDS = [
        '-FFNFEE', // Sun
        'F-NFNNN', // Moon
        'FF-EFNN', // Mars
        'FEN-NFN', // Mercury
        'FFFE-EN', // Jupiter
        'EENFN-F', // Venus
        'EEEFNF-'  // Saturn
    ];
    var MAITRI_POINTS = { FF: 5, FN: 4, NN: 3, EF: 1, EN: 0.5, EE: 0 };
    var FEELING = { F: 'friendly', N: 'neutral', E: 'unfriendly' };

    function lordsFeel(b, g) { return b === g ? 'FF' : [FRIENDS[b][g], FRIENDS[g][b]].sort().join(''); }

    // Koots that need only the two rashis: [name, Nepali, about, bride, groom, points, out of]
    function varna(b, g) {
        var from = K.VARNA[b % 4], to = K.VARNA[g % 4];
        return ['Varna', 'वर्ण', 'work and outlook', from, to, VARNA_RANK[to[0]] >= VARNA_RANK[from[0]] ? 1 : 0, 1];
    }
    function maitri(b, g) {
        var from = K.RASHI_LORD[b], to = K.RASHI_LORD[g];
        return ['Graha maitri', 'ग्रह मैत्री', 'friendship and thinking', V.names(from), V.names(to), MAITRI_POINTS[lordsFeel(from, to)], 5];
    }
    function bhakootDosha(b, g) { return [1, 4, 5, 7, 8, 11].indexOf((g - b + 12) % 12) >= 0; } // 2/12, 5/9 and 6/8
    function bhakoot(b, g) {
        return ['Bhakoot', 'भकुट', 'family life and prosperity', [C.RASHI[b], C.RASHI_NE[b]], [C.RASHI[g], C.RASHI_NE[g]], bhakootDosha(b, g) ? 0 : 7, 7];
    }

    // Count from one nakshatra to the other in groups of nine. The third, fifth and seventh are unlucky.
    function taraGood(from, to) { return [2, 4, 6].indexOf((to - from + 27) % 9) < 0; }

    function ashtakoot(b, g) {
        var bm = b.graha[MOON], gm = g.graha[MOON], bt = b.traits, gt = g.traits, bv = vashya(bm), gv = vashya(gm);
        function star(moon) { return [C.NAKSHATRA[moon.nakshatra], C.NAKSHATRA_NE[moon.nakshatra]]; }
        var ganas = [bt.gana[0], gt.gana[0]].sort().join();
        return [
            varna(bm.rashi, gm.rashi),
            ['Vashya', 'वश्य', 'attraction and influence', VASHYA[bv], VASHYA[gv], VASHYA_POINTS[gv][bv], 2],
            ['Tara', 'तारा', 'health and luck', star(bm), star(gm), (taraGood(bm.nakshatra, gm.nakshatra) ? 1.5 : 0) + (taraGood(gm.nakshatra, bm.nakshatra) ? 1.5 : 0), 3],
            ['Yoni', 'योनि', 'physical closeness', bt.yoni, gt.yoni, Number(YONI_POINTS[YONI_ORDER.indexOf(gt.yoni[0])][YONI_ORDER.indexOf(bt.yoni[0])]), 4],
            maitri(bm.rashi, gm.rashi),
            ['Gana', 'गण', 'temperament', bt.gana, gt.gana, bt.gana === gt.gana ? 6 : { 'Deva,Manushya': 5, 'Manushya,Rakshasa': 1, 'Deva,Rakshasa': 0 }[ganas], 6],
            bhakoot(bm.rashi, gm.rashi),
            ['Nadi', 'नाडी', 'health and children', bt.nadi, gt.nadi, bt.nadi === gt.nadi ? 0 : 8, 8]
        ];
    }

    function total(koots) { return koots.reduce(function (sum, k) { return sum + k[5]; }, 0); }

    // Mars in the 1st, 4th, 7th, 8th or 12th house from the lagna or the Moon.
    function manglik(k) {
        var mars = k.graha[MARS].rashi;
        function from(rashi) { return (mars - rashi + 12) % 12 + 1; }
        function counts(house) { return [1, 4, 7, 8, 12].indexOf(house) >= 0; }
        var lagna = from(k.lagna.rashi), moon = from(k.graha[MOON].rashi);
        return { lagnaHouse: lagna, moonHouse: moon, lagna: counts(lagna), moon: counts(moon) };
    }

    // ---- Words ----

    /** Why a bhakoot or nadi dosha is often called cancelled, or nothing. */
    function bhakootRelief(b, g) {
        var bl = K.RASHI_LORD[b], gl = K.RASHI_LORD[g];
        return bl === gl ? 'Both rashis have the same lord' : lordsFeel(bl, gl) === 'FF' ? 'The two rashi lords are friends' : '';
    }
    function nadiRelief(bm, gm) {
        if (bm.nakshatra === gm.nakshatra) return bm.rashi !== gm.rashi ? 'The nakshatra is the same but the rashis differ' : bm.pada !== gm.pada ? 'The nakshatra is the same but the padas differ' : '';
        return bm.rashi === gm.rashi ? 'The rashi is the same but the nakshatras differ' : '';
    }

    function bhakootNote(b, g) {
        if (!bhakootDosha(b, g)) return '';
        var there = (g - b + 12) % 12 + 1, back = (b - g + 12) % 12 + 1, why = bhakootRelief(b, g);
        var text = 'Bhakoot dosha: the two rashis are ' + Math.min(there, back) + ' and ' + Math.max(there, back) + ' places apart. ';
        if (why) return text + why + ', so many astrologers treat it as cancelled.';
        return text + 'Tradition links it with strain over money, health or family. Ask an astrologer about remedies.';
    }

    function nadiNote(b, g) {
        if (b.traits.nadi !== g.traits.nadi) return '';
        var text = 'Nadi dosha: both have ' + b.traits.nadi[0] + ' nadi. ', why = nadiRelief(b.graha[MOON], g.graha[MOON]);
        return text + (why ? why + ', so many astrologers treat it as cancelled.' : 'It is taken as the most serious dosha in milan, so ask an astrologer before deciding.');
    }

    function verdict(points) {
        if (points < 18) return ['Below the usual minimum', 'Tradition looks for at least 18 of 36. A low score is a reason to ask an astrologer, not a final answer.'];
        if (points < 25) return ['Acceptable match', 'The score passes the traditional minimum of 18.'];
        if (points < 33) return ['Good match', 'The score is well above the traditional minimum of 18.'];
        return ['Excellent match', 'Very few couples score this high.'];
    }

    function rashiVerdict(points) {
        if (points < 6) return ['Weak rashi match', 'The rashis alone do not support each other. The full kundali milan may still be good.'];
        if (points < 10) return ['Fair rashi match', 'Some points agree and some do not.'];
        return ['Good rashi match', 'The two rashis get along well.'];
    }

    function scoreBox(points, outOf, words) {
        var box = el('div', 'milan-score'), text = el('div');
        text.append(el('h3', '', words[0]), el('p', '', words[1]));
        // A ring that fills with the points
        var ring = UI.svg('svg', { viewBox: '0 0 120 120', 'class': 'score-ring', role: 'img', 'aria-label': points + ' of ' + outOf + ' points' }), part = points / outOf;
        ring.append(UI.svg('circle', { cx: 60, cy: 60, r: 50, 'class': 'ring-back' }), UI.svg('circle', { cx: 60, cy: 60, r: 50, pathLength: 1, 'class': 'ring-full ' + (/^(Good|Excellent)/.test(words[0]) ? 'high' : /^(Fair|Acceptable)/.test(words[0]) ? 'fair' : 'low'), 'stroke-dasharray': part + ' 1' }), UI.svg('text', { x: 60, y: 58, 'class': 'ring-points' }, String(points)), UI.svg('text', { x: 60, y: 82, 'class': 'ring-of' }, 'of ' + outOf));
        box.append(ring, text);
        return box;
    }

    function kootTable(koots) {
        return V.table(['Koot', 'Bride वधू', 'Groom वर', 'Points'], koots.map(function (k) {
            return [[k[0] + ' ' + k[1], k[2]], k[3].join(' '), k[4].join(' '), k[5] + ' of ' + k[6]];
        }));
    }

    function notes(list) {
        var node = el('div', 'milan-notes');
        list.filter(Boolean).forEach(function (text) { node.append(el('p', '', text)); });
        return node;
    }

    // ---- Kundali milan ----

    var PEOPLE = [['bride', 'Bride'], ['groom', 'Groom']];

    function kootLines(items) {
        var box = el('dl', 'reading-lines');
        items.forEach(function (k) {
            var row = el('div'), name = el('dt', '', k.title + ' ');
            name.append(el('span', '', k.ne, 'ne'), el('small', k.level === 2 ? 'care' : '', k.note));
            row.append(name, el('dd', '', k.text));
            box.append(row);
        });
        return box;
    }

    /** The written reading below the score. */
    function reading(b, g, koots, names) {
        var bm = b.graha[MOON], gm = g.graha[MOON], flag = function (found, relief) { return !found ? 0 : relief ? .5 : 1; };
        var r = window.MilanDeep.read(b, g, koots, { nadi: flag(b.traits.nadi === g.traits.nadi, nadiRelief(bm, gm)), bhakoot: flag(bhakootDosha(bm.rashi, gm.rashi), bhakootRelief(bm.rashi, gm.rashi)) }, names, Date.now());
        var node = el('section', 'reading'), sides = el('div', 'glance'), end = el('div', 'conclusion'), eight = V.readingBlock('The eight koots', 'अष्टकूट', []), four = V.readingBlock('Four more star checks', 'used mostly in South India', []);
        sides.append(V.glance('Working for you', r.good), V.glance('Give more care to', r.care));
        eight.append(kootLines(r.koots));
        four.append(kootLines(r.stars.map(function (s) { return { title: s[0], ne: s[1], note: s[2] ? 'Agrees' : s[0] === 'Mahendra' ? 'No extra' : 'Needs care', level: s[2] || s[0] === 'Mahendra' ? 0 : 2, text: s[3] }; })));
        end.append(el('h4', '', 'Conclusion'));
        r.conclusion.forEach(function (text, i) { end.append(el('p', i ? '' : 'takeaway', text)); });
        node.append(el('h3', '', 'What the match says'), el('p', '', 'The guna compare only the two Moons. This reading also looks at the lagna, the house of marriage, Venus, Mars and the years ahead.'), sides,
            eight, four,
            V.readingBlock('Daily life together', 'लग्न, from both ascendants', [r.lagna.text]),
            V.readingBlock('Love and attraction', 'शुक्र र मङ्गल', r.love.text),
            V.readingBlock('House of marriage', 'सप्तम भाव', r.homeText.concat(r.links)),
            V.readingBlock('Mangal dosha', 'मङ्गल दोष', r.mangal.text),
            V.readingBlock('The years ahead', 'दशा र साढेसाती', r.timing.text),
            V.readingBlock('Upaya', 'उपाय', r.upaya), end);
        return node;
    }

    function mangalSection(b, g) {
        var section = V.section('Mangal dosha मङ्गल दोष', 'Mars in the 1st, 4th, 7th, 8th or 12th house from the lagna or the Moon.');
        var found = [manglik(b), manglik(g)];
        function word(m) { return m.lagna ? 'Manglik' : m.moon ? 'Mild, from the Moon only' : 'Not manglik'; }
        section.append(V.table(['', 'Mars from lagna', 'Mars from Moon', 'Result'], found.map(function (m, i) {
            return [PEOPLE[i][1], 'House ' + m.lagnaHouse, 'House ' + m.moonHouse, word(m)];
        })));
        return section;
    }

    function match() {
        var error = '', births = PEOPLE.map(function (p) {
            var birth = V.readBirth(p[0]), problem = '';
            if (birth.problem) problem = birth.problem[0].toLowerCase();
            else if (birth.minutes === null) problem = 'enter the time of birth. If it is not known, use Rashi milan';
            else if (!birth.place) problem = 'enter the latitude (up to 65), longitude and UTC offset of the place of birth';
            else {
                birth.kundali = K.compute(birth.ad, birth.minutes, birth.place);
                if (!birth.kundali) problem = 'the sun does not rise there on that day, so the kundali cannot be made';
            }
            if (problem && !error) error = p[1] + ': ' + problem + '.';
            return birth;
        });
        $('milan-error').textContent = error;
        $('milan-result').hidden = true;
        if (error) return;

        var b = births[0].kundali, g = births[1].kundali, koots = ashtakoot(b, g), points = total(koots), box = $('milan-result');
        var names = PEOPLE.map(function (p) { return $(p[0] + '-name').value.trim(); });
        var head = el('div', 'kundali-head'), title = el('div'), print = el('button', 'generate', 'Print or save as PDF');
        title.append(el('h2', '', 'Kundali milan' + (names[0] && names[1] ? ' of ' + names[0] + ' and ' + names[1] : '')));
        births.forEach(function (birth, i) {
            title.append(el('p', '', PEOPLE[i][1] + ': born ' + UI.formatBS(birth.bs) + ' BS'));
        });
        print.type = 'button';
        print.addEventListener('click', function () { window.print(); });
        head.append(title, print);

        var guna = V.section('Ashtakoot अष्टकूट', 'Eight points of comparison, from the Moon of each person.');
        var close = births.some(function (birth) { return C.birthChart(birth.ad, birth.minutes, birth.place.offset).nearChange; });
        guna.append(kootTable(koots), notes([
            nadiNote(b, g), bhakootNote(b.graha[MOON].rashi, g.graha[MOON].rashi),
            close && 'One of the births is within minutes of a nakshatra or pada change, so a small error in the time could change this score.'
        ]));
        var signs = V.signCards(births.map(function (birth, i) {
            var moon = birth.kundali.graha[MOON];
            return [names[i] || ['Bride वधू', 'Groom वर'][i], moon.rashi, C.NAKSHATRA[moon.nakshatra] + ' ' + C.NAKSHATRA_NE[moon.nakshatra] + ', pada ' + moon.pada];
        }));
        box.replaceChildren(head, signs, scoreBox(points, 36, verdict(points)), reading(b, g, koots, names), guna, mangalSection(b, g),
            el('p', 'meta milan-note', 'Doshas that are called cancelled still count as 0 in the score. Tables differ a little between almanacs, mainly for Vashya, Yoni and Gana. The overall conclusion is our own weighing of what astrologers usually look at. This is a traditional guide, so let an astrologer confirm it, and let the two people decide.'));
        box.hidden = false;
        box.focus({ preventScroll: true });
        box.scrollIntoView();
    }

    // ---- Rashi milan ----

    function natures(b, g) {
        var N = window.KundaliReading.tools.NATURE;
        return b === g ? 'Both are ' + N[b][0] + '. You understand each other quickly, and need to watch the same weak spots.' : 'The bride’s Moon is ' + N[b][0] + '. The groom’s Moon is ' + N[g][0] + '.';
    }

    function matchRashi() {
        var picked = PEOPLE.map(function (p) { return document.querySelector('[name="rashi-' + p[0] + '"]:checked'); }), box = $('rashi-milan-result');
        box.hidden = !picked[0] || !picked[1];
        if (box.hidden) return;
        var b = Number(picked[0].value), g = Number(picked[1].value);
        var koots = [varna(b, g), maitri(b, g), bhakoot(b, g)], points = total(koots), from = K.RASHI_LORD[b], to = K.RASHI_LORD[g];
        var lords = from === to ? 'Both rashis have the same lord, ' + K.GRAHA[from].name + '.'
            : K.GRAHA[from].name + ' is ' + FEELING[FRIENDS[from][to]] + ' to ' + K.GRAHA[to].name + ', and ' + K.GRAHA[to].name + ' is ' + FEELING[FRIENDS[to][from]] + ' to ' + K.GRAHA[from].name + '.';
        box.replaceChildren(V.signCards([['Bride वधू', b], ['Groom वर', g]]), scoreBox(points, 13, rashiVerdict(points)), kootTable(koots), kootLines(window.MilanDeep.explain(koots)), notes([lords, natures(b, g), bhakootNote(b, g)]),
            el('p', 'meta milan-note', 'These are the 3 of the 8 koots that need only the rashi. Kundali milan adds the other 23 points and Mangal dosha.'));
    }

    // ---- Start ----

    // Both forms are copies of the birth form, so they always work the same way.
    PEOPLE.forEach(function (p) {
        var part = $('milan-' + p[0]), copy = $('birth-form').cloneNode(true);
        copy.querySelectorAll('.generate, .form-error').forEach(function (node) { node.remove(); });
        copy.querySelectorAll('[id], [name]').forEach(function (node) {
            if (node.id) node.id = node.id.replace('birth-', p[0] + '-');
            if (node.name) node.name = node.name.replace('birth-', p[0] + '-');
        });
        while (copy.firstChild) part.append(copy.firstChild);
        V.fillMonths(p[0]);
        part.addEventListener('input', function (event) { V.formChanged(p[0], event); });
    });
    $('milan-form').addEventListener('input', function () {
        $('milan-result').hidden = true; // it no longer matches the form
        $('milan-error').textContent = '';
    });
    $('milan-form').addEventListener('submit', function (event) {
        event.preventDefault();
        match();
    });

    ['rashi-bride', 'rashi-groom'].forEach(function (id) {
        C.RASHI.forEach(function (name, i) {
            var choice = el('label'), input = el('input');
            input.type = 'radio';
            input.name = id;
            input.value = i;
            choice.append(input, window.PatroArt.rashi(i), el('span', '', C.RASHI_NE[i], 'ne'), el('small', '', name));
            $(id).append(choice);
        });
        $(id).addEventListener('change', matchRashi);
    });

    window.Milan = { ashtakoot: ashtakoot, total: total, manglik: manglik };
})();
