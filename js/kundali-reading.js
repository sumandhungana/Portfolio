/*
 * Plain-language reading of a kundali. No DOM. Traditional meanings of each graha in each house,
 * of each house lord in each house, and of grahas sitting together, grouped by the four aims of life,
 * with a short conclusion for each part and for the whole.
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

    // Lord of houses 1 to 12 (rows) placed in houses 1 to 12.
    var LORD_IN = [
        [ // 1st lord
            'You are your own strongest support. Health, confidence and independence come from within.',
            'You put your energy into earning and family. Your own effort builds your savings.',
            'You are self-made. Courage, siblings and your own skills carry you forward.',
            'Your happiness is tied to home, mother and property. You need roots to feel like yourself.',
            'Your identity is creative. Learning, children and original ideas bring out your best.',
            'You define yourself by solving problems. Watch your health and do not make every task a battle.',
            'You find yourself through other people. A partner strongly shapes your direction.',
            'You go through deep changes and come out wiser. Protect your energy and health.',
            'You are fortunate by nature. Teachers, father and faith support who you become.',
            'You are known for what you do. Your career and your identity grow together.',
            'You reach goals through friends and networks. Gains come from being yourself.',
            'You are drawn to foreign places, solitude or service. You need private time to stay strong.'
        ],
        [ // 2nd lord
            'You earn through your own name and effort. Family values show in your personality.',
            'Money and family life have a firm base. You are good at saving and speaking well.',
            'Income comes through skill, writing, sales or siblings. Courage improves your earnings.',
            'Wealth goes into home, land and vehicles. Your mother or family property may help you.',
            'You can earn through ideas, teaching or wise investments. Family supports your learning.',
            'Money can be lost to debt or disputes. Service work and careful budgets protect it.',
            'Marriage and partnerships affect your finances. A partner may bring wealth or share your costs.',
            'Savings go up and down. Inheritance or shared money is possible, so keep good records.',
            'Fortune supports your wealth. Family blessings, teaching or travel can bring income.',
            'You earn through career and reputation. Your voice is an asset at work.',
            'This is one of the best placements for wealth. Income turns into savings, often through friends.',
            'Money flows out easily, often for travel, family or good causes. Save before you spend.'
        ],
        [ // 3rd lord
            'You are bold and self-driven. You make your own chances instead of waiting for them.',
            'Your skills and voice bring money. Siblings may be involved in family finances.',
            'Your courage and communication are strong. Siblings and short travel play a big part.',
            'Your effort goes into home and comfort. A sibling may live close or help the family.',
            'You express ideas with confidence. Writing, performance or media can suit you.',
            'You fight hard and win through persistence. Avoid small quarrels with siblings and coworkers.',
            'You meet partners through communication, travel or work. A relationship needs effort and open talk.',
            'Courage comes and goes. Research and hidden skills suit you, but think before taking risks.',
            'Your own effort creates your luck. Travel, publishing or teaching can open doors.',
            'You build a career by taking initiative. Communication and hands-on skill bring notice.',
            'Bold effort turns into gains. Siblings and friends help you earn.',
            'Effort goes into faraway places or private work. Rest before your drive runs out.'
        ],
        [ // 4th lord
            'You carry home within you. Mother, education and comfort shape your character.',
            'Family property and education support your wealth. Home and money grow together.',
            'You build comfort through your own effort. You may move house or live near siblings.',
            'Home life is strong. Property, a caring mother and inner peace are well supported.',
            'A happy home feeds your learning and creativity. Children bring comfort.',
            'Peace at home takes work. Health, debt or disputes about property need attention.',
            'Marriage brings a home and comfort. Your partner may be close to your family.',
            'Home may change suddenly, or early life may feel unsettled. Peace comes from inner work.',
            'Your family brings luck. Property, higher study and blessings from elders support you.',
            'Your home and career are linked. You may work from home, in property or in education.',
            'Property and family connections bring gains. Friends feel like home.',
            'You may live far from your birthplace. Comfort comes from quiet and spiritual places.'
        ],
        [ // 5th lord
            'You are intelligent and creative by nature. Children and learning are central to your life.',
            'Your intelligence earns money. Good advice, teaching or investment supports your family.',
            'You turn ideas into action. Writing, media or creative skills are well supported.',
            'Learning brings inner peace. Children and education add happiness to your home.',
            'Your mind and creativity are strong. Good judgement, children and past good deeds support you.',
            'Studies or children may bring worry at first. Your mind is excellent at solving problems.',
            'Romance can lead to marriage. Your partner is likely to be intelligent or creative.',
            'Your mind goes deep into research and hidden subjects. Avoid speculation with money.',
            'This is a very lucky link. Learning, faith and good teachers lift your whole life.',
            'Your intelligence builds your career. Advice, teaching and creative work bring respect.',
            'Ideas bring income. Children, students or friends help your wishes come true.',
            'Your imagination is rich and private. Study abroad or spiritual learning suits you.'
        ],
        [ // 6th lord
            'You are a fighter, and you may take on too much. Look after health and avoid needless conflict.',
            'Money comes through service and hard work. Keep debt and family arguments small.',
            'You face rivals with courage. Tension with siblings or coworkers is possible.',
            'Work stress can enter the home. Keep loans and property matters clear.',
            'You learn by overcoming difficulty. Exams and competition suit you, but manage worry.',
            'You handle rivals, illness and debt well. This is a strong placement for service or law.',
            'Work and marriage can pull against each other. Handle disagreements early and fairly.',
            'Troubles often cancel each other out. You gain from situations that defeat others.',
            'You may differ with teachers or father. Your beliefs grow through testing.',
            'A career in service, health, law or competition suits you. Hard work earns the position.',
            'You gain by solving problems for others. Choose friends carefully and avoid lending freely.',
            'Rivals lose their power, and expenses may go to health or service. Quiet work suits you.'
        ],
        [ // 7th lord
            'Partnership is part of your identity. A partner has a strong influence on your choices.',
            'Marriage affects money and family. Business partnerships can add to your income.',
            'You and your partner grow through effort and talk. You may meet through work, travel or siblings.',
            'A partner brings comfort and a settled home. Family approval matters in marriage.',
            'Love and romance lead to partnership. You enjoy a playful, intelligent companion.',
            'Relationships need patience, as work or health can create distance. Choose with care.',
            'Marriage and partnership are strong. Your partner has a clear personality and stands beside you.',
            'Relationships change you deeply. Trust and honesty about shared money are essential.',
            'Marriage brings luck. Your partner may share your beliefs or come from another place.',
            'Partnership and career support each other. You may meet at work or build something together.',
            'You gain through partnership. A friend may become a partner, or a partner widens your circle.',
            'Your partner may come from far away, or you may spend time apart. Give each other space.'
        ],
        [ // 8th lord
            'Life reshapes you several times. You have deep insight, so care for your health and nerves.',
            'Family money may rise and fall. Speak carefully and keep savings separate from risk.',
            'Your courage is tested and then becomes real. Research and investigation suit you.',
            'Home or property may change unexpectedly. Inner calm is something you build slowly.',
            'Your mind likes mysteries. Avoid gambling and be patient with children and studies.',
            'Difficulties defeat each other here. You come out of trouble stronger than before.',
            'Marriage brings major change. Be open about money and fears from the beginning.',
            'You are resilient and handle crisis well. Research, healing and hidden knowledge suit you.',
            'Your beliefs change through experience. Luck may pause, then return in a new form.',
            'Your career may take sharp turns. Work in research, insurance, healing or crisis suits you.',
            'Gains can be sudden or irregular. Choose friends slowly and do not depend on quick profit.',
            'Hidden worries lose their hold with time. Solitude and spiritual practice give relief.'
        ],
        [ // 9th lord
            'Luck walks with you. Faith, father and teachers shape your character, and help arrives when needed.',
            'Fortune supports family and wealth. Your words can teach and guide others.',
            'You make luck through your own courage. Travel, writing and siblings open doors.',
            'Blessings come through mother, home and property. Your home may be a place of learning.',
            'This is one of the luckiest placements. Learning, children and wise choices are blessed.',
            'Luck comes through service and hard work. Beliefs may be tested before they settle.',
            'Luck often rises after marriage. A partner may be wise, principled or from another place.',
            'Luck is hidden and arrives after change. Deep study and research bring your blessings.',
            'Fortune is strong. Teachers, father, faith and long journeys support you.',
            'This is a strong link for success. Good principles and good fortune raise your career.',
            'Good luck turns into gains. Elders and well-placed friends help you.',
            'Luck waits far from home. Foreign places, charity and spiritual life bring rewards.'
        ],
        [ // 10th lord
            'You are self-made and career-minded. People know you through your work.',
            'Career builds family wealth. Speech, finance or a family business can suit you.',
            'You advance through initiative. Communication, media, sales or technical skill fits you.',
            'Work and home are connected. Property, education or work from home may suit you.',
            'Your career needs creativity and intelligence. Teaching, advice or the arts bring respect.',
            'You succeed in service, health, law or competitive fields. Discipline matters more than luck.',
            'Career grows through partnership, clients or business. Your partner may influence your work.',
            'Your career has breaks and restarts. Research or behind-the-scenes work suits you.',
            'Your work follows your principles. Teachers and good fortune help you rise.',
            'Your career is strong. You gain respect, responsibility and a clear place in public life.',
            'Work brings steady gains. Large organisations and networks support your progress.',
            'Your career may take you abroad or behind the scenes. Hospitals, travel or research may suit you.'
        ],
        [ // 11th lord
            'You attract gains through your own personality. Goals and friends matter a lot to you.',
            'Income becomes savings. This is a strong placement for building family wealth.',
            'Gains come through effort, skill and siblings. Being bold pays.',
            'Gains go into home, land and comfort. Family connections help you.',
            'Ideas, children and creative work bring gains. Friends value your intelligence.',
            'You earn through service and problem solving. Watch for disputes over money with friends.',
            'Partnership brings income. Marriage or business widens your circle.',
            'Gains are irregular or come through shared money. Avoid shortcuts and risky promises.',
            'Good fortune supports income. Teachers, travel and principles lead to gains.',
            'Your career fulfils your goals. Influential people help you succeed.',
            'Income and friendships are strong. Many of your wishes can come true with time.',
            'Money comes in and goes out. Foreign links can bring gains, but plan your spending.'
        ],
        [ // 12th lord
            'You are private and imaginative, and may live far from home. Guard your energy.',
            'Money can slip away through family needs or generosity. Budget before you give.',
            'Effort may go unseen. Travel and private creative work suit you.',
            'You may leave your birthplace, or spend heavily on home. Peace comes in quiet corners.',
            'Your imagination is strong. Children or studies may involve distance or expense.',
            'Losses turn into victories. You overcome debt and rivals with patience.',
            'A partner may come from far away. Private time and clear spending rules help marriage.',
            'Hidden problems lose their strength. You gain wisdom from letting go.',
            'Faith and long journeys draw you. You spend on travel, learning or charity.',
            'Work may involve foreign places, hospitals or quiet roles. Recognition can come late.',
            'Gains and expenses run together. Foreign friends or large causes bring benefit.',
            'You are comfortable with solitude. Spiritual life, sleep and foreign places support you.'
        ]
    ];

    // Two grahas in one house, by index.
    var TOGETHER = {
        '0-1': 'Will and feeling act as one. You are focused, but moods can cloud your view of yourself.',
        '0-2': 'Strong drive and leadership. Keep temper and pride from taking over.',
        '0-3': 'A sharp mind and clear speech, traditionally called Budhaditya yoga. Good for study and work.',
        '0-4': 'Principle and authority combine. People may look to you for guidance.',
        '0-5': 'Charm meets pride. Love improves when both people get to shine.',
        '0-6': 'Authority and duty pull against each other, often around a father or boss. Success comes with time.',
        '0-7': 'A strong wish for recognition. Stay honest about your motives and your light grows.',
        '0-8': 'The ego softens. You may doubt yourself, yet you see beyond status.',
        '1-2': 'Quick feelings and quick action, traditionally good for earning. Pause before reacting.',
        '1-3': 'Mind and emotion talk to each other. You are witty, adaptable and sometimes restless.',
        '1-4': 'Warmth and wisdom together. You are kind, hopeful and often respected.',
        '1-5': 'Gentle, artistic and affectionate. You love comfort and beauty.',
        '1-6': 'Serious feelings and early maturity. Share the load instead of carrying it alone.',
        '1-7': 'A powerful imagination that can turn into worry. Routine and rest steady you.',
        '1-8': 'Strong intuition and a need to withdraw. You sense more than you say.',
        '2-3': 'A fast, debating mind. Great for technical work, but soften sharp words.',
        '2-4': 'Action guided by principle. You do well when you fight for something worthwhile.',
        '2-5': 'Passion and attraction run high. Creative energy is strong, so keep love patient.',
        '2-6': 'One pushes and one holds back. Channelled well, this gives great endurance.',
        '2-7': 'Intense ambition and risk. Slow down before big moves.',
        '2-8': 'Sudden energy and sharp focus. Good for technical skill, but avoid haste.',
        '3-4': 'Knowledge and judgement combine. Teaching, writing and advising suit you.',
        '3-5': 'Graceful speech and good taste. Art, design and business are favoured.',
        '3-6': 'A careful, methodical mind. You learn slowly and forget little.',
        '3-7': 'Clever and unconventional thinking. Check facts before you trust a shortcut.',
        '3-8': 'An intuitive, unusual mind. Write things down so ideas do not scatter.',
        '4-5': 'Two teachers together. You have knowledge and taste, but may be pulled between duty and pleasure.',
        '4-6': 'Growth with discipline. Progress is slow, solid and long lasting.',
        '4-7': 'You question tradition and seek your own truth. Choose teachers carefully.',
        '4-8': 'Wisdom turns inward. This favours spiritual study and simple living.',
        '5-6': 'Loyal love and patient craft. Relationships and art improve with age.',
        '5-7': 'Strong desire and unusual attractions. Enjoy the excitement, but keep your standards.',
        '5-8': 'Love with a touch of detachment. You want depth more than display.',
        '6-7': 'Heavy ambition and pressure. Steady routine turns it into real achievement.',
        '6-8': 'Discipline and detachment. You can do hard work without needing praise.'
    };

    var NODE_NATURE = { 7: 'Rahu magnifies whatever it touches', 8: 'Ketu loosens your grip on whatever it touches' };
    var EXALTED = [0, 1, 9, 5, 3, 11, 6]; // rashi of exaltation, Sun to Saturn. The opposite rashi is the fall.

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

    function lordOf(houses) { return list(houses.map(ordinal)) + ' lord'; }
    function matters(houses) { return list(houses.map(function (h) { return 'the ' + ordinal(h) + ' house (' + HOUSE[h - 1] + ')'; })); }
    function has(houses, wanted) { return houses.some(function (h) { return wanted.indexOf(h) >= 0; }); }

    // A lord of an angle joined with a lord of a trine.
    function rajaYoga(a, b) {
        function joined(x, y) {
            return x.rules.some(function (h) { return [1, 4, 7, 10].indexOf(h) >= 0 && y.rules.some(function (t) { return t !== h && [1, 5, 9].indexOf(t) >= 0; }); });
        }
        return joined(a, b) || joined(b, a);
    }

    function strength(g, i, rashiNames) {
        var notes = [], sign = rashiNames[g.rashi];
        if (i > 6) return '';
        if (g.rashi === EXALTED[i]) notes.push('Exalted (उच्च) in ' + sign + ', so it gives its best results.');
        else if (g.rashi === (EXALTED[i] + 6) % 12) notes.push('Debilitated (नीच) in ' + sign + ', so results come after extra effort.');
        else if (g.signLord === i) notes.push('In its own rashi (स्वगृही), ' + sign + ', so it is comfortable and dependable.');
        if (has(g.rules, [4, 7, 10]) && has(g.rules, [5, 9])) notes.push('It is the yogakaraka (योगकारक) for your ascendant, one of your most helpful planets.');
        if (g.retrograde) notes.push('Retrograde (वक्री), so its lessons turn inward and often repeat.');
        return notes.join(' ');
    }

    /** Everything about one graha: its house, the houses it rules, its company and its strength. */
    function detail(kundali, i, rashiNames) {
        var g = kundali.graha[i], name = g.graha.key, here = ordinal(g.house) + ' house', node = i > 6;
        var others = kundali.graha.map(function (o, k) { return { g: o, index: k }; }).filter(function (o) { return o.g.house === g.house && o.index !== i; });
        var lines = [['In the ' + here, MEANING[i][g.house - 1].slice(1)]], title;

        if (node) {
            var lord = kundali.graha[g.signLord], company = [];
            others.forEach(function (o) { company = company.concat(o.g.rules); });
            company.sort(function (a, b) { return a - b; });
            title = name + ' in the ' + here + (company.length ? ' with the ' + lordOf(company) + (company.length > 1 ? 's' : '') : ', ruled by the ' + lordOf(lord.rules));
            lines.push(['Sign lord', NODE_NATURE[i] + ' and works through the lord of its rashi. ' + rashiNames[g.rashi] + ' belongs to ' + planet(lord) + ', your ' + lordOf(lord.rules) +
                (lord.house === g.house ? ', which sits here too. That makes this placement stronger.' :
                    ', which sits in the ' + ordinal(lord.house) + ' house. So the results also show up in ' + HOUSE[lord.house - 1] + '.')]);
        } else {
            title = name + ' in the ' + here + ' as ' + lordOf(g.rules);
            g.rules.forEach(function (house) {
                lines.push([ordinal(house) + ' lord in ' + ordinal(g.house), LORD_IN[house - 1][g.house - 1]]);
            });
        }
        // Each pair is explained once, under the later graha. Rahu and Ketu come last, so they always show theirs.
        others.filter(function (o) { return o.index < i; }).forEach(function (o) {
            var text = TOGETHER[o.index + '-' + i];
            if (node) text = 'It is your ' + lordOf(o.g.rules) + ', so ' + name + ' also affects ' + matters(o.g.rules) + '. ' + text;
            else if (rajaYoga(o.g, g)) text += ' As ' + lordOf(o.g.rules) + ' and ' + lordOf(g.rules) + ', they form a raja yoga (राजयोग), a sign of success.';
            lines.push(['With ' + planet(o.g), text]);
        });
        var power = strength(g, i, rashiNames);
        if (power) lines.push(['Strength', power]);
        return {
            graha: g.graha, planet: planet(g), title: title, easy: MEANING[i][g.house - 1][0] === '+', lines: lines,
            note: rashiNames[kundali.lagna.rashi] + ' ascendant, ' + name + ' in ' + rashiNames[g.rashi] + (others.length ? ' with ' + list(others.map(function (o) { return planet(o.g); })) : '')
        };
    }

    function concludePart(part, items) {
        if (!items.length) return 'No planets sit here, which is common. This side of life tends to run quietly in the background.';
        var easy = items.filter(function (i) { return i.easy; }).map(function (i) { return i.planet; });
        var effort = items.filter(function (i) { return !i.easy; }).map(function (i) { return i.planet; });
        if (!effort.length) return capital(list(easy)) + verb(easy, ' works', ' work') + ' in your favour here. ' + part.easy;
        if (!easy.length) return capital(list(effort)) + verb(effort, ' asks', ' ask') + ' for patience here. ' + part.effort;
        return capital(list(easy)) + verb(easy, ' helps', ' help') + ' you here, while ' + list(effort) + verb(effort, ' asks', ' ask') + ' for patience. ' + part.effort;
    }

    /** kundali: result of Kundali.compute, now: timestamp for the current dasha, rashiNames: Mesh to Meen. */
    function read(kundali, now, rashiNames) {
        var lagna = NATURE[kundali.lagna.rashi], moon = NATURE[kundali.graha[1].rashi];

        var parts = PARTS.map(function (part) {
            var items = [];
            part.houses.forEach(function (house) {
                kundali.graha.forEach(function (g, i) {
                    if (g.house !== house) return;
                    items.push(detail(kundali, i, rashiNames));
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
        var ruler = kundali.graha.find(function (g) { return g.rules.indexOf(1) >= 0; });
        conclusion.push('Your ascendant lord, ' + planet(ruler) + ', sits in the ' + ordinal(ruler.house) + ' house. ' + LORD_IN[0][ruler.house - 1]);
        if (period) {
            var lord = kundali.graha[period.lord];
            conclusion.push('You are now in your ' + lord.graha.key + ' period, which lasts until ' + new Date(period.end).getUTCFullYear() + '. ' + (lord.rules.length ? 'As ' + lordOf(lord.rules) + ' in the ' : 'From the ') + ordinal(lord.house) + ' house, it brings ' + HOUSE[lord.house - 1] +
                ' to the front. The best use of this time is to ' + ADVICE[period.lord] + '.');
        }
        return { lagna: 'People see you as ' + lagna[0] + '.', moon: 'Inside, you are ' + moon[0] + '.', parts: parts, conclusion: conclusion };
    }

    return { read: read };
});
