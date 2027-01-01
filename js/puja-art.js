/* Drawings for the mantra tab: a puja scene for each graha, the navagraha mandala, and puja items. */
(function () {
    'use strict';

    // Fixed drawings only. Nothing typed by a visitor ends up in here.
    function picture(box, label, inner) {
        var holder = document.createElement('div');
        holder.innerHTML = '<svg viewBox="' + box + '" ' + (label ? 'role="img" aria-label="' + label + '"' : 'aria-hidden="true"') + '>' + inner + '</svg>';
        return holder.firstChild;
    }

    function each(n, draw) { return Array.from({ length: n }, function (_, i) { return draw(i); }).join(''); }
    function at(x, y, inner, scale) { return '<g transform="translate(' + x + ' ' + y + ')' + (scale ? ' scale(' + scale + ')' : '') + '">' + inner + '</g>'; }
    function path(d, fill, more) { return '<path d="' + d + '" fill="' + (fill || 'none') + '" ' + (more || '') + '/>'; }
    function circle(x, y, r, fill) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '"/>'; }
    function line(d, color, width) { return path(d, 'none', 'stroke="' + color + '" stroke-width="' + width + '" stroke-linecap="round" stroke-linejoin="round"'); }

    var GOLD = '#f0c566', BRASS = '#c98f2e', DARK = '#8a5a17', CREAM = '#fff6e0', CLAY = '#b5562b';

    // ---- Shared pieces, drawn around 0 0 ----

    function flower(color, heart, r) {
        return each(8, function (i) { return '<ellipse cx="0" cy="' + -r * 0.62 + '" rx="' + r * 0.3 + '" ry="' + r * 0.42 + '" fill="' + color + '" transform="rotate(' + i * 45 + ')"/>'; }) + circle(0, 0, r * 0.34, heart);
    }
    function flame() { return path('M0 -24C9 -13 9 -2 0 0C-9 -2 -9 -13 0 -24Z', '#f58a1f') + path('M0 -15C5 -9 5 -2 0 0C-5 -2 -5 -9 0 -15Z', '#ffe58a'); }
    function lamp() {
        return circle(0, -12, 24, 'rgba(255, 190, 90, .22)') + at(0, -2, flame()) +
            path('M-22 0H22C20 12 10 16 0 16S-20 12 -22 0Z', CLAY) + '<ellipse cx="0" cy="0" rx="22" ry="4" fill="#7c3417"/>';
    }

    // ---- Grahas, Sun to Ketu, with the symbols of the navagraha mandala ----

    var GRAHA = [
        { name: 'Surya', shape: 'red circle', color: '#d3321d', back: '#5b1d12', grain: '#d9a441',
            symbol: each(12, function (i) { return '<path d="M-4 -25L0 -36L4 -25Z" fill="#e8792f" transform="rotate(' + i * 30 + ')"/>'; }) + circle(0, 0, 23, '#d3321d'),
            puja: [['Colour', 'Red'], ['Grain', 'Wheat गहुँ'], ['Hom wood', 'Aank आँक']] },
        { name: 'Chandra', shape: 'white crescent', color: '#f4f2ea', back: '#1e3352', grain: '#fbf8ee',
            symbol: path('M14 -28A31 31 0 1 0 14 28A30 30 0 0 1 14 -28Z', '#dfe7f1', 'stroke="#6f87a6" stroke-width="2" stroke-linejoin="round"'),
            puja: [['Colour', 'White'], ['Grain', 'Rice धान'], ['Hom wood', 'Palash पलाँस']] },
        { name: 'Mangal', shape: 'red triangle', color: '#c4231f', back: '#571718', grain: '#d9643a',
            symbol: path('M0 -32L31 24H-31Z', '#c4231f', 'stroke-linejoin="round" stroke="#c4231f" stroke-width="4"'),
            puja: [['Colour', 'Red'], ['Grain', 'Red lentil मुसुरो'], ['Hom wood', 'Khayar खयर']] },
        { name: 'Budha', shape: 'green arrow', color: '#2f9150', back: '#133d26', grain: '#6f9c3b',
            symbol: path('M0 -36L22 -8H9V34H-9V-8H-22Z', '#2f9150'),
            puja: [['Colour', 'Green'], ['Grain', 'Mung मुगी'], ['Hom wood', 'Apamarga अपामार्ग']] },
        { name: 'Brihaspati', shape: 'yellow rectangle', color: '#eab11f', back: '#573a0a', grain: '#ecc04a',
            symbol: path('M-34 -20H34V20H-34Z', '#eab11f') + line('M-27 -13H27V13H-27Z', CREAM, 2),
            puja: [['Colour', 'Yellow'], ['Grain', 'Chickpea चना'], ['Hom wood', 'Pipal पिपल']] },
        { name: 'Shukra', shape: 'white five-sided figure', color: '#f3eef8', back: '#43284f', grain: '#f6efdf',
            symbol: path('M0 -33L31 -10L19 27H-19L-31 -10Z', '#ffffff', 'stroke="#a98bb8" stroke-width="2"'),
            puja: [['Colour', 'White'], ['Grain', 'White beans सेतो बोडी'], ['Hom wood', 'Dumri डुम्री']] },
        { name: 'Shani', shape: 'dark blue bow', color: '#2b3a78', back: '#171c38', grain: '#2b2623',
            symbol: line('M-30 14C-24 -16 -10 -8 0 -16C10 -8 24 -16 30 14', '#2b3a78', 7) + line('M-30 14H30', '#2b3a78', 2.5) + path('M0 -34L7 -22H-7Z', '#2b3a78') + line('M0 -22V20', '#2b3a78', 3),
            puja: [['Colour', 'Black or dark blue'], ['Grain', 'Black sesame कालो तिल'], ['Hom wood', 'Shami शमी']] },
        { name: 'Rahu', shape: 'smoky winnowing tray', color: '#6b6679', back: '#2b2834', grain: '#35302e',
            symbol: path('M-20 -26H20L32 24H-32Z', '#6b6679') + line('M-10 -20L-16 18M0 -20V18M10 -20L16 18M-24 0H24', '#cfcad9', 2),
            puja: [['Colour', 'Smoky grey'], ['Grain', 'Black gram मास'], ['Hom wood', 'Dubo दुबो']] },
        { name: 'Ketu', shape: 'flag', color: '#96552b', back: '#40291a', grain: '#a5713f',
            symbol: line('M-18 -34V34', '#5d3417', 5) + path('M-15 -32L30 -18L-15 -2Z', '#b8622b'),
            puja: [['Colour', 'Smoky brown'], ['Grain', 'Horse gram गहत'], ['Hom wood', 'Kush कुश']] }
    ];

    function scene(i) {
        var g = GRAHA[i];
        var garland = each(17, function (n) {
            var x = n * 20, half = x % 160 / 160, y = 6 + 76 * half * (1 - half);
            return circle(x, y, 8, n % 2 ? '#f6a821' : '#e8701a') + circle(x, y, 3.2, n % 2 ? '#d97a12' : '#b94e0e');
        });
        var lotus = each(16, function (n) { return '<path d="M0 -44C9 -52 8 -62 0 -70C-8 -62 -9 -52 0 -44Z" fill="' + (n % 2 ? '#e98aa0' : '#f7b7c3') + '" transform="rotate(' + n * 22.5 + ')"/>'; });
        var bowl = '<ellipse cx="0" cy="-3" rx="19" ry="10" fill="' + g.grain + '" stroke="rgba(255, 255, 255, .45)" stroke-width="1.5"/>' + path('M-22 -2H22C20 10 10 14 0 14S-20 10 -22 -2Z', BRASS) + line('M-22 -2H22', GOLD, 2.5);
        return picture('0 0 320 210', 'Puja of ' + g.name + ': the ' + g.shape + ' on a lotus, with lamps, grain and flowers',
            '<rect width="320" height="210" fill="' + g.back + '"/>' + circle(160, 98, 84, 'rgba(255, 220, 150, .12)') + garland +
            path('M0 176H320V210H0Z', g.color) + line('M0 177H320', GOLD, 4) + line('M0 200H320', GOLD, 1.5) +
            at(160, 98, lotus + circle(0, 0, 47, GOLD) + circle(0, 0, 43, CREAM) + g.symbol) +
            at(36, 158, lamp()) + at(284, 158, lamp()) + at(84, 163, bowl, 0.9) +
            at(224, 165, flower('#f6a821', '#c4560f', 15)) + at(244, 166, flower('#e4483a', '#ffd76a', 14)) + at(234, 153, flower('#fff3dc', '#eab11f', 13)));
    }

    // East is at the top, as the mandala is laid out in puja.
    function mandala() {
        var order = [3, 5, 1, 4, 0, 2, 8, 6, 7];
        return picture('0 0 330 330', 'Navagraha mandala: nine squares with the symbol of each graha and Surya in the centre',
            '<rect width="330" height="330" rx="10" fill="#7c1f16"/>' + line('M8 8H322V322H8Z', GOLD, 2) + order.map(function (graha, n) {
                return at(15 + n % 3 * 100, 15 + Math.floor(n / 3) * 100, '<rect x="3" y="3" width="94" height="94" rx="4" fill="' + CREAM + '"/>' +
                    at(50, 42, GRAHA[graha].symbol, 0.8) + '<text x="50" y="86" text-anchor="middle" font-size="14" font-weight="700" fill="#17211e" lang="ne">' + window.Kundali.GRAHA[graha].nameNe + '</text>');
            }).join(''));
    }

    // ---- Puja items: [name, Nepali, what it is for, drawing in a 100 square] ----

    function leaf(turn, color) { return '<path d="M0 0C-15 -12 -13 -32 0 -42C13 -32 15 -12 0 0Z" fill="' + color + '" transform="rotate(' + turn + ')"/><path d="M0 0V-34" stroke="#cfe6b8" stroke-width="1.5" transform="rotate(' + turn + ')"/>'; }

    var ITEMS = [
        ['Diyo', 'दियो', 'The lamp is lit first. Its light stands for knowledge and the presence of the divine.', at(50, 60, lamp(), 1.6)],
        ['Kalash', 'कलश', 'A pot of water with leaves and a coconut, set up to invite the gods.',
            at(50, 42, leaf(-62, '#3c7d3a') + leaf(62, '#3c7d3a') + leaf(-30, '#4f9a48') + leaf(30, '#4f9a48'), 0.75) + '<ellipse cx="50" cy="26" rx="13" ry="16" fill="#8a5a2f"/>' +
            path('M36 38H64L61 47C80 52 82 84 62 92H38C18 84 20 52 39 47Z', BRASS) + line('M36 38H64', GOLD, 4) + line('M27 68C40 74 60 74 73 68', '#c4231f', 4) + circle(50, 60, 4, '#c4231f')],
        ['Shankha', 'शङ्ख', 'The conch is blown at the start of puja and at aarati.',
            path('M14 58C18 34 44 22 62 30C82 38 88 58 78 72C66 86 40 82 14 58Z', '#fff7ea', 'stroke="#cbb08a" stroke-width="2"') + path('M36 60C48 50 66 52 74 64C64 74 48 72 36 60Z', '#eeb39d') + line('M62 30C70 36 72 44 70 50M48 28C54 34 56 42 54 50M34 34C38 40 40 46 39 54', '#cbb08a', 2)],
        ['Ghanti', 'घण्टी', 'The bell is rung to begin worship and to steady the mind.',
            line('M50 34V14', DARK, 7) + circle(50, 12, 6, BRASS) + path('M50 30C68 30 69 52 72 66L80 76H20L28 66C31 52 32 30 50 30Z', BRASS) + line('M20 76H80M32 58H68', GOLD, 4) + circle(50, 84, 6, DARK)],
        ['Dhup', 'धूप', 'Incense is offered for its fragrance and to purify the place.',
            line('M42 70L32 30M50 70V24M58 70L68 30', '#7b4a26', 3) + circle(32, 29, 3, '#f0572a') + circle(50, 23, 3, '#f0572a') + circle(68, 29, 3, '#f0572a') +
            line('M50 18C44 12 56 10 50 3M32 24C27 18 37 15 31 8M68 24C63 18 73 15 67 8', '#9aa8a2', 2) + path('M28 70H72C70 84 62 90 50 90S30 84 28 70Z', BRASS) + line('M28 70H72', GOLD, 4)],
        ['Sayapatri', 'सयपत्री', 'Marigolds are offered to the gods and strung into garlands.',
            at(38, 42, flower('#f6a821', '#c4560f', 27)) + at(66, 62, flower('#e8701a', '#ffd76a', 25))],
        ['Belpatra', 'बेलपत्र', 'The three-part bel leaf is dear to Shiva.', line('M50 58V92', '#4c7a35', 4) + at(50, 60, leaf(-68, '#3c7d3a') + leaf(68, '#3c7d3a') + leaf(0, '#4f9a48'), 1.15)],
        ['Dubo', 'दुबो', 'This grass is offered to Ganesh, usually in bunches of 21.',
            line('M50 84C48 60 46 40 50 14M50 84C40 62 30 46 22 34M50 84C60 62 70 46 78 34M50 84C38 70 26 64 14 60M50 84C62 70 74 64 86 60', '#4f9a48', 4) + line('M42 78H58', '#c4231f', 5)],
        ['Achheta and abir', 'अक्षता र अबिर', 'Unbroken rice and red powder, used for offering and for tika.',
            '<ellipse cx="50" cy="66" rx="42" ry="17" fill="' + BRASS + '"/><ellipse cx="50" cy="62" rx="37" ry="13" fill="' + GOLD + '"/>' + path('M16 62C20 46 28 40 34 40S46 46 50 62Z', '#fffdf5') + path('M50 62C54 44 62 36 68 36S80 46 84 62Z', '#c4231f')],
        ['Nariwal', 'नरिवल', 'The coconut is a complete offering, given for a good beginning.',
            '<ellipse cx="50" cy="56" rx="32" ry="33" fill="#8a5a2f"/>' + line('M30 40C36 56 36 70 32 82M50 30V88M70 40C64 56 64 70 68 82', '#6d431f', 2.5) + path('M50 30C42 22 44 12 50 6C56 12 58 22 50 30Z', '#a87642') + circle(42, 46, 3.5, '#3f2612') + circle(58, 46, 3.5, '#3f2612') + circle(50, 57, 3.5, '#3f2612')],
        ['Panchamrit', 'पञ्चामृत', 'Milk, curd, ghee, honey and sugar, used to bathe the deity and shared as prasad.',
            '<ellipse cx="50" cy="48" rx="34" ry="10" fill="#fffaf0"/>' + path('M14 48H86C84 74 70 86 50 86S16 74 14 48Z', BRASS) + '<path d="M14 48A36 11 0 0 0 86 48" fill="none" stroke="' + GOLD + '" stroke-width="4"/>' + line('M62 46L84 14', DARK, 5) + path('M50 12C56 22 58 28 50 32C42 28 44 22 50 12Z', '#fffaf0', 'stroke="#d8c49a" stroke-width="2"')],
        ['Rudraksha mala', 'रुद्राक्ष माला', 'A string of 108 beads for counting a mantra.',
            each(20, function (i) { var a = i * Math.PI / 10; return circle((50 + 32 * Math.sin(a)).toFixed(1), (42 - 32 * Math.cos(a)).toFixed(1), 5.4, i % 2 ? '#7a3d1c' : '#94502a'); }) + circle(50, 82, 6.5, '#5d2c12') + line('M50 88L44 98M50 88V99M50 88L56 98', '#c4231f', 2.5)]
    ].map(function (item) {
        return { name: item[0], ne: item[1], about: item[2], art: item[3], draw: function () { return picture('0 0 100 100', item[0], item[3]); } };
    });

    // ---- One picture for each ceremony, in a 100 square ----

    function banana(turn) { return '<path d="M0 0C-14 14 -16 34 -6 48C0 36 6 16 0 0Z" fill="#f2c531" stroke="#b98a14" stroke-width="1.5" transform="rotate(' + turn + ')"/>'; }

    var CEREMONIES = {
        nwaran: ['A pipal leaf with Om written on it', path('M50 94C48 84 52 78 50 70', 'none', 'stroke="#4c7a35" stroke-width="4" stroke-linecap="round"') +
            path('M50 72C22 74 8 54 20 34C28 20 44 24 50 4C56 24 72 20 80 34C92 54 78 74 50 72Z', '#4f9a48') + '<text x="50" y="58" text-anchor="middle" font-size="30" font-weight="700" fill="#fff6e0">ॐ</text>'],
        pasni: ['A bowl of kheer with a spoon', '<ellipse cx="50" cy="50" rx="36" ry="11" fill="#fffaf0"/>' + circle(38, 48, 2.5, '#c98f2e') + circle(50, 52, 2.5, '#b5562b') + circle(58, 47, 2.5, '#c98f2e') +
            path('M14 50C26 62 74 62 86 50C84 76 70 88 50 88S16 76 14 50Z', '#b9c3cc') + line('M14 50C26 62 74 62 86 50', '#e8eef2', 3) + line('M64 48L86 16', '#8c99a5', 5) + line('M34 34C30 28 38 24 34 16M48 32C44 26 52 22 48 14', '#9aa8a2', 2)],
        gunyo: ['A folded gunyo and cholo with pote', path('M18 40H82V86H18Z', '#c4231f') + line('M18 52H82M18 74H82', GOLD, 4) + each(5, function (i) { return circle(26 + i * 12, 63, 3, GOLD); }) +
            path('M30 40V22L40 14H60L70 22V40Z', '#2f7d4c') + path('M42 14L50 26L58 14Z', CREAM) + line('M50 26V40', GOLD, 2)],
        bratabandha: ['A janai thread looped around a palash staff', line('M74 8V94', '#7b4a26', 6) + line('M30 14C6 40 14 84 44 88C70 84 66 40 30 14M34 14C14 42 22 80 45 83C64 80 60 42 34 14', '#e0a92c', 3) + circle(32, 14, 5, '#e0a92c') + line('M32 18L26 30M32 18L36 31', '#e0a92c', 2.5)],
        bibah: ['A box of sindur with a string of pote', each(21, function (i) { var a = Math.PI * (i / 20); return circle((50 + 40 * Math.cos(a)).toFixed(1), (18 + 40 * Math.sin(a)).toFixed(1), 4, i % 5 === 0 ? GOLD : '#c4231f'); }) +
            '<ellipse cx="50" cy="72" rx="26" ry="8" fill="#e23b2e"/>' + path('M34 70C40 56 60 56 66 70Z', '#e23b2e') + path('M22 72C32 82 68 82 78 72V84C68 96 32 96 22 84Z', BRASS) + line('M22 72C32 82 68 82 78 72', GOLD, 3)],
        griha: ['A house with a garland over the door', path('M50 10L92 44H8Z', '#b5562b') + path('M18 44H82V90H18Z', '#f3dfb8') + path('M38 56H62V90H38Z', '#7b4a26') + line('M34 52C42 60 58 60 66 52', '#4f9a48', 3) + each(5, function (i) { return circle(34 + i * 8, [52, 56, 58, 56, 52][i], 3.4, i % 2 ? '#e8701a' : '#f6a821'); }) + circle(57, 74, 2, GOLD) + line('M50 10V2', DARK, 2) + path('M50 2L64 5L50 9Z', '#c4231f')],
        satyanarayan: ['A bunch of bananas', at(50, 22, banana(58) + banana(30) + banana(0) + banana(-28) + banana(-56), 1.25) + path('M42 14H58V28H42Z', '#7a8f2c')],
        rudri: ['A Shivalinga with a water vessel above', path('M34 6H66L58 20H42Z', BRASS) + line('M50 22V34', '#5a9fd4', 3) + path('M34 68V48C34 30 66 30 66 48V68Z', '#3b4048') + line('M42 50H58M42 55H58M42 60H58', '#e8e4da', 2) + circle(50, 55, 3, '#c4231f') +
            path('M10 66H80L94 60V72L80 78H10Z', '#565d68') + path('M26 78H70L76 92H20Z', '#3b4048')],
        ghatasthapana: ['A pot of growing jamara', each(13, function (i) { var x = 26 + i * 4, lean = (i - 6) * 2.6; return line('M' + x + ' 60C' + x + ' 44 ' + (x + lean / 2) + ' 30 ' + (x + lean) + ' ' + (12 + i % 3 * 5), i % 2 ? '#c9c93a' : '#a6b82e', 3); }) +
            path('M18 58H82L74 90H26Z', CLAY) + line('M18 58H82', '#7c3417', 5) + line('M27 74H73', '#c4231f', 4)],
        shraddha: ['Pinda on a leaf plate with kush grass', line('M50 40C44 28 36 18 26 10M50 40C48 26 46 16 44 6M50 40C54 26 58 16 64 8M50 40C60 30 70 22 80 18', '#6f9c3b', 3) + '<ellipse cx="50" cy="70" rx="42" ry="19" fill="#3c7d3a"/><ellipse cx="50" cy="67" rx="35" ry="14" fill="#4f9a48"/>' +
            circle(34, 60, 11, '#f3ead6') + circle(66, 60, 11, '#f3ead6') + circle(50, 66, 12, '#fffaf0') + [[46, 62], [53, 66], [48, 71], [32, 57], [37, 62], [64, 57], [69, 61]].map(function (p) { return circle(p[0], p[1], 1.3, '#2b2623'); }).join('')]
    };
    var petals = function (x, y, r, a, b) { return at(x, y, flower(a, b, r)); };
    CEREMONIES.laxmi = ['A lamp between flowers and coins', at(50, 62, lamp(), 1.5) + petals(16, 30, 12, '#f6a821', '#b5562b') + petals(84, 30, 12, '#f6a821', '#b5562b') + each(7, function (i) { return '<ellipse cx="' + (20 + i * 10) + '" cy="' + (92 - i % 2 * 4) + '" rx="7" ry="3.6" fill="#f0c566" stroke="#8a5a17" stroke-width="1"/>'; })];
    CEREMONIES.bhaitika = ['Seven colours of tika with a makhamali garland', each(13, function (i) { var a = Math.PI * i / 12; return petals((50 + 42 * Math.cos(a)).toFixed(1), (34 + 46 * Math.sin(a)).toFixed(1), 8, '#8e2a78', '#c65aa8'); }) + each(7, function (i) { return circle(50, 12 + i * 8, 4, ['#d3321d', '#f2c531', '#2f9150', '#2f6fc4', '#ffffff', '#e8701a', '#7a3a9a'][i]).replace('/>', ' stroke="#8a5a17" stroke-width=".6"/>'); })];
    CEREMONIES.saraswati = ['A book and a pen with a white flower', path('M50 40C38 30 20 30 8 36V84C20 78 38 78 50 88C62 78 80 78 92 84V36C80 30 62 30 50 40Z', CREAM, 'stroke="#8a5a17" stroke-width="2.5" stroke-linejoin="round"') + line('M50 40V88', DARK, 2) + line('M16 48C26 45 36 46 43 50M16 58C26 55 36 56 43 60M16 68C26 65 36 66 43 70M84 48C74 45 64 46 57 50', '#9aa8a2', 2) + line('M58 74L86 14', '#2f6fc4', 5) + path('M58 74L56 80L62 76Z', DARK) + petals(24, 18, 12, '#e6ecf2', '#f2c531')];
    CEREMONIES.teej = ['Bel leaves over a bowl with green pote', each(19, function (i) { var a = Math.PI * i / 18; return circle((50 + 42 * Math.cos(a)).toFixed(1), (34 + 40 * Math.sin(a)).toFixed(1), 4, i % 6 === 3 ? GOLD : '#2f9150'); }) + [-48, 0, 48].map(function (t) { return '<path d="M50 44C38 32 40 14 50 6C60 14 62 32 50 44Z" fill="#4f9a48" stroke="#2f6a34" stroke-width="1.5" transform="rotate(' + t + ' 50 44)"/>'; }).join('') + line('M50 44V58', '#2f6a34', 3)];
    CEREMONIES.janai = ['A wrist with a yellow protective thread', path('M34 98V60C26 50 22 40 26 36C30 33 34 40 38 46V16C38 10 46 10 46 16V12C46 6 54 6 54 12V16C54 11 62 11 62 17V24C62 19 69 20 69 26V60L66 98Z', '#e0a47e', 'stroke="#7d4a31" stroke-width="2" stroke-linejoin="round"') + line('M34 76C44 82 56 82 67 76M34 81C44 87 56 87 67 81', '#f2b91f', 4) + circle(50, 82, 5, '#c4231f')];
    CEREMONIES.chhath = ['The Sun over water with a basket of offerings', circle(50, 34, 20, '#f58a1f') + each(9, function (i) { return '<path d="M48 8L50 0L52 8Z" fill="#f6a821" transform="rotate(' + (-80 + i * 20) + ' 50 34)"/>'; }) + path('M0 52H100V100H0Z', '#7fb6d9') + line('M6 62q8 -5 16 0t16 0M62 60q8 -5 16 0t16 0', '#ffffff', 2.5) + path('M26 74H74L66 92H34Z', BRASS) + line('M26 74H74', DARK, 3) + circle(38, 70, 6, '#f2c531') + circle(50, 68, 7, '#e8701a') + circle(62, 70, 6, '#f2c531')];
    function ceremony(key) { return picture('0 0 100 100', CEREMONIES[key][0], CEREMONIES[key][1]); }

    // Shapes shared with mantra-art.js. raw: drawings in a 100 square.
    var raw = { rudri: CEREMONIES.rudri[1] };
    ITEMS.forEach(function (item) { raw[item.name] = item.art; });

    var raws = {};
    Object.keys(CEREMONIES).forEach(function (key) { raws[key] = CEREMONIES[key][1]; });
    window.PujaArt = {
        raws: raws,
        kit: { picture: picture, each: each, at: at, path: path, circle: circle, line: line, flower: flower, flame: flame(), lamp: lamp(), raw: raw },
        surya: function () { return picture('-42 -42 84 84', 'Surya', GRAHA[0].symbol); },
        ceremony: ceremony,  scene: scene, mandala: mandala, puja: function (i) { return GRAHA[i].puja; }, items: ITEMS
    };
})();
