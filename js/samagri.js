/* Puja: illustrated daily items, the graha puja, and a checklist for each ceremony. Ticks are saved in this browser. */
(function () {
    'use strict';

    var el = window.PatroUI.el, Art = window.PujaArt, KEY = 'samagri-ticks';

    var BASE = ['For the puja', ['Diyo and cotton wicks दियो, बत्ती', 'Ghee and oil घिउ, तेल', 'Kalash and water कलश, जल', 'Dhup and camphor धूप, कपुर', 'Achheta अक्षता', 'Abir, kesari and chandan अबिर, केसरी, चन्दन',
        'Flowers and garlands फूल, माला', 'Dubo दुबो', 'Kush कुश', 'Barley and sesame जौ, तिल', 'Betel nut and paan सुपारी, पान', 'Janai जनै', 'Panchamrit पञ्चामृत', 'Fruit and sweets फलफूल, मिठाई', 'Tapari and duna टपरी, दुना', 'Coins and dakshina भेटी, दक्षिणा']];
    var HOM = ['For the hom', ['Hom wood समिधा', 'Ghee घिउ', 'Barley, sesame, rice and sugar चरु', 'Sand or bricks for the vedi वेदी', 'Rice flour and colours for rekhi रेखी', 'Ladle for ghee सुरो']];

    // key, name, Nepali, when, about, groups of [title, items]
    var CEREMONIES = [
        ['nwaran', 'Nwaran', 'न्वारान', 'Usually on the 11th day after birth', 'The baby is given a name, chosen from the nakshatra at birth, and the home is purified.', [
            ['Special for Nwaran', ['Panchagavya for purifying पञ्चगव्य', 'Pipal leaf to write the name on पिपलको पात', 'New clothes for the baby and mother नयाँ लुगा', 'Yellow cloth पहेँलो कपडा', 'Honey and ghee for the ritual मह, घिउ', 'Thread for the waist and wrists धागो', 'Birth date and time for the priest जन्म मिति, समय']], BASE, HOM]],
        ['pasni', 'Pasni', 'पास्नी', 'Often the 5th month for a girl and the 6th for a boy', 'The baby eats rice for the first time, fed in turn by the family.', [
            ['Special for Pasni', ['Kheer खीर', 'Bowl, plate and spoon, often silver कचौरा, थाल, चम्चा', 'Gold or silver coin to feed with असर्फी वा चाँदीको सिक्का', 'New clothes and a cap for the baby नयाँ लुगा, टोपी', 'Garland for the baby माला', 'Dahi, rice and abir for tika दही, चामल, अबिर', 'Cooked dishes for the first meal परिकार', 'Book, pen, soil and jewellery for the baby to choose from किताब, कलम, माटो, गहना']], BASE]],
        ['gunyo', 'Gunyo Cholo', 'गुन्यू चोलो', 'Often at 7, 9 or 11 years', 'A girl receives her first traditional dress as she grows up.', [
            ['Special for Gunyo Cholo', ['Gunyo, cholo and patuka गुन्यू, चोलो, पटुका', 'Shawl or majetro मजेत्रो', 'Pote and bangles पोते, चुरा', 'Jewellery, if the family gives it गहना', 'Dahi, rice and abir for tika दही, चामल, अबिर', 'Sagun सगुन']], BASE]],
        ['bratabandha', 'Bratabandha', 'व्रतबन्ध', 'Often at an odd age, on a date set by the priest', 'A boy receives the janai and the Gayatri mantra, and begins life as a student.', [
            ['Special for Bratabandha', ['Janai, several जनै', 'Yellow dhoti and shawl पहेँलो धोती, खास्टो', 'Langauti लँगौटी', 'Palash staff पलाँसको दण्ड', 'Belt of munja grass or kush मेखला', 'Deer skin, or the substitute your priest uses मृगचर्म वा विकल्प', 'Wooden sandals खराउ', 'Alms bag भिक्षा झोली', 'Umbrella छाता', 'New razor for shaving the head छुरा', 'Turmeric and oil बेसार, तेल', 'Rice, fruit and coins for bhiksha भिक्षा', 'New clothes and a cap for after नयाँ लुगा, टोपी']], BASE, HOM,
            ['For the jagge', ['Bamboo poles बाँस', 'Banana plants केराको बोट', 'Mango leaves and garlands आँपको पात, माला']]]],
        ['bibah', 'Bibah', 'विवाह', 'At the lagna set by the priest', 'The bride and groom are joined before the sacred fire.', [
            ['For the couple', ['Sindur सिन्दूर', 'Pote and tilhari पोते, तिलहरी', 'Bangles चुरा', 'Wedding sari and clothes for the groom विवाहको लुगा', 'Rings औँठी', 'Garlands of dubo दुबोको माला', 'Shawl or cloth to tie the knot लगनगाँठो']],
            ['Special for Bibah', ['Puffed rice for the fire लावा', 'Stone for the bride to step on सिलौटो', 'Curd, honey and ghee for madhuparka मधुपर्क', 'Vessel and conch for kanyadan कन्यादानको भाँडो, शङ्ख', 'Water pot for the jagge गाग्री', 'Turmeric बेसार', 'Pot of curd and sagun दहीको ठेकी, सगुन']], BASE, HOM,
            ['For the jagge', ['Bamboo poles बाँस', 'Banana plants केराको बोट', 'Mango leaves and garlands आँपको पात, माला', 'Cloth canopy चँदुवा', 'Seats पिर्का']]]],
        ['griha', 'Griha Pravesh', 'गृह प्रवेश', 'Before moving into a new home', 'The new house is blessed and Vastu is worshipped before the family moves in.', [
            ['Special for Griha Pravesh', ['Mango leaf toran तोरण', 'Full kalash for the doorway पूर्णकलश', 'Flag for the roof ध्वजा', 'New pot and milk to boil नयाँ भाँडो, दूध', 'Rice, salt and turmeric for the kitchen चामल, नुन, बेसार', 'Tulsi plant तुलसीको मठ', 'Pictures of the family deities भगवान्को तस्बिर', 'Coconut नरिवल']], BASE, HOM]],
        ['satyanarayan', 'Satyanarayan', 'सत्यनारायण', 'Often on Purnima, Ekadashi or Sankranti', 'Vishnu is worshipped as the lord of truth, and the five-part story is read.', [
            ['Special for Satyanarayan', ['Picture or shaligram शालिग्राम वा तस्बिर', 'Tulsi leaves तुलसीपत्र', 'Four small banana plants केराको बोट', 'Yellow cloth पहेँलो कपडा', 'Flour, ghee, sugar, milk and banana for the prasad प्रसाद', 'Book of the story कथा पुस्तक', 'Conch and bell शङ्ख, घण्टी', 'Coconut नरिवल']], BASE]],
        ['rudri', 'Rudri', 'रुद्री', 'Often on Mondays, in Shrawan or on Shivaratri', 'Water and milk are poured over the Shivalinga while the Rudri is recited.', [
            ['Special for Rudri', ['Bel leaves बेलपत्र', 'Milk and water for abhishek दूध, जल', 'Vessel that drips water जलधारा', 'Dhatura and white flowers धतुरो, सेतो फूल', 'Bhasma भस्म', 'White chandan श्रीखण्ड', 'Rudraksha mala रुद्राक्ष माला']], BASE]],
        ['ghatasthapana', 'Ghatasthapana', 'घटस्थापना', 'The first day of Dashain', 'The kalash is set up for Durga and the jamara is sown.', [
            ['Special for Ghatasthapana', ['Barley seed for jamara जौ', 'Clean sand or soil बालुवा, माटो', 'Clay pot or tray माटोको भाँडो', 'Red cloth रातो कपडा', 'Picture of Durga दुर्गाको तस्बिर', 'Leaves of five trees पञ्चपल्लव', 'Coconut नरिवल', 'Durga Saptashati book सप्तशती']], BASE]],
        ['shraddha', 'Shraddha', 'श्राद्ध', 'On the tithi of death, and in Sorha Shraddha', 'Food, water and prayers are offered to parents and ancestors with gratitude.', [
            ['For the pinda', ['Cooked rice or barley flour भात वा जौको पिठो', 'Black sesame कालो तिल', 'Milk, curd, ghee and honey दूध, दही, घिउ, मह', 'Banana केरा', 'Jaggery or sugar सक्खर वा चिनी']],
            ['For the shraddha', ['Kush कुश', 'Barley जौ', 'Tapari and duna टपरी, दुना', 'White flowers सेतो फूल', 'Tulsi leaves तुलसीपत्र', 'White chandan श्रीखण्ड', 'Diyo, wicks and dhup दियो, बत्ती, धूप', 'Janai जनै', 'Betel nut सुपारी', 'Copper vessel and water for tarpan तामाको भाँडो, जल', 'Clean white dhoti सेतो धोती', 'Names and gotra of three generations तीन पुस्ताको नाम, गोत्र']],
            ['To give and share', ['Rice, lentils, vegetables and salt सिधा', 'Clothes वस्त्र', 'Dakshina दक्षिणा', 'Food for the cow, crow and dog गाई, काग, कुकुरको भाग', 'Food the person liked मन पर्ने खाना']]]]
    ].map(function (c) { return { key: c[0], name: c[1], ne: c[2], when: c[3], about: c[4], groups: c[5] }; });

    // ---- Saved ticks ----

    function load() {
        try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (error) { return {}; }
    }
    function save(all) {
        try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (error) { /* private window: ticks last until the page closes */ }
    }
    var ticks = load();

    // ---- View ----

    function itemCard(item) {
        var node = el('article', 'mantra puja-item'), text = el('div'), title = el('h4', '', item.name + ' ');
        title.append(el('span', '', item.ne, 'ne'));
        text.append(title, el('p', '', item.about));
        node.append(item.draw(), text);
        return node;
    }

    function daily() {
        var node = el('div', 'puja-items');
        node.append.apply(node, Art.items.map(itemCard));
        return [node];
    }

    function mandala() {
        var node = el('figure', 'mandala'), text = el('figcaption');
        text.append(el('h3', '', 'Navagraha mandala'),
            el('p', '', 'In a graha puja, the nine planets are invited into a square like this one. Surya sits in the centre and the others face their own directions, with east at the top.'),
            el('p', '', 'Each graha has its own symbol, colour, grain and wood for the hom. Customs differ between families, so ask your priest what to prepare.'));
        node.append(Art.mandala(), text);
        return node;
    }

    // The mantra of each graha gives its name, day and short form.
    function grahaCard(i) {
        var node = el('article', 'mantra pictured'), mantra = window.Mantras.planet(i), list = el('dl', 'puja-facts');
        Art.puja(i).forEach(function (fact) {
            var row = el('div');
            row.append(el('dt', '', fact[0]), el('dd', '', fact[1]));
            list.append(row);
        });
        node.append(Art.scene(i), el('h4', '', mantra[0]), el('p', 'when', mantra[4]), list);
        return node;
    }

    function grahas() {
        var node = el('div', 'graha-cards');
        for (var i = 0; i < 9; i++) node.append(grahaCard(i));
        return [mandala(), node];
    }

    function button(text, action) {
        var node = el('button', 'plain', text);
        node.type = 'button';
        node.addEventListener('click', action);
        return node;
    }

    function checklist(ceremony) {
        var head = el('div', 'samagri-head'), text = el('div'), title = el('h3', '', ceremony.name + ' '), count = el('p', 'samagri-count'), actions = el('div', 'form-buttons'), lists = el('div', 'samagri-lists');
        title.append(el('span', '', ceremony.ne, 'ne'));
        count.setAttribute('role', 'status');

        function boxes() { return Array.from(lists.querySelectorAll('input')); }
        function update() {
            var all = boxes(), done = all.filter(function (box) { return box.checked; });
            count.textContent = done.length ? done.length + ' of ' + all.length + ' ready' : all.length + ' items';
            clear.hidden = !done.length;
            ticks[ceremony.key] = done.map(function (box) { return box.value; });
            save(ticks);
        }
        var clear = button('Clear ticks', function () {
            boxes().forEach(function (box) { box.checked = false; });
            update();
        });

        ceremony.groups.forEach(function (group) {
            var part = el('fieldset');
            part.append(el('legend', '', group[0]));
            group[1].forEach(function (item) {
                var row = el('label'), box = el('input'), split = item.search(/[\u0900-\u097F]/), words = el('span', '', item.slice(0, split));
                box.type = 'checkbox';
                box.value = group[0] + ': ' + item.slice(0, split).trim();
                box.checked = (ticks[ceremony.key] || []).indexOf(box.value) >= 0;
                words.append(el('span', '', item.slice(split), 'ne'));
                row.append(box, words);
                part.append(row);
            });
            lists.append(part);
        });
        lists.addEventListener('change', update);
        actions.append(button('Print list', function () { window.print(); }), clear);
        text.append(title, el('p', 'when', ceremony.when), el('p', '', ceremony.about), count, actions);
        head.append(Art.ceremony(ceremony.key), text);
        update();
        return [head, lists, el('p', 'meta samagri-note', 'A starting list based on common Nepali practice. Items and amounts differ by family, region and gotra, so confirm with your purohit before buying. Ticks are saved only in this browser.')];
    }

    /** Tiles to choose a puja, with its pictures or list below. */
    function view(node) {
        var tiles = el('div', 'samagri-tiles'), body = el('div');
        tiles.setAttribute('role', 'group');
        tiles.setAttribute('aria-label', 'Pujas');
        [{ name: 'Daily puja', ne: 'नित्य पूजा', show: daily, art: Art.items[0].draw }, { name: 'Graha puja', ne: 'नवग्रह', show: grahas, art: Art.surya }].concat(CEREMONIES).forEach(function (c, i) {
            var tile = el('button'), picture = c.key ? Art.ceremony(c.key) : c.art();
            tile.type = 'button';
            picture.setAttribute('aria-hidden', 'true');
            tile.append(picture, el('span', '', c.ne, 'ne'), el('small', '', c.name));
            tile.addEventListener('click', function () { choose(tile, c); });
            tiles.append(tile);
            if (!i) choose(tile, c);
        });
        function choose(tile, c) {
            [tile].concat(Array.from(tiles.children)).forEach(function (other) { other.setAttribute('aria-pressed', String(other === tile)); });
            body.replaceChildren.apply(body, c.key ? checklist(c) : c.show());
        }
        node.append(tiles, body);
    }

    view(document.getElementById('samagri'));
})();
