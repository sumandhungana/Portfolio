/*
 * Plain-language reading of a kundali. No DOM. Traditional meanings of each graha in each house,
 * of each house lord in each house, of grahas sitting together and of aspects, written up by area of
 * life with advice for each, the current dasha and a conclusion.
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

    // Longer portraits, Mesh to Meen: as the lagna, then as the Moon's rashi.
    var LAGNA = [
        'You meet life head on. People notice your energy before they know your name, and you would rather try and fail than sit and wonder. You start things well and lead without being asked. Your lesson is patience: many of your best ideas need you to stay after the first excitement has passed.',
        'You move at your own pace and rarely fall over. People trust your calm, your loyalty and your good taste. You build slowly and like things that last, whether that is a home, a friendship or savings. Your lesson is flexibility, because comfort can quietly turn into staying too long.',
        'Your mind is always switched on. You talk well, learn fast and can fit in with almost anyone. Variety keeps you happy, and you often carry two plans at once. Your lesson is depth: choosing one road for long enough shows people how capable you really are.',
        'You come across as soft, but you are strong where it counts. You remember how people made you feel, and you protect your own fiercely. Home and belonging matter more to you than applause. Your lesson is to let old hurts go, so that care does not become worry.',
        'You have presence. Even when you are quiet, people sense confidence and warmth. You are generous, proud of your word and happiest when your effort is seen. Your lesson is to shine without needing constant approval, because your real authority comes from kindness.',
        'You notice what others miss. You are careful, useful and quietly intelligent, the person people call when something must be done properly. You improve everything you touch. Your lesson is to be as gentle with yourself as you are helpful to others, because perfect is not always needed.',
        'You bring balance into a room. You are polite, charming and able to see both sides, which makes you a natural peacemaker. Beauty and fairness matter to you. Your lesson is to decide: pleasing everyone can leave your own wishes unheard.',
        'There is always more to you than people see. You are intense, loyal and very hard to fool. You do not do things halfway, in love or in work. Your lesson is trust, because holding everything inside makes a heavy load of what could be shared.',
        'You look at the horizon. You are honest, hopeful and hungry for meaning, and people feel lighter around you. Travel, study and big ideas keep you alive. Your lesson is follow-through, and remembering that truth lands better when it is told kindly.',
        'You were built for the long climb. You take life seriously, plan ahead and carry responsibility early. Others may rise faster, but you tend to stay up. Your lesson is to enjoy the view on the way and let people see the humour and warmth behind your discipline.',
        'You think for yourself. You are friendly to everyone yet hard to pin down, and you care about ideas and people more than fashion. You often see tomorrow before others do. Your lesson is closeness: letting someone into your world does not cost you your freedom.',
        'You feel the mood of a place the moment you enter it. You are kind, imaginative and adaptable, with a rich inner world. People bring you their troubles because you do not judge. Your lesson is boundaries, so that you can help without being emptied.'
    ];
    var MOON = [
        'Your feelings arrive fast and leave fast. You need action when you are upset, and you forgive once you have said what you had to say. Pause before you answer in anger, and you will save yourself many apologies.',
        'The Moon is exalted here, and it gives you a steady heart. Food, music, nature and familiar faces calm you. You love for the long term and dislike being rushed.',
        'You think your way through feelings. Talking, writing or joking helps you understand what is going on inside. When your mind races at night, putting it on paper is your best medicine.',
        'The Moon is at home here, so you feel everything fully. You care for people without being asked and need a safe place to return to. Your mood has tides, and it helps to know that they pass.',
        'You have a big, warm heart that wants to be appreciated. You give loyally and feel hurt when effort goes unnoticed. Creative work and laughter restore you quickly.',
        'You show love by helping. Your mind looks for what might go wrong, which makes you careful but also anxious. Order, routine and a finished task bring you peace.',
        'You need harmony to feel well. Arguments disturb you more than you admit, and you are happiest with good company around you. Say what you want early, before quiet resentment builds.',
        'You feel things at full depth and rarely show it. Betrayal is hard for you to forget, and loyalty means everything. Speaking to one trusted person turns your intensity into strength.',
        'Hope is your natural state. When you are low, a journey, a book or a wise conversation lifts you. You need freedom in love and people who do not limit your dreams.',
        'You keep your feelings under control and prefer to be useful rather than emotional. You may have grown up quickly. Rest and affection are not rewards to be earned, so let people care for you.',
        'You step back to understand what you feel. Friends matter deeply to you, yet you need space. People may think you are distant when you are only thinking, so tell them.',
        'You absorb the feelings of everyone near you. Music, prayer, water and sleep refill you. Check now and then whether a sadness is really yours before you carry it.'
    ];
    var NAKSHATRA = [
        'Ashwini, the horse, makes you quick, youthful and eager to help. You are often first to arrive when something needs fixing.',
        'Bharani, the bearer, gives you the strength to carry heavy things to the end. You live intensely and take responsibility seriously.',
        'Krittika, the flame, gives you a sharp mind and high standards. You cut through nonsense, and warmth makes your honesty easier to hear.',
        'Rohini, the Moon’s favourite, gives you charm, taste and a gift for making things grow. People are drawn to your softness.',
        'Mrigashira, the deer, keeps you searching. You are gentle and curious, always following the next interesting trail.',
        'Ardra, the teardrop, brings storms that clear the air. You think deeply, feel strongly and come back fresher after each hard time.',
        'Punarvasu, the return of light, gives you the power to begin again. You recover well, forgive easily and keep life simple.',
        'Pushya, the nourisher, makes you caring, dutiful and dependable. It is one of the most loved nakshatras, and people feel safe with you.',
        'Ashlesha, the coiled serpent, gives you insight and persuasion. You read hidden motives well, and honesty keeps that gift clean.',
        'Magha, the throne, ties you to your ancestors. You carry natural dignity and do well when you honour where you come from.',
        'Purva Phalguni, the resting couch, gives you warmth, romance and creativity. You know how to enjoy life and help others enjoy it too.',
        'Uttara Phalguni, the steady support, makes you a reliable friend and partner. You keep agreements, and people build their lives around you.',
        'Hasta, the hand, gives you skill, humour and clever fingers. You can make, mend or manage almost anything you focus on.',
        'Chitra, the bright jewel, gives you style and an eye for design. You want to create something beautiful and be remembered for it.',
        'Swati, the young shoot in the wind, makes you independent and adaptable. You bend without breaking and grow best with space around you.',
        'Vishakha, the archway, makes you goal driven. You may take time to choose, but once you do, you do not stop until you are through the gate.',
        'Anuradha, the lotus, gives you devotion and the gift of friendship. You bloom even in difficult places and do well far from home.',
        'Jyeshtha, the eldest, gives you a protector’s heart. You take charge in a crisis, and it helps to let someone protect you as well.',
        'Mula, the root, makes you dig until you reach the truth. Life may pull things up now and then, but what you plant afterwards is real.',
        'Purva Ashadha, the early victory, gives you confidence and conviction. You inspire people and do not accept defeat easily.',
        'Uttara Ashadha, the lasting victory, gives you patience and integrity. Your success comes later than some, and it stays.',
        'Shravana, the listening ear, makes you a learner and a good adviser. You gain more by listening than most people do by talking.',
        'Dhanishta, the drum, gives you rhythm, drive and a sense of timing. You work well in a group and like to see results.',
        'Shatabhisha, the hundred healers, makes you private, original and scientific. You solve problems others have given up on.',
        'Purva Bhadrapada gives you idealism and intensity. You can live quietly in the world while burning inside for something greater.',
        'Uttara Bhadrapada, the deep water, gives you calm, wisdom and self-control. People bring you their problems because nothing shocks you.',
        'Revati, the last star and the safe journey, makes you kind and imaginative. You guide others home, even strangers.'
    ];

    // What a rashi brings to the house it falls in.
    var BRINGS = [
        'speed, courage and a wish to go first', 'patience, comfort and a taste for quality', 'variety, conversation and quick thinking', 'care, memory and emotional depth',
        'pride, warmth and a wish to stand out', 'order, detail and practical sense', 'fairness, charm and cooperation', 'intensity, privacy and determination',
        'optimism, honesty and a love of freedom', 'discipline, ambition and slow, solid progress', 'originality, independence and a wide circle', 'compassion, imagination and intuition'
    ];

    // What a graha adds to a house it aspects. Rahu and Ketu are left out, as traditions differ on them.
    var ASPECT = ['visibility and pride', 'feeling and changeability', 'heat, drive and some impatience', 'curiosity and good communication', 'protection and growth', 'affection and ease', 'delay, discipline and lasting results'];
    var ASPECT_HOUSES = [[7], [7], [4, 7, 8], [7], [5, 7, 9], [7], [3, 7, 10]];

    var AREAS = [
        { title: 'Career and reputation', ne: 'कर्म', houses: [10], noun: 'your work',
            open: {
                strong: 'Work is one of the bright parts of your chart. You are likely to be noticed for what you do, and responsibility tends to find you even when you do not ask for it. The more openly you own your work, the faster you rise.',
                mixed: 'Your career is a steady build rather than a sudden leap. There is real ability here, along with a few turns in the road. People come to respect you once they have seen you stay with something.',
                care: 'Your working life may not follow a straight line. There can be delays, changes of direction or times when effort goes unseen. This is not a sign of failure: many people with this pattern find their true work later and hold it more firmly.'
            },
            strong: 'Aim higher than feels comfortable. When responsibility is offered, take it, because people are ready to trust you with it.',
            mixed: 'Pick one direction and give it a few years. Your career rewards consistency more than sudden jumps.',
            care: 'Do not compare your timeline with others. Build one skill nobody can take from you, and let the title come later.' },
        { title: 'Money and gains', ne: 'धन', houses: [2, 11], noun: 'the way you handle money',
            open: {
                strong: 'Money tends to respond to you. You have more than one way to earn, and useful people often appear at the right time. The real question is not whether it comes, but how much of it you keep.',
                mixed: 'Money comes in waves for you. Some periods feel generous and others tight, yet the overall direction improves with planning. You do best when you know exactly where it goes.',
                care: 'Money asks for care in your chart. It may arrive late, leave quickly or get tied up with other people. Good habits change this picture more than luck does, and they start to show within a few years.'
            },
            strong: 'You can build real savings. Set a fixed share aside first, and let the good flow become something permanent.',
            mixed: 'Money comes, but it needs a plan. Keep a simple budget and avoid lending what you cannot afford to lose.',
            care: 'Choose slow and safe over quick and exciting. Clear accounts and a small emergency fund will calm this whole area.' },
        { title: 'Love and marriage', ne: 'विवाह', houses: [7], noun: 'your relationships', planet: 5,
            open: {
                strong: 'You are made for partnership. The right person brings out your best side, and life often becomes easier after you commit. You give and receive support naturally when there is respect on both sides.',
                mixed: 'Love matters to you, and it teaches you a lot. You can have a warm and lasting bond, though not without honest conversations along the way. The relationship grows as both of you do.',
                care: 'Relationships are where you learn the most. You may meet delay, distance or strong differences before things settle. A slow and honest beginning suits you far better than a quick and dazzling one.'
            },
            strong: 'Partnership is a blessing for you. Choose someone who respects your goals, and you will rise together.',
            mixed: 'Love grows when both of you speak plainly. Small, regular honesty matters more than grand gestures.',
            care: 'Take your time before a big commitment, and talk early about money, family and expectations. Patience brings a better match and a calmer bond.' },
        { title: 'Home, mother and property', ne: 'सुख', houses: [4], noun: 'your home life',
            open: {
                strong: 'Home is a source of strength for you. Family, a place of your own or your mother’s influence gives you something solid under your feet. When life is noisy, you know where to return.',
                mixed: 'Your home life has both comfort and movement. You value peace, but work, distance or family duties can disturb it now and then. A small corner that is truly yours makes a big difference.',
                care: 'Peace at home may not have come easily. You might have moved, carried duties early or felt unsettled. The good part is that the home you create yourself can be calmer than the one you started in.'
            },
            strong: 'Home is where you recharge. Land, a house or family support can become a lasting source of comfort.',
            mixed: 'Protect your peace at home by leaving work outside the door. Small daily habits matter more than a perfect house.',
            care: 'Peace is something you will build rather than inherit. Give time to your mother or elders, and keep property papers clear.' },
        { title: 'Learning, creativity and children', ne: 'विद्या', houses: [5], noun: 'your mind and creativity',
            open: {
                strong: 'You have a bright and creative mind. Ideas come to you easily, and people enjoy how you explain or make things. Children, students or your own creations can bring real joy.',
                mixed: 'Your mind is capable and a little uneven. When a subject interests you, you go far, and when it does not, you drift. Finding what you love is half of your education.',
                care: 'Study or creative work may have tested your confidence. You might learn in your own way, or more slowly than others expected. What you do understand, you understand deeply, and that becomes your advantage.'
            },
            strong: 'Trust your intelligence. Teach, create or keep studying, because this is one of your natural gifts.',
            mixed: 'Your talent is real and needs routine. A little practice every day will take you further than waiting for the mood.',
            care: 'Learning may take longer, but it goes deeper. Avoid gambling and shortcuts, and be patient with children and with yourself.' },
        { title: 'Health, work habits and rivals', ne: 'स्वास्थ्य', houses: [6], noun: 'your daily routine',
            open: {
                strong: 'You are tougher than you may think. You bounce back from tiredness, handle pressure and usually outlast people who compete with you. Service and problem solving suit you.',
                mixed: 'Your energy is good when your routine is good. You can handle pressure for a while, but your body keeps count. Rivals and small disputes come and go without leaving much behind.',
                care: 'You tend to carry stress quietly, and it can wear you down. Too many duties, small conflicts or loans may drain you. Simple habits and clear limits protect you more than willpower does.'
            },
            strong: 'You recover well and outlast competition. Use that stamina wisely, and do not take on every fight.',
            mixed: 'Regular sleep, food and movement decide a lot for you. Handle small problems before they grow.',
            care: 'Stress shows in your body first, so slow down when it speaks. Keep debts small, and see a doctor about anything that lasts.' },
        { title: 'Courage, siblings and skills', ne: 'पराक्रम', houses: [3], noun: 'the way you act and communicate',
            open: {
                strong: 'You have initiative. When something needs to be said or started, you are willing to go first. Your hands, your voice or your writing can open doors that qualifications cannot.',
                mixed: 'Your courage comes in bursts. On a good day you can talk to anyone and try anything, and on others you wait for a sign. Siblings, friends or a deadline often give you the push.',
                care: 'You may hold back more than you should. The skill is there, but doubt speaks first. Every small thing you finish makes the next step easier, and your confidence grows from evidence.'
            },
            strong: 'Back yourself. Writing, speaking, selling or making things with your hands can take you far.',
            mixed: 'You have the courage and only need a deadline. Start before you feel ready.',
            care: 'Confidence comes from small wins. Keep talking with siblings and neighbours, and do not let silence become distance.' },
        { title: 'Luck, faith and teachers', ne: 'भाग्य', houses: [9], noun: 'your beliefs and your luck',
            open: {
                strong: 'You carry good fortune. Help often arrives through teachers, elders or a chance meeting, and you have a sense that life has meaning. Generosity keeps this luck flowing.',
                mixed: 'Luck meets you halfway. It rarely falls from the sky, but it responds when you study, travel or ask for guidance. Your beliefs become more your own as you grow older.',
                care: 'You may feel that others are luckier. Support from elders or teachers might have been missing, or beliefs you were given did not fit. What you build instead is a faith based on experience, and that is hard to shake.'
            },
            strong: 'Fortune supports you. Stay close to good teachers, travel when you can and share what you receive.',
            mixed: 'Your luck wakes up when you move. Study, travel or a mentor can open a door that effort alone cannot.',
            care: 'You make your own luck through honesty and effort. Question what you were taught, then keep the parts that hold true.' },
        { title: 'Change and inner life', ne: 'परिवर्तन', houses: [8, 12], noun: 'the way you handle change and solitude',
            open: {
                strong: 'You handle life’s deep waters well. Change, solitude and endings teach you rather than break you. You may have a natural gift for research, healing or spiritual practice.',
                mixed: 'You have a private side that few people see. Change can unsettle you at first, and later you often realise it was needed. Time alone helps you understand what you really feel.',
                care: 'Some of your heaviest worries are ones nobody knows about. Sudden changes, poor sleep or unplanned spending can disturb your peace. You need rest and trusted company more than you admit.'
            },
            strong: 'You turn endings into beginnings better than most. Research, healing, meditation or life abroad can suit you.',
            mixed: 'Leave space in your week for silence. What looks like an empty hour is where you understand things.',
            care: 'Do not carry hidden worries alone. Rest, spend carefully and talk to someone you trust when life shifts.' }
    ];

    // The mahadasha of each graha.
    var PERIOD = [
        'A Sun period puts you in the light. Questions of confidence, authority and your relationship with your father or your seniors come forward. Recognition is possible when you lead with humility.',
        'A Moon period turns life toward feeling, home and people. Your mood matters more than usual, and so do your mother, your rest and the public. Kindness brings support.',
        'A Mars period raises the temperature. You have energy for bold steps, property, sport or technical work. It rewards courage and punishes haste.',
        'A Mercury period wakes up the mind. Study, writing, trade and new contacts move quickly. It is an excellent time to learn a skill or start something of your own.',
        'A Jupiter period is a time of growth. Teachers, learning, children, faith and good advice play a larger role. Say yes to what makes you wiser, not just bigger.',
        'A Venus period sweetens life. Love, art, comfort and friendship come forward, and so does spending. Relationships formed or repaired now can last.',
        'A Saturn period is slow and honest. It tests what you have built and rewards patience, routine and duty. What you earn in this time usually stays with you.',
        'A Rahu period is a time of hunger and change. New places, unusual people and big ambition pull you forward. It can lift you quickly if you keep your feet on the ground.',
        'A Ketu period turns you inward. Some things lose their shine so that what truly matters becomes clear. Simplicity, study and spiritual practice help.'
    ];

    function ordinal(n) { return n + (['th', 'st', 'nd', 'rd'][n] || 'th'); }
    function article(word) { return (/^[aeiou]/.test(word) ? 'an ' : 'a ') + word; }
    function list(items) { return items.length < 2 ? items.join('') : items.slice(0, -1).join(', ') + ' and ' + items[items.length - 1]; }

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
            graha: g.graha, title: title, lines: lines,
            note: rashiNames[kundali.lagna.rashi] + ' ascendant, ' + name + ' in ' + rashiNames[g.rashi] + (others.length ? ' with ' + list(others.map(function (o) { return planet(o.g); })) : '')
        };
    }

    function isStrong(g, i) { return i < 7 && (g.rashi === EXALTED[i] || g.signLord === i); }
    function isWeak(g, i) { return i < 7 && g.rashi === (EXALTED[i] + 6) % 12; }

    /** Indexes of the grahas that aspect a house by the traditional full aspects. */
    function aspecting(kundali, house) {
        return ASPECT_HOUSES.map(function (_, i) { return i; }).filter(function (i) {
            return ASPECT_HOUSES[i].some(function (n) { return (kundali.graha[i].house + n - 2) % 12 + 1 === house; });
        });
    }

    /** How supported a house is: its lord, the grahas in it and the ones looking at it. */
    function score(kundali, house) {
        var total = 0, hard = [6, 8, 12], lordIndex = kundali.graha.findIndex(function (g) { return g.rules.indexOf(house) >= 0; }), lord = kundali.graha[lordIndex];
        if (hard.indexOf(lord.house) >= 0) total += hard.indexOf(house) >= 0 ? 1 : -1; // lords of hard houses do well in hard houses
        else if (lord.house !== 3) total += 1;
        if (isStrong(lord, lordIndex)) total += 1;
        if (isWeak(lord, lordIndex)) total -= 1;
        kundali.graha.forEach(function (g, i) {
            if (g.house !== house) return;
            total += MEANING[i][house - 1][0] === '+' ? 1 : -1;
            if (isWeak(g, i)) total -= .5;
        });
        aspecting(kundali, house).forEach(function (i) { total += [0, 0, -.5, 0, 1, .5, -.5][i]; });
        return total;
    }

    function readArea(kundali, area, rashiNames) {
        var paragraphs = [], noted = [];
        area.houses.forEach(function (house) {
            var sign = (kundali.lagna.rashi + house - 1) % 12, lordIndex = kundali.graha.findIndex(function (g) { return g.rules.indexOf(house) >= 0; }), lord = kundali.graha[lordIndex];
            var text = 'Your ' + ordinal(house) + ' house' + (area.houses.length > 1 ? ', the house of ' + HOUSE[house - 1] + ',' : '') + ' falls in ' + rashiNames[sign] + '. It brings ' + BRINGS[sign] + ' to ' + area.noun + '. ' +
                'Its lord, ' + planet(lord) + ', ' + (lord.house === house ? 'sits right here. ' : 'sits in the ' + ordinal(lord.house) + ' house. ') + LORD_IN[house - 1][lord.house - 1];
            if (noted.indexOf(lordIndex) < 0) {
                noted.push(lordIndex);
                if (isStrong(lord, lordIndex)) text += ' ' + capital(planet(lord)) + ' is strong in ' + rashiNames[lord.rashi] + ', so these results come more easily.';
                if (isWeak(lord, lordIndex)) text += ' ' + capital(planet(lord)) + ' is weak in ' + rashiNames[lord.rashi] + ', so give this extra time and patience.';
            }
            paragraphs.push(text);

            var here = [];
            kundali.graha.forEach(function (g, i) { if (g.house === house) here.push('With ' + planet(g) + ' here, ' + MEANING[i][house - 1][1].toLowerCase() + MEANING[i][house - 1].slice(2)); });
            var looking = aspecting(kundali, house).map(function (i) { return planet(kundali.graha[i]) + ' adds ' + ASPECT[i]; });
            if (looking.length) here.push('By aspect (दृष्टि), ' + looking.join('; ') + '.');
            if (here.length) paragraphs.push(here.join(' '));
        });
        var karaka = area.planet && kundali.graha[area.planet];
        if (karaka && area.houses.indexOf(karaka.house) < 0) paragraphs.push(karaka.graha.key + ', the planet of love, is in your ' + ordinal(karaka.house) + ' house. ' + MEANING[area.planet][karaka.house - 1].slice(1));

        var value = area.houses.reduce(function (sum, house) { return sum + score(kundali, house); }, 0) / area.houses.length;
        var level = value >= 1.5 ? 'strong' : value < 0 ? 'care' : 'mixed';
        return { title: area.title, ne: area.ne, houses: 'house' + (area.houses.length > 1 ? 's ' : ' ') + list(area.houses), score: value, level: { strong: 'Strong', mixed: 'Balanced', care: 'Needs care' }[level], paragraphs: [area.open[level]].concat(paragraphs), advice: area[level] };
    }

    function monthYear(ts) {
        var d = new Date(ts);
        return ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][d.getUTCMonth()] + ' ' + d.getUTCFullYear();
    }

    function readPeriod(kundali, now) {
        var at = kundali.dasha.findIndex(function (p) { return p.start <= now && now < p.end; }), period = kundali.dasha[at], next = kundali.dasha[at + 1];
        if (!period) return null;
        var lord = kundali.graha[period.lord], sub = period.sub.find(function (s) { return s.start <= now && now < s.end; });
        var paragraphs = [
            PERIOD[period.lord] + ' Yours lasts until ' + monthYear(period.end) + '.',
            (lord.rules.length ? 'In your chart ' + planet(lord) + ' is the ' + lordOf(lord.rules) + ' and sits' : 'In your chart ' + planet(lord) + ' sits') + ' in the ' + ordinal(lord.house) + ' house, so this period brings ' + HOUSE[lord.house - 1] + ' to the front. ' +
                MEANING[period.lord][lord.house - 1].slice(1)
        ];
        if (sub && sub.lord !== period.lord) {
            var subLord = kundali.graha[sub.lord];
            paragraphs.push('Within it, the ' + subLord.graha.key + ' sub-period (antardasha) runs until ' + monthYear(sub.end) + ' and adds a focus on ' + HOUSE[subLord.house - 1] + '. It is a good time to ' + ADVICE[sub.lord] + '.');
        } else if (sub) paragraphs.push('You are in its opening sub-period (antardasha) until ' + monthYear(sub.end) + ', when its themes are felt most directly.');
        if (next) paragraphs.push('After that comes your ' + kundali.graha[next.lord].graha.key + ' period, a time to ' + ADVICE[next.lord] + '.');
        return { lord: period.lord, name: lord.graha.key, paragraphs: paragraphs };
    }

    /** kundali: result of Kundali.compute, now: timestamp for the current dasha, rashiNames: Mesh to Meen. */
    function read(kundali, now, rashiNames) {
        var moonAt = kundali.graha[1], lagna = NATURE[kundali.lagna.rashi], moon = NATURE[moonAt.rashi];
        var areas = AREAS.map(function (area) { return readArea(kundali, area, rashiNames); });
        var ranked = areas.slice().sort(function (a, b) { return b.score - a.score; }), best = ranked.slice(0, 2), care = ranked.slice(-2).reverse();
        var period = readPeriod(kundali, now), rulerIndex = kundali.graha.findIndex(function (g) { return g.rules.indexOf(1) >= 0; }), ruler = kundali.graha[rulerIndex];

        var strengths = best.map(function (a) { return a.title; }), cautions = care.map(function (a) { return a.title; });
        kundali.graha.forEach(function (g, i) {
            if (i > 6) return;
            if (g.rashi === EXALTED[i]) strengths.push(g.graha.key + ' is exalted (उच्च)');
            else if (g.signLord === i) strengths.push(g.graha.key + ' is in its own rashi (स्वगृही)');
            if (isWeak(g, i)) cautions.push(g.graha.key + ' is debilitated (नीच), so be patient with ' + HOUSE[g.house - 1]);
            for (var j = 0; j < i; j++) {
                if (kundali.graha[j].house === g.house && rajaYoga(kundali.graha[j], g)) strengths.push('Raja yoga (राजयोग) of ' + planet(kundali.graha[j]) + ' and ' + planet(g) + ' in the ' + ordinal(g.house) + ' house');
            }
        });

        var conclusion = [
            (lagna === moon ? 'You are ' + article(lagna[1]) + ' person, inside and out.' : 'You are ' + article(lagna[1]) + ' person with ' + article(moon[1]) + ' heart.') +
                ' Your ascendant lord, ' + planet(ruler) + ', sits in the ' + ordinal(ruler.house) + ' house. ' + LORD_IN[0][ruler.house - 1],
            'Life supports you most in ' + list(best.map(function (a) { return '“' + a.title.toLowerCase() + '”'; })) + ', so build from there. The area that asks most of your patience is “' + care[0].title.toLowerCase() + '”. ' + care[0].advice
        ];
        if (period) conclusion.push('For now, the best use of your ' + period.name + ' period is to ' + ADVICE[period.lord] + '.');

        return {
            strengths: strengths, cautions: cautions,
            nature: [
                { title: rashiNames[kundali.lagna.rashi] + ' lagna', note: 'your ascendant, how people meet you', text: LAGNA[kundali.lagna.rashi] },
                { title: rashiNames[moonAt.rashi] + ' rashi', note: 'your Moon sign, how you feel inside', text: MOON[moonAt.rashi] },
                { title: 'Birth nakshatra', note: 'your star, pada ' + moonAt.pada, text: NAKSHATRA[moonAt.nakshatra] }
            ],
            areas: areas, period: period,
            planets: kundali.graha.map(function (_, i) { return detail(kundali, i, rashiNames); }),
            mantraFor: period && period.lord !== rulerIndex ? [period.lord, rulerIndex] : [rulerIndex],
            conclusion: conclusion
        };
    }

    // kundali-deep.js builds on these.
    var tools = { HOUSE: HOUSE, NATURE: NATURE, ADVICE: ADVICE, EXALTED: EXALTED, ordinal: ordinal, list: list, planet: planet, capital: capital, lordOf: lordOf, rajaYoga: rajaYoga, monthYear: monthYear };

    return { read: read, tools: tools };
});
