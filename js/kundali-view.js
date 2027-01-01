(function () {
    'use strict';

    var C = window.NepaliCalendar, K = window.Kundali, UI = window.PatroUI, el = UI.el;
    var $ = function (id) { return document.getElementById(id); };

    // [name, latitude, longitude]
    var PLACES = [
        ['Kathmandu', 27.7172, 85.3240], ['Lalitpur', 27.6766, 85.3142], ['Bhaktapur', 27.6710, 85.4298],
        ['Baglung', 28.2719, 83.5898], ['Bhairahawa', 27.5000, 83.4500], ['Bharatpur (Chitwan)', 27.6833, 84.4333],
        ['Biratnagar', 26.4525, 87.2718], ['Birgunj', 27.0104, 84.8770], ['Butwal', 27.7006, 83.4483],
        ['Damak', 26.6592, 87.7026], ['Dhangadhi', 28.6833, 80.6000], ['Dhankuta', 26.9833, 87.3333],
        ['Dharan', 26.8125, 87.2833], ['Ghorahi (Dang)', 28.0333, 82.4833], ['Gorkha', 28.0000, 84.6333],
        ['Hetauda', 27.4287, 85.0322], ['Ilam', 26.9094, 87.9282], ['Itahari', 26.6646, 87.2718],
        ['Janakpur', 26.7288, 85.9263], ['Jumla', 29.2747, 82.1838], ['Mahendranagar', 28.9640, 80.1772],
        ['Nepalgunj', 28.0500, 81.6167], ['Nuwakot', 27.9130, 85.1640], ['Okhaldhunga', 27.3167, 86.5000], ['Pokhara', 28.2096, 83.9856],
        ['Surkhet', 28.6019, 81.6339], ['Tansen (Palpa)', 27.8667, 83.5500]
    ];

    function both(item) { return item.name + ' ' + item.nameNe; }
    function pair(names) { return names[0] + ' ' + names[1]; }
    function rashi(i) { return C.RASHI[i] + ' ' + C.RASHI_NE[i]; }
    function nakshatra(i) { return C.NAKSHATRA[i] + ' ' + C.NAKSHATRA_NE[i]; }
    function join(indexes, list) { return indexes.map(function (i) { return list[i]; }).join(' or '); }

    // ---- Form. `who` is the id prefix: birth, or bride and groom in milan.js. ----

    function isBS(who) { return document.querySelector('[name="' + who + '-calendar"]:checked').value === 'bs'; }

    function fillMonths(who) {
        var select = $(who + '-month'), month = select.value || 1;
        select.replaceChildren();
        UI.fillSelect(select, isBS(who) ? C.MONTHS.map(function (name, i) { return name + ' ' + C.MONTHS_NE[i]; }) : UI.AD_MONTHS, 1);
        select.value = month;
    }

    function formChanged(who, event) {
        if (event.target.name === who + '-calendar') fillMonths(who);
        $(who + '-other-place').hidden = $(who + '-place').value !== 'other';
    }

    function readPlace(who) {
        var place = PLACES[$(who + '-place').value];
        if (place) return { name: place[0] + ', Nepal', lat: place[1], lon: place[2] };
        var values = ['-lat', '-lon', '-offset'].map(function (id) { return $(who + id).value === '' ? NaN : Number($(who + id).value); });
        if (!(Math.abs(values[0]) <= 65 && Math.abs(values[1]) <= 180 && Math.abs(values[2]) <= 14)) return null;
        return { name: 'latitude ' + values[0] + ', longitude ' + values[1], lat: values[0], lon: values[1], offset: values[2] * 60 };
    }

    /** What the form holds. `problem` is set when the date can't be used. */
    function readBirth(who) {
        var date = UI.readDate(who), time = $(who + '-time').value.split(':');
        var birth = { place: readPlace(who), minutes: time.length > 1 ? time[0] * 60 + Number(time[1]) : null };
        if (!date.year || !date.day) {
            birth.problem = ['Enter a date of birth', 'The rashi appears here.'];
            return birth;
        }
        birth.bs = isBS(who) ? date : C.toBS(date);
        birth.ad = birth.bs && C.toAD(birth.bs);
        var now = C.todayAD();
        if (!birth.ad || Date.UTC(birth.ad.year, birth.ad.month - 1, birth.ad.day) > Date.UTC(now.year, now.month - 1, now.day)) {
            birth.problem = ['Check the date', 'Enter a past date from ' + (isBS(who) ? '1 Baisakh 2000 BS.' : '14 April 1943.')];
        }
        return birth;
    }

    function factList(facts, className) {
        var list = el('dl', className);
        facts.forEach(function (fact) {
            var row = el('div'), value = el('dd', '', fact[1]);
            if (fact[2]) value.append(el('small', '', fact[2]));
            row.append(el('dt', '', fact[0]), value);
            list.append(row);
        });
        return list;
    }

    function showRashi() {
        var output = $('birth-result'), birth = readBirth('birth'), known = birth.minutes !== null;
        if (birth.problem) {
            UI.showResult(output, birth.problem[0], birth.problem[1]);
            var all = el('div', 'rashi-waiting');
            C.RASHI.forEach(function (name, i) { var one = el('span'); one.append(window.PatroArt.rashi(i), el('small', '', C.RASHI_NE[i], 'ne')); all.append(one); });
            output.append(all);
            return;
        }

        var chart = C.birthChart(birth.ad, birth.minutes, birth.place ? birth.place.offset : undefined);
        var icons = el('div', 'rashi-icons');
        chart.rashis.forEach(function (i) { icons.append(window.PatroArt.rashi(i)); });
        output.replaceChildren(
            icons,
            el('strong', 'ne', chart.rashis.map(function (i) { return C.RASHI_NE[i]; }).join(' वा ') + ' राशि', 'ne'),
            el('span', 'rashi-name', join(chart.rashis, C.RASHI)),
            factList([
                ['Born', UI.formatAD(birth.ad) + ', ' + UI.formatBS(birth.bs) + ' BS'],
                ['Nakshatra', chart.nakshatras.map(nakshatra).join(' or ') + (known ? ', pada ' + chart.pada : '')]
            ].concat(known ? [['Name begins', chart.syllable]] : [])));

        var note = '';
        if (!known) note = chart.rashis.length > 1 ? 'The Moon changed rashi that day. Add the time of birth to see which it is.' : 'The rashi was the same all day. Add the time of birth for the exact nakshatra.';
        else if (chart.nearChange) note = 'This birth is within minutes of a change, so a published almanac may differ. Ask an astrologer to confirm.';
        if (note) output.append(el('p', '', note));
    }

    /** Cards with an icon each, from rows of [label, rashi, note]. */
    function signCards(cards) {
        var box = el('div', 'signs');
        cards.forEach(function (card) {
            var node = el('div'), text = el('div');
            text.append(el('small', '', card[0]), el('strong', '', rashi(card[1])));
            if (card[2]) text.append(el('small', '', card[2]));
            node.append(window.PatroArt.rashi(card[1]), text);
            box.append(node);
        });
        return box;
    }

    // ---- Chart ----

    // House centres in a 400 square, anticlockwise from the top. kind: d = diamond, t/b/l/r = triangle on that edge.
    var HOUSES = [
        ['d', 200, 100], ['t', 100], ['l', 100], ['d', 100, 200], ['l', 300], ['b', 100],
        ['d', 200, 300], ['b', 300], ['r', 300], ['d', 300, 200], ['r', 100], ['t', 300]
    ];

    // Positions for n labels in a house: rows of three in a diamond, two rows along the edge in a triangle.
    function slots(house, n) {
        var diamond = house[0] === 'd', perRow = diamond ? 3 : 4, rows = Math.ceil(n / perRow), result = [];
        for (var i = 0; i < n; i++) {
            var row = Math.floor(i / perRow), inRow = Math.min(perRow, n - row * perRow), along = (i % perRow - (inRow - 1) / 2) * 30;
            if (diamond) result.push([house[1] + along, house[2] + (row - (rows - 1) / 2) * 26]);
            else result.push(onEdge(house, along, 22 + row * 28));
        }
        return result;
    }

    function onEdge(house, along, depth) {
        var a = house[1] + along;
        return { t: [a, depth], b: [a, 400 - depth], l: [depth, a], r: [400 - depth, a] }[house[0]];
    }

    function numberSpot(house) {
        if (house[0] !== 'd') return onEdge(house, 0, 82);
        return [200 + (house[1] - 200) * .22, 200 + (house[2] - 200) * .22];
    }

    function chart(title, firstRashi, rashiOf, grahas) {
        var figure = el('figure'), image = UI.svg('svg', { viewBox: '-2 -2 404 404', role: 'img', 'aria-label': title });
        image.append(UI.svg('path', { 'class': 'chart-line', d: 'M0 0H400V400H0ZM0 0L400 400M400 0L0 400M200 0L400 200L200 400L0 200Z' }));
        HOUSES.forEach(function (house, i) {
            var sign = (firstRashi + i) % 12, at = numberSpot(house);
            image.append(UI.svg('text', { 'class': 'chart-rashi', x: at[0], y: at[1] }, C.digits(sign + 1)));
            var here = grahas.filter(function (g) { return rashiOf(g) === sign; });
            slots(house, here.length).forEach(function (spot, k) {
                image.append(UI.svg('text', { 'class': 'chart-graha', x: spot[0], y: spot[1], lang: 'ne' }, here[k].graha.short));
            });
        });
        figure.append(image, el('figcaption', '', title));
        return figure;
    }

    // ---- Kundali ----

    function section(title, note) {
        var node = el('section');
        node.append(el('h3', '', title));
        if (note) node.append(el('p', '', note));
        return node;
    }

    function table(headings, rows) {
        var wrap = el('div', 'table-scroll'), node = el('table'), head = el('tr'), body = el('tbody');
        headings.forEach(function (text) { head.append(el('th', '', text)); });
        rows.forEach(function (cells) {
            var row = el('tr', cells.now ? 'now' : '');
            cells.forEach(function (cell, i) {
                var td = el(i ? 'td' : 'th', /^\d/.test([].concat(cell)[0]) ? 'number' : '', [].concat(cell)[0]);
                if (Array.isArray(cell)) td.append(el('small', '', cell[1]));
                row.append(td);
            });
            body.append(row);
        });
        var thead = el('thead');
        thead.append(head);
        node.append(thead, body);
        wrap.append(node);
        return wrap;
    }

    function shortGhadi(ms) {
        var g = C.ghadiPala(ms);
        return g.ghadi + ':' + String(g.pala).padStart(2, '0');
    }

    function degrees(value) {
        var minutes = Math.floor(value * 60);
        return Math.floor(minutes / 60) + '° ' + String(minutes % 60).padStart(2, '0') + '′';
    }

    // Local dates and times at the place of birth.
    function clock(offset) {
        function parts(ts) {
            var d = new Date(ts + offset * 60000);
            return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate(), hours: d.getUTCHours(), minutes: d.getUTCMinutes() };
        }
        return {
            time: function (ts) {
                var p = parts(ts);
                return (p.hours % 12 || 12) + ':' + String(p.minutes).padStart(2, '0') + (p.hours < 12 ? ' am' : ' pm');
            },
            date: function (ts) {
                var p = parts(ts), bs = C.toBS(p);
                return [p.day + ' ' + UI.AD_MONTHS[p.month - 1].slice(0, 3) + ' ' + p.year, bs ? UI.formatBS(bs) + ' BS' : ''];
            }
        };
    }

    function dashaSection(k, local) {
        var first = k.dasha[0], months = Math.floor((first.end - k.birth) / (365.25 / 12 * 86400000)), now = Date.now();
        var node = section('Vimshottari dasha', 'Balance at birth: ' + both(K.GRAHA[first.lord]) + ', ' + Math.floor(months / 12) + ' years ' + months % 12 + ' months. Open a period to see its antardasha.');
        k.dasha.forEach(function (period) {
            var current = period.start <= now && now < period.end, details = el('details', current ? 'now' : '');
            details.append(
                el('summary', '', both(K.GRAHA[period.lord]) + ', ' + local.date(Math.max(period.start, k.birth))[0] + ' to ' + local.date(period.end)[0] + (current ? ' (now)' : '')),
                table(['Antardasha', 'From', 'To'], period.sub.filter(function (sub) { return sub.end > k.birth; }).map(function (sub) {
                    var row = [both(K.GRAHA[sub.lord]), local.date(Math.max(sub.start, k.birth)), local.date(sub.end)];
                    row.now = sub.start <= now && now < sub.end;
                    return row;
                })));
            node.append(details);
        });
        return node;
    }

    // ---- Reading ----

    function readingBlock(title, note, paragraphs) {
        var block = el('div', 'reading-part'), heading = el('h4', '', title);
        if (note) heading.append(el('small', '', note));
        block.append(heading);
        paragraphs.forEach(function (text) { block.append(el('p', '', text)); });
        return block;
    }

    function glance(title, items) {
        var box = el('div'), list = el('ul');
        items.forEach(function (text) { list.append(el('li', '', text)); });
        box.append(el('h4', '', title), list);
        return box;
    }

    function planetRow(item) {
        var row = el('li'), body = el('div');
        body.append(el('h5', '', item.title), el('small', '', item.note), factList(item.lines, 'reading-lines'));
        row.append(el('span', 'badge', item.graha.short, 'ne'), body);
        return row;
    }

    function upayaBlock(items, indexes) {
        var block = readingBlock('Upaya उपाय', 'remedies by tradition', items.map(function (item) { return item.text; }).concat('Sincerity matters more than expense. You do not need a costly stone or ritual. ' + (indexes.length > 1 ? 'These mantras are for your present period and your lagna lord:' : 'This mantra is for your lagna lord:'))), more = el('a', '', 'See all mantras');
        indexes.forEach(function (i) { block.append(window.Mantras.card(window.Mantras.planet(i))); });
        more.href = '#mantra';
        more.addEventListener('click', function () { document.querySelector('[data-view="view-mantras"]').click(); });
        block.append(more);
        return block;
    }

    function named(items) { return items.map(function (item) { return readingBlock(item.title, item.ne, [].concat(item.text)); }); }

    function timelineBlock(rows) {
        var block = readingBlock('What comes next', 'your coming antardashas', ['Each mahadasha is divided into nine shorter periods. These are the present one and those after it.']), month = window.KundaliReading.tools.monthYear;
        block.append(table(['Period', 'Until', 'How it runs', 'What it brings'], rows.map(function (r) {
            var row = [[K.GRAHA[r.major].name + ' / ' + K.GRAHA[r.minor].name, K.GRAHA[r.major].nameNe + ' / ' + K.GRAHA[r.minor].nameNe + (r.now ? ' (now)' : '')], month(r.end), r.tone, r.text];
            row.now = r.now;
            return row;
        })));
        block.lastChild.classList.add('timeline');
        return block;
    }

    function showReading(node, k) {
        var reading = window.KundaliReading.read(k, Date.now(), C.RASHI), deep = window.KundaliDeep.read(k, Date.now(), C.RASHI), end = el('div', 'conclusion');
        var overview = el('div', 'glance'), planets = el('details', 'planets'), list = el('ul');
        overview.append(glance('Working for you', reading.strengths), glance('Give more care to', reading.cautions));
        node.replaceChildren(
            el('h3', '', 'What your kundali says'),
            el('p', '', 'A traditional reading from your ascendant, to reflect on rather than predict.'),
            overview, el('h3', 'reading-group', 'Who you are'));
        if (deep.caution) overview.before(el('p', 'takeaway', deep.caution));
        reading.nature.forEach(function (n, i) {
            node.append(readingBlock(i === 2 ? C.NAKSHATRA[k.graha[1].nakshatra] + ' nakshatra' : n.title, n.note, [n.text]));
        });
        node.append(el('h3', 'reading-group', 'Your life, area by area'));
        reading.areas.forEach(function (area) {
            var block = readingBlock(area.title, area.ne + ', ' + area.houses, area.paragraphs);
            block.firstChild.append(el('span', 'level' + (area.level === 'Needs care' ? ' care' : area.level === 'Strong' ? ' strong' : ''), area.level));
            block.children[1].className = 'opening';
            block.append(el('p', 'takeaway', area.advice));
            node.append(block);
        });
        node.append(el('h3', 'reading-group', 'Yogas and doshas'), el('p', 'reading-intro', 'Yogas are special combinations of planets, and doshas are points that ask for care. Most charts have several of both. They show their effect mainly in the periods of the planets that form them.'));
        node.append.apply(node, deep.yogas.length ? named(deep.yogas) : [readingBlock('No classical yoga', 'योग', ['None of the yogas checked here appear in your chart. That is not a bad sign, as the houses and their lords described above matter more.'])]);
        node.append.apply(node, deep.doshas.length ? named(deep.doshas) : [readingBlock('No dosha', 'दोष', ['Mangal dosha, Kaal Sarpa, Kemadruma and asta planets were checked, and none of them apply to you.'])]);
        node.append(el('h3', 'reading-group', 'Purpose, work and partner'));
        node.append.apply(node, named(deep.calling).concat(readingBlock('Navamsa', 'नवांश कुण्डली', deep.navamsa)));
        node.append(el('h3', 'reading-group', 'Where you are now'));
        if (reading.period) node.append(readingBlock(reading.period.name + ' period', 'your current mahadasha', reading.period.paragraphs));
        node.append.apply(node, named(deep.transits));
        if (deep.timeline.length) node.append(timelineBlock(deep.timeline));
        node.append(upayaBlock(deep.upaya, reading.mantraFor));

        end.append(el('h4', '', 'Conclusion'));
        reading.conclusion.forEach(function (text) { end.append(el('p', '', text)); });
        if (deep.yogas.length) end.append(el('p', '', 'The yoga to build on is ' + deep.yogas[0].title + '. It gives most when you work with it, not when you wait for it.'));
        node.append(end);
        node.append(el('p', 'meta reading-note', 'Houses are whole signs, and the rules are the common Parashari ones, with karakas after Jaimini. Astrologers differ on details. Astrology is a tradition, not a science, so do not use it alone for decisions about health, money or marriage.'));

        reading.planets.forEach(function (item) { list.append(planetRow(item)); });
        planets.append(el('summary', '', 'Planet by planet: house, lordship and strength'), list);
        node.append(planets);
        node.focus({ preventScroll: true });
        node.scrollIntoView();
    }

    // Closed sections are not printed, so open the planet details while printing.
    window.addEventListener('beforeprint', function () {
        document.querySelectorAll('.planets:not([open])').forEach(function (node) { node.open = true; node.dataset.printed = ''; });
    });
    window.addEventListener('afterprint', function () {
        document.querySelectorAll('.planets[data-printed]').forEach(function (node) { node.open = false; delete node.dataset.printed; });
    });

    function readingSection(k) {
        var node = section('What your kundali says', 'Your nature, career, money, love, home and health, your yogas and doshas, the navamsa, today’s transits and the periods ahead, explained in plain words.'), button = el('button', 'generate', 'Generate reading');
        node.className = 'reading';
        node.tabIndex = -1;
        button.type = 'button';
        button.addEventListener('click', function () { showReading(node, k); });
        node.append(button);
        return node;
    }

    function render(birth, k) {
        var box = $('kundali'), local = clock(birth.place.offset === undefined ? C.nepalOffset(birth.ad) : birth.place.offset);
        var name = $('birth-name').value.trim(), limbs = k.limbs, traits = k.traits, moon = k.graha[1];

        var head = el('div', 'kundali-head'), title = el('div'), print = el('button', 'generate', 'Print or save as PDF');
        title.append(el('h2', '', name ? 'Janma Kundali of ' + name : 'Janma Kundali'),
            el('p', '', UI.formatAD(birth.ad) + ' (' + UI.formatBS(birth.bs) + ' BS), ' + local.time(k.birth) + ', ' + birth.place.name));
        print.type = 'button';
        print.addEventListener('click', function () { window.print(); });
        head.append(title, print);

        var charts = el('div', 'charts');
        charts.append(
            chart('Lagna kundali लग्न कुण्डली', k.lagna.rashi, function (g) { return g.rashi; }, k.graha),
            chart('Navamsa kundali नवांश कुण्डली', k.lagna.navamsa, function (g) { return g.navamsa; }, k.graha));

        var time = section('Birth time in ghadi and pala', '1 day is 60 ghadi. 1 ghadi is 60 pala, or 24 minutes. The day starts at sunrise.');
        time.append(factList([
            ['Ishta kaal इष्टकाल', UI.formatGhadi(k.ishta), 'from sunrise to birth'],
            ['Day वार', C.WEEKDAYS[k.weekday] + ' ' + C.WEEKDAYS_NE[k.weekday], k.day.day !== birth.ad.day ? 'born before sunrise, so it is still the previous day' : ''],
            ['Sunrise सूर्योदय', local.time(k.sunrise)],
            ['Sunset सूर्यास्त', local.time(k.sunset)],
            ['Dinaman दिनमान', UI.formatGhadi(k.dayLength), 'length of the day'],
            ['Ratriman रात्रिमान', UI.formatGhadi(k.nightLength), 'length of the night']
        ], 'facts'));

        var panchanga = section('Panchanga at birth', 'Elapsed, remaining and total are in ghadi:pala. For the nakshatra, elapsed is the bhayat (भयात) and total is the bhabhog (भभोग).');
        panchanga.append(table(['', 'At birth', 'Began', 'Ends', 'Elapsed गत', 'Remaining बाँकी', 'Total भोग'], [
            ['Tithi तिथि', limbs.tithi, limbs.tithi.pakshaNe + ' ' + limbs.tithi.nameNe, limbs.tithi.paksha + ' ' + limbs.tithi.name],
            ['Nakshatra नक्षत्र', limbs.nakshatra, limbs.nakshatra.nameNe, limbs.nakshatra.name + ', pada ' + moon.pada],
            ['Yoga योग', limbs.yoga, limbs.yoga.nameNe, limbs.yoga.name],
            ['Karana करण', limbs.karana, limbs.karana.nameNe, limbs.karana.name]
        ].map(function (row) {
            var part = row[1];
            return [row[0], [row[2], row[3]], [local.time(part.start), local.date(part.start)[0]], [local.time(part.end), local.date(part.end)[0]],
                shortGhadi(k.birth - part.start), shortGhadi(part.end - k.birth), shortGhadi(part.end - part.start)];
        })));

        var details = section('Birth details');
        details.append(factList([
            ['Lagna लग्न', rashi(k.lagna.rashi), degrees(k.lagna.degrees)],
            ['Lagna lord', both(traits.lagnaLord)],
            ['Rashi राशि', rashi(moon.rashi)],
            ['Rashi lord', both(traits.rashiLord)],
            ['Nakshatra lord', both(traits.nakshatraLord)],
            ['Name begins नामाक्षर', traits.syllable],
            ['Varna वर्ण', pair(traits.varna)],
            ['Gana गण', pair(traits.gana)],
            ['Yoni योनि', pair(traits.yoni)],
            ['Nadi नाडी', pair(traits.nadi)]
        ], 'facts'));

        var graha = section('Planet positions', 'Sidereal, with a Lahiri ayanamsa of ' + degrees(k.ayanamsa) + '. Rahu and Ketu are the mean nodes.');
        graha.append(table(['Graha', 'Rashi', 'Degrees', 'Nakshatra', 'Pada', 'House'], [
            ['Lagna लग्न', rashi(k.lagna.rashi), degrees(k.lagna.degrees), nakshatra(k.lagna.nakshatra), String(k.lagna.pada), '1']
        ].concat(k.graha.map(function (g, i) {
            // Rahu and Ketu always move backwards, so only the planets are marked.
            var label = both(g.graha);
            return [g.retrograde && i < 7 ? [label, 'retrograde वक्री'] : label, rashi(g.rashi), degrees(g.degrees), nakshatra(g.nakshatra), String(g.pada), String(g.house)];
        }))));

        var signs = signCards([
            ['Lagna लग्न', k.lagna.rashi, 'Lord ' + both(traits.lagnaLord)],
            ['Rashi राशि', moon.rashi, 'Lord ' + both(traits.rashiLord)],
            ['Sun सूर्य', k.graha[0].rashi, 'Sun sign in the kundali']
        ]);
        box.replaceChildren(head, signs, charts, readingSection(k), time, panchanga, details, graha, dashaSection(k, local));
        box.hidden = false;
        box.focus({ preventScroll: true });
        box.scrollIntoView();
    }

    function generate() {
        var birth = readBirth('birth'), error = '';
        if (birth.problem) error = birth.problem[0] + '.';
        else if (birth.minutes === null) error = 'Enter the time of birth. The lagna depends on it.';
        else if (!birth.place) error = 'Enter the latitude (up to 65), longitude and UTC offset of the place of birth.';
        var kundali = !error && K.compute(birth.ad, birth.minutes, birth.place);
        if (!error && !kundali) error = 'The sun does not rise there on that day, so ghadi and pala cannot be counted.';
        $('birth-error').textContent = error;
        if (kundali) render(birth, kundali);
    }

    // Shared with milan.js.
    window.KundaliUI = {
        readBirth: readBirth, fillMonths: fillMonths, formChanged: formChanged, section: section, table: table, signCards: signCards, readingBlock: readingBlock, glance: glance,
        names: function (graha) { return [K.GRAHA[graha].name, K.GRAHA[graha].nameNe]; }
    };

    // ---- Start ----

    UI.fillSelect($('birth-place'), PLACES.map(function (place) { return place[0]; }), 0);
    $('birth-place').add(new Option('Another place', 'other'));
    fillMonths('birth');
    showRashi();

    $('birth-form').addEventListener('input', function (event) {
        formChanged('birth', event);
        $('kundali').hidden = true; // it no longer matches the form
        $('birth-error').textContent = '';
        showRashi();
    });
    $('birth-form').addEventListener('submit', function (event) {
        event.preventDefault();
        generate();
    });
})();
