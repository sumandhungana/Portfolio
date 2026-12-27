/*
 * Plain-language reading of a kundali. No DOM. Traditional meanings of each graha in each house,
 * grouped by the four aims of life, with a short conclusion for each part and for the whole.
 */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.KundaliReading = factory();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var HOUSE = ['self and body', 'money, family and speech', 'courage and siblings', 'home and mother', 'learning, children and creativity', 'daily work, health and rivals',
        'marriage and partners', 'change and hidden things', 'luck, faith and teachers', 'career and reputation', 'income and friends', 'rest, spending and faraway places'];

    // Rashi, in zodiac order: [description, one word]
    var NATURE = [
        ['bold and direct, quick to start things', 'bold'], ['steady and loyal, fond of comfort', 'steady'], ['curious and talkative, never short of ideas', 'curious'],
        ['caring and protective, with a long memory', 'caring'], ['warm and proud, happiest when appreciated', 'warm'], ['careful and helpful, with an eye for detail', 'careful'],
        ['fair and charming, always looking for balance', 'fair'], ['intense and private, hard to fool', 'intense'], ['hopeful and honest, always ready to explore', 'hopeful'],
        ['patient and responsible, built for the long climb', 'patient'], ['independent and original, with a mind of your own', 'independent'], ['gentle and imaginative, quick to feel what others feel', 'gentle']
    ];

    // Graha in houses 1 to 12. + is traditionally an easy placement, - one that takes effort.
    var MEANING = [
        [ // Sun
            '+You walk in and people notice. Leading feels natural, as long as pride stays in check.',
            '-Your words carry weight, sometimes too much. Soft speech keeps both family and money close.',
            '+You have real courage. You do best when you act on your own idea.',
            '-Home and ambition pull in different directions. Peace comes when you stop trying to rule both.',
            '+You are creative and sharp, and you enjoy being seen for it.',
            '+Competition wakes you up. You tend to outlast rivals and solve hard problems.',
            '-You attract strong partners. Love works when neither of you has to win.',
            '-Life remakes you more than once. Each time you come back knowing yourself better.',
            '+You live by principles. Teachers and elders often open doors for you.',
            '+This is one of the best seats for the Sun. Career and recognition come through responsibility.',
            '+Influential friends and big goals suit you. Your network helps you earn.',
            '-You shine away from the spotlight. Quiet work or a distant place may suit you well.'
        ],
        [ // Moon
            '+Your feelings show on your face. People find you warm and easy to approach.',
            '+Family and good food are your comfort. Money comes and goes like a tide, so save at high tide.',
            '+Your mind loves stories, messages and short trips. Talking is how you heal.',
            '+Home is your anchor. A close bond with your mother or your roots gives you strength.',
            '+You have a playful heart and a strong imagination. Children and art bring you joy.',
            '-You worry about small things and take care of everyone. Take care of yourself too.',
            '+You feel most complete with a partner, and you read people well.',
            '-You feel things deeply and say little. Trusting one person with it changes a lot.',
            '+Faith, travel and learning calm your mind. Luck finds you when you explore.',
            '+The public responds to you. Your work may change shape, but people remember your care.',
            '+Friends feel like family. Many of your wishes come true through them.',
            '-You need more solitude than most. Sleep, dreams and quiet refill you.'
        ],
        [ // Mars
            '-You have energy to burn and little patience. Give it a sport or a goal before it becomes an argument.',
            '-You earn fast, spend fast and speak faster. A pause before each saves you trouble.',
            '+You are fearless. Bold moves and hands-on skills are your gift.',
            '-The house can heat up quickly. Put that energy into building or fixing something.',
            '-You think fast and take risks. Great for games and ideas, less so for gambling.',
            '+You are a born fighter. Obstacles and rivals usually give way first.',
            '-Relationships have spark and friction. Choose someone who enjoys a lively debate.',
            '-You stay calm in a crisis and get restless without one. Avoid needless risks.',
            '-You fight for what you believe. Leave room for people who believe otherwise.',
            '+You are driven and hard to stop. Work that needs action or technical skill suits you.',
            '+You chase goals and usually catch them. Effort turns into income.',
            '-Your anger hides until it leaks out. Exercise and honest talk keep it moving.'
        ],
        [ // Mercury
            '+You are quick, witty and youthful. Your mind is the first thing people notice.',
            '+You have a way with words, and it can earn you money.',
            '+You were made to write, talk and trade. Ideas arrive faster than you can note them.',
            '+Your home is full of books, talk or screens. You think best in familiar places.',
            '+You learn quickly and teach well. Puzzles and plans are your playground.',
            '-You spot every mistake, including your own. Use it at work and switch it off at night.',
            '+You need a partner you can talk to. Good conversation is your love language.',
            '+You are a natural detective. Research, secrets and deep topics pull you in.',
            '+You collect knowledge everywhere. Study and travel widen your luck.',
            '+Your career grows through communication, numbers or business.',
            '+Clever friends and good contacts bring in ideas and income.',
            '-Your mind wanders at night. Writing things down turns worry into insight.'
        ],
        [ // Jupiter
            '+You carry a natural optimism. People trust you and ask for your advice.',
            '+Family values and wise speech support you. Wealth tends to grow with patience.',
            '-You have more wisdom than push. Things move once you take the first step yourself.',
            '+You have a generous home and inner peace. Comfort tends to increase with age.',
            '+This is a lovely place for Jupiter. Learning, children and good judgement bless you.',
            '-You help everyone, and some take advantage. Kindness with limits works best.',
            '+You tend to attract a wise, supportive partner. Marriage can help you grow.',
            '-Life teaches you through its turning points. You find meaning where others see loss.',
            '+Luck is on your side. Teachers, faith and travel all lift you.',
            '+You earn respect through honest work. People see you as a guide.',
            '+Gains come through good people. Your circle grows, and so do your hopes.',
            '+You give freely and are quietly protected. Spiritual life suits you.'
        ],
        [ // Venus
            '+You have charm and good taste. People enjoy simply being around you.',
            '+Sweet speech and a love of fine things. Money often comes with beauty or art.',
            '+You express yourself with style. Art, music or design may come easily.',
            '+You make any place feel beautiful. Home and comfort mean a lot to you.',
            '+You are romantic and creative. Love often begins with play.',
            '-You give a lot in love and at work. Check that it comes back.',
            '+Love matters deeply to you, and you are good at it. Partnership brings happiness.',
            '-You love intensely and privately. Trust, once built, goes very deep.',
            '+You find beauty in travel, culture and belief. Love may come from afar.',
            '+People like working with you. Creative or people-facing work suits you.',
            '+You have a pleasant social life, and friends bring opportunities.',
            '+You enjoy private pleasures and quiet luxury. Just keep an eye on spending.'
        ],
        [ // Saturn
            '-You grew up early. Life gets lighter as you age, and your discipline becomes your charm.',
            '-Money comes slowly but stays. Your words are few and worth hearing.',
            '+You have quiet determination. You finish what others only begin.',
            '-Home came with duties. You find real peace in the one you build yourself.',
            '-You take fun seriously. Slow learning becomes deep skill.',
            '+You outwork every problem. Rivals tire long before you do.',
            '+You take commitment seriously. Love may come late, but it is made to last.',
            '-You are tougher than you look. Slow changes teach you patience and depth.',
            '-You question belief until it proves itself. Your faith is earned, not borrowed.',
            '+You climb slowly to a high place. Hard work brings lasting respect.',
            '+Your gains are steady and long term. A few loyal friends beat a crowd.',
            '-You carry worries silently. Rest and time alone are medicine, not laziness.'
        ],
        [ // Rahu
            '-You are magnetic and hard to define. Be yourself before you reinvent yourself.',
            '-You are hungry for more, in money and in taste. Know what enough looks like.',
            '+You are daring and media-smart. Unusual ideas take you far.',
            '-You feel restless at home. You may settle far from where you began.',
            '-Your ideas are original and your crushes intense. Think twice before a gamble.',
            '+You beat rivals with unusual tactics. Tricky problems are your speciality.',
            '-You are drawn to people unlike you. Look past the first excitement.',
            '-Mysteries fascinate you. Sudden turns make your story interesting.',
            '-You question tradition and find your own truth, perhaps in another culture.',
            '+You have big ambition and an unusual career path. You can become widely known.',
            '+This is a strong place for Rahu. Large networks and large goals bring gains.',
            '-Foreign places and dreams call you. Stay grounded and watch hidden expenses.'
        ],
        [ // Ketu
            '-You seem a little elsewhere. You care less for image and more for meaning.',
            '-Money and small talk do not impress you. Keep track of both anyway.',
            '+You have quiet courage. You act without needing applause.',
            '-You may feel like a guest at home. Your real shelter is within.',
            '-You know things without knowing how. Trust it, then check it.',
            '+Problems fade when you stop feeding them. Rivals rarely hold you back.',
            '-You need space even in love. A partner who understands silence is gold.',
            '-You have strong intuition for what is hidden. Letting go is your superpower.',
            '+Your spirituality is your own, beyond rules and ritual.',
            '-Titles matter little to you. Work must have meaning, or you drift away.',
            '+You want less, and often receive more. A small circle is enough.',
            '+This is a natural place for Ketu. Solitude and spiritual practice bring peace.'
        ]
    ];

    // What a dasha of each graha is good for.
    var ADVICE = ['step forward and take responsibility', 'look after your heart and your home', 'act with courage, not anger', 'learn, write and make connections', 'study, teach and say yes to growth',
        'enjoy beauty and care for your relationships', 'work patiently and keep your promises', 'try something new without losing yourself', 'let go of what no longer fits'];

    var PARTS = [
        { title: 'Self and purpose', aim: 'Dharma धर्म', houses: [1, 5, 9], easy: 'Trust your own direction.', effort: 'Confidence grows with time, so do not rush it.' },
        { title: 'Money and work', aim: 'Artha अर्थ', houses: [2, 6, 10], easy: 'Steady effort pays you back.', effort: 'Plan ahead and skip the shortcuts.' },
        { title: 'Love and people', aim: 'Kama काम', houses: [3, 7, 11], easy: 'The people around you are your strength.', effort: 'Listen first, then speak plainly.' },
        { title: 'Home and inner life', aim: 'Moksha मोक्ष', houses: [4, 8, 12], easy: 'You recover well when you protect your quiet time.', effort: 'Make rest a habit, not a reward.' }
    ];

    function ordinal(n) { return n + (['th', 'st', 'nd', 'rd'][n] || 'th'); }
    function article(word) { return (/^[aeiou]/.test(word) ? 'an ' : 'a ') + word; }
    function list(items) { return items.length < 2 ? items.join('') : items.slice(0, -1).join(', ') + ' and ' + items[items.length - 1]; }
    function verb(items, one, many) { return items.length === 1 ? one : many; }

    // Rahu and Ketu take no article, but the Sun and Moon do.
    function planet(g) { return (/^(Sun|Moon)$/.test(g.graha.key) ? 'the ' : '') + g.graha.key; }
    function capital(text) { return text[0].toUpperCase() + text.slice(1); }

    function concludePart(part, items) {
        if (!items.length) return 'No planets sit here, which is common. This side of life tends to run quietly in the background.';
        var easy = items.filter(function (i) { return i.easy; }).map(function (i) { return i.planet; });
        var effort = items.filter(function (i) { return !i.easy; }).map(function (i) { return i.planet; });
        if (!effort.length) return capital(list(easy)) + verb(easy, ' works', ' work') + ' in your favour here. ' + part.easy;
        if (!easy.length) return capital(list(effort)) + verb(effort, ' asks', ' ask') + ' for patience here. ' + part.effort;
        return capital(list(easy)) + verb(easy, ' helps', ' help') + ' you here, while ' + list(effort) + verb(effort, ' asks', ' ask') + ' for patience. ' + part.effort;
    }

    /** kundali: result of Kundali.compute, now: timestamp for the current dasha. */
    function read(kundali, now) {
        var lagna = NATURE[kundali.lagna.rashi], moon = NATURE[kundali.graha[1].rashi];

        var parts = PARTS.map(function (part) {
            var items = [];
            part.houses.forEach(function (house) {
                kundali.graha.forEach(function (g, i) {
                    if (g.house !== house) return;
                    var text = MEANING[i][house - 1];
                    items.push({ graha: g.graha, planet: planet(g), title: g.graha.key + ' in the ' + ordinal(house) + ' house', theme: HOUSE[house - 1], easy: text[0] === '+', text: text.slice(1) });
                });
            });
            return { title: part.title, aim: part.aim, houses: 'Houses ' + list(part.houses), items: items, conclusion: concludePart(part, items) };
        });

        var most = Math.max.apply(null, parts.map(function (p) { return p.items.length; }));
        var busiest = parts.filter(function (p) { return p.items.length === most; }).map(function (p) { return p.title.toLowerCase(); });
        var period = kundali.dasha.find(function (p) { return p.start <= now && now < p.end; });
        var conclusion = [
            (lagna === moon ? 'You are ' + article(lagna[1]) + ' person, inside and out.' : 'You are ' + article(lagna[1]) + ' person with ' + article(moon[1]) + ' heart.') +
                ' Your planets gather most around ' + list(busiest) + ', so much of your story unfolds there.'
        ];
        if (period) {
            var lord = kundali.graha[period.lord];
            conclusion.push('You are now in your ' + lord.graha.key + ' period, which lasts until ' + new Date(period.end).getUTCFullYear() + '. It brings ' + HOUSE[lord.house - 1] +
                ' to the front. The best use of this time is to ' + ADVICE[period.lord] + '.');
        }
        return { lagna: 'People see you as ' + lagna[0] + '.', moon: 'Inside, you are ' + moon[0] + '.', parts: parts, conclusion: conclusion };
    }

    return { read: read };
});
