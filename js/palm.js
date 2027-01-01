/*
 * Palm reading. The visitor matches lines on a drawing, or on a photo of their own palm, and the shapes decide the reading.
 * Rules follow Cheiro, "Palmistry for All" (1916, public domain), without its predictions of illness, death or crime.
 * The fish and trident come from Samudrika Shastra, the Indian tradition.
 * Mounts carry the names of the graha, so a birth chart from the Kundali tab can be read beside the palm.
 */
(function () {
    'use strict';

    var UI = window.PatroUI, K = window.Kundali, el = UI.el, svg = UI.svg;
    var $ = function (id) { return document.getElementById(id); };

    // ---- What the lines say. Each option: id, label, text for the reading, a short phrase. ----

    var QUALITY = [['clear', 'Clear and fine'], ['faint', 'Broad or faint'], ['broken', 'Chained or broken']];
    var LINES = {
        life: { name: 'Life line', ne: 'जीवन रेखा', about: 'It curves around the thumb. It shows energy and how you spend it. It does not show how long you will live.', groups: [
            ['curve', 'How far does it swing out into the palm?', [
                ['wide', 'Wide curve', 'Your life line makes a wide curve. That is warm, strong energy: you recover quickly, enjoy people, and have plenty to give.', 'warm, generous energy'],
                ['medium', 'Medium curve', 'Your life line makes an even curve. Your energy is steady, and you know when to work and when to rest.', 'steady energy'],
                ['close', 'Stays close to the thumb', 'Your life line stays close to the thumb. Your energy is finer than it is loud, so rest, sleep and a calm home matter more for you than for most people.', 'careful, quiet energy']]],
            ['start', 'Where does it begin?', [
                ['high', 'High, near the first finger', 'It begins high, toward the mount of Brihaspati (Jupiter). Ambition guides you, and you control yourself well when something matters.', 'self-control'],
                ['usual', 'Halfway between the first finger and thumb', 'It begins in the usual place, midway between the first finger and the thumb. Ambition and temper keep each other in balance.', 'an even temper'],
                ['low', 'Low, close to the thumb', 'It begins low, near the mount of Mangal (Mars). You react fast and speak up for yourself. Counting to ten before you answer will save you trouble.', 'quick reactions']]]
        ], quality: { clear: 'The line is clear, which means good staying power under strain.', faint: 'The line is broad or faint. You have bursts of strength more than long reserves, so pace yourself.', broken: 'The line is chained or broken. Your energy comes in chapters, with changes of direction and fresh starts between them.' } },
        head: { name: 'Head line', ne: 'मस्तिष्क रेखा', about: 'It crosses the middle of the palm. It shows how you think and decide. Cheiro called it the most important line on the hand.', groups: [
            ['start', 'How does it begin?', [
                ['joined', 'Joined to the life line', 'Your head line begins joined to the life line. You are sensitive and careful, and you think before you jump. You also undervalue your own ability, so take credit when you earn it.', 'caution'],
                ['apart', 'A small gap from the life line', 'Your head line begins just apart from the life line. This is an excellent mark: independent thought, quick judgement and the nerve to act on it.', 'independent judgement'],
                ['wide', 'A wide gap from the life line', 'Your head line begins far from the life line. You are bold and hate waiting. Finish one plan before you start the next.', 'boldness']]],
            ['end', 'Where does it go?', [
                ['straight', 'Straight across', 'It runs straight across the palm. Your mind is practical: facts, plans and results. People can rely on you to carry a thing through.', 'a practical mind'],
                ['gentle', 'Slopes down a little', 'It slopes down gently. You mix common sense with imagination, so you can both dream up an idea and make it work.', 'a balanced mind'],
                ['deep', 'Curves down toward the wrist', 'It curves down toward the mount of Chandra (Moon). Your imagination is strong. You need creative work, and you do best when the mood is with you, so protect it with routine.', 'a strong imagination'],
                ['short', 'Short, ends under the middle finger', 'It is short. You think in a direct, practical way and prefer doing to discussing.', 'a direct mind']]]
        ], quality: { clear: 'The line is clean and fine, a sign of good concentration.', faint: 'The line is broad or faint. Your attention wanders, so work in short stretches and remove distractions.', broken: 'The line is chained or broken. You have changed your mind about something important, or will, and worry can tire you. Write things down.' } },
        heart: { name: 'Heart line', ne: 'हृदय रेखा', about: 'It runs under the fingers, from the little finger side. It shows how you love and what you expect from people.', groups: [
            ['end', 'Where does it finish?', [
                ['jupiter', 'Under the first finger', 'Your heart line reaches the mount of Brihaspati (Jupiter). You love with high ideals. You are loyal, proud of the people you choose, and you give your heart rarely but fully.', 'loyal, idealistic love'],
                ['between', 'Between the first and middle fingers', 'Your heart line rises between the first and middle fingers. This is the happy middle: deep, calm affection. You may not say it often, but you will do a great deal for the people you love.', 'deep, calm love'],
                ['saturn', 'Under the middle finger', 'Your heart line ends under the middle finger, on the mount of Shani (Saturn). You know what you want and guard your feelings. Let people see your softer side, because they may not guess it is there.', 'guarded love'],
                ['one', 'One line: heart and head are joined', 'Your heart and head lines are one line across the palm. Feeling and thought work together in you, so whatever you take up, you take up completely. Give yourself permission to do some things halfway.', 'total commitment']]]
        ], quality: { clear: 'The line is clear, so your feelings are steady.', faint: 'The line is broad or faint. You cool down quickly, and need someone who keeps things interesting.', broken: 'The line is chained or has breaks. You feel a lot and are easily drawn to people. Old hurts need time, not blame.' } },
        fate: { name: 'Fate line', ne: 'भाग्य रेखा', about: 'It climbs the palm toward the middle finger. It shows work and direction. Many people have only part of it, or none.', groups: [
            ['base', 'Where does it start?', [
                ['wrist', 'At the wrist, in the centre', 'Your fate line rises from the wrist. You sensed your direction early, and steady work on one path suits you.', 'an early sense of direction'],
                ['life', 'From the life line', 'Your fate line rises from the life line. Your success is your own work. Family duties or early limits may have held you back, and you grow past them.', 'success by your own effort'],
                ['moon', 'From the side opposite the thumb', 'Your fate line rises from the mount of Chandra (Moon). Your path is eventful and other people play a large part in it. Work with the public, travel or change suits you.', 'a path shaped by people'],
                ['middle', 'From the middle of the palm', 'Your fate line begins in the middle of the palm. The early years ask for effort, and then you build your own place through hard work.', 'a career that grows later'],
                ['none', 'I cannot see one', 'You have no clear fate line. That is common. Nothing is fixed for you, so you can choose and change your work more freely than most.', 'freedom to choose']]]
        ], quality: { clear: 'It is clear without being heavy, which is the best form of this line.', faint: 'It is faint or broad, so your direction depends on the goals you set yourself.', broken: 'It has breaks. Those are changes of job, place or role. Where a new piece starts beside the old one, the change moves you forward.' } },
        sun: { name: 'Sun line', ne: 'सूर्य रेखा', about: 'It runs up toward the ring finger. It shows recognition and satisfaction in your work. It is often short or missing.', groups: [
            ['base', 'How much of it can you see?', [
                ['long', 'Long, from low in the palm', 'You have a long Sun line. People notice your work and warm to you, and recognition comes more easily.', 'recognition'],
                ['short', 'Short, just under the ring finger', 'You have a short Sun line near the finger. Satisfaction and recognition grow later, and they last.', 'recognition that comes later'],
                ['none', 'I cannot see one', 'You have no clear Sun line. Good work may go unnoticed unless you show it, so tell people what you did.', 'quiet work']]]
        ], quality: { clear: 'One clear line is better than many.', faint: 'It is faint, so praise matters less to you than doing the thing well.', broken: 'It is broken or there are several lines. You have many interests. Choosing one or two will bring better results.' } }
    };

    var SHAPES = [
        ['palm', 'Your palm is', [['square', 'About as wide as it is long'], ['long', 'Longer than it is wide']]],
        ['fingers', 'Your middle finger is', [['short', 'Clearly shorter than the palm'], ['long', 'Nearly as long as the palm']]],
        ['thumb', 'The tip of your thumb', [['supple', 'Bends back easily'], ['stiff', 'Stays straight']]],
        ['longer', 'Which finger is longer?', [['first', 'First (index) finger'], ['third', 'Ring finger'], ['same', 'About the same']]]
    ];
    var ELEMENT = {
        'square-short': ['Earth hand', 'पृथ्वी', 'A square palm with shorter fingers. You are practical, patient and honest, and you trust what you can touch and test.'],
        'square-long': ['Air hand', 'वायु', 'A square palm with long fingers. You are curious and talkative, and you like ideas, reasons and good conversation.'],
        'long-short': ['Fire hand', 'अग्नि', 'A long palm with shorter fingers. You are lively and quick, you like to lead, and you get bored without a challenge.'],
        'long-long': ['Water hand', 'जल', 'A long palm with long fingers. You are sensitive and imaginative, and you pick up the mood of a room at once.']
    };
    var THUMB = {
        supple: 'Your thumb bends back, a sign of a generous and adaptable person. You say yes quickly, so give yourself time before you promise.',
        stiff: 'Your thumb is firm. You are reserved with new people and often say no first, but you are a reliable friend and you hold to a decision.'
    };
    var LONGER = {
        first: 'Your first finger, the finger of Brihaspati, is longer than the ring finger. You like responsibility and people let you take charge.',
        third: 'Your ring finger, the finger of Surya, is longer than the first. You love beauty and being seen, and you take risks more easily. Set a limit when money is involved.',
        same: 'Your first and ring fingers are equal. Cheiro calls this the best sign of a balanced mind.'
    };

    // Lines on the edge of the hand, below the little finger
    var BONDS = [
        ['one', 'One clear line', 'You have one clear relationship line. One deep bond matters more to you than many light ones.'],
        ['several', 'Two or more', 'You have more than one relationship line. Each marks an attachment that shaped you, not a number of marriages. You love in chapters, and you learn something in each.'],
        ['none', 'None, or very faint', 'Your relationship lines are faint. It does not mean you will be alone. It means closeness is a choice for you, not something you drift into.']
    ];

    // id, name, Nepali name, where to look, drawing in a 24 square, meaning
    var SIGNS = [
        ['fish', 'Fish', 'मत्स्य', 'Near the wrist, at the foot of the life or fate line', 'M3 12C7 6 13 6 17 12C13 18 7 18 3 12ZM17 12L22 7V17Z', 'The fish is one of the luckiest signs in Samudrika Shastra. It stands for generosity and comfort that grows with age. Share what you have, as that is how it is said to grow.'],
        ['trident', 'Trident', 'त्रिशूल', 'At the top end of a main line', 'M12 22V3M5 4V9C5 14 19 14 19 9V4', 'The trident, the sign of Shiva, strengthens the line it crowns. Three small branches pulling together mean that your effort in that area earns respect.'],
        ['star', 'Star', 'तारा', 'On a mount, most often under the first or ring finger', 'M12 3V21M4 7.5L20 16.5M20 7.5L4 16.5', 'A star marks a high point. Under the first finger it stands for ambition fulfilled, and under the ring finger for being noticed. Be ready when the moment comes.'],
        ['triangle', 'Triangle', 'त्रिकोण', 'Standing by itself, made by small lines', 'M12 4L21 20H3Z', 'A separate triangle is a sign of mental skill. You learn a subject deeply and can use it with care and tact.'],
        ['square', 'Square', 'वर्ग', 'Around a break, or on a mount', 'M5 5H19V19H5Z', 'Cheiro calls the square the mark of preservation. It means that you come through a difficult time protected, often because you stayed calm.'],
        ['cross', 'Mystic cross', 'गुह्य क्रस', 'In the space between the heart and head lines', 'M5 5L19 19M19 5L5 19', 'The mystic cross shows a pull toward what lies beneath the surface: faith, meditation, astrology or psychology. Study it seriously and keep your feet on the ground.'],
        ['solomon', 'Ring of Solomon', 'गुरु वलय', 'A curve around the base of the first finger', 'M8 2V9M16 2V9M4 8C6 18 18 18 20 8', 'The ring of Solomon belongs to people who understand others. Friends come to you for advice, and you would do well as a teacher or counsellor.'],
        ['girdle', 'Girdle of Venus', 'शुक्र मेखला', 'An arc under the middle and ring fingers, above the heart line', 'M9 2V9M15 2V9M2 7C5 19 19 19 22 7', 'The girdle of Venus shows fine nerves and strong feeling. Art, music and beauty feed you, while noise and quarrels drain you. Protect your quiet time.'],
        ['intuition', 'Intuition line', 'अन्तर्ज्ञान रेखा', 'A curve on the side opposite the thumb', 'M17 3C5 8 5 16 17 21', 'The line of intuition is uncommon. Your first impression of people is often right, so write your hunches down and check them later.'],
        ['travel', 'Travel lines', 'यात्रा रेखा', 'Short lines on the outer edge, low on the side opposite the thumb', 'M4 6H18M4 12H21M4 18H15', 'Clear travel lines show a love of movement. Living in another place, or working with people from elsewhere, is likely to change you for the better.']
    ];

    // ---- Lines read together. A line alone says little, so these weigh one against another. ----

    function headKind(h) { return h.pick.head.end === 'straight' || h.pick.head.end === 'short' ? 'plain' : 'dream'; }
    var HEAD_HEART = {
        'plain-open': 'Your head is practical and your heart is warm. You show love by doing things: solving, arranging, turning up. Say it in words too, as not everybody reads deeds.',
        'plain-guarded': 'Your head is practical and your heart is guarded. You look cooler than you are. People trust your judgement quickly, and learn about your feelings late.',
        'dream-open': 'Imagination and warm feeling run together in you. You see the best in people and can inspire them. Check the facts before you give everything.',
        'dream-guarded': 'You have a rich inner world and a careful heart. You feel much more than you show. Music, writing or one trusted friend gives it a way out.',
        one: 'Head and heart share one line, so you do not weigh feeling against reason. You are intense and single-minded, and you need breaks that you plan in advance.'
    };
    var ENERGY_PATH = {
        strong: { wrist: 'You have both the strength and the direction. The risk is staying on one road out of habit.', life: 'Your energy and your career come from the same root: you. Independence suits you.', moon: 'You have plenty of energy and people open doors for you, so public work fits well.', middle: 'You have the strength to start late and still arrive. Do not compare your pace with others.', none: 'You have plenty of energy and no fixed road. Choose a goal for each year, or your strength will scatter.' },
        fine: { wrist: 'Your direction is clear but your energy is limited. Do fewer things, and do them well.', life: 'You work hard for what you have on finer energy than most. Rest is part of the work.', moon: 'People carry your career forward, but too many of them tire you. Choose your company.', middle: 'You build slowly, and that protects you. Steady habits will take you further than big pushes.', none: 'Your road is open and your energy is fine. Pick calm places and work that lets you set the pace.' }
    };
    var NATURE_HEAD = {
        'Earth hand': { plain: 'Your hand and your head line agree: both are practical. You are as solid as you seem. Let in a new idea now and then.', dream: 'A practical hand carries a dreaming head line. You are one of the few who can build what they imagine.' },
        'Air hand': { plain: 'A curious hand with a straight head line gives a sharp, logical mind that explains things well.', dream: 'A curious hand with a sloping head line gives a storyteller. Ideas come easily, and finishing them is the work.' },
        'Fire hand': { plain: 'A lively hand with a straight head line gives a doer: quick to start and able to organise.', dream: 'A lively hand with a sloping head line gives drive and vision. You need someone beside you who reads the small print.' },
        'Water hand': { plain: 'A sensitive hand with a straight head line is a useful mix. You feel the mood of a room and still think clearly.', dream: 'A sensitive hand with a sloping head line gives a deep imagination. Routine is your best friend.' }
    };
    var WORK = {
        jupiter: 'teaching, management, law, public service or advising', saturn: 'research, engineering, farming, property, accounts or history', sun: 'design, the arts, performance, branding or leading a visible team',
        mercury: 'business, writing, media, software, medicine or sales', mars: 'the forces, sport, surgery, construction or any work under pressure', moon: 'writing, music, travel, hospitality, import and export or care work', venus: 'food, fashion, beauty, music, hotels, counselling or anything that makes people feel welcome'
    };
    var WORK_HEAD = { plain: 'With your practical head line, choose roles with clear goals and results you can measure.', dream: 'With your imaginative head line, choose roles that leave room for your own ideas.' };
    // Day and customary observances of each graha, Sun to Saturn
    var UPAYA = [
        ['Sunday', 'आइतबार', 'offer water to the rising sun, and show respect to your father or an elder'], ['Monday', 'सोमबार', 'offer milk or white flowers to Shiva, and care for your mother or someone like her'], ['Tuesday', 'मङ्गलबार', 'visit Hanuman or Ganesh, give red lentils, and use your strength for somebody weaker'],
        ['Wednesday', 'बुधबार', 'feed green grass to a cow or give green mung, and help a child study'], ['Thursday', 'बिहीबार', 'wear yellow, give chana dal or turmeric, and thank a teacher'], ['Friday', 'शुक्रबार', 'offer white flowers to Lakshmi, keep your home beautiful, and share something sweet'], ['Saturday', 'शनिबार', 'light a sesame or mustard oil lamp, and help a worker, an old person or someone in need']
    ];

    // graha index in kundali.js, place on the palm (across from the thumb side, down from the fingers), where, meaning, phrase
    var MOUNTS = [
        ['jupiter', 4, [.16, .1], 'Jupiter', 'गुरु पर्वत', 'under the first finger', 'You want to lead, organise and do something that counts. Keep pride in check and people will follow you gladly.', 'leadership', 'take the lead in one thing'],
        ['saturn', 6, [.4, .07], 'Saturn', 'शनि पर्वत', 'under the middle finger', 'You are serious, careful and patient. You need time alone to think. Do not carry every worry by yourself.', 'patience', 'finish one slow, serious task'],
        ['sun', 0, [.63, .09], 'Sun', 'सूर्य पर्वत', 'under the ring finger', 'You have a sunny, generous nature and love beautiful things. You do well when you can shine and share it.', 'warmth and style', 'show people something you made'],
        ['mercury', 3, [.86, .19], 'Mercury', 'बुध पर्वत', 'under the little finger', 'You are quick with words, trade and ideas. Give your quick mind one goal at a time.', 'quick wit', 'write, call or make the deal'],
        ['mars', 2, [.9, .44], 'Mars', 'मङ्गल पर्वत', 'on the outer edge, between the heart and head lines', 'You have courage and mental control. You stay firm when others give up. Save the fight for things that deserve it.', 'courage', 'do the thing you have been avoiding'],
        ['moon', 1, [.82, .76], 'Moon', 'चन्द्र पर्वत', 'low on the side opposite the thumb', 'You have a strong imagination and love travel, change and stories. Make things with it, or it turns into worry.', 'imagination', 'make time for something creative'],
        ['venus', 5, [.2, .72], 'Venus', 'शुक्र पर्वत', 'at the base of the thumb', 'You are warm and affectionate, and you enjoy music, food and company. People feel at ease with you.', 'affection', 'spend real time with someone you love']
    ];
    // rashi of exaltation, Sun to Saturn. The opposite rashi is the fall.
    var EXALTED = [0, 1, 9, 5, 3, 11, 6];

    // ---- The hand on the stage. Points are [across from the thumb side, down from the fingers], 0 to 1. ----

    // head.gap is how far the head line starts above the life line
    var PRESET = {
        life: { start: { high: [.1, .17], usual: [.05, .29], low: [.03, .4] }, curve: { wide: [.52, .58], medium: [.42, .56], close: [.29, .56] }, last: [.36, .98] },
        head: { gap: { joined: .005, apart: .08, wide: .165 }, end: { straight: [.9, .44], gentle: [.84, .6], deep: [.7, .79], short: [.47, .4] } },
        heart: { end: { jupiter: [.18, .08], between: [.31, .03], saturn: [.44, .1] }, first: [.99, .24] },
        fate: { base: { wrist: [.5, .95], life: [.38, .78], moon: [.8, .8], middle: [.49, .5] }, top: [.42, .1] },
        sun: { base: { long: [.62, .74], short: [.65, .28] }, top: [.64, .08] }
    };
    var ANCHORS = [[.17, 0], [.9, .1], [.5, 1]], ORDER = ['life', 'head', 'heart', 'fate', 'sun'];

    function blankHand() {
        return {
            photo: null, anchors: null, points: {},
            pick: { life: { curve: 'medium', start: 'usual', quality: 'clear' }, head: { start: 'joined', end: 'gentle', quality: 'clear' }, heart: { end: 'between', quality: 'clear' },
                fate: { base: 'wrist', quality: 'clear' }, sun: { base: 'short', quality: 'clear' } },
            shape: { palm: 'square', fingers: 'short', thumb: 'supple', longer: 'same' }, bond: 'one', signs: [], mount: '', done: false
        };
    }
    var hands = { left: blankHand(), right: blankHand() }, side = 'right', step = 0;
    var STEPS = ['start', 'life', 'head', 'heart', 'fate', 'sun', 'signs', 'shape', 'mounts'];

    function hand() { return hands[side]; }
    function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }

    /** Puts a line where its chosen options say, keeping any point the choice does not touch. */
    function place(h, line, group) {
        var P = PRESET[line], pick = h.pick[line], now = h.points[line] || [];
        if (line === 'life') h.points.life = [group === 'curve' && now[0] || P.start[pick.start], group === 'start' && now[1] || P.curve[pick.curve], now[2] || P.last];
        if (line === 'life' && group === 'start') place(h, 'head', 'start'); // the two lines begin side by side
        if (line === 'head') {
            var from = h.points.life[0], a = group === 'end' && now[0] || [from[0] + .01 + P.gap[pick.start] * .2, from[1] - P.gap[pick.start]], b = group === 'start' && now[2] || P.end[pick.end];
            h.points.head = [a, mix(a, b, .5).map(function (v, i) { return i ? v - (pick.end === 'deep' || pick.end === 'gentle' ? .06 : .01) : v; }), b];
        }
        if (line === 'heart') {
            if (pick.end === 'one') h.points.heart = [[.98, .3], [.5, .3], [.06, .26]];
            else { var e = P.end[pick.end], f = now[0] && now[0][1] < .29 ? now[0] : P.first; h.points.heart = [f, [mix(e, f, .5)[0], .24], e]; }
        }
        if (line === 'fate' || line === 'sun') {
            if (pick.base === 'none') h.points[line] = null;
            else { var base = P.base[pick.base], top = now && now[2] || P.top; h.points[line] = [base, mix(base, top, .5), top]; }
        }
    }

    /** Reads the options back from where the points were dragged. */
    function measure(h, line) {
        var p = h.points[line], pick = h.pick[line];
        if (line === 'life') { pick.curve = p[1][0] > .47 ? 'wide' : p[1][0] < .355 ? 'close' : 'medium'; pick.start = p[0][1] < .23 ? 'high' : p[0][1] < .345 ? 'usual' : 'low'; }
        if (line === 'head' || line === 'life') {
            var gap = h.points.life[0][1] - h.points.head[0][1], end = h.points.head[2];
            if (line === 'head') pick.end = end[0] < .6 && end[1] < .62 ? 'short' : end[1] < .52 ? 'straight' : end[1] < .7 ? 'gentle' : 'deep';
            pick = h.pick.head; pick.start = gap < .045 ? 'joined' : gap < .125 ? 'apart' : 'wide';
        }
        if (line === 'heart' && pick.end !== 'one') pick.end = p[2][0] < .25 ? 'jupiter' : p[2][0] < .375 ? 'between' : 'saturn';
        if (line === 'fate') pick.base = p[0][1] < .62 ? 'middle' : p[0][0] > .64 ? 'moon' : p[0][0] < .44 ? 'life' : 'wrist';
        if (line === 'sun') pick.base = p[0][1] > .45 ? 'long' : 'short';
    }

    [hands.left, hands.right].forEach(function (h) { ORDER.forEach(function (line) { place(h, line); }); });

    // The drawing is a left palm with the thumb on the left. A right palm is its mirror image.
    var W = 300, H = 400;
    function drawn(p) { return [side === 'left' ? 78 + p[0] * 144 : 222 - p[0] * 144, 185 + p[1] * 175]; }

    /** From palm units to the stage: straight for the drawing, and through the three dots for a photo. */
    function frame() {
        var a = hand().photo ? hand().anchors : ANCHORS.map(drawn), A = ANCHORS;
        var x1 = A[1][0] - A[0][0], y1 = A[1][1] - A[0][1], x2 = A[2][0] - A[0][0], y2 = A[2][1] - A[0][1], d = x1 * y2 - x2 * y1;
        var row = function (k) { var u = a[1][k] - a[0][k], v = a[2][k] - a[0][k]; return [(u * y2 - v * y1) / d, (v * x1 - u * x2) / d]; }, X = row(0), Y = row(1), D = X[0] * Y[1] - X[1] * Y[0];
        return {
            to: function (p) { var u = p[0] - A[0][0], v = p[1] - A[0][1]; return [a[0][0] + X[0] * u + X[1] * v, a[0][1] + Y[0] * u + Y[1] * v]; },
            from: function (q) { var x = q[0] - a[0][0], y = q[1] - a[0][1]; return Math.abs(D) < 1 ? null : [A[0][0] + (Y[1] * x - X[1] * y) / D, A[0][1] + (X[0] * y - Y[0] * x) / D]; }
        };
    }

    var OUTLINE = ['M88 196L146 190L212 204L216 268L200 352L188 398H112L104 352L86 288Z', 'M102 200L92 96', 'M139 192L136 70', 'M174 196L183 86', 'M207 210L230 126', 'M104 304L62 262L36 212'];
    function drawHand() {
        var g = svg('g', { 'class': 'palm-hand', 'aria-hidden': 'true' });
        if (side === 'right') g.setAttribute('transform', 'translate(300 0) scale(-1 1)');
        ['edge', 'skin'].forEach(function (layer) {
            OUTLINE.forEach(function (d, i) { g.append(svg('path', { 'class': layer, d: d, 'stroke-width': (i === 0 ? 22 : i === 5 ? 38 : i === 4 ? 27 : 33) + (layer === 'edge' ? 5 : 0) })); });
        });
        // finger joints and a soft pad at the thumb
        g.append(svg('path', { 'class': 'crease', d: 'M83 165Q97 169 110 163M80 130Q93 134 106 128M124 150Q138 154 152 150M122 110Q137 114 151 110M166 160Q178 165 191 161M170 122Q181 127 194 123M206 180Q216 187 227 184M215 151Q224 157 235 155M60 236Q66 250 48 254' }));
        g.append(svg('path', { 'class': 'pad', d: 'M92 280Q130 268 138 310Q142 346 114 352Q94 330 92 280Z' }));
        return g;
    }

    function curve(points) { // a smooth curve through three points
        var a = points[0], m = points[1], b = points[2], c = [2 * m[0] - (a[0] + b[0]) / 2, 2 * m[1] - (a[1] + b[1]) / 2], n = function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); };
        return 'M' + n(a) + 'Q' + n(c) + ' ' + n(b);
    }

    var stage = $('palm-stage');

    function render() {
        var h = hand(), F = frame(), now = STEPS[step], parts = [];
        if (h.photo) parts.push(svg('image', { href: h.photo, x: 0, y: 0, width: W, height: H, preserveAspectRatio: 'xMidYMid meet' })); else parts.push(drawHand());
        ORDER.forEach(function (line) {
            if (!h.points[line] || (now === 'start' && h.photo) || (line === 'head' && h.pick.heart.end === 'one' && now !== 'head')) return;
            var at = h.points[line].map(F.to), on = line === now;
            parts.push(svg('path', { 'class': 'palm-line-edge' + (on ? ' on' : ''), d: curve(at) }), svg('path', { 'class': 'palm-line ' + line + (on ? ' on' : ORDER.indexOf(now) >= 0 ? ' off' : '') + ' ' + h.pick[line].quality, d: curve(at) }));
            if (on && h.pick[line].end !== 'one') at.forEach(function (q, i) { parts.push(knob(q, line, i)); });
        });
        if (now === 'mounts') MOUNTS.forEach(function (m) {
            var q = F.to(m[2]), g = svg('g', { 'class': 'palm-mount' + (h.mount === m[0] ? ' on' : '') });
            g.append(svg('circle', { cx: q[0], cy: q[1], r: 14 }), svg('text', { x: q[0], y: q[1] + 5, lang: 'ne' }, K.GRAHA[m[1]].short));
            g.addEventListener('click', function () { h.mount = m[0]; h.done = false; render(); panel(); });
            parts.push(g);
        });
        if (now === 'start' && h.photo) h.anchors.forEach(function (q, i) { parts.push(knob(q, 'anchor', i)); });
        stage.replaceChildren.apply(stage, parts);
    }

    function knob(q, line, i) {
        var g = svg('g', { 'class': 'palm-knob', 'data-line': line, 'data-i': i });
        g.append(svg('circle', { 'class': 'touch', cx: q[0], cy: q[1], r: 17 }), svg('circle', { cx: q[0], cy: q[1], r: line === 'anchor' ? 9 : 6.5 }));
        if (line === 'anchor') g.append(svg('text', { x: q[0], y: q[1] + 4 }, String(i + 1)));
        return g;
    }

    var held = null;
    stage.addEventListener('pointerdown', function (e) {
        var g = e.target.closest('.palm-knob');
        if (!g) return;
        e.preventDefault();
        held = { line: g.dataset.line, i: Number(g.dataset.i), id: e.pointerId };
        stage.setPointerCapture(e.pointerId);
    });
    stage.addEventListener('pointermove', function (e) {
        if (!held || e.pointerId !== held.id) return;
        var m = stage.getScreenCTM().inverse(), q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m), h = hand();
        var at = [Math.min(W - 4, Math.max(4, q.x)), Math.min(H - 4, Math.max(4, q.y))];
        if (held.line === 'anchor') {
            var before = h.anchors[held.i];
            h.anchors[held.i] = at;
            if (!frame().from([0, 0])) h.anchors[held.i] = before; // three dots in a row do not make a palm
        } else {
            var p = frame().from(at);
            h.points[held.line][held.i] = p.map(function (v) { return Math.min(1.15, Math.max(-.12, v)); });
            measure(h, held.line);
            syncChoices(held.line);
        }
        h.done = false;
        render();
    });
    ['pointerup', 'pointercancel'].forEach(function (name) { stage.addEventListener(name, function (e) { if (held && e.pointerId === held.id) held = null; }); });

    // ---- The questions beside the hand ----

    var box = $('palm-questions');

    /** A small drawing of an answer, or null. */
    function sketch(name, id) {
        var parts = name.split('-'), line = parts[0], g = svg('svg', { 'class': 'palm-sketch', viewBox: '0 0 300 400', 'aria-hidden': 'true' }), low = '60 160 180 225';
        if (LINES[line]) {
            if (id === 'none') return null;
            var h = JSON.parse(JSON.stringify(Object.assign({}, hand(), { photo: null })));
            h.pick[line][parts[1]] = id;
            if (parts[1] !== 'quality') { h.points[line] = null; if (line === 'head') { h.points.life = [PRESET.life.start.usual, PRESET.life.curve.medium, PRESET.life.last]; } place(h, line); } else if (!h.points[line]) return null;
            g.append(drawHand());
            (line === 'head' && parts[1] === 'start' ? ['life', 'head'] : [line]).forEach(function (l) { var d = curve(h.points[l].map(drawn)); g.append(svg('path', { 'class': 'palm-line-edge on', d: d }), svg('path', { 'class': 'palm-line on ' + l + ' ' + h.pick[l].quality, d: d })); });
        } else if (name === 'side') {
            var was = side; side = id; g.append(drawHand()); side = was; low = '20 50 260 350';
        } else if (name === 'mount') {
            g.append(drawHand()); var at = drawn(mount(id)[2]); g.append(svg('circle', { cx: at[0], cy: at[1], r: 24, 'class': 'sketch-mount' }));
        } else if (name === 'bond') {
            g.append(drawHand()); [[.02, .15], [.02, .2]].slice(0, id === 'one' ? 1 : id === 'several' ? 2 : 0).forEach(function (p) { var a = drawn([1 - p[0], p[1]]), b = drawn([.78, p[1] - .01]); g.append(svg('path', { 'class': 'palm-line on heart', d: 'M' + a.join(' ') + 'L' + b.join(' ') })); });
        } else return null;
        g.setAttribute('viewBox', low);
        return g;
    }

    function choices(name, title, options, value, change) {
        var set = el('fieldset', 'palm-choices');
        set.append(el('legend', '', title));
        options.forEach(function (o) {
            var label = el('label'), input = el('input');
            input.type = 'radio'; input.name = 'palm-' + name; input.value = o[0]; input.checked = o[0] === value;
            input.addEventListener('change', function () { hand().done = false; change(o[0]); });
            var drawing = sketch(name, o[0]);
            if (drawing) set.classList.add('drawn');
            label.append(input, ' '); if (drawing) label.append(drawing);
            label.append(el('span', '', o[1]));
            set.append(label);
        });
        return set;
    }

    function syncChoices(line) {
        var pick = hand().pick[line];
        Object.keys(pick).forEach(function (group) { var input = box.querySelector('[name="palm-' + line + '-' + group + '"][value="' + pick[group] + '"]'); if (input) input.checked = true; });
    }

    function heading(text, ne) { var h = el('h3', '', text + ' '); if (ne) h.append(el('span', '', ne, 'ne')); h.tabIndex = -1; return h; }

    function panel() {
        var now = STEPS[step], h = hand(), out = [];
        if (now === 'start') {
            out.push(heading('Your hand'), el('p', '', 'Begin with the hand you write with. It shows what you have made of yourself. The other hand shows what you were born with, and you can read it afterwards.'),
                choices('side', 'Which hand?', [['right', 'Right hand'], ['left', 'Left hand']], side, function (v) { side = v; render(); panel(); box.querySelector('[value="' + v + '"]').focus(); }));
            var pick = el('label', 'plain palm-photo', h.photo ? 'Change photo' : 'Use a photo of my palm'), input = el('input');
            input.type = 'file'; input.accept = 'image/*'; input.id = 'palm-file';
            input.addEventListener('change', function () { if (input.files[0]) addPhoto(input.files[0]); });
            pick.append(input);
            var row = el('div', 'form-buttons');
            row.append(pick);
            if (h.photo) {
                var remove = el('button', 'plain', 'Remove photo');
                remove.type = 'button';
                remove.addEventListener('click', function () { URL.revokeObjectURL(h.photo); h.photo = h.anchors = null; render(); panel(); });
                row.append(remove);
                out.push(row, el('p', '', 'Drag the dots into place: 1 at the base of the first finger, 2 at the base of the little finger, 3 at the middle of the wrist. If the thumb is on the wrong side, choose the other hand.'));
            } else out.push(row, el('p', 'meta', 'A photo makes it easier. Hold your palm flat, fingers up, in good light. The photo stays on this device. Without one, look at your palm and match the drawing.'));
            out.push(el('p', 'form-error', ''));
        } else if (LINES[now]) {
            var line = LINES[now];
            out.push(heading(line.name, line.ne), el('p', '', line.about));
            line.groups.forEach(function (g) {
                out.push(choices(now + '-' + g[0], g[1], g[2], h.pick[now][g[0]], function (v) {
                    var was = h.pick[now][g[0]];
                    h.pick[now][g[0]] = v;
                    if (was === 'one' || was === 'none') h.points[now] = null;
                    place(h, now, g[0]); render();
                    if (v === 'none' || was === 'none') { var q = box.querySelector('[data-quality]'); if (q) q.hidden = v === 'none'; }
                }));
            });
            var quality = choices(now + '-quality', 'How does it look?', QUALITY, h.pick[now].quality, function (v) { h.pick[now].quality = v; render(); });
            quality.dataset.quality = ''; quality.hidden = h.pick[now].base === 'none';
            out.push(quality, el('p', 'meta', 'Drag the dots to follow your own line, or pick the closest answer.'));
        } else if (now === 'signs') {
            out.push(heading('Small lines and signs', 'साना रेखा र चिह्न'), el('p', '', 'Look at the edge of your hand, just below the little finger. Short lines there are the relationship lines.'),
                choices('bond', 'How many relationship lines do you see?', BONDS, h.bond, function (v) { h.bond = v; }));
            var set = el('fieldset', 'palm-choices');
            set.append(el('legend', '', 'Do you see any of these?'), el('p', 'meta', 'Tick only what is clear without searching. It is fine to tick none.'));
            SIGNS.forEach(function (s) {
                var label = el('label', 'palm-sign'), input = el('input'), icon = svg('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }), words = el('span', '', s[1] + ' ');
                input.type = 'checkbox'; input.value = s[0]; input.checked = h.signs.indexOf(s[0]) >= 0;
                input.addEventListener('change', function () { h.done = false; h.signs = SIGNS.map(function (x) { return x[0]; }).filter(function (id) { return id === s[0] ? input.checked : h.signs.indexOf(id) >= 0; }); });
                icon.append(svg('path', { d: s[4] }));
                words.append(el('span', '', s[2], 'ne'), el('small', '', s[3]));
                label.append(input, icon, words);
                set.append(label);
            });
            out.push(set);
        } else if (now === 'shape') {
            out.push(heading('Hand and fingers', 'हात र औँला'));
            SHAPES.forEach(function (s) { out.push(choices(s[0], s[1], s[2], h.shape[s[0]], function (v) { h.shape[s[0]] = v; })); });
        } else {
            out.push(heading('Mounts', 'पर्वत'), el('p', '', 'The pads of the palm are called mounts, and each belongs to a graha. Cup your hand a little and look from the side. Which one stands out most?'),
                choices('mount', 'Fullest mount', MOUNTS.map(function (m) { return [m[0], m[3] + ', ' + m[5]]; }), h.mount, function (v) { h.mount = v; render(); }), el('p', 'form-error', ''));
        }
        box.replaceChildren.apply(box, out);
        $('palm-back').hidden = step === 0;
        $('palm-next').textContent = step === STEPS.length - 1 ? 'Read my palm' : 'Next';
        $('palm-step').textContent = 'Step ' + (step + 1) + ' of ' + STEPS.length;
    }

    function go(to) {
        step = to;
        panel(); render();
        box.querySelector('h3').focus({ preventScroll: true });
        var top = $('palm-step').getBoundingClientRect().top;
        if (top < 60 || top > innerHeight * .6) $('palm').querySelector('.palm > h2').scrollIntoView({ block: 'start' });
    }

    function addPhoto(file) {
        var url = URL.createObjectURL(file), test = new Image(), h = hand();
        test.onload = function () {
            if (h.photo) URL.revokeObjectURL(h.photo);
            h.photo = url; h.anchors = ANCHORS.map(drawn); h.done = false;
            render(); panel();
        };
        test.onerror = function () { URL.revokeObjectURL(url); box.querySelector('.form-error').textContent = 'That picture could not be opened. Try a JPEG or PNG.'; };
        test.src = url;
    }

    $('palm-back').addEventListener('click', function () { go(step - 1); });
    $('palm-next').addEventListener('click', function () {
        if (step < STEPS.length - 1) { go(step + 1); return; }
        if (!hand().mount) { box.querySelector('.form-error').textContent = 'Choose the mount that stands out most, even if it is close.'; return; }
        hand().done = true;
        showReading();
    });

    // ---- The reading ----

    function option(line, group, id) {
        var found;
        LINES[line].groups.forEach(function (g) { if (g[0] === group) found = g[2].find(function (o) { return o[0] === id; }); });
        return found;
    }
    function mount(id) { return MOUNTS.find(function (m) { return m[0] === id; }); }
    function grahaName(i) { return K.GRAHA[i].name + ' ' + K.GRAHA[i].nameNe; }

    function part(title, ne, paragraphs) {
        var block = el('div', 'reading-part'), h = el('h4', '', title);
        if (ne) h.append(el('small', '', ne, 'ne'));
        block.append(h);
        paragraphs.filter(Boolean).forEach(function (p, i) { block.append(typeof p === 'string' ? el('p', i ? '' : 'opening', p) : p); });
        return block;
    }

    function lineTexts(h, line) {
        var pick = h.pick[line], texts = LINES[line].groups.map(function (g) { return option(line, g[0], pick[g[0]])[2]; });
        if (pick.base !== 'none') texts.push(LINES[line].quality[pick.quality]);
        return texts;
    }

    function traits(h) {
        var good = [], care = [], p = h.pick;
        var say = function (list, test, text) { if (test) list.push(text); };
        say(good, p.head.start === 'apart', 'Independent, quick judgement'); say(good, p.head.end === 'straight', 'Practical and dependable'); say(good, p.head.end === 'gentle', 'Ideas you can put to work'); say(good, p.head.end === 'deep', 'Rich imagination');
        say(good, p.heart.end === 'jupiter' || p.heart.end === 'between', 'Loyal in love'); say(good, p.heart.end === 'one', 'Complete focus'); say(good, p.life.curve === 'wide', 'Warm, strong energy'); say(good, p.life.start === 'high', 'Self-control');
        say(good, p.fate.base === 'life' || p.fate.base === 'middle', 'You build success yourself'); say(good, p.fate.base === 'none', 'Free to change direction'); say(good, p.sun.base === 'long', 'People notice your work'); say(good, h.shape.longer === 'same', 'A balanced mind');
        good.push(mount(h.mount)[7].charAt(0).toUpperCase() + mount(h.mount)[7].slice(1));
        say(care, p.head.start === 'joined', 'Undervaluing yourself'); say(care, p.head.start === 'wide', 'Starting too many plans at once'); say(care, p.heart.end === 'saturn', 'Hiding your feelings'); say(care, p.heart.end === 'jupiter', 'Expecting people to be perfect'); say(care, p.heart.end === 'one', 'Going all or nothing');
        say(care, p.life.curve === 'close', 'Getting too little rest'); say(care, p.life.start === 'low', 'Answering too fast'); say(care, p.head.quality !== 'clear', 'Letting worry scatter your attention'); say(care, p.sun.base === 'none', 'Keeping good work to yourself'); say(care, h.shape.thumb === 'supple', 'Promising too quickly'); say(care, h.shape.thumb === 'stiff', 'Saying no before you listen');
        return [good.slice(0, 5), care.slice(0, 4)];
    }

    /** How the main lines, the shape of the hand and the head line fit together. */
    function wholePart(h) {
        var p = h.pick, head = headKind(h), heart = p.heart.end === 'saturn' ? 'guarded' : 'open', out = [];
        out.push(p.heart.end === 'one' ? HEAD_HEART.one : HEAD_HEART[head + '-' + heart]);
        out.push(ENERGY_PATH[p.life.curve === 'close' ? 'fine' : 'strong'][p.fate.base], NATURE_HEAD[ELEMENT[h.shape.palm + '-' + h.shape.fingers][0]][head]);
        if (p.head.start === 'wide' && p.life.start === 'low') out.push('A head line that begins far from the life line, with a low start to the life line, doubles your speed. Sleep on big decisions.');
        if (p.head.start === 'joined' && h.shape.longer === 'first') out.push('Your first finger wants to lead, while your head line doubts itself. You are more ready than you feel.');
        return part('The whole hand', 'समग्र हात', out);
    }

    /** Ages on the fate line, as Cheiro reckons them: about 35 at the head line and about 50 at the heart line. */
    function timePart(h) {
        var p = h.pick.fate, out = ['Cheiro reads time on the fate line from the wrist upward. It passes the head line at about 35 and the heart line at about 50.'];
        if (p.base === 'none') return null;
        var y = h.points.fate[0][1], age = Math.round((y >= .42 ? 35 - (y - .42) / .53 * 23 : 35 + (.42 - y) / .22 * 15) / 5) * 5;
        out.push(p.base === 'wrist' ? 'Yours starts near the wrist, so your direction shows itself from your youth.' : 'Yours starts at a height that matches about age ' + age + '. That is when your own direction takes hold, and the years before it are preparation.');
        if (p.quality === 'broken') out.push('Find the breaks on your hand. One below the head line belongs to the years before 35, and one between the head and heart lines to the years from 35 to 50. Each is a change of road, not a failure.');
        var birth = window.KundaliUI.readBirth('birth');
        if (!birth.problem && birth.ad) {
            var today = window.NepaliCalendar.todayAD(), b = birth.ad, now = today.year - b.year - (today.month < b.month || (today.month === b.month && today.day < b.day) ? 1 : 0);
            if (now > 0 && now < 110) out.push('You are ' + now + ' now, so look at the part of the line ' + (now < 30 ? 'below the head line' : now < 41 ? 'near the head line' : now < 47 ? 'between the head and heart lines' : now < 56 ? 'near the heart line' : 'above the heart line') + '. If it is clear there, keep to your course. If it is thin or broken, allow for change.');
        }
        return part('Timing', 'समय', out);
    }

    function signsPart(h) {
        if (!h.signs.length) return null;
        var list = el('ul');
        SIGNS.forEach(function (s) { if (h.signs.indexOf(s[0]) >= 0) { var item = el('li'); item.append(el('strong', '', s[1] + ' '), el('span', '', s[2], 'ne'), el('span', '', ': ' + s[5])); list.append(item); } });
        return part('Special signs', 'विशेष चिह्न', [list]);
    }

    /** Customary observances for the graha of the fullest mount. */
    function upayaPart(h) {
        var i = mount(h.mount)[1], u = UPAYA[i];
        return part('Upaya', 'उपाय', ['Your fullest mount belongs to ' + grahaName(i) + ', whose day is ' + u[0] + '. To keep this strength in balance, tradition suggests that you ' + u[2] + '. This mantra goes with it:',
            window.Mantras.card(window.Mantras.planet(i)), el('p', 'meta', 'Sincerity matters more than expense. You do not need a costly stone or ritual.')]);
    }

    /** How a graha stands in the chart: 2 exalted, 1 own rashi, 0 ordinary, -1 debilitated. */
    function standing(k, i) {
        var g = k.graha[i];
        return i > 6 ? 0 : g.rashi === EXALTED[i] ? 2 : g.rashi === (EXALTED[i] + 6) % 12 ? -1 : g.signLord === i ? 1 : 0;
    }

    function chartPart(h) {
        var birth = window.KundaliUI.readBirth('birth'), C = window.NepaliCalendar;
        var k = !birth.problem && birth.minutes !== null && birth.place ? K.compute(birth.ad, birth.minutes, birth.place) : null;
        if (!k) {
            var ask = el('p'), link = el('a', '', 'Rashi and Kundali');
            link.href = '#rashi';
            ask.append('Each mount belongs to a graha, so the palm and the birth chart can be read together. Enter your date, time and place of birth in ', link, ', then come back to this tab.');
            return part('Palm and birth chart', 'हात र कुण्डली', [ask]);
        }
        var m = mount(h.mount), i = m[1], s = standing(k, i), g = k.graha[i], name = grahaName(i), rashi = C.RASHI[g.rashi] + ' ' + C.RASHI_NE[g.rashi];
        var out = ['Your fullest mount belongs to ' + name + '. In your birth chart it sits in ' + rashi + ', in house ' + g.house + '. ' + {
            2: 'It is exalted there, its strongest place. Palm and chart agree, so ' + m[7] + ' is a real gift of yours. Use it openly.',
            1: 'That is its own rashi, so it is strong. Palm and chart agree that ' + m[7] + ' comes naturally to you.',
            0: 'It is neither at its strongest nor its weakest there, so ' + m[7] + ' grows as much as you practise it.',
            '-1': 'It is debilitated there. The palm shows the ability, and the chart says it needs patience: ' + m[7] + ' is something you earn, not something you are handed.'
        }[s]];
        var lord = k.graha[1].signLord, lordMount = MOUNTS.find(function (x) { return x[1] === lord; });
        out.push('Your Moon is in ' + C.RASHI[k.graha[1].rashi] + ', and its lord is ' + grahaName(lord) + '. ' + (lord === i ? 'That is the same graha as your fullest mount, so this side of you is strong in both.' : 'Its mount is ' + lordMount[5] + ', and it stands for ' + lordMount[7] + '. Your feelings settle when you give this side of you some attention.'));
        var now = Date.now(), period = k.dasha.find(function (d) { return d.start <= now && now < d.end; });
        if (period) {
            var dm = MOUNTS.find(function (x) { return x[1] === period.lord; }), year = new Date(period.end).getUTCFullYear();
            out.push('You are in the ' + grahaName(period.lord) + ' mahadasha until ' + year + '. ' + (dm ? (dm[0] === h.mount ? 'It is the graha of your fullest mount, so this is a good time to use what your hand shows.' : 'On the palm, look at the mount ' + dm[5] + '. These years ask for ' + dm[7] + '.') : (period.lord === 7 ? 'Rahu' : 'Ketu') + ' has no mount in this system. ' + (period.lord === 7 ? 'These years bring new things, so try them without losing yourself.' : 'These years are for letting go of what no longer fits.')));
        }
        return part('Palm and birth chart', 'हात र कुण्डली', out);
    }

    /** What differs between the hand of birth and the hand of use. */
    function comparePart() {
        if (!hands.left.done || !hands.right.done) return null;
        var rows = [], L = hands.left, R = hands.right;
        ORDER.forEach(function (line) {
            LINES[line].groups.forEach(function (g) {
                var a = option(line, g[0], L.pick[line][g[0]]), b = option(line, g[0], R.pick[line][g[0]]);
                if (a[0] !== b[0]) rows.push(LINES[line].name + ': the left shows ' + a[3] + ', the right shows ' + b[3] + '.');
            });
        });
        if (L.mount !== R.mount) rows.push('Fullest mount: ' + mount(L.mount)[7] + ' on the left, ' + mount(R.mount)[7] + ' on the right.');
        var list = el('ul');
        rows.forEach(function (r) { list.append(el('li', '', r)); });
        return part('Left and right together', 'दुवै हात', ['In Cheiro’s system the left hand is what you were born with and the right is what you made of it. If you are left-handed, many readers swap the two.',
            rows.length ? list : 'Your two hands match. You have grown along your natural line, and early life did not push you far from it.']);
    }

    function showReading() {
        var h = hand(), p = h.pick, m = mount(h.mount), node = $('palm-reading'), other = side === 'right' ? 'left' : 'right';
        var one = p.heart.end === 'one', shape = ELEMENT[h.shape.palm + '-' + h.shape.fingers], lists = traits(h), glance = el('div', 'glance');
        [['Your strengths', lists[0]], ['Take care with', lists[1]]].forEach(function (g) {
            var card = el('div'), ul = el('ul');
            g[1].forEach(function (t) { ul.append(el('li', '', t)); });
            card.append(el('h4', '', g[0]), ul);
            glance.append(card);
        });
        var title = el('h3', '', 'Your ' + side + ' palm '), short = 'You have ' + option('head', 'end', p.head.end)[3] + ' with ' + option('head', 'start', p.head.start)[3] + ', and ' + option('heart', 'end', p.heart.end)[3] + '. '
            + 'Your hand shows ' + option('life', 'curve', p.life.curve)[3] + ', ' + option('fate', 'base', p.fate.base)[3] + ' and, above all, ' + m[7] + '.';
        if (one) short = 'You bring total commitment to whatever you do, because your head and heart move as one. Your hand shows ' + option('life', 'curve', p.life.curve)[3] + ', ' + option('fate', 'base', p.fate.base)[3] + ' and, above all, ' + m[7] + '.';
        title.append(el('span', '', side === 'right' ? 'दाहिने हात' : 'देब्रे हात', 'ne'));
        var conclusion = el('div', 'conclusion');
        conclusion.append(el('h4', '', 'Conclusion'), el('p', '', 'Lean on ' + m[7] + ', and watch one habit: ' + (lists[1][0] || 'doing too much').charAt(0).toLowerCase() + (lists[1][0] || 'doing too much').slice(1) + '.'), el('p', 'takeaway', 'This week, ' + m[8] + '.'));
        var buttons = el('div', 'form-buttons'), again = el('button', 'plain', 'Change my answers'), next = el('button', 'generate', hands[other].done ? 'Show my ' + other + ' hand' : 'Read my ' + other + ' hand too');
        again.type = next.type = 'button';
        again.addEventListener('click', function () { node.hidden = true; $('palm-form').hidden = false; go(0); });
        next.addEventListener('click', function () { side = other; if (hand().done) { showReading(); return; } node.hidden = true; $('palm-form').hidden = false; go(0); });
        buttons.append(next, again);

        // the stage goes with the reading, so the lines can be checked against the words
        step = STEPS.length - 1;
        render();
        var picture = stage.cloneNode(true);
        picture.querySelectorAll('.palm-mount:not(.on)').forEach(function (g) { g.remove(); });
        picture.removeAttribute('id'); picture.setAttribute('class', 'palm-picture'); picture.setAttribute('aria-label', 'Your ' + side + ' palm with its lines');
        var lead = el('div', 'palm-lead'), words = el('div');
        words.append(title, el('p', 'palm-short', short), glance);
        lead.append(picture, words);

        node.replaceChildren.apply(node, [lead,
            wholePart(h),
            part('Mind', 'मस्तिष्क रेखा', one ? ['Your head line is joined with the heart line, so read this with the next part. You think with your whole self and rarely do things by halves.', LINES.head.quality[p.head.quality]] : lineTexts(h, 'head')),
            part('Love and feelings', 'हृदय रेखा', lineTexts(h, 'heart').concat(BONDS.find(function (b) { return b[0] === h.bond; })[2])),
            part('Energy', 'जीवन रेखा', lineTexts(h, 'life')),
            part('Work and direction', 'भाग्य रेखा', lineTexts(h, 'fate').concat('Your fullest mount points to ' + WORK[h.mount] + '. ' + WORK_HEAD[headKind(h)])),
            timePart(h),
            part('Recognition', 'सूर्य रेखा', lineTexts(h, 'sun')),
            part('Nature', shape[1] + ' हात', [shape[0] + '. ' + shape[2], THUMB[h.shape.thumb], LONGER[h.shape.longer]]),
            part('Strongest mount', m[4], [m[6]]), signsPart(h),
            chartPart(h), upayaPart(h), comparePart(), conclusion, buttons,
            el('p', 'meta', 'Line, thumb, finger and mount meanings follow Cheiro’s Palmistry for All (1916). The fish and trident come from Samudrika Shastra, and the four hand shapes are a modern addition. Combined readings, work ideas and upaya are our own summary of common practice. Palmistry is a tradition, not a science. Enjoy it, and do not use it for decisions about health, money or marriage.')].filter(Boolean));
        $('palm-form').hidden = true;
        node.hidden = false;
        node.focus({ preventScroll: true });
        $('palm').querySelector('.palm > h2').scrollIntoView({ block: 'start' });
    }

    // Birth details may have been added since the reading was made.
    window.addEventListener('hashchange', function () { if (location.hash === '#palm' && !$('palm-reading').hidden) showReading(); });

    // ---- The guide ----

    (function guide() {
        var list = $('palm-guide');
        ORDER.forEach(function (line) { var d = el('div'), dt = el('dt', '', LINES[line].name + ' '); dt.append(el('span', '', LINES[line].ne, 'ne')); d.append(dt, el('dd', '', LINES[line].about)); list.append(d); });
        MOUNTS.forEach(function (m) { var d = el('div'), dt = el('dt', '', 'Mount of ' + m[3] + ' '); dt.append(el('span', '', m[4], 'ne')); d.append(dt, el('dd', '', 'Found ' + m[5] + '. ' + m[7].charAt(0).toUpperCase() + m[7].slice(1) + '.')); list.append(d); });
    })();

    panel(); render();
})();
