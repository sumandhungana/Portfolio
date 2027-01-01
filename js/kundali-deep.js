/*
 * The advanced part of the kundali reading. No DOM. Yogas and doshas, the navamsa, the chara karakas, transits (gochar)
 * with Sade Sati, the coming antardashas and upaya. Rules are the common Parashari ones. Where schools differ, the
 * text says so, and nothing here predicts illness, death or divorce.
 */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory;
    else root.KundaliDeep = factory(root.Kundali, root.KundaliReading);
})(typeof self !== 'undefined' ? self : this, function (K, Reading) {
    'use strict';

    var T = Reading.tools, HOUSE = T.HOUSE, ADVICE = T.ADVICE, EXALTED = T.EXALTED, ordinal = T.ordinal, list = T.list, planet = T.planet, capital = T.capital, lordOf = T.lordOf;
    var DAY = 86400000, KENDRA = [1, 4, 7, 10], HARD = [6, 8, 12];
    var SUN = 0, MOON = 1, MARS = 2, MERCURY = 3, JUPITER = 4, VENUS = 5, SATURN = 6, RAHU = 7;

    function among(x, items) { return items.indexOf(x) >= 0; }
    function from(a, b) { return (b - a + 12) % 12 + 1; } // place of rashi b counted from rashi a, 1 to 12
    function name(i) { return planet({ graha: K.GRAHA[i] }); }

    /** 2 exalted, 1 own rashi, 0 ordinary, -1 debilitated. Rahu and Ketu are always 0, as schools differ. */
    function dignity(i, rashi) { return i > 6 ? 0 : rashi === EXALTED[i] ? 2 : rashi === (EXALTED[i] + 6) % 12 ? -1 : K.RASHI_LORD[rashi] === i ? 1 : 0; }

    /** Hidden by the Sun's light (asta), by the usual distances in degrees. */
    function combust(k, i) {
        if (i < 1 || i > 6) return false;
        var gap = Math.abs(k.graha[i].lon - k.graha[SUN].lon), back = k.graha[i].retrograde;
        return Math.min(gap, 360 - gap) < [0, 12, 17, back ? 12 : 14, 11, back ? 8 : 10, 15][i];
    }

    function houseLord(k, house) { return K.RASHI_LORD[(k.lagna.rashi + house - 1) % 12]; }

    // ---- Yogas ----

    var MAHAPURUSHA = {
        2: ['Ruchaka yoga', 'रुचक योग', 'It gives courage, physical drive and the ability to lead under pressure.'], 3: ['Bhadra yoga', 'भद्र योग', 'It gives a clever mind, good speech and success through learning or trade.'],
        4: ['Hamsa yoga', 'हंस योग', 'It gives wisdom, good character and the respect of others.'], 5: ['Malavya yoga', 'मालव्य योग', 'It gives charm, comfort, artistic taste and warm relationships.'], 6: ['Shasha yoga', 'शश योग', 'It gives discipline, authority and success that is built slowly and lasts.']
    };

    function yogas(k, rashiNames) {
        var out = [], g = k.graha, moon = g[MOON].rashi, add = function (title, ne, text) { out.push({ title: title, ne: ne, text: text }); };
        var where = function (i) { return 'the ' + ordinal(g[i].house) + ' house'; }, fromMoon = function (i) { return from(moon, g[i].rashi); };

        [MARS, MERCURY, JUPITER, VENUS, SATURN].forEach(function (i) {
            var d = dignity(i, g[i].rashi), m = MAHAPURUSHA[i];
            if (d > 0 && among(g[i].house, KENDRA)) add(m[0], m[1], capital(name(i)) + ' is ' + (d === 2 ? 'exalted' : 'in its own rashi') + ' in ' + where(i) + ', an angle of the chart. This is one of the five Mahapurusha yogas. ' + m[2] + (combust(k, i) ? ' It is close to the Sun, which softens the effect.' : ''));
        });

        var raja = [];
        for (var i = 0; i < 7; i++) for (var j = 0; j < i; j++) if (g[i].house === g[j].house && T.rajaYoga(g[j], g[i])) raja.push([j, i]);
        raja.forEach(function (p) { add('Raja yoga', 'राजयोग', capital(name(p[0])) + ' (' + lordOf(g[p[0]].rules) + ') and ' + name(p[1]) + ' (' + lordOf(g[p[1]].rules) + ') sit together in ' + where(p[0]) + '. The lords of an angle and a trine join, which supports rise and respect, mostly in the periods of these two.'); });

        if (among(fromMoon(JUPITER), KENDRA)) add('Gajakesari yoga', 'गजकेसरी योग', 'Jupiter is in the ' + ordinal(fromMoon(JUPITER)) + ' place from the Moon. It gives good judgement, a good name and help from wise people.' + (dignity(JUPITER, g[JUPITER].rashi) < 0 || combust(k, JUPITER) ? ' Jupiter is not at full strength here, so it grows with age and study.' : ''));
        if (g[SUN].rashi === g[MERCURY].rashi) add('Budhaditya yoga', 'बुधादित्य योग', 'The Sun and Mercury share ' + where(SUN) + '. It gives a clear, capable mind. Mercury never strays far from the Sun, so many people have this yoga' + (combust(k, MERCURY) ? ', and yours is very near the Sun, which makes it milder.' : ', but yours stands clear of the Sun, which makes it stronger.'));
        if (g[MOON].rashi === g[MARS].rashi || fromMoon(MARS) === 7) add('Chandra Mangala yoga', 'चन्द्र मङ्गल योग', 'The Moon and Mars are ' + (g[MOON].rashi === g[MARS].rashi ? 'together' : 'opposite each other') + '. It gives drive and a talent for earning through your own effort. Keep an eye on temper.');

        var wealth = {};
        [2, 11].forEach(function (a) { [1, 5, 9].forEach(function (b) {
            var x = houseLord(k, a), y = houseLord(k, b), key = Math.min(x, y) + '-' + Math.max(x, y);
            if (x !== y && g[x].house === g[y].house && !wealth[key]) { wealth[key] = true; add('Dhana yoga', 'धन योग', capital(name(x)) + ', your ' + ordinal(a) + ' lord, joins ' + name(y) + ', your ' + ordinal(b) + ' lord, in ' + where(x) + '. The houses of income and fortune work together, which favours savings and steady gains.'); }
        }); });

        for (i = 0; i < 7; i++) for (j = 0; j < i; j++) {
            if (i === j || K.RASHI_LORD[g[i].rashi] !== j || K.RASHI_LORD[g[j].rashi] !== i) continue;
            var a = g[j].house, b = g[i].house, hard = among(a, HARD) || among(b, HARD);
            add('Parivartana yoga', 'परिवर्तन योग', capital(name(j)) + ' and ' + name(i) + ' sit in each other’s rashi, so the ' + ordinal(a) + ' house (' + HOUSE[a - 1] + ') and the ' + ordinal(b) + ' house (' + HOUSE[b - 1] + ') are tied together. ' + (hard ? 'One of them is a demanding house, so gains come after effort and adjustment.' : among(3, [a, b]) ? 'The result rises and falls with your own initiative.' : 'Each helps the other, which is a fortunate exchange.'));
        }

        HARD.forEach(function (h, n) {
            var lord = houseLord(k, h);
            if (among(g[lord].house, HARD)) add(['Harsha', 'Sarala', 'Vimala'][n] + ' yoga', ['हर्ष योग', 'सरल योग', 'विमल योग'][n], capital(name(lord)) + ', lord of the ' + ordinal(h) + ', sits in ' + where(lord) + '. This is a Vipareeta raja yoga: difficulty works in your favour in the end. ' + ['You outlast rivals and recover well.', 'You stay calm in a crisis and learn from it.', 'You can live simply, spend wisely and keep your independence.'][n]);
        });

        for (i = 0; i < 7; i++) {
            if (dignity(i, g[i].rashi) >= 0) continue;
            var host = K.RASHI_LORD[g[i].rashi], guest = EXALTED.indexOf(g[i].rashi), why = '';
            var angle = function (x) { return among(g[x].house, KENDRA) || among(from(moon, g[x].rashi), KENDRA); };
            if (angle(host)) why = name(host) + ', the lord of its rashi, is in an angle from the lagna or the Moon';
            else if (guest >= 0 && guest !== i && angle(guest)) why = name(guest) + ', which is exalted in that rashi, is in an angle from the lagna or the Moon';
            else if (g[i].navamsa === EXALTED[i]) why = 'it is exalted in the navamsa';
            if (why) add('Neecha bhanga', 'नीच भङ्ग', capital(name(i)) + ' is debilitated in ' + rashiNames[g[i].rashi] + ', but ' + why + '. The weakness is cancelled, and what starts as a struggle can become a real strength.');
        }

        var helpers = [MERCURY, JUPITER, VENUS].filter(function (x) { return g[x].house === 10 || fromMoon(x) === 10; });
        if (helpers.length) add('Amala yoga', 'अमला योग', capital(list(helpers.map(name))) + (helpers.length > 1 ? ' are' : ' is') + ' in the tenth place from the lagna or the Moon. It favours clean work and a good reputation.');

        var beside = function (place) { return [MARS, MERCURY, JUPITER, VENUS, SATURN].filter(function (x) { return fromMoon(x) === place; }); }, after = beside(2), before = beside(12);
        if (after.length && before.length) add('Durudhara yoga', 'दुरुधरा योग', 'There are planets on both sides of your Moon. Support, means and company are usually within reach.');
        else if (after.length) add('Sunapha yoga', 'सुनफा योग', capital(list(after.map(name))) + (after.length > 1 ? ' follow' : ' follows') + ' your Moon in the next rashi. It favours what you earn and build yourself.');
        else if (before.length) add('Anapha yoga', 'अनफा योग', capital(list(before.map(name))) + (before.length > 1 ? ' stand' : ' stands') + ' in the rashi before your Moon. It favours good manners, comfort and a settled mind.');

        var steady = g.filter(function (x, n) { return n < 7 && x.rashi === x.navamsa; }).map(planet);
        if (k.lagna.rashi === k.lagna.navamsa) steady.unshift('the lagna');
        if (steady.length) add('Vargottama', 'वर्गोत्तम', capital(list(steady)) + (steady.length > 1 ? ' fall' : ' falls') + ' in the same rashi in the birth chart and the navamsa. That gives extra strength and consistency.');
        return out;
    }

    // ---- Doshas ----

    /** Mars in the 1st, 4th, 7th, 8th or 12th from the lagna or the Moon, and what eases it. */
    function mangal(k) {
        var mars = k.graha[MARS], places = [1, 4, 7, 8, 12], fromMoon = from(k.graha[MOON].rashi, mars.rashi), toMars = from(k.graha[JUPITER].rashi, mars.rashi), ease = [];
        if (dignity(MARS, mars.rashi) > 0) ease.push('Mars is strong in its rashi');
        if (among(toMars, [1, 5, 7, 9])) ease.push('Jupiter ' + (toMars === 1 ? 'sits with' : 'looks at') + ' Mars');
        return { lagna: among(mars.house, places), moon: among(fromMoon, places), lagnaHouse: mars.house, moonHouse: fromMoon, ease: ease };
    }

    function doshas(k, rashiNames) {
        var out = [], g = k.graha, moon = g[MOON].rashi, add = function (title, ne, text) { out.push({ title: title, ne: ne, text: text }); };
        var mars = mangal(k), byLagna = mars.lagna, byMoon = mars.moon, ease = mars.ease;
        if (byLagna || byMoon) {
            add('Mangal dosha', 'मङ्गल दोष', 'Mars is in ' + (byLagna ? 'the ' + ordinal(g[MARS].house) + ' house from the lagna' : '') + (byLagna && byMoon ? ' and ' : '') + (byMoon ? 'the ' + ordinal(from(moon, g[MARS].rashi)) + ' place from the Moon' : '') + '. It brings heat into close relationships, so patience and plain speaking matter. ' +
                (ease.length ? capital(list(ease)) + ', which many astrologers count as relief. ' : byLagna ? '' : 'Counted only from the Moon, it is considered mild. ') + 'It is very common and is judged together with the partner’s chart, which you can do under Milan.');
        }
        var half = g.slice(0, 7).map(function (x) { return (x.lon - g[RAHU].lon + 360) % 360 < 180; });
        if (half.every(function (x) { return x === half[0]; })) add('Kaal Sarpa', 'काल सर्प', 'All seven planets lie on one side of the line between Rahu and Ketu. Life can move in strong phases, with effort first and results later. The old texts do not describe this yoga, and many astrologers give it little weight, so there is no need to fear it or to pay for costly rituals.');
        var lonely = [MARS, MERCURY, JUPITER, VENUS, SATURN].every(function (x) { return !among(from(moon, g[x].rashi), [1, 2, 12]); });
        if (lonely) {
            var eased = [MARS, MERCURY, JUPITER, VENUS, SATURN].some(function (x) { return among(g[x].house, KENDRA) || among(from(moon, g[x].rashi), KENDRA); });
            add('Kemadruma', 'केमद्रुम', 'No planet stands with your Moon or on either side of it, so you may feel alone with your thoughts at times. ' + (eased ? 'A planet in an angle cancels it in your chart, so treat this as a love of independence.' : 'Good company and a steady routine are your remedy.'));
        }
        var near = [MOON, MARS, MERCURY, JUPITER, VENUS, SATURN].filter(function (i) { return combust(k, i); });
        if (near.length) add('Asta', 'अस्त', capital(list(near.map(name))) + (near.length > 1 ? ' are' : ' is') + ' very close to the Sun. ' + capital(list(near.map(function (i) { return ['', 'your feelings', 'your drive', 'your words', 'your faith in yourself', 'your wishes in love', 'your need for rest'][i]; }))) + ' can be overshadowed by duty or pride, so give ' + (near.length > 1 ? 'them' : 'this') + ' room on purpose.');
        return out;
    }

    // ---- Navamsa ----

    function navamsa(k, rashiNames) {
        var N = T.NATURE, D = k.lagna.navamsa, seventh = (D + 6) % 12, lord = houseLord(k, 7), venus = k.graha[VENUS], tell = function (i, rashi) {
            return { 2: 'exalted there, so it delivers more than the birth chart alone suggests', 1: 'in its own rashi there, so it is dependable', 0: 'neither strong nor weak there, so the outcome rests on what you both put in', '-1': 'debilitated there, so this part of life asks for patience and realistic hopes' }[dignity(i, rashi)];
        };
        var out = ['The navamsa is the ninth division of the chart. It is read for marriage and for how you mature, especially after the early thirties. Your navamsa lagna is ' + rashiNames[D] + ', so with time you become more ' + N[D][1] + ': ' + N[D][0] + '.',
            'The seventh rashi of the navamsa is ' + rashiNames[seventh] + '. You are likely to be happiest with a partner who is ' + N[seventh][0] + '.',
            capital(name(lord)) + ', the lord of your seventh house, falls in ' + rashiNames[k.graha[lord].navamsa] + ' in the navamsa. It is ' + tell(lord, k.graha[lord].navamsa) + '.'];
        if (lord !== VENUS) out.push('Venus, the planet of love, falls in ' + rashiNames[venus.navamsa] + '. It is ' + tell(VENUS, venus.navamsa) + '.');
        out.push('The navamsa lagna changes about every 13 minutes, so this part needs an exact time of birth.');
        return out;
    }

    // ---- Chara karakas (Jaimini): planets in order of their degrees ----

    var SOUL = ['to lead with humility and find your own authority', 'to care for others and keep your heart calm', 'to use courage without anger', 'to speak truthfully and learn without end', 'to become wise and share what you know', 'to love without clinging and to value beauty', 'to carry duty patiently and serve those who have less'];
    var PARTNER = ['confident, proud and protective', 'caring, sensitive and close to family', 'energetic, direct and brave', 'youthful, talkative and clever', 'wise, principled and generous', 'charming, affectionate and artistic', 'mature, hard-working and loyal'];
    var FIELDS = ['government, administration, medicine or leading a team', 'care work, hospitality, food, public relations or anything that serves the public', 'engineering, the forces, police, sport, surgery or property', 'business, writing, teaching, software, accounts or media', 'teaching, law, finance, advising or religious work', 'art, design, fashion, entertainment, hotels or luxury goods', 'industry, construction, farming, law, research or long-term public service', 'technology, foreign companies, aviation, film or research', 'research, healing, languages, software or spiritual work'];

    function karakas(k) {
        var order = [0, 1, 2, 3, 4, 5, 6].sort(function (a, b) { return k.graha[b].degrees - k.graha[a].degrees; });
        return { soul: order[0], work: order[1], partner: order[6] };
    }

    function calling(k) {
        var c = karakas(k), tenth = houseLord(k, 10), here = k.graha.map(function (g, i) { return g.house === 10 ? i : -1; }).filter(function (i) { return i >= 0; });
        var sources = here.concat(tenth, c.work).filter(function (x, n, all) { return all.indexOf(x) === n; }), both = tenth === c.work || among(c.work, here);
        return [
            { title: 'Your deeper aim', ne: 'आत्मकारक', text: [capital(name(c.soul)) + ' has the highest degree in your chart, which makes it your atmakaraka, the planet of the soul in the Jaimini system. Your lesson in this life is ' + SOUL[c.soul] + '.'] },
            { title: 'Work that suits you', ne: 'अमात्यकारक', text: [
                (here.length ? capital(list(here.map(name))) + (here.length > 1 ? ' stand' : ' stands') + ' in your tenth house. ' : 'Your tenth house is empty, so its lord speaks for it. That is normal and not a weakness. ') + 'The tenth lord is ' + name(tenth) + ', and your amatyakaraka, the planet of career, is ' + name(c.work) + '.' + (both ? ' They point the same way, which makes the advice below more certain.' : ''),
                sources.slice(0, 3).map(function (i) { return capital(name(i)) + ' favours ' + FIELDS[i] + '.'; }).join(' ') + (sources.length > 1 ? ' Look for work where these meet.' : '')] },
            { title: 'The partner who suits you', ne: 'दारकारक', text: [capital(name(c.partner)) + ' has the lowest degree, which makes it your darakaraka, the planet of the partner. It points to someone ' + PARTNER[c.partner] + '.'] }
        ];
    }

    // ---- Transits ----

    // Counted from the Moon, 1 to 12
    var JUPITER_IN = ['New beginnings are forming, but results take time. Take care of your energy.', 'A good time for money, family and kind words.', 'Effort brings less than you hope. Keep learning and do not force a change.', 'Home and peace of mind need attention. Avoid big promises.', 'One of the best places. Learning, children, love and creativity are favoured.', 'Work is heavy and people disagree. Keep to a routine.', 'Partnership, marriage and travel are favoured.', 'Progress is slow. Save, rest and finish old matters.', 'Luck, teachers and travel support you. A very good time to study or begin something.', 'Work asks for care. Do not leave a position in a hurry.', 'Gains, friends and fulfilled wishes. Use this time well.', 'Spending rises, often for good causes. Good for faith, travel and rest.'];
    var SATURN_IN = ['Responsibility is at its heaviest, and you grow up in some important way. Keep life simple.', 'Money and family speech need care. What you learn now stays with you.', 'One of its best places. Courage and steady effort bring results.', 'Home or work may feel restless. Protect your sleep and do not rush a move.', 'Plans, children or studies ask for patience. Do not speculate.', 'One of its best places. You get past rivals and old debts.', 'Relationships are tested for honesty. Talk, and share the load.', 'Delays and hidden worries. Avoid risk and ask for help early.', 'Beliefs and luck are tested. Work at it, and do not wait for fortune.', 'Duties at work increase. Steady effort is noticed later.', 'One of its best places. Long effort turns into gains.', 'Expenses and endings. Clear out what is finished and rest.'];

    var monthYear = T.monthYear;
    function rashiAt(i, ts) { return Math.floor(K.longitude(i, ts) / 30); }

    /** When a graha next changes rashi, to within a day. */
    function leaves(i, ts) {
        var now = rashiAt(i, ts), a = ts, b = ts;
        do { a = b; b += 6 * DAY; } while (rashiAt(i, b) === now && b < ts + 1200 * DAY);
        while (b - a > DAY) { var m = (a + b) / 2; if (rashiAt(i, m) === now) a = m; else b = m; }
        return b;
    }

    /** Sade Sati, Saturn in the 12th, 1st or 2nd rashi from the Moon: now, or the next one. Short retrograde exits are bridged. */
    function sadeSati(moon, now) {
        var step = 10 * DAY, inside = function (ts) { return among(from(moon, rashiAt(SATURN, ts)), [12, 1, 2]); };
        var lasting = function (ts, want) { for (var d = 0; d <= 300; d += 30) if (inside(ts + d * DAY) !== want) return false; return true; };
        var active = !lasting(now, false) && !lasting(now - 300 * DAY, false), t = now, start = null;
        if (!active) { while (!inside(t) && t < now + 31 * 365 * DAY) t += step; start = t; t += step; }
        while (!lasting(t, false) && t < now + 42 * 365 * DAY) t += step;
        return { active: active, start: start, end: t };
    }

    function transits(k, now, rashiNames) {
        var moon = k.graha[MOON].rashi, lagna = k.lagna.rashi, S = rashiAt(SATURN, now), J = rashiAt(JUPITER, now), R = rashiAt(RAHU, now), sati = sadeSati(moon, now), place = from(moon, S), out = [];
        out.push({ title: 'Sade Sati', ne: 'साढेसाती', text: sati.active ? ['You are in Sade Sati, the seven and a half years when Saturn passes your Moon. ' + ({ 12: 'This is the first part, when old things come to an end.', 1: 'This is the middle part, the most demanding and the most instructive.', 2: 'This is the last part, when things settle and you see what you have learned.' }[place] || 'Saturn has stepped out of it for a short while and will return.') + ' It ends around ' + monthYear(sati.end) + '.', 'It has a worse name than it deserves. Many people build their career, marry or buy a home in these years. It rewards honesty, patience and regular habits.']
            : ['You are not in Sade Sati now. The next one begins around ' + monthYear(sati.start) + ' and ends around ' + monthYear(sati.end) + '.'] });
        out.push({ title: 'Saturn now', ne: 'शनि गोचर', text: ['Saturn is in ' + rashiNames[S] + ', the ' + ordinal(place) + ' place from your Moon and your ' + ordinal(from(lagna, S)) + ' house, until about ' + monthYear(leaves(SATURN, now)) + '. ' + SATURN_IN[place - 1] + (among(place, [4, 8]) ? ' This is called dhaiya (ढैया), a shorter test of about two and a half years.' : '')] });
        out.push({ title: 'Jupiter now', ne: 'गुरु गोचर', text: ['Jupiter is in ' + rashiNames[J] + ', the ' + ordinal(from(moon, J)) + ' place from your Moon and your ' + ordinal(from(lagna, J)) + ' house, until about ' + monthYear(leaves(JUPITER, now)) + '. ' + JUPITER_IN[from(moon, J) - 1]] });
        out.push({ title: 'Rahu and Ketu now', ne: 'राहु केतु गोचर', text: ['Rahu is passing through your ' + ordinal(from(lagna, R)) + ' house and Ketu through your ' + ordinal(from(lagna, (R + 6) % 12)) + ', until about ' + monthYear(leaves(RAHU, now)) + '. You want more from ' + HOUSE[from(lagna, R) - 1] + ', and need less from ' + HOUSE[from(lagna, (R + 6) % 12) - 1] + '.'] });
        return out;
    }

    // ---- The coming antardashas ----

    /** The running antardasha and the ones after it, with what each is good for. */
    function timeline(k, now) {
        var rows = [];
        k.dasha.forEach(function (p) {
            p.sub.forEach(function (s) {
                if (s.end <= now || rows.length >= 7) return;
                var a = k.graha[p.lord], b = k.graha[s.lord], place = from(a.rashi, b.rashi);
                var tone = p.lord === s.lord ? 'Its theme is at full strength' : among(place, HARD) ? 'Needs adjustment' : among(place, [1, 4, 5, 7, 9, 10, 11]) ? 'Flows well' : 'Grows with effort';
                rows.push({ major: p.lord, minor: s.lord, start: s.start, end: s.end, now: s.start <= now, tone: tone, text: 'Focus on ' + HOUSE[b.house - 1] + '. A time to ' + ADVICE[s.lord] + '.' });
            });
        });
        return rows;
    }

    // ---- Upaya ----

    var UPAYA = [['Sunday', 'offer water to the rising sun and respect your father and elders'], ['Monday', 'offer milk or white flowers to Shiva and care for your mother'], ['Tuesday', 'visit Hanuman or Ganesh, give red lentils and use your strength for someone weaker'], ['Wednesday', 'feed green grass to a cow, give green mung and help a child study'],
        ['Thursday', 'give chana dal or turmeric and thank a teacher'], ['Friday', 'offer white flowers to Lakshmi, and be generous to the women in your family'], ['Saturday', 'light a sesame oil lamp and help a worker, an old person or someone in need'], ['Saturday', 'give black sesame or a blanket, and keep away from shortcuts and intoxicants'], ['Tuesday', 'pray to Ganesh, feed a street dog and spend some time in silence']];

    /** What to do for which graha: the lagna lord, the lord of the period, and any that is debilitated. */
    function upaya(k, now) {
        var lagna = houseLord(k, 1), period = k.dasha.find(function (p) { return p.start <= now && now < p.end; }), reasons = {};
        var add = function (i, why) { (reasons[i] = reasons[i] || []).push(why); };
        add(lagna, 'your lagna lord');
        if (period) add(period.lord, 'the lord of your present mahadasha');
        for (var i = 0; i < 7; i++) if (dignity(i, k.graha[i].rashi) < 0) add(i, 'debilitated in your chart');
        return Object.keys(reasons).map(Number).sort(function (a, b) { return (b === lagna) - (a === lagna) || (period && (b === period.lord) - (a === period.lord)) || a - b; }).map(function (n) {
            return { graha: n, text: capital(name(n)) + ' is ' + list(reasons[n]) + '. Its day is ' + UPAYA[n][0] + '. Tradition suggests that you ' + UPAYA[n][1] + '.' };
        });
    }

    /** kundali: result of Kundali.compute, now: timestamp, rashiNames: Mesh to Meen. */
    function read(k, now, rashiNames) {
        var edge = k.lagna.degrees < 1 || k.lagna.degrees > 29;
        return {
            caution: edge ? 'Your lagna is within one degree of the next rashi. A few minutes’ error in the time of birth would change the houses, so check the time if you can.' : '',
            yogas: yogas(k, rashiNames), doshas: doshas(k, rashiNames), navamsa: navamsa(k, rashiNames), calling: calling(k),
            transits: transits(k, now, rashiNames), timeline: timeline(k, now), upaya: upaya(k, now)
        };
    }

    return { read: read, yogas: yogas, doshas: doshas, mangal: mangal, combust: combust, karakas: karakas, sadeSati: sadeSati, leaves: leaves };
});
