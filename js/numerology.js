/*
 * Numerology: Mulank (birth day), Bhagyank (whole birth date), Namank (name), the Lo Shu grid, life phases,
 * personal year and months, and a tarot birth card. Compound name numbers follow Cheiro, in milder words.
 * Numbers use the English date, as is usual in South Asia, and belong to the nine graha.
 */
(function () {
    'use strict';

    var C = window.NepaliCalendar, K = window.Kundali, UI = window.PatroUI, el = UI.el;
    var $ = function (id) { return document.getElementById(id); };

    // Chaldean letter values. No letter is worth 9.
    var LETTERS = { a: 1, i: 1, j: 1, q: 1, y: 1, b: 2, k: 2, r: 2, c: 3, g: 3, l: 3, s: 3, d: 4, m: 4, t: 4, e: 5, h: 5, n: 5, x: 5, u: 6, v: 6, w: 6, o: 7, z: 7, f: 8, p: 8 };

    // graha (index in kundali.js), short trait, nature, life path, the impression a name makes, gift, care, day, colour, this year
    var NUMBERS = [null,
        { graha: 0, trait: 'a leader', nature: 'You like to go first and do things your own way. You are confident, warm and proud, and you dislike being told what to do.', path: 'Your path is to lead and to begin things. Life keeps asking you to decide for yourself instead of waiting for permission.', name: 'Your name sounds strong and independent. People expect you to take charge.', gift: 'Courage to begin', care: 'Pride, and not asking for help', day: 'Sunday', colour: 'gold and orange', year: 'A year to begin. Start the thing you have been planning, because it sets the tone for the next nine years.' },
        { graha: 1, trait: 'a peacemaker', nature: 'You are gentle, imaginative and good with people. You notice moods quickly and feel things deeply.', path: 'Your path is to bring people together. You do best with a partner, a team or a cause, not alone.', name: 'Your name sounds soft and friendly. People find you easy to talk to.', gift: 'Understanding people', care: 'Changing moods, and doubting yourself', day: 'Monday', colour: 'white and cream', year: 'A year for patience and partnership. Let things grow, and look after the people close to you.' },
        { graha: 4, trait: 'a teacher', nature: 'You are hopeful, ambitious and like to learn. You speak well and want your work to mean something.', path: 'Your path is to learn, teach and express yourself. Knowledge and good advice open doors for you.', name: 'Your name sounds cheerful and wise. People ask for your opinion.', gift: 'Optimism and good advice', care: 'Taking on too much, and giving orders', day: 'Thursday', colour: 'yellow', year: 'A year to be seen and heard. Create, study, travel and meet people, but finish what you start.' },
        { graha: 7, trait: 'a builder who breaks the rules', nature: 'You think differently from others. You are practical and hard-working, and you question what everyone else accepts.', path: 'Your path is to build something solid in your own unusual way. Sudden changes teach you more than they harm you.', name: 'Your name sounds serious and original. People may need time to understand you.', gift: 'Hard work and fresh ideas', care: 'Stubbornness, and feeling misunderstood', day: 'Saturday', colour: 'grey and blue', year: 'A year of work and order. Build habits, savings and foundations. It pays you back next year.' },
        { graha: 3, trait: 'a quick mind', nature: 'You are quick, curious and good with words and numbers. You love change and get bored easily.', path: 'Your path is movement: travel, trade, communication and trying new things. Freedom matters to you more than comfort.', name: 'Your name sounds lively and clever. People expect fun and fast answers.', gift: 'Adapting to anything', care: 'Restlessness, and leaving things half done', day: 'Wednesday', colour: 'green', year: 'A year of change. Expect movement, travel or a new role. Stay flexible, and think before you spend.' },
        { graha: 5, trait: 'a caring heart', nature: 'You love beauty, comfort and harmony. You are loyal and caring, and people like to be near you.', path: 'Your path is love, home and beauty. You make places and people better, and responsibility finds you.', name: 'Your name sounds warm and attractive. People trust you quickly.', gift: 'Love and good taste', care: 'Pleasing everyone, and spending on comfort', day: 'Friday', colour: 'white and pink', year: 'A year for home, love and family. Put your relationships in order and make your home comfortable.' },
        { graha: 8, trait: 'a seeker', nature: 'You are quiet, deep and intuitive. You need time alone and want to know the reason behind things.', path: 'Your path is to look beneath the surface. Study, research and spiritual practice suit you better than chasing money.', name: 'Your name sounds calm and a little mysterious. People sense there is more to you.', gift: 'Insight', care: 'Pulling away, and thinking too much', day: 'Tuesday', colour: 'light green and soft brown', year: 'A year to slow down. Study, rest and look inward. Do not force results.' },
        { graha: 6, trait: 'a steady worker', nature: 'You are serious, patient and responsible. Success may come late, but you keep what you earn.', path: 'Your path is discipline and fairness. You are given heavy tasks because you can carry them, and time is on your side.', name: 'Your name sounds solid and powerful. People take you seriously.', gift: 'Patience and staying power', care: 'Carrying everything alone, and losing hope too soon', day: 'Saturday', colour: 'dark blue and black', year: 'A year of results. Honest effort brings money or position, and shortcuts cost you. Be fair.' },
        { graha: 2, trait: 'a fighter', nature: 'You are brave, energetic and generous. You act fast and stand up for other people.', path: 'Your path is courage used for others. You finish what frightened everyone else.', name: 'Your name sounds bold. People expect energy and honesty from you.', gift: 'Courage and generosity', care: 'Anger, and rushing', day: 'Tuesday', colour: 'red', year: 'A year to finish. Clear out what is done, forgive, and make space for a new beginning.' }];

    // What each day of the month adds to its Mulank
    var DAYS = [null,
        'Born on the 1st, you have the purest form of this number. You are original and do best when you are in charge.', 'Born on the 2nd, you are tactful and sensitive. You achieve more by asking than by pushing.', 'Born on the 3rd, you express yourself easily. Words, humour or art come naturally.',
        'Born on the 4th, you are orderly and dependable, with views of your own.', 'Born on the 5th, you learn by trying. Variety keeps you well.', 'Born on the 6th, family and beauty come first for you.', 'Born on the 7th, you trust what you have thought through alone.', 'Born on the 8th, you have a head for business and a strong sense of duty.', 'Born on the 9th, you have a wide heart and little patience for unfairness.',
        'Born on the 10th, you can begin again as often as you need to. Setbacks do not keep you down.', 'Born on the 11th, you inspire others and have sharp intuition. Your nerves need calm.', 'Born on the 12th, you charm people and can explain anything. Do not let others use your good nature.', 'Born on the 13th, you turn hard work into lasting results. The number has an unlucky name that it does not deserve.',
        'Born on the 14th, you adapt fast and take chances. Moderation is your safety belt.', 'Born on the 15th, you attract people and help without being asked.', 'Born on the 16th, you look for deeper reasons. Plans may need rebuilding, and you build them better.', 'Born on the 17th, you aim high and manage well. Hope carries you through slow times.', 'Born on the 18th, you work with great energy. Choose your battles and your temper will serve you.',
        'Born on the 19th, you are determined and self-made. Let people help you.', 'Born on the 20th, you feel what others need. Decisions are easier when you stop pleasing everyone.', 'Born on the 21st, you are sociable and creative, and effort brings you recognition.', 'Born on the 22nd, you can build something large and useful. Start with solid ground.', 'Born on the 23rd, you connect people and ideas quickly, and help often arrives when you need it.',
        'Born on the 24th, love, home and steady income matter to you, and they support each other.', 'Born on the 25th, you learn from experience and observe closely.', 'Born on the 26th, you are good at organising. Choose partners with care.', 'Born on the 27th, you lead with ideas and compassion. Trust your own judgement.', 'Born on the 28th, you lead through cooperation. Plan for the future, as you tend to give a lot away.',
        'Born on the 29th, you feel deeply and see far. Steady friends keep you grounded.', 'Born on the 30th, your mind is lively and you express yourself well. Finish one project before the next.', 'Born on the 31st, you are practical and self-reliant. Make room for company.'];

    // For each number: love, work, when it is missing from the Lo Shu grid, when it is there twice or more, a phase of life, a month
    var MORE = [null,
        ['You are loyal and protective, and you need respect as much as affection. Let the other person lead sometimes.', 'leadership, government, your own business, management or design', 'Speaking up for yourself takes practice. Say what you want in one plain sentence.', 'You have strong opinions and say them. Listen as well as you speak.', 'learning to stand on your own feet', 'Start something.'],
        ['You love deeply and notice small things. Say what hurts you instead of waiting for it to be guessed.', 'counselling, nursing, teaching, diplomacy, food or the arts', 'Patience with other people’s feelings is your lesson. Ask before you assume.', 'You are very sensitive. Protect your peace without hiding.', 'partnership and patience', 'Cooperate and wait.'],
        ['You want a partner who is also a friend, with good talk and laughter. Keep your promises small and real.', 'teaching, law, writing, banking, publishing or advising', 'Planning and expressing ideas need effort. Write things down.', 'You have a rich imagination. Give it a form, or it runs in circles.', 'growth, study and self-expression', 'Speak, create and meet people.'],
        ['You show love through reliability, not speeches. Explain yourself, because people misread your silence.', 'engineering, technology, building, research or reform', 'Order and routine do not come by themselves. Use lists and fixed times.', 'You work hard and can get stuck in detail. Look up now and then.', 'hard work and laying foundations', 'Organise and do the groundwork.'],
        ['You need freedom and conversation. Choose someone who is curious too, and stay when it gets ordinary.', 'business, sales, media, travel, accounting or software', 'The centre of your grid is open, so balance and focus take conscious effort. Keep one steady habit.', 'You are restless and lively. Put the energy into movement and travel.', 'change, travel and freedom', 'Expect change. Stay flexible.'],
        ['You are romantic and devoted, and home is central to you. Love does not mean fixing everybody.', 'fashion, hospitality, music, interiors, health care or beauty', 'Asking for help and comfort feels difficult. Accept both.', 'You care so much about home and family that you forget yourself.', 'home, family and responsibility', 'Look after home and people.'],
        ['You need quiet and trust before you open up. Tell your partner that silence is rest, not distance.', 'research, medicine, psychology, astrology, writing or spiritual work', 'You may trust others more than your own inner voice. Give yourself quiet time.', 'You learn through experience, and the lessons make you wise.', 'study, reflection and inner growth', 'Rest, study and think.'],
        ['You are faithful and serious, and slow to say so. Small daily warmth matters more than big duties.', 'finance, property, law, administration, farming or industry', 'Money and detail need attention. Track your spending.', 'You notice details others miss. Do not let duty turn into worry.', 'achievement, money and authority', 'Deal with money and results.'],
        ['You love with passion and defend your people. Count to ten in an argument.', 'the forces, sport, surgery, engineering, social work or public service', 'Finishing things and keeping a wide view take effort.', 'You have high ideals and strong energy. Pick causes you can truly help.', 'completion, service and a wider view', 'Finish and let go.']];

    // Compound numbers of a name, 10 to 37, after Cheiro. Higher ones repeat an earlier meaning.
    var COMPOUND = { 10: 'the Wheel of Fortune, a number of confidence. Your plans tend to be carried out', 11: 'a number of hidden tests. Choose carefully whom you trust', 12: 'a number of giving. Make sure that others do not benefit at your cost', 13: 'a number of change and renewal. It rewards those who adapt', 14: 'a number of movement, trade and dealing with people. Check risks yourself',
        15: 'a number of charm, music and persuasion. People like to help you', 16: 'a number that asks you to plan ahead and build on firm ground', 17: 'the Star of the Magi, a number of peace and of a name that lasts', 18: 'a number of struggle between gain and conscience. Choose conscience', 19: 'the Sun, one of the happiest numbers. It promises esteem and success', 20: 'the Awakening, a call to a new purpose. Results come after patience',
        21: 'the Crown of the Magi, a number of advancement after long effort', 22: 'a number of good dreams. Check the facts before you follow someone', 23: 'the Royal Star of the Lion, a number of help from people in high places', 24: 'a number of gain through love and friendship', 25: 'a number of strength gained by experience and observation', 26: 'a number that asks for care in partnerships and in advice from others', 27: 'the Sceptre, a number of authority. Follow your own ideas',
        28: 'a number of great promise. Protect it by planning and saving', 29: 'a number of doubt and testing that builds inner strength', 30: 'a number of thought. You may value ideas above money', 31: 'a number of self-reliance. Remember to let people in', 32: 'a number of communication and fortunate meetings. Keep to your own judgement', 37: 'a number of good friendship and partnership', 43: 'a number of upheaval and reform. Patience turns it to your side', 51: 'a number of sudden advance and a fighting spirit' };
    var SAME = { 33: 24, 34: 25, 35: 26, 36: 27, 38: 29, 39: 30, 40: 31, 41: 32, 42: 24, 44: 26, 45: 27, 46: 37, 47: 29, 48: 30, 49: 31, 50: 32, 52: 43 };

    // The Lo Shu square as it is drawn, and its lines: numbers, name, when full, when empty
    var SQUARE = [4, 9, 2, 3, 5, 7, 8, 1, 6];
    var PLANES = [
        [[4, 9, 2], 'Mind', 'You think clearly and remember well.', 'You act from feeling or habit before you plan. Pause and think it through.'], [[3, 5, 7], 'Heart', 'You understand feelings, your own included.', 'Feelings are hard to put into words. Practise with one person.'], [[8, 1, 6], 'Practical', 'You turn ideas into results and handle daily matters well.', 'Practical matters slip. Set fixed days for bills and chores.'],
        [[4, 3, 8], 'Planning', 'You plan and organise by nature.', 'You prefer to improvise. Plan the important things.'], [[9, 5, 1], 'Will', 'You have strong will and do not give up.', 'Your will comes and goes. Work alongside someone steady.'], [[2, 7, 6], 'Action', 'You put things into practice quickly.', 'You think long before you act. Set yourself a date.'],
        [[4, 5, 6], 'Prosperity', 'Tradition calls this the golden line of comfort and success.', ''], [[2, 5, 8], 'Property', 'Tradition calls this the silver line of land, home and steadiness.', '']
    ];

    // Natural friends and enemies of each graha, Sun to Saturn. Rahu is read like Saturn and Ketu like Mars.
    var FRIENDS = [[1, 2, 4], [0, 3], [0, 1, 4], [0, 5], [0, 1, 2], [3, 6], [3, 5]], ENEMIES = [[5, 6], [], [3], [1], [3, 5], [0, 1], [0, 1, 2]];

    function digits(text) { return String(text).replace(/\D/g, '').split('').map(Number); }
    function sum(list) { return list.reduce(function (a, b) { return a + b; }, 0); }

    /** Adds digits until the total is at most `top`, and keeps the steps so they can be shown. */
    function reduce(list, top) {
        var total = sum(list), steps = [list.join(' + ') + (list.length > 1 ? ' = ' + total : '')];
        while (total > top) { var next = digits(total); total = sum(next); steps.push(next.join(' + ') + ' = ' + total); }
        return { value: total, steps: steps.join(', then ') };
    }

    function relation(a, b) {
        var x = a === 7 ? 6 : a === 8 ? 2 : a, y = b === 7 ? 6 : b === 8 ? 2 : b;
        return x === y || FRIENDS[x].indexOf(y) >= 0 && ENEMIES[y].indexOf(x) < 0 ? 1 : ENEMIES[x].indexOf(y) >= 0 || ENEMIES[y].indexOf(x) >= 0 ? -1 : 0;
    }

    function friendly(a, b) { a = NUMBERS[a].graha; b = NUMBERS[b].graha; return relation(a, b) > 0 && relation(b, a) >= 0; }
    function against(a, b) { a = NUMBERS[a].graha; b = NUMBERS[b].graha; return relation(a, b) < 0 || relation(b, a) < 0; }
    function all9(test) { return [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(test); }
    function words(list) { return list.length < 2 ? list.join('') : list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1]; }
    function lower(text) { return text.charAt(0).toLowerCase() + text.slice(1); }

    function graha(n) { var g = K.GRAHA[NUMBERS[n].graha]; return g.name + ' ' + g.nameNe; }

    // ---- Form ----

    function isBS() { return $('num-form').elements['num-calendar'].value === 'bs'; }

    function fillMonths() {
        var month = $('num-month').value || 1;
        $('num-month').replaceChildren();
        UI.fillSelect($('num-month'), isBS() ? C.MONTHS.map(function (name, i) { return name + ' ' + C.MONTHS_NE[i]; }) : UI.AD_MONTHS, 1);
        $('num-month').value = month;
        $('num-year').placeholder = isBS() ? '2055' : '1998';
    }

    /** The birth date in AD, or a message saying what to fix. */
    function readDate() {
        var date = UI.readDate('num'), now = C.todayAD(), ad = date;
        if (!date.year || !date.day) return 'Enter your year and day of birth.';
        if (isBS()) {
            ad = C.toAD(date);
            if (!ad) return 'Check the date. Nepali dates work from 2000 BS.';
        } else {
            var test = new Date(Date.UTC(date.year, date.month - 1, date.day));
            if (date.year < 1900 || test.getUTCMonth() + 1 !== date.month || test.getUTCDate() !== date.day) return 'Check the date. Use a four-digit year from 1900, such as 1998.';
        }
        return Date.UTC(ad.year, ad.month - 1, ad.day) > Date.UTC(now.year, now.month - 1, now.day) ? 'That date is in the future.' : ad;
    }

    // ---- Reading ----

    function card(title, ne, result, note) {
        var box = el('div'), h = el('h4', '', title + ' ');
        h.append(el('span', '', ne, 'ne'));
        box.append(h, el('strong', '', String(result.value)), el('p', '', note), el('p', 'meta', result.steps));
        return box;
    }

    function part(title, note, paragraphs) {
        var block = el('div', 'reading-part'), h = el('h4', '', title);
        if (note) h.append(el('small', '', note));
        block.append(h);
        paragraphs.forEach(function (p, i) { block.append(typeof p === 'string' ? el('p', i ? '' : 'opening', p) : p); });
        return block;
    }

    function glance(title, items) {
        var box = el('div'), list = el('ul');
        items.filter(function (t, i) { return items.indexOf(t) === i; }).forEach(function (t) { list.append(el('li', '', t)); });
        box.append(el('h4', '', title), list);
        return box;
    }

    /** The Lo Shu grid of a birth date. Bhagyank is added, and Mulank too unless the day is a single digit and so is already there. */
    function gridPart(ad, day, life) {
        var count = {}, found = digits(ad.day).concat(digits(ad.month), digits(ad.year), ad.day > 9 ? day : [], life);
        found.forEach(function (n) { if (n) count[n] = (count[n] || 0) + 1; });
        var grid = el('div', 'num-grid'), out = [];
        grid.setAttribute('role', 'img');
        grid.setAttribute('aria-label', 'Lo Shu grid. ' + all9(function (n) { return count[n]; }).map(function (n) { return n + (count[n] > 1 ? ' appears ' + count[n] + ' times' : ' appears once'); }).join(', ') + '.');
        SQUARE.forEach(function (n) { grid.append(el('span', count[n] ? '' : 'missing', count[n] ? String(n).repeat(count[n]) : String(n))); });
        out.push('The digits of your birth date are placed in a magic square, together with your ' + (ad.day > 9 ? 'Mulank and ' : '') + 'Bhagyank. Pale numbers are missing.', grid);
        var full = PLANES.filter(function (p) { return p[0].every(function (n) { return count[n]; }); }), empty = PLANES.filter(function (p) { return p[3] && p[0].every(function (n) { return !count[n]; }); });
        full.forEach(function (p) { out.push('Full line ' + p[0].join('-') + ', ' + p[1] + '. ' + p[2]); });
        empty.forEach(function (p) { out.push('Empty line ' + p[0].join('-') + ', ' + p[1] + '. ' + p[3]); });
        if (!full.length && !empty.length) out.push('No line is completely full or empty, so no side of you crowds out the others.');
        var list = el('ul');
        all9(function (n) { return count[n] > 1; }).forEach(function (n) { list.append(el('li', '', n + ', ' + (count[n] === 2 ? 'twice' : count[n] + ' times') + ': ' + MORE[n][3])); });
        all9(function (n) { return !count[n]; }).forEach(function (n) { list.append(el('li', '', n + ', missing: ' + MORE[n][2])); });
        if (list.children.length) out.push(list);
        return part('Your grid', 'Lo Shu', out);
    }

    function compound(total) {
        if (total < 10) return [];
        while (total > 52) total = sum(digits(total));
        var text = COMPOUND[total] || COMPOUND[SAME[total]];
        return text ? ['Before it is reduced, your name adds up to ' + total + '. Cheiro reads this as ' + text + '.'] : [];
    }

    /** Four phases of life (pinnacles), with the age now. */
    function phasePart(ad, life, age) {
        var one = function (n) { return reduce(digits(n), 9).value; }, m = one(ad.month), d = one(ad.day), y = one(ad.year), first = one(m + d), second = one(d + y), ends = [36 - life, 45 - life, 54 - life];
        var list = el('ul', 'num-phases');
        [first, second, one(first + second), one(m + y)].forEach(function (n, i) {
            var from = i ? ends[i - 1] + 1 : 0, here = age >= from && (i === 3 || age <= ends[i]), item = el('li', here ? 'now' : '');
            item.append(el('strong', '', (i === 0 ? 'Up to age ' + ends[0] : i === 3 ? 'From age ' + from : 'Age ' + from + ' to ' + ends[i]) + (here ? ' (now)' : '') + ':'), ' number ' + n + ', ' + MORE[n][4] + '.');
            list.append(item);
        });
        return part('Phases of life', 'four pinnacles', ['Each phase has a number that colours those years. The change from one to the next is gradual.', list]);
    }

    function monthGrid(year, now) {
        var list = el('ol', 'num-months');
        UI.AD_MONTHS.forEach(function (name, i) {
            var n = reduce([year, i + 1], 9).value, item = el('li', i + 1 === now.month ? 'now' : '');
            item.append(el('strong', '', name + (i + 1 === now.month ? ' (now)' : '')), el('span', '', n + '. ' + MORE[n][5]));
            list.append(item);
        });
        return list;
    }

    /** The graha of the Mulank in the birth chart, when the birth form holds the same date. */
    function chartPart(ad, n) {
        var birth = window.KundaliUI.readBirth('birth'), i = NUMBERS[n].graha;
        if (birth.problem || birth.minutes === null || !birth.place || birth.ad.year !== ad.year || birth.ad.month !== ad.month || birth.ad.day !== ad.day) {
            var ask = el('p'), link = el('a', '', 'Rashi and Kundali');
            link.href = '#rashi';
            ask.append('To see how ' + graha(n) + ' stands in your birth chart, enter this same date with your time and place of birth in ', link, ', then read your numbers again.');
            return part('Numbers and birth chart', 'अङ्क र कुण्डली', [ask]);
        }
        var k = K.compute(birth.ad, birth.minutes, birth.place), g = k.graha[i], top = [0, 1, 9, 5, 3, 11, 6][i], now = Date.now(), period = k.dasha.find(function (d) { return d.start <= now && now < d.end; });
        var out = ['Your Mulank belongs to ' + graha(n) + '. In your chart it sits in ' + C.RASHI[g.rashi] + ' ' + C.RASHI_NE[g.rashi] + ', in house ' + g.house + '. ' + (i > 6 ? 'Rahu and Ketu take on the colour of their rashi, so its lord, ' + K.GRAHA[g.signLord].name + ', shapes how this number works in you.'
            : g.rashi === top ? 'It is exalted there, so the gifts of your number come easily.' : g.rashi === (top + 6) % 12 ? 'It is debilitated there, so the gifts of your number grow with patience and practice.' : g.signLord === i ? 'It is in its own rashi, so your number has firm support.' : 'It is neither at its strongest nor its weakest, so your own effort decides.')];
        if (period) {
            var match = all9(function (x) { return NUMBERS[x].graha === period.lord; })[0];
            out.push('You are in the mahadasha of ' + graha(match) + ' until ' + new Date(period.end).getUTCFullYear() + '. Its number is ' + match + (match === n ? ', the same as your Mulank, so these are years to be fully yourself.' : friendly(n, match) ? ', a friend of your Mulank, so these years support you.' : against(n, match) ? ', which pulls against your Mulank, so these years ask you to adapt.' : ', neutral to your Mulank, so results depend on what you put in.'));
        }
        return part('Numbers and birth chart', 'अङ्क र कुण्डली', out);
    }

    function read(ad, name) {
        var node = $('num-reading'), now = C.todayAD(), letters = name.toLowerCase().replace(/[^a-z]/g, '').split('').filter(Boolean);
        var day = reduce(digits(ad.day), 9), all = digits(ad.day).concat(digits(ad.month), digits(ad.year)), life = reduce(all, 9);
        var year = reduce(digits(ad.day).concat(digits(ad.month), digits(now.year)), 9), called = letters.length ? reduce(letters.map(function (l) { return LETTERS[l]; }), 9) : null;
        var D = NUMBERS[day.value], L = NUMBERS[life.value], N = called && NUMBERS[called.value], Y = NUMBERS[year.value], between = relation(D.graha, L.graha);

        var title = el('h3', '', name ? name + ', your numbers' : 'Your numbers'), cards = el('div', 'num-cards'), both = el('div', 'glance');
        cards.append(card('Mulank', 'मूलाङ्क', day, 'Birth day, ' + graha(day.value)), card('Bhagyank', 'भाग्याङ्क', life, 'Whole date, ' + graha(life.value)));
        if (called) cards.append(card('Namank', 'नामाङ्क', { value: called.value, steps: letters.map(function (l) { return l.toUpperCase() + LETTERS[l]; }).join(' ') + ' = ' + sum(letters.map(function (l) { return LETTERS[l]; })) }, 'Name, ' + graha(called.value)));
        both.append(glance('Your gifts', [D.gift, L.gift].concat(N ? [N.gift] : [])), glance('Take care with', [D.care, L.care]));

        var fit = day.value === life.value ? 'Your Mulank and Bhagyank are the same, so what you are and where you are going match. Your gifts are doubled, and so are your weak spots.'
            : between > 0 ? 'Their graha, ' + graha(day.value) + ' and ' + graha(life.value) + ', are friends. Your nature helps you along your path.'
                : between < 0 ? 'Their graha, ' + graha(day.value) + ' and ' + graha(life.value) + ', pull in different ways. You may want one thing and be given another, and learning to use both makes you strong.'
                    : 'Their graha, ' + graha(day.value) + ' and ' + graha(life.value) + ', are neutral to each other. Neither helps nor blocks, so your own effort decides.';

        var born = reduce(all, 22), tarot = window.Tarot.cards[born.value % 22], pictured = el('div', 'birth-card'), face = el('div', 'tarot-card'), about = el('div');
        face.append(window.Tarot.picture(tarot));
        about.append(el('p', 'opening', tarot[0] + ', card ' + born.value % 22 + ', stands for ' + tarot[2] + '. ' + tarot[3]), el('p', '', tarot[6]));
        pictured.append(face, about);

        var age = now.year - ad.year - (now.month < ad.month || (now.month === ad.month && now.day < ad.day) ? 1 : 0);
        var friends = all9(function (n) { return n !== day.value && friendly(day.value, n); }), hard = all9(function (n) { return against(day.value, n); });
        var dates = [], next = year.value % 9 + 1, master = [11, 22, 33].indexOf(sum(all)) >= 0;
        for (var i = 1; i <= 31; i++) if (reduce(digits(i), 9).value === day.value) dates.push(i);

        var parts = [title, el('p', '', 'You are ' + D.trait + (day.value === life.value ? ' through and through.' : ' by nature, and life is shaping you into ' + L.trait + '.')), cards, both,
            part('Your nature', 'Mulank ' + day.value, [D.nature, DAYS[ad.day]]),
            part('Your path', 'Bhagyank ' + life.value, [L.path, fit].concat(master ? ['Your date adds up to ' + sum(all) + ' before it is reduced. Many readers call this a master number: more is asked of you, and you can give more.'] : [])),
            part('Love and family', 'Mulank ' + day.value, [MORE[day.value][0]]),
            part('Work and money', 'Bhagyank ' + life.value, ['Work that suits your path: ' + MORE[life.value][1] + '.', day.value === life.value ? 'Your nature wants the same work, so commit to it.' : 'Your nature is also drawn to ' + MORE[day.value][1] + '. A role that touches both lists will hold you longest.'])];
        if (N) parts.push(part('Your name', 'Namank ' + called.value, [N.name, called.value === day.value || called.value === life.value ? 'It matches your birth numbers, so people see you as you are.' : relation(N.graha, D.graha) >= 0 ? 'It sits well with your Mulank.' : 'It gives a different impression from your Mulank, so people may be surprised once they know you.'].concat(compound(sum(letters.map(function (l) { return LETTERS[l]; }))),
            friendly(day.value, called.value) || called.value === life.value ? [] : ['Names that add up to ' + words([day.value].concat(friends)) + ' suit your Mulank best. That can guide a business name or a signature. There is no need to change the name you were given.'])));
        parts.push(gridPart(ad, day.value, life.value), phasePart(ad, life.value, age),
            part('This year', 'Personal year ' + year.value + ' in ' + now.year, [Y.year, 'Month by month:', monthGrid(year.value, now), 'Next year is a ' + next + ' year. ' + NUMBERS[next].year]),
            part('Numbers that suit you', 'for Mulank ' + day.value, [(friends.length ? 'Friendly numbers: ' + words(friends) + '. People born under them are easy company for you.' : 'Your number stands on its own, so any number can be a friend.') + ' Your own dates each month are ' + words(dates) + '.'].concat(hard.length ? ['Numbers that need more patience: ' + words(hard) + '. That means different habits, not a bad match.'] : [])),
            chartPart(ad, day.value),
            part('Your tarot birth card', born.steps, [pictured]),
            part('Day and colour', 'by tradition', ['Your graha is ' + graha(day.value) + '. Its day is ' + D.day + ', and it goes with ' + D.colour + '.', window.Mantras.card(window.Mantras.planet(D.graha))]));
        var end = el('div', 'conclusion');
        end.append(el('h4', '', 'Conclusion'), el('p', '', (day.value === life.value ? 'Your gift, doubled, is ' + lower(D.gift) + '.' : 'Your gift is ' + lower(D.gift) + ', and your path adds ' + lower(L.gift) + '.') + ' Watch for this: ' + lower(D.care) + '.'), el('p', 'takeaway', Y.year.split('. ').slice(0, 2).join('. ').replace(/\.?$/, '.')));
        parts.push(end);

        node.replaceChildren.apply(node, parts);
        node.hidden = false;
        node.focus({ preventScroll: true });
        node.scrollIntoView({ block: 'start' });
    }

    $('num-form').addEventListener('change', function (event) { if (event.target.name === 'num-calendar') fillMonths(); });
    $('num-form').addEventListener('submit', function (event) {
        event.preventDefault();
        var ad = readDate(), name = $('num-name').value.trim(), problem = typeof ad === 'string' ? ad : '';
        if (!problem && name && !/[a-z]/i.test(name)) problem = 'Write your name in English letters, such as Suman, or leave it empty.';
        $('num-error').textContent = problem;
        if (problem) $('num-reading').hidden = true; else read(ad, name);
    });
    fillMonths();
})();
