/* Three-card tarot reading with the 22 cards of the Major Arcana. */
(function () {
    'use strict';

    var UI = window.PatroUI, el = UI.el;
    var $ = function (id) { return document.getElementById(id); };

    // ---- Card pictures: line drawings in a 100 square ----

    function circle(x, y, r) { return 'M' + (x - r) + ' ' + y + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -2 * r + ' 0'; }

    function spokes(x, y, from, to, n) {
        var d = '';
        for (var i = 0; i < n; i++) {
            var a = i * 2 * Math.PI / n, c = Math.cos(a), s = Math.sin(a);
            d += 'M' + (x + from * c).toFixed(1) + ' ' + (y + from * s).toFixed(1) + 'L' + (x + to * c).toFixed(1) + ' ' + (y + to * s).toFixed(1);
        }
        return d;
    }

    function star(x, y, outer, inner, n) {
        var points = [];
        for (var i = 0; i < 2 * n; i++) {
            var a = i * Math.PI / n - Math.PI / 2, r = i % 2 ? inner : outer;
            points.push((x + r * Math.cos(a)).toFixed(1) + ' ' + (y + r * Math.sin(a)).toFixed(1));
        }
        return 'M' + points.join('L') + 'Z';
    }

    var INFINITY = 'M50 24C40 10 24 10 24 24S40 38 50 24S76 10 76 24S60 38 50 24';

    // [name, picture, upright theme, upright meaning, reversed theme, reversed meaning, advice]
    var CARDS = [
        ['The Fool', circle(74, 26, 11) + 'M8 90V60H52L62 90M22 60L42 26' + circle(47, 20, 8), 'a fresh start', 'A leap into something new, with more trust than planning.', 'hesitation', 'A leap delayed by fear, or taken without looking.', 'Take the first small step.'],
        ['The Magician', INFINITY + 'M50 50V92M38 50H62' + star(22, 72, 9, 4, 4) + star(78, 72, 9, 4, 4), 'personal power', 'All the tools are on the table. Skill and will turn an idea into something real.', 'scattered energy', 'Talent without focus, or a promise that sounds too good.', 'Pick one thing and use what you already have.'],
        ['The High Priestess', 'M18 14V88M82 14V88M10 14H26M74 14H90M10 88H26M74 88H90M58 30A22 22 0 1 0 58 72A26 26 0 0 1 58 30', 'intuition', 'A quiet knowing beneath the noise. Not everything is visible yet.', 'ignored instinct', 'An inner voice that was talked over, or a secret kept too long.', 'Get quiet and trust your first feeling.'],
        ['The Empress', circle(50, 36, 24) + 'M50 60V92M34 76H66', 'growth and care', 'Abundance, comfort and things that bloom when they are looked after.', 'running on empty', 'Giving so much to others that little is left for yourself.', 'Nurture what you want to grow, yourself included.'],
        ['The Emperor', 'M18 72V32L34 50L50 22L66 50L82 32V72ZM18 84H82', 'structure', 'Order, clear rules and someone steady in charge.', 'control', 'Too much grip, or no structure at all.', 'Set a clear boundary and keep it.'],
        ['The Hierophant', 'M50 8V92M36 24H64M28 42H72M36 60H64', 'tradition', 'Wisdom passed down by a teacher, a family or a shared belief.', 'your own path', 'Old rules that no longer fit, and the wish to question them.', 'Ask someone who has walked this road before.'],
        ['The Lovers', circle(37, 54, 25) + circle(63, 54, 25) + star(50, 16, 9, 4, 4), 'a choice of the heart', 'A deep bond, or a decision that shows what you truly value.', 'mixed feelings', 'Two people, or two parts of you, wanting different things.', 'Choose what matches your values, not just your mood.'],
        ['The Chariot', 'M18 18H82L74 58H26ZM8 58H92' + circle(32, 76, 14) + circle(68, 76, 14), 'determination', 'Victory through focus, with opposing forces pulled into one direction.', 'losing direction', 'Plenty of speed, but no clear road.', 'Decide where you are going before you speed up.'],
        ['Strength', INFINITY + 'M50 92L26 68C12 52 34 38 50 56C66 38 88 52 74 68Z', 'gentle strength', 'Courage that does not need to shout. Patience wins over force.', 'self-doubt', 'Strength you have forgotten, not lost.', 'Be patient and kind, starting with yourself.'],
        ['The Hermit', 'M34 36H66L72 84H28ZM40 36C38 14 62 14 60 36M24 84H76' + star(50, 61, 14, 6, 6), 'solitude', 'Time alone that lights up the answer from within.', 'isolation', 'Too much distance, when company would help.', 'Take a quiet day, then come back to people.'],
        ['Wheel of Fortune', circle(50, 50, 40) + circle(50, 50, 11) + spokes(50, 50, 11, 40, 8), 'a turning point', 'Luck shifts and the cycle moves on, mostly by itself.', 'resisting change', 'The same lesson coming around again.', 'Move with the change instead of holding the wheel.'],
        ['Justice', 'M50 12V88M34 88H66M20 28H80M20 28L8 58H32ZM80 28L68 58H92Z', 'truth and fairness', 'Honest cause and effect. What was given comes back.', 'imbalance', 'Something unfair, or a truth being avoided.', 'Be honest about your own part in it.'],
        ['The Hanged Man', 'M12 12H88M50 12V62M50 24L68 34L50 44M50 56L34 46M50 56L66 46' + circle(50, 74, 12), 'a new angle', 'A pause that turns the whole picture upside down, in a good way.', 'being stuck', 'Waiting that has stopped being useful.', 'Look at it from the opposite side.'],
        ['Death', 'M34 92L62 12M62 12C40 6 18 18 8 40C24 28 42 26 57 27M38 60L50 64', 'an ending that frees', 'One chapter closes so another can open. It means change, not physical death.', 'holding on', 'Something already finished that is still being carried.', 'Let the finished thing be finished.'],
        ['Temperance', 'M10 16H44L36 44H18ZM56 60H90L82 88H64ZM40 32C62 30 73 42 73 60', 'balance', 'The right mix, found slowly. Healing and moderation.', 'excess', 'Too much of one thing and too little of another.', 'Mix, adjust and take your time.'],
        ['The Devil', 'M34 10H46A12 12 0 0 1 46 40H34A12 12 0 0 1 34 10ZM46 34H56A12 12 0 0 1 56 64H46A12 12 0 0 1 46 34ZM58 58H68A12 12 0 0 1 68 88H58A12 12 0 0 1 58 58Z', 'attachment', 'A habit, person or worry that has a strong hold. The chain is looser than it looks.', 'breaking free', 'A chain noticed at last, and beginning to slip off.', 'Name the habit that holds you.'],
        ['The Tower', 'M32 92V42H62V92M26 42V30H36V36H42V30H52V36H58V30H68V42ZM42 92V74H52V92M88 6L72 24H84L70 42', 'sudden change', 'A shake-up that knocks down what was not solid.', 'a narrow escape', 'A change postponed, or a storm that mostly passed by.', 'Rebuild on what stayed standing.'],
        ['The Star', star(50, 46, 34, 13, 8) + star(16, 82, 8, 3, 4) + star(84, 82, 8, 3, 4), 'hope', 'Calm after the storm. Healing and quiet inspiration.', 'dimmed hope', 'Faith running low, though the light is still there.', 'Keep one hopeful promise to yourself.'],
        ['The Moon', 'M62 10A36 36 0 1 0 62 78A42 42 0 0 1 62 10M20 92H80' + star(76, 40, 9, 4, 4), 'uncertainty', 'Dreams, moods and half-seen shapes. Things are not quite what they seem.', 'clearing fog', 'Confusion lifting and fears shrinking to their real size.', 'Wait for daylight before you decide.'],
        ['The Sun', circle(50, 50, 20) + spokes(50, 50, 28, 42, 12), 'joy', 'Warmth, success and nothing to hide.', 'clouded joy', 'Good things present, but hard to feel just now.', 'Let yourself enjoy what is going well.'],
        ['Judgement', 'M10 46H56L88 24V72L56 54H10ZM26 54V68H40V54M16 26L24 34M38 16V28M60 22L54 32', 'an awakening', 'A clear call to rise, forgive and begin a truer chapter.', 'harsh self-judgement', 'An old mistake replayed too often.', 'Forgive it, learn from it and answer the call.'],
        ['The World', 'M50 8C78 8 84 30 84 50S78 92 50 92S16 70 16 50S22 8 50 8Z' + star(50, 50, 22, 9, 5), 'completion', 'A full circle. Something is whole, earned and worth celebrating.', 'a loose end', 'Nearly there, with one last piece missing.', 'Finish it properly, then celebrate.']
    ];

    var POSITIONS = [['Past', 'what brought you here'], ['Present', 'where you stand'], ['Future', 'where this is heading']];

    var picked;

    function picture(card) {
        var image = UI.svg('svg', { viewBox: '0 0 100 100', 'aria-hidden': 'true' });
        image.append(UI.svg('path', { d: card[1] }));
        return image;
    }

    function shuffled() {
        var order = CARDS.map(function (card) { return { card: card, reversed: Math.random() < .5 }; });
        for (var i = order.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1)), swap = order[i];
            order[i] = order[j];
            order[j] = swap;
        }
        return order;
    }

    function start() {
        picked = [];
        $('tarot-status').textContent = 'Think of your question, then pick three cards.';
        $('tarot-spread').replaceChildren.apply($('tarot-spread'), POSITIONS.map(function (position) {
            var slot = el('li'), text = el('div', 'tarot-text');
            text.append(el('h3', '', position[0]), el('p', 'meta', position[1]));
            slot.append(el('div', 'tarot-card empty'), text);
            return slot;
        }));
        $('tarot-deck').replaceChildren.apply($('tarot-deck'), shuffled().map(function (draw, i) {
            var button = el('button', 'tarot-back');
            button.type = 'button';
            button.setAttribute('aria-label', 'Card ' + (i + 1) + ' of ' + CARDS.length + ', face down');
            button.addEventListener('click', function () { pick(button, draw); });
            return button;
        }));
        $('tarot-deck').hidden = false;
        $('tarot-conclusion').hidden = true;
    }

    function pick(button, draw) {
        if (button.getAttribute('aria-disabled') || picked.length === 3) return;
        button.setAttribute('aria-disabled', 'true'); // stays focusable, so the keyboard keeps its place
        var slot = $('tarot-spread').children[picked.length], face = el('div', 'tarot-card' + (draw.reversed ? ' reversed' : ''));
        picked.push(draw);
        face.append(picture(draw.card));
        slot.firstChild.replaceWith(face);
        slot.lastChild.append(el('p', 'tarot-name', draw.card[0] + (draw.reversed ? ', reversed' : '')));
        var left = 3 - picked.length;
        $('tarot-status').textContent = left ? draw.card[0] + '. Pick ' + left + ' more.' : 'Your three cards';
        if (!left) finish();
    }

    function theme(draw) { return draw.card[draw.reversed ? 4 : 2]; }

    function finish() {
        picked.forEach(function (draw, i) {
            $('tarot-spread').children[i].lastChild.append(el('p', '', draw.card[draw.reversed ? 5 : 3]));
        });
        var reversed = picked.filter(function (draw) { return draw.reversed; }).length, question = $('tarot-question').value.trim();
        var box = $('tarot-conclusion'), again = el('button', 'generate', 'Shuffle again');
        again.type = 'button';
        again.addEventListener('click', function () {
            start();
            $('tarot-deck').firstChild.focus({ preventScroll: true });
            $('tarot').querySelector('.tarot').scrollIntoView({ block: 'nearest' });
        });
        box.replaceChildren(el('h3', '', 'Conclusion'));
        if (question) box.append(el('p', 'tarot-asked', 'You asked: ' + question));
        box.append(
            el('p', '', 'The story moves from ' + theme(picked[0]) + ', through ' + theme(picked[1]) + ', toward ' + theme(picked[2]) + '. ' +
                ['All three cards are upright, so things are free to move.', 'One reversed card shows where to slow down.', 'Two reversed cards suggest looking inward before you act.',
                    'All three cards are reversed, so rest and rethink before you push.'][reversed]),
            el('p', 'takeaway', picked[1].card[6]), again);
        $('tarot-deck').hidden = true;
        box.hidden = false;
        box.focus({ preventScroll: true });
        $('tarot-spread').scrollIntoView({ block: 'nearest' });
    }

    start();
})();
