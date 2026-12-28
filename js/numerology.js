/*
 * Numerology: Mulank (birth day), Bhagyank (whole birth date), Namank (name), the personal year and a tarot birth card.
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

        var born = reduce(all, 22), tarot = window.Tarot.cards[born.value % 22], pictured = el('div', 'birth-card'), face = el('div', 'tarot-card'), words = el('div');
        face.append(window.Tarot.picture(tarot));
        words.append(el('p', 'opening', tarot[0] + ', card ' + born.value % 22 + ', stands for ' + tarot[2] + '. ' + tarot[3]), el('p', '', tarot[6]));
        pictured.append(face, words);

        var parts = [title, el('p', '', 'You are ' + D.trait + (day.value === life.value ? ' through and through.' : ' by nature, and life is shaping you into ' + L.trait + '.')), cards, both,
            part('Your nature', 'Mulank ' + day.value, [D.nature]), part('Your path', 'Bhagyank ' + life.value, [L.path, fit])];
        if (N) parts.push(part('Your name', 'Namank ' + called.value, [N.name, called.value === day.value || called.value === life.value ? 'It matches your birth numbers, so people see you as you are.' : relation(N.graha, D.graha) >= 0 ? 'It sits well with your Mulank.' : 'It gives a different impression from your Mulank, so people may be surprised once they know you.']));
        parts.push(
            part('This year', 'Personal year ' + year.value + ' in ' + now.year, [Y.year]),
            part('Your tarot birth card', born.steps, [pictured]),
            part('Day and colour', 'by tradition', ['Your graha is ' + graha(day.value) + '. Its day is ' + D.day + ' and its colours are ' + D.colour + '.', window.Mantras.card(window.Mantras.planet(D.graha))]));
        var end = el('div', 'conclusion');
        end.append(el('h4', '', 'Conclusion'), el('p', '', 'Your greatest gift: ' + D.gift.charAt(0).toLowerCase() + D.gift.slice(1) + '. Your main thing to watch: ' + D.care.charAt(0).toLowerCase() + D.care.slice(1) + '.'), el('p', 'takeaway', Y.year.split('. ').slice(0, 2).join('. ').replace(/\.?$/, '.')));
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
