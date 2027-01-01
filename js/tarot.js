/* Tarot reading with all 78 cards and five layouts. The Minor Arcana and the astrology of each card are in tarot-cards.js. */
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

    // For each card: love upright, love reversed, work and money upright, work and money reversed, and how it leans (1 yes, 0 open, -1 wait).
    var TOPICS = {
        'The Fool': ['Someone or something new is worth an open heart. Keep it light and see where it goes.', 'Fear of being hurt is holding you back, or someone is not serious yet. Go slowly and ask.', 'A new job, course or idea is worth trying. Start small so a mistake costs little.', 'Do not jump without checking the details. Read the contract and count the money first.', 1],
        'The Magician': ['You can make this happen. Say clearly what you feel and what you want.', 'Watch for charming words with nothing behind them, your own included.', 'You have the skill already. Pitch it, sell it or apply for it.', 'Too many half-done things. Finish one, and be careful with offers that sound too good.', 1],
        'The High Priestess': ['There is more feeling here than anyone is saying. Listen before you speak.', 'You already sense what is wrong. Something needs to be said out loud.', 'Not all the facts are out. Wait, watch and keep your plans to yourself for now.', 'You ignored a warning sign. Go back and look at it.', 0],
        'The Empress': ['Warmth, affection and family grow here. Give it time and comfort.', 'One of you gives more than the other. Look after yourself too.', 'Steady work bears fruit. A good time to grow what already earns.', 'You are worn out or spending to feel better. Rest and set a budget.', 1],
        'The Emperor': ['Commitment and reliability matter most now. Say what you can promise.', 'Someone wants to be in control. Love needs room as well as rules.', 'Plans, rules and a clear budget bring success. Someone senior can help.', 'A strict boss, or no plan at all. Put a structure in place yourself.', 1],
        'The Hierophant': ['A serious bond, shared values or a family blessing. Marriage talk fits this card.', 'You and your family may want different things. Decide what you believe.', 'Learn from someone experienced, and follow the proper process.', 'The usual path does not suit you. Find another way, but keep it honest.', 1],
        'The Lovers': ['A true connection, and a choice to make about it. Choose with your whole heart.', 'You want different things right now. Talk about it before it grows.', 'Choose work that matches your values. A good partnership is possible.', 'You are torn between two options. Write down what each one costs you.', 1],
        'The Chariot': ['Go after what you want, with respect. Effort will be noticed.', 'You are pulling in different directions. Agree on where you are heading.', 'Focus wins. Push the main goal and let the side ones wait.', 'You are busy but not moving forward. Pick one direction.', 1],
        'Strength': ['Patience and kindness will bring you closer than pressure will.', 'You doubt that you are enough. You are, so stop testing the other person.', 'Stay calm and steady. You can handle a difficult person or a long task.', 'Your confidence is low, but the ability is there. Ask for one small win first.', 1],
        'The Hermit': ['Take time to know what you want. Being alone for a while is fine.', 'You have pulled away too far. Call the person you miss.', 'Study, research or quiet work pays off. Do not rush a decision.', 'You are trying to do it all alone. Ask for advice.', 0],
        'Wheel of Fortune': ['Luck is turning in love. Be open to a chance meeting or a change of heart.', 'The same argument keeps coming back. Change your part in it.', 'A turn of luck. Be ready to act when the chance comes.', 'A slow spell, but it will pass. Save money until the wheel turns.', 1],
        'Justice': ['Be fair and be honest. What you both put in is what you will get.', 'Something is one-sided or unsaid. Clear it up.', 'Contracts, results and official matters come out fairly. Keep your papers in order.', 'Something is unfair, or a paper has a mistake. Check everything twice.', 0],
        'The Hanged Man': ['Pause before you decide. Try to see it from the other side.', 'You have waited long enough. Ask for a clear answer.', 'A delay is useful this time. Rethink the plan.', 'You are giving a lot for little return. Stop and renegotiate.', 0],
        'Death': ['An old pattern, or an old love, is ending. That makes room for something better.', 'You are holding on to something that has finished. Let it go gently.', 'One job, role or habit ends and a better one can begin.', 'You are staying where nothing grows. Plan your way out.', 0],
        'Temperance': ['A calm, balanced bond. Meet in the middle and be patient.', 'Too much too fast, or too little. Find an even pace.', 'Steady progress and careful spending work best. Mix the old with the new.', 'Work and life are out of balance, or money is leaking. Adjust one thing.', 1],
        'The Devil': ['Strong attraction, but check that it is healthy. Jealousy is not love.', 'You are breaking free of an unhealthy tie. Keep going.', 'Beware of debt, overwork or a deal that traps you.', 'You are getting out of a trap, such as a debt or a bad habit. Do not turn back.', -1],
        'The Tower': ['A truth comes out suddenly. It hurts, then it helps.', 'You feel the break coming and avoid it. An honest talk now will hurt less.', 'A sudden change at work. Keep savings, and do not build on weak ground.', 'You avoided the worst, or put it off. Fix the weak spot now.', -1],
        'The Star': ['Hope returns. Healing and an honest new beginning are possible.', 'You have lost some faith in love. Start by being kind to yourself.', 'Your work will be noticed in time. Keep the bigger dream in view.', 'You feel discouraged, but the goal is still good. Take a break, then go on.', 1],
        'The Moon': ['Things are unclear. Do not act on fear or guesses. Ask.', 'A misunderstanding is lifting. You will soon see how things really are.', 'You do not have the full picture. Do not sign or lend yet.', 'Confusion is clearing. Check the facts and then decide.', -1],
        'The Sun': ['Happiness, openness and warmth. A very good card for love.', 'The love is there, but tiredness hides it. Do something fun together.', 'Success and recognition. Show your work.', 'Good results are coming a little late. Stay positive and keep going.', 1],
        'Judgement': ['A second chance, or a clear decision about the past. Forgive, and then choose.', 'You judge yourself, or them, too harshly. Let the old mistake rest.', 'A calling, a result or an important review. Answer it honestly.', 'You keep going over an old mistake. Learn from it and apply again.', 1],
        'The World': ['Something is complete. A bond becomes whole or official.', 'One last thing is left unsaid. Say it, and you can move on.', 'You finish something big and are rewarded. Travel or a wider field may follow.', 'You are nearly there. Finish the last piece before you start anything new.', 1]
    };

    var EXTRA = window.TarotCards, K = window.Kundali, C = window.NepaliCalendar;
    CARDS = CARDS.concat(EXTRA.minor); // the Major Arcana stay first, as numerology.js counts on
    Object.assign(TOPICS, EXTRA.topics);

    // ---- Layouts. Each place: title, what it stands for, how its card is introduced ({t} is the theme), weight in a yes or no answer. ----

    var SPREADS = {
        one: { places: [['Your card', 'the message for you now', 'Right now it is about {t}.', 2]], key: [0], story: 'The heart of this reading is {0}.' },
        three: { places: [['Past', 'what brought you here', 'Behind you lies {t}.', .5], ['Present', 'where you stand', 'Now there is {t}.', 1], ['Future', 'where this is heading', 'Ahead of you is {t}.', 1.5]], key: [1, 2],
            story: 'You come from {0}. Now there is {1}, and it is moving toward {2}.' },
        love: { places: [['You', 'what you bring', 'You bring {t}.', .5], ['The other person', 'what they bring', 'From their side comes {t}.', .5], ['The bond', 'what is between you', 'Between you there is {t}.', 1], ['The test', 'what needs care', 'What tests you is {t}. A good card here shows what you must not take for granted.', 0], ['The direction', 'where it can go', 'It can grow toward {t}.', 1.5]], key: [3, 4],
            story: 'You bring {0}, and the other person brings {1}. Between you there is {2}. The test is {3}, and the bond can move toward {4}.' },
        choice: { places: [['Where you stand', 'the situation now', 'You begin from {t}.', 0], ['First path', 'what it gives you', 'This path gives {t}.', 1], ['First path, later', 'where it leads', 'It leads toward {t}.', 1.5], ['Second path', 'what it gives you', 'This path gives {t}.', 1], ['Second path, later', 'where it leads', 'It leads toward {t}.', 1.5]], key: [0],
            story: 'You begin from {0}. The first path gives {1} and leads toward {2}. The second path gives {3} and leads toward {4}.' },
        celtic: { places: [['The heart of it', 'the matter itself', 'At the centre is {t}.', 1], ['What crosses it', 'the obstacle or the other force', 'Across it lies {t}. Even a good card here has to be dealt with.', 0], ['The root', 'what it grew from', 'Underneath is {t}.', .5], ['What is passing', 'the recent past', 'Fading now is {t}.', .25], ['The best possible', 'what you can reach for', 'At its best this becomes {t}.', .5], ['What comes next', 'the near future', 'Soon you meet {t}.', 1], ['You', 'how you stand in this', 'Your own part is {t}.', .5], ['Around you', 'people and surroundings', 'Around you there is {t}.', .5], ['Hopes and fears', 'often the same thing', 'What you hope for, and perhaps fear, is {t}.', 0], ['The outcome', 'where it leads if nothing changes', 'As things stand, it leads to {t}.', 1.5]], key: [1, 9],
            story: 'At the heart of this is {0}, and {1} lies across it. It grew from {2}, while {3} is passing. At best it becomes {4}, and {5} comes next. Your own part is {6}, and around you there is {7}. You hope for, or fear, {8}. As things stand, it leads to {9}.' }
    };

    var ELEMENTS = {
        fire: ['Fire', 'Fire leads this reading. Things move through will, courage and action, so use the energy before it burns out.', 'There is no fire, so the missing piece is drive. Someone has to make the first move.'],
        water: ['Water', 'Water leads this reading. Feelings decide more here than facts do, so be honest about yours.', 'There is no water, so feelings are the blind spot. Ask what everyone feels, yourself included.'],
        air: ['Air', 'Air leads this reading. It is about thoughts, words and decisions, so a clear talk will change more than hard work.', 'There is no air, so something has not been thought through or said out loud.'],
        earth: ['Earth', 'Earth leads this reading. Money, work, home and patience matter most, so go step by step.', 'There is no earth, so plans may lack ground. Check time, money and daily routine.']
    };
    // What it means when a number comes up again, Ace to Ten.
    var NUMBERS = ['new beginnings', 'balance and partnership', 'growth and working together', 'stability, and the risk of standing still', 'struggle that leads to change', 'harmony coming back', 'testing and thinking again', 'movement and steady effort', 'nearly being finished', 'an ending that makes room'];

    var picked = [], deck = [], held = 'three';

    function spread() { return SPREADS[held]; }
    function places() { return spread().places; }
    function asked() { return $('tarot-question').value.trim(); }

    function picture(card) {
        var image = UI.svg('svg', { viewBox: '0 0 100 100', 'aria-hidden': 'true' });
        image.append(UI.svg('path', { d: card[1] }));
        return image;
    }

    function shuffled() {
        var order = CARDS.map(function (card, i) { return { card: card, astro: EXTRA.astro(i), index: i, reversed: Math.random() < .5 }; });
        for (var i = order.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1)), swap = order[i];
            order[i] = order[j];
            order[j] = swap;
        }
        return order;
    }

    function topic() { return held === 'love' ? 'love' : $('tarot-form').elements['tarot-topic'].value; }

    /** Draws any card that is still in the deck. */
    function pickAny() {
        var left = deck.map(function (_, i) { return i; }).filter(function (i) { return !deck[i].taken; });
        pick(left[Math.floor(Math.random() * left.length)]);
    }

    /** Shuffles and lays the cards out. The deck comes first on the page, so the next thing to do is always in view. */
    function start() {
        held = $('tarot-form').elements['tarot-spread'].value;
        picked = []; deck = shuffled();
        $('tarot-form').hidden = true; $('tarot-conclusion').hidden = true; $('tarot-table').hidden = false;
        $('tarot-asked').textContent = asked() ? 'Your question: ' + asked() : '';
        $('tarot-deck').replaceChildren.apply($('tarot-deck'), deck.map(function (draw, i) {
            var button = el('button', 'tarot-back');
            button.type = 'button';
            button.setAttribute('aria-label', 'Card ' + (i + 1) + ' of ' + CARDS.length + ', face down');
            button.addEventListener('click', function () { pick(i); });
            return button;
        }));
        $('tarot-spread').className = places().length > 3 ? 'many' : places().length === 1 ? 'single' : '';
        $('tarot-spread').replaceChildren.apply($('tarot-spread'), places().map(function (position) {
            var slot = el('li'), text = el('div', 'tarot-text'), empty = el('button', 'tarot-card empty', 'Tap to draw');
            empty.type = 'button';
            empty.setAttribute('aria-label', position[0] + ': draw a card for me');
            empty.addEventListener('click', pickAny); // an empty place draws a card too
            text.append(el('h3', '', position[0]), el('p', 'meta', position[1]));
            slot.append(empty, text);
            return slot;
        }));
        $('tarot-deck').hidden = false; $('tarot-rest').hidden = places().length === 1;
        $('tarot-status').textContent = (held === 'choice' ? 'Decide which option is the first path and which is the second. ' : 'Think of your question. ') + next();
        $('tarot-table').focus({ preventScroll: true });
        show($('tarot-table'));
    }

    function next() { var p = places()[picked.length]; return 'Pick a card for “' + p[0] + '”, ' + p[1] + '.'; }

    /** Scrolls only when the top of the node is out of sight. */
    function show(node) {
        var top = node.getBoundingClientRect().top;
        if (top < 90 || top > innerHeight * .5) node.scrollIntoView({ block: 'start' });
    }

    function pick(i) {
        var draw = deck[i];
        if (!draw || draw.taken || picked.length === places().length) return;
        draw.taken = true;
        $('tarot-deck').children[i].setAttribute('aria-disabled', 'true'); // stays focusable, so the keyboard keeps its place
        var slot = $('tarot-spread').children[picked.length], face = el('div', 'tarot-card' + (draw.reversed ? ' reversed' : ''));
        var focused = slot.contains(document.activeElement);
        picked.push(draw);
        face.append(picture(draw.card));
        slot.firstChild.replaceWith(face);
        slot.lastChild.append(el('p', 'tarot-name', title(draw)));
        if (picked.length === places().length) { finish(); return; }
        if (focused) $('tarot-spread').children[picked.length].firstChild.focus({ preventScroll: true });
        $('tarot-status').textContent = 'You drew ' + title(draw) + '. ' + next();
    }

    // ---- The reading ----

    function title(draw) { return draw.card[0] + (draw.reversed ? ', reversed' : ''); }
    function theme(draw) { return draw.card[draw.reversed ? 4 : 2]; }
    function fill(text) { return text.replace(/\{(\d)\}/g, function (_, i) { return theme(picked[i]); }); }
    function graha(i) { return K.GRAHA[i].name + ' ' + K.GRAHA[i].nameNe; }
    function rashi(i) { return C.RASHI[i] + ' ' + C.RASHI_NE[i]; }

    /** The element, graha and rashi that go with a card. */
    function sky(draw) {
        var a = draw.astro, name = ELEMENTS[a.element][0];
        if (a.rashi !== null) return name + '. ' + graha(a.graha) + (draw.index < 22 ? ' rules its rashi, ' : ' in ') + rashi(a.rashi) + '.';
        return name + '.' + (a.graha !== null ? ' Card of ' + graha(a.graha) + '.' : '');
    }

    /** What the card says about the chosen topic, or its advice for a general reading. */
    function about(draw) {
        var t = TOPICS[draw.card[0]], kind = topic();
        return kind === 'general' ? draw.card[6] : t[(kind === 'love' ? 0 : 2) + (draw.reversed ? 1 : 0)];
    }

    /** 1 leans yes, -1 asks to wait. A reversed good card is a delay, and a reversed hard card is a relief. */
    function lean(draw) {
        var way = TOPICS[draw.card[0]][4];
        return draw.reversed ? (way > 0 ? -.5 : way < 0 ? .5 : -.25) : way;
    }
    /** The average lean of some places, by weight, from -1 to 1. */
    function score(indexes) {
        var total = 0, weight = 0;
        indexes.forEach(function (i) { var w = places()[i][3]; total += lean(picked[i]) * w; weight += w; });
        return weight ? total / weight : 0;
    }

    /** Only a question that can be answered with yes or no gets such an answer. */
    function yesOrNo(question) {
        return /^(should|shall|will|would|can|could|is|are|am|was|were|do|does|did|has|have|may|might)\b/i.test(question) || /^के\s+(म|मेरो|मेरी|मलाई|हामी|हाम्रो|यो|त्यो|ऊ|उनी|उहाँ)/.test(question);
    }

    function answer() {
        if (held === 'choice') {
            var gap = score([1, 2]) - score([3, 4]);
            return Math.abs(gap) < .2 ? 'The two paths are close. Neither is wrong, so choose the one you would still want if nobody was watching.' : 'The cards favour the ' + (gap > 0 ? 'first' : 'second') + ' path' + (Math.abs(gap) < .6 ? ', but only a little.' : '.');
        }
        var s = score(places().map(function (_, i) { return i; })), way = s >= .4 ? 0 : s <= -.25 ? 2 : 1;
        if (yesOrNo(asked())) return ['The cards lean toward yes. The way looks open, so take the next step.', 'The cards are mixed. It can go either way, and what you do next matters most.', 'The cards say not yet. Something needs to be settled first.'][way];
        return ['The cards are open and supportive. Move forward.', 'The cards show both help and resistance. Go carefully and stay flexible.', 'The cards ask for patience. Deal with what is unsettled before you push ahead.'][way];
    }

    /** What the cards show as a group, which no single card says: elements, big cards, numbers, people and reversals. */
    function patterns() {
        var n = picked.length, out = [], count = {}, ranks = {}, major = 0, court = 0, reversed = 0;
        if (n < 3) return out;
        Object.keys(ELEMENTS).forEach(function (e) { count[e] = 0; });
        picked.forEach(function (d) {
            count[d.astro.element]++;
            if (d.reversed) reversed++;
            if (d.index < 22) { major++; return; }
            var rank = (d.index - 22) % 14;
            if (rank > 9) court++; else ranks[rank] = (ranks[rank] || 0) + 1;
        });
        if (major >= n / 2) out.push(major + ' of the ' + n + ' cards are Major Arcana. This is a bigger chapter of your life, not a passing mood.');
        else if (!major) out.push('There is no Major Arcana card. This is an everyday matter, and it is mostly in your own hands.');
        var top = Object.keys(count).sort(function (a, b) { return count[b] - count[a]; });
        if (count[top[0]] >= n / 2 && count[top[0]] > count[top[1]]) out.push(ELEMENTS[top[0]][1]);
        if (n >= 5) { var none = top.filter(function (e) { return !count[e]; }); if (none.length === 1) out.push(ELEMENTS[none[0]][2]); }
        if (held === 'three') {
            var pair = [picked[1].astro.element, picked[2].astro.element].sort().join('-');
            if (pair === 'fire-water' || pair === 'air-earth') out.push('The present and the future belong to ' + pair.replace('-', ' and ') + ', which pull against each other. Expect an adjustment between the two.');
        }
        Object.keys(ranks).forEach(function (r) { if (ranks[r] > 1) out.push('The number ' + EXTRA.RANKS[r].toLowerCase() + ' comes up ' + (ranks[r] === 2 ? 'twice' : ranks[r] + ' times') + '. It points to ' + NUMBERS[r] + '.'); });
        if (court >= Math.max(2, n * .4)) out.push(court + ' court cards came up, so other people have a large say in this. Ask who each one reminds you of.');
        if (reversed === n) out.push('Every card is reversed, so rest and rethink before you push.');
        else if (!reversed) out.push('Every card is upright, so things are free to move.');
        else if (reversed > n / 2) out.push('More than half of the cards are reversed. Look inward first, as the block is closer to you than it seems.');
        return out;
    }

    /** Links between the cards and the birth chart, when birth details are entered under Rashi and Kundali. */
    function chart() {
        var birth = window.KundaliUI.readBirth('birth');
        if (birth.problem || birth.minutes === null || !birth.place) return [];
        var k = K.compute(birth.ad, birth.minutes, birth.place), now = Date.now(), moon = k.graha[1].rashi, out = [];
        var period = k.dasha.find(function (d) { return d.start <= now && now < d.end; });
        var names = function (test) { return picked.filter(test).map(function (d) { return d.card[0]; }).join(' and '); };
        var mine = names(function (d) { return d.astro.rashi === moon; }), ruled = period && names(function (d) { return d.astro.graha === period.lord; });
        if (mine) out.push(mine + ' belongs to ' + rashi(moon) + ', your Moon rashi. Take that message personally.');
        if (ruled) out.push(ruled + ' belongs to ' + graha(period.lord) + ', whose mahadasha you are in until ' + new Date(period.end).getUTCFullYear() + '. It fits the years you are living through now.');
        return out.length ? out : ['None of these cards share your Moon rashi or your present mahadasha, so this is a matter of the moment.'];
    }

    function finish() {
        picked.forEach(function (draw, i) {
            $('tarot-spread').children[i].lastChild.append(el('p', 'tarot-sky', sky(draw)), el('p', '', places()[i][2].replace('{t}', theme(draw)) + ' ' + draw.card[draw.reversed ? 5 : 3]), el('p', 'tarot-about', about(draw)));
        });
        var box = $('tarot-conclusion'), buttons = el('div', 'form-buttons'), again = el('button', 'generate', 'Shuffle again'), fresh = el('button', 'generate quiet', 'Ask something else');
        again.type = fresh.type = 'button';
        again.addEventListener('click', start);
        fresh.addEventListener('click', function () { home(); $('tarot-question').focus({ preventScroll: true }); });
        buttons.append(again, fresh);
        var parts = [el('h3', '', asked() ? 'Your answer' : 'Conclusion'), el('p', 'takeaway', answer()), el('p', '', fill(spread().story))];
        [['What the cards say together', patterns()], ['With your birth chart', chart()]].forEach(function (group) {
            if (!group[1].length) return;
            parts.push(el('h4', '', group[0]));
            group[1].forEach(function (text) { parts.push(el('p', '', text)); });
        });
        var key = spread().key;
        if (held === 'choice') key = [0, score([1, 2]) >= score([3, 4]) ? 2 : 4];
        parts.push(el('h4', '', 'What to do'), el('p', '', key.map(function (i) { return picked[i].card[6]; }).join(' ')), buttons);
        box.replaceChildren.apply(box, parts);
        $('tarot-status').textContent = 'Your reading';
        $('tarot-deck').hidden = true; $('tarot-rest').hidden = true;
        box.hidden = false;
        $('tarot-table').focus({ preventScroll: true });
        show($('tarot-table'));
    }

    function home() {
        $('tarot-form').hidden = false; $('tarot-table').hidden = true; $('tarot-conclusion').hidden = true;
        show($('tarot-form'));
    }

    $('tarot-form').addEventListener('submit', function (event) { event.preventDefault(); start(); });
    $('tarot-form').addEventListener('change', function () { $('tarot-topics').hidden = $('tarot-form').elements['tarot-spread'].value === 'love'; });
    $('tarot-rest').addEventListener('click', function () { while (picked.length < places().length) pickAny(); });

    // Shared with numerology.js, which names a birth card.
    window.Tarot = { cards: CARDS, picture: picture };
})();
