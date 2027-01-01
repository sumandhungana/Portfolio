/*
 * The written part of kundali milan. No DOM. Explains the eight koots, then looks beyond the Moon: four more nakshatra checks,
 * Mangal dosha with its relief, lagna, seventh house, Venus and Mars, and the periods of both people.
 * It never tells anyone whether to marry, and it does not predict illness, death or divorce.
 */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory;
    else root.MilanDeep = factory(root.NepaliCalendar, root.Kundali, root.KundaliReading, root.KundaliDeep);
})(typeof self !== 'undefined' ? self : this, function (C, K, Reading, Deep) {
    'use strict';

    var T = Reading.tools, ordinal = T.ordinal, list = T.list, capital = T.capital, MOON = 1, MARS = 2, JUPITER = 4, VENUS = 5, YEAR = 365.25 * 86400000;

    function from(a, b) { return (b - a + 12) % 12 + 1; }
    function among(x, items) { return items.indexOf(x) >= 0; }
    function name(i) { return T.planet({ graha: K.GRAHA[i] }); }

    // ---- The eight koots: full marks, some marks, none ----

    var KOOTS = {
        Varna: ['You look at work and duty in a way that fits together.', '', 'You may see work and status differently. Respect each other’s effort, whatever it earns.'],
        Vashya: ['There is natural pull between you, and you listen to each other.', 'The pull is there, but each of you likes to lead at times. Take turns.', 'Neither of you gives way easily. Agree beforehand on who decides what.'],
        Tara: ['Your birth stars are good for each other, a sign of well-being together.', 'One star supports the other, but not both ways. Look after the one who gives more.', 'The stars do not support each other. Keep healthy routines and do not let tiredness speak for you.'],
        Yoni: ['Physical closeness and affection come naturally.', 'Affection grows with time and gentleness. Say what you like and what you do not.', 'Your instincts differ. Patience, consent and honest talk matter more than the score.'],
        'Graha maitri': ['Your minds are friends. You can talk about anything, which carries a marriage further than most things.', 'You understand each other with some explaining. Ask before you assume.', 'You think in different ways. Listen to the end, then answer.'],
        Gana: ['You share the same temperament, so daily life feels easy.', 'Your temperaments differ a little. One is softer and the other more practical, and both are useful.', 'One of you is gentle and the other forceful. Agree on how to argue fairly.'],
        Bhakoot: ['Your Moon rashi are well placed for family life and shared growth.', '', 'Your Moon rashi are placed so that needs can clash, often about money or family. Plan both openly.'],
        Nadi: ['Your nadi differ, which tradition values most for health and children.', '', 'Your nadi are the same, which tradition does not favour. It is not a medical test. If the health of future children worries you, a doctor and a simple blood test, such as one for thalassemia, can tell you far more.']
    };
    var TALK = { Varna: 'whose career comes first, and when', Vashya: 'how you will make decisions', Tara: 'rest, health and daily routine', Yoni: 'affection and closeness', 'Graha maitri': 'how each of you likes to be listened to', Gana: 'how you behave when you are angry', Bhakoot: 'money, savings and the wider family', Nadi: 'children, and a health check before marriage' };

    function level(k) { return k[5] === k[6] ? 0 : k[5] <= k[6] / 4 ? 2 : 1; }
    /** One line for each koot. */
    function explain(koots) {
        return koots.map(function (k) { return { title: k[0], ne: k[1], note: k[5] + ' of ' + k[6], level: level(k), text: KOOTS[k[0]][level(k)] || KOOTS[k[0]][2] }; });
    }

    // ---- Nakshatra checks used mostly in South India ----

    // Body part of each nakshatra, Ashwini to Revati: foot, hip, navel, neck, head
    var RAJJU = '012343210012343210012343210'.split('').map(Number), PARTS = ['foot', 'hip', 'navel', 'neck', 'head'];
    var VEDHA = [[0, 17], [1, 16], [2, 15], [3, 14], [5, 21], [6, 20], [7, 19], [8, 18], [9, 26], [10, 25], [11, 24], [12, 23], [4, 13], [4, 22], [13, 22]];

    function stars(b, g) {
        var x = b.graha[MOON].nakshatra, y = g.graha[MOON].nakshatra, count = (y - x + 27) % 27 + 1, same = RAJJU[x] === RAJJU[y];
        var vedha = VEDHA.some(function (p) { return p[0] === x && p[1] === y || p[0] === y && p[1] === x; });
        return [
            ['Rajju', 'रज्जु', !same, same ? 'Both stars belong to the ' + PARTS[RAJJU[x]] + ' group. Tradition prefers different groups for a steady bond.' : 'The stars belong to different groups, ' + PARTS[RAJJU[x]] + ' and ' + PARTS[RAJJU[y]] + ', which is preferred.'],
            ['Vedha', 'वेध', !vedha, vedha ? 'The two stars are said to obstruct each other, so friction needs quick repair.' : 'The two stars do not obstruct each other.'],
            ['Mahendra', 'महेन्द्र', among(count, [4, 7, 10, 13, 16, 19, 22, 25]), among(count, [4, 7, 10, 13, 16, 19, 22, 25]) ? 'The count between the stars favours family and security.' : 'The count gives no extra support here. This one only adds, and never harms.'],
            ['Stree deergha', 'स्त्री दीर्घ', count > 13, count > 13 ? 'The groom’s star is far enough from the bride’s, which favours her well-being.' : 'The groom’s star is close to the bride’s. Make sure that the bride’s wishes get equal weight.']
        ];
    }

    // ---- Beyond the Moon ----

    /** How two rashi stand to each other: 2 easy, 1 good, -1 needs adjustment. */
    function apart(a, b) { var d = from(a, b); return among(d, [1, 5, 7, 9]) ? 2 : among(d, [3, 4, 10, 11]) ? 1 : -1; }

    function lagnas(b, g, B, G) {
        var x = b.lagna.rashi, y = g.lagna.rashi, d = from(x, y), way = apart(x, y), N = T.NATURE;
        var text = x === y ? 'Both of you have ' + C.RASHI[x] + ' lagna, so you meet life in the same way. You understand each other fast, and share the same blind spots.'
            : capital(B) + '’s lagna is ' + C.RASHI[x] + ' (' + N[x][1] + ') and ' + G + '’s is ' + C.RASHI[y] + ' (' + N[y][1] + '). ' + (d === 7 ? 'They face each other, which is the natural place of a partner. Each has what the other lacks.' : way === 2 ? 'They are in trine, so you move through life at a similar rhythm.' : way === 1 ? 'They cooperate well when you share tasks.' : 'They see little of each other, so habits that seem obvious to one may surprise the other.');
        return { way: way, text: text };
    }

    function warmth(b, g, B, G) {
        var out = [], good = 0, pair = function (v, m, V, M) {
            var way = apart(v.graha[VENUS].rashi, m.graha[MARS].rashi);
            if (way === 2) { good++; out.push(capital(V) + '’s Venus and ' + M + '’s Mars stand in easy view of each other, a classic sign of attraction.'); }
        };
        pair(b, g, B, G); pair(g, b, G, B);
        var v = apart(b.graha[VENUS].rashi, g.graha[VENUS].rashi);
        if (v > 0) good++;
        out.push(v === 2 ? 'Your Venus signs get along easily, so you enjoy the same kind of affection, comfort and fun.' : v === 1 ? 'Your Venus signs cooperate. Your tastes differ a little, and that keeps things interesting.' : 'Your Venus signs speak different languages of love. Tell each other what makes you feel cared for.');
        return { good: good, text: out };
    }

    /** Where one chart touches the marriage points of the other. */
    function links(a, b, A, B) {
        var seventh = (a.lagna.rashi + 6) % 12, lord = K.RASHI_LORD[seventh], out = [], deva = (a.lagna.navamsa + 6) % 12;
        if (b.lagna.rashi === seventh) out.push(capital(B) + '’s lagna falls in ' + A + '’s house of marriage.');
        if (b.graha[MOON].rashi === seventh) out.push(capital(B) + '’s Moon falls in ' + A + '’s house of marriage.');
        if (among(a.graha[lord].rashi, [b.lagna.rashi, b.graha[MOON].rashi])) out.push('The lord of ' + A + '’s house of marriage sits in ' + B + '’s ' + (a.graha[lord].rashi === b.lagna.rashi ? 'lagna' : 'Moon') + ' rashi.');
        if (among(deva, [b.lagna.rashi, b.graha[MOON].rashi])) out.push('The seventh rashi of ' + A + '’s navamsa is ' + B + '’s ' + (deva === b.lagna.rashi ? 'lagna' : 'Moon') + ' rashi.');
        return out;
    }

    function marriageHouse(k) { return Reading.read(k, k.birth, C.RASHI).areas.find(function (a) { return a.houses === 'house 7'; }); }

    var HOMES = { Strong: 'strong. Commitment comes naturally, and partnership tends to make life easier.', Balanced: 'balanced. A warm and lasting bond is likely, with honest talks along the way.', 'Needs care': 'sensitive. A slow, honest beginning works better than a quick one, and patience pays.' };

    // ---- Mangal dosha ----

    function mangal(b, g, B, G) {
        var x = Deep.mangal(b), y = Deep.mangal(g), one = function (m, who) { return m.ease.length ? 'For ' + who + ', ' + list(m.ease) + ', which many astrologers count as relief.' : ''; };
        var out = [], status;
        if (x.lagna && y.lagna) { status = 0; out.push('Both are manglik, which is traditionally taken to cancel the dosha. You both have fire, so agree on how to cool an argument.'); }
        else if (!x.lagna && !y.lagna) { status = 0; out.push(x.moon || y.moon ? 'Neither is manglik from the lagna. The mild form, counted only from the Moon, is usually not seen as a serious concern.' : 'Neither is manglik, so there is no Mangal dosha.'); }
        else {
            var m = x.lagna ? x : y, other = x.lagna ? y : x, who = x.lagna ? B : G;
            status = m.ease.length || other.moon ? .5 : 1;
            out.push('Only ' + who + ' is manglik from the lagna. ' + (status === 1 ? 'No common relief applies here, so tradition advises asking an astrologer. In daily life it means heat and impatience, not danger.' : 'There is relief, so it is usually considered mild.'));
            if (other.moon) out.push('The other chart has Mars in one of these places from the Moon, which partly balances it.');
            out.push(one(m, who));
        }
        return { status: status, text: out.filter(Boolean) };
    }

    // ---- Time ----

    function periodAt(k, now) { return k.dasha.find(function (p) { return p.start <= now && now < p.end; }); }

    /** Antardashas that favour marriage: of the seventh lord, a planet in the seventh, Venus or Jupiter. */
    function windows(k, now, until) {
        var lords = [K.RASHI_LORD[(k.lagna.rashi + 6) % 12], VENUS, JUPITER].concat(k.graha.map(function (g, i) { return g.house === 7 ? i : -1; })), out = [];
        k.dasha.forEach(function (p) { p.sub.forEach(function (s) { if (s.end > now && s.start < until && among(s.lord, lords)) out.push([Math.max(s.start, now), Math.min(s.end, until)]); }); });
        return out;
    }

    function timing(b, g, B, G, now) {
        var out = [], p = periodAt(b, now), q = periodAt(g, now), month = T.monthYear, change = false;
        if (p && q) {
            out.push(capital(B) + ' is in the ' + K.GRAHA[p.lord].key + ' mahadasha until ' + month(p.end) + ', and ' + G + ' is in the ' + K.GRAHA[q.lord].key + ' mahadasha until ' + month(q.end) + '. ' +
                (p.lord === q.lord ? 'You are living through the same kind of years, which helps you understand each other.' : 'One is a time to ' + T.ADVICE[p.lord] + ', and the other a time to ' + T.ADVICE[q.lord] + '. Make room for both.'));
            change = Math.abs(p.end - q.end) < YEAR / 2;
            out.push(change ? 'Both mahadashas end within six months of each other. Tradition calls this dasha sandhi (दशा सन्धि), when both lives change at once. Avoid other big changes around ' + month(Math.min(p.end, q.end)) + ', and keep some savings.' : 'Your mahadashas do not end at the same time, so one of you can stay steady while the other goes through a change.');
        }
        var s = Deep.sadeSati(b.graha[MOON].rashi, now).active, t = Deep.sadeSati(g.graha[MOON].rashi, now).active;
        out.push(s && t ? 'You are both in Sade Sati now. Shared duty can bring you closer, as long as neither carries it alone.' : s || t ? capital(s ? B : G) + ' is in Sade Sati now, and may be more tired or serious than usual. Support from the other means a lot.' : 'Neither of you is in Sade Sati now.');
        // Tradition aside, the law in Nepal sets the age of marriage at 20.
        var first = Math.max(now, b.birth + 20 * YEAR, g.birth + 20 * YEAR), until = now + 6 * YEAR, both = [];
        windows(b, first, until).forEach(function (x) { windows(g, first, until).forEach(function (y) { var a = Math.max(x[0], y[0]), z = Math.min(x[1], y[1]); if (z - a > YEAR / 12) both.push([a, z]); }); });
        both.sort(function (a, z) { return a[0] - z[0]; });
        if (first < until) out.push(both.length ? 'Periods that favour marriage in both charts at once: ' + list(both.slice(0, 3).map(function (w) { return month(w[0]) + ' to ' + month(w[1]); })) + '. The exact day is chosen from the panchanga with a priest.' : 'In the next six years, the periods that favour marriage do not fall together in the two charts. That is common, and a good day can still be chosen from the panchanga.');
        return { change: change, text: out };
    }

    // ---- All together ----

    /**
     * b, g: kundalis of bride and groom. koots: from Milan.ashtakoot. dosha: { nadi, bhakoot }, each 0 none, .5 cancelled, 1 active.
     * names: what to call the two people.
     */
    function read(b, g, koots, dosha, names, now) {
        var B = names[0] || 'the bride', G = names[1] || 'the groom', points = koots.reduce(function (s, k) { return s + k[5]; }, 0);
        var eight = explain(koots), lagna = lagnas(b, g, B, G), love = warmth(b, g, B, G), mars = mangal(b, g, B, G), time = timing(b, g, B, G, now), star = stars(b, g), touch = links(b, g, B, G).concat(links(g, b, G, B));
        var homes = [marriageHouse(b), marriageHouse(g)], maitri = koots[4][5];

        // Our own weighing of what astrologers usually look at. The guna count most, and a cancelled dosha counts for little.
        var weight = (points < 18 ? -2 : points < 25 ? .5 : 2) + (maitri >= 4 ? 1 : maitri < 1 ? -.5 : 0) - (dosha.nadi === 1 ? 1 : 0) - (dosha.bhakoot === 1 ? .5 : 0) - (mars.status === 1 ? 1 : 0) + (lagna.way === 2 ? 1 : lagna.way === 1 ? .5 : -.5) + Math.min(1, love.good * .5) + Math.min(1, touch.length * .5) - (star[0][2] ? 0 : .5) - (star[1][2] ? 0 : .5);
        homes.forEach(function (h) { weight += { Strong: .5, Balanced: 0, 'Needs care': -.5 }[h.level]; });
        var way = weight >= 2.5 ? 0 : weight <= -1 ? 2 : 1;

        var good = [], care = [], say = function (to, test, text) { if (test) to.push(text); };
        eight.slice().sort(function (x, y) { return koots[eight.indexOf(y)][6] - koots[eight.indexOf(x)][6]; }).forEach(function (k) { if (k.level === 0 && good.length < 3) good.push(k.title + ': ' + { Varna: 'shared outlook', Vashya: 'mutual influence', Tara: 'well-being', Yoni: 'closeness', 'Graha maitri': 'friendship of minds', Gana: 'same temperament', Bhakoot: 'family life', Nadi: 'different nadi' }[k.title]); });
        say(good, lagna.way === 2, 'Lagna in harmony'); say(good, love.good >= 2, 'Venus and Mars attract'); say(good, touch.length > 0, 'Charts linked through the house of marriage');
        say(care, dosha.nadi === 1, 'Nadi dosha'); say(care, dosha.nadi === .5, 'Nadi dosha, treated as cancelled'); say(care, dosha.bhakoot === 1, 'Bhakoot dosha'); say(care, dosha.bhakoot === .5, 'Bhakoot dosha, treated as cancelled'); say(care, mars.status > 0, 'Mangal dosha on one side' + (mars.status < 1 ? ', with relief' : ''));
        say(care, eight[5].level === 2, 'Different temperaments'); say(care, maitri < 1, 'Different ways of thinking'); say(care, lagna.way < 0, 'Different daily habits'); say(care, time.change, 'Both lives change at the same time');
        homes.forEach(function (h, i) { say(care, h.level === 'Needs care', capital([B, G][i]) + ' needs time before commitment'); });
        if (!good.length) good.push('No single factor stands out, so your own effort counts most');
        if (!care.length) care.push('Nothing serious stands out. Do not take each other for granted');

        var low = eight.filter(function (k) { return k.level === 2; }).sort(function (x, y) { return koots[eight.indexOf(y)][6] - koots[eight.indexOf(x)][6]; }), topics = low.slice(0, 3).map(function (k) { return TALK[k.title]; });
        ['money and savings', 'where you will live and with whom', 'work after marriage'].forEach(function (t) { if (topics.length < 3 && !(t[0] === 'm' && among(TALK.Bhakoot, topics))) topics.push(t); });

        var upaya = [];
        if (dosha.nadi) upaya.push('For nadi, tradition suggests the Mahamrityunjaya mantra and giving grain or clothes to people in need.');
        if (dosha.bhakoot) upaya.push('For bhakoot, pray together to Shiva and Parvati, and settle money matters openly.');
        if (mars.status) upaya.push('For Mangal, visit Hanuman or Ganesh on Tuesdays and give red lentils.');
        upaya.push((upaya.length ? 'Do these together if you both believe in them.' : 'No special remedy is called for. Many couples pray together to Shiva and Parvati, or to Lakshmi and Narayan.') + ' Be careful with anyone who frightens you into a costly ritual or stone.');

        return {
            points: points, weight: weight, way: way, good: good.slice(0, 5), care: care.slice(0, 5), koots: eight, stars: star, mangal: mars, lagna: lagna, love: love, links: touch, homes: homes, timing: time, upaya: upaya,
            homeText: homes.map(function (h, i) { return 'In the chart of ' + [B, G][i] + ', the house of marriage is ' + HOMES[h.level]; }),
            conclusion: [
                ['The charts support this match.', 'The match is workable, with some points that need care.', 'The charts ask for careful thought before you decide.'][way] + ' The score is ' + points + ' of 36, and the rest of the charts ' + (way === 0 ? 'mostly agree with each other.' : way === 1 ? 'show both help and friction.' : 'show more friction than ease.'),
                (points < 18 && way < 2 ? 'The guna are below the usual 18, but other parts of the charts make up for some of it. ' : points >= 25 && way > 0 ? 'The guna are good, but other parts of the charts ask for more care than the number suggests. ' : '') + 'Before you decide, talk about these three things: ' + topics.join('; ') + '.',
                'Kindness, honesty and respect do not show in a kundali, and they matter most. Nobody should be pushed into a marriage, or out of one, by a score.'
            ]
        };
    }

    return { read: read, explain: explain, stars: stars, apart: apart, RAJJU: RAJJU, VEDHA: VEDHA };
});
