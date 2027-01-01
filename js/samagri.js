/* Puja: illustrated daily items, the graha puja, and a checklist and guide for each ceremony. The guides are in puja-guide.js. Ticks and added items are saved in this browser. */
(function () {
    'use strict';

    var UI = window.PatroUI, el = UI.el, Art = window.PujaArt, Guide = window.PujaGuide, C = window.NepaliCalendar, KEY = 'samagri-ticks', EXTRA = 'samagri-extra';

    var BASE = ['For the puja', ['Diyo and cotton wicks दियो, बत्ती', 'Ghee and oil घिउ, तेल', 'Kalash and water कलश, जल', 'Dhup and camphor धूप, कपुर', 'Achheta अक्षता', 'Abir, kesari and chandan अबिर, केसरी, चन्दन',
        'Flowers and garlands फूल, माला', 'Dubo दुबो', 'Kush कुश', 'Barley and sesame जौ, तिल', 'Betel nut and paan सुपारी, पान', 'Janai जनै', 'Panchamrit पञ्चामृत', 'Fruit and sweets फलफूल, मिठाई', 'Tapari and duna टपरी, दुना', 'Coins and dakshina भेटी, दक्षिणा']];
    var HOM = ['For the hom', ['Hom wood समिधा', 'Ghee घिउ', 'Barley, sesame, rice and sugar चरु', 'Sand or bricks for the vedi वेदी', 'Rice flour and colours for rekhi रेखी', 'Ladle for ghee सुरो']];

    // key, name, Nepali, when, about, groups of [title, items]
    var CEREMONIES = [
        ['nwaran', 'Nwaran', 'न्वारान', 'Usually on the 11th day after birth', 'The baby is given a name, chosen from the nakshatra at birth, and the home is purified.', [
            ['Special for Nwaran', ['Panchagavya for purifying पञ्चगव्य', 'Pipal leaf to write the name on पिपलको पात', 'New clothes for the baby and mother नयाँ लुगा', 'Yellow cloth पहेँलो कपडा', 'Honey and ghee for the priest to offer, never to feed the baby मह, घिउ', 'Thread for the waist and wrists धागो', 'Birth date and time for the priest जन्म मिति, समय']], BASE, HOM]],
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
            ['To give and share', ['Rice, lentils, vegetables and salt सिधा', 'Clothes वस्त्र', 'Dakshina दक्षिणा', 'Food for the cow, crow and dog गाई, काग, कुकुरको भाग', 'Food the person liked मन पर्ने खाना']]]],
        ['laxmi', 'Laxmi Puja', 'लक्ष्मी पूजा', 'The evening of Kartik Aunsi, in Tihar', 'Lamps are lit across the house to welcome Lakshmi, goddess of light and plenty.', [
            ['Special for Laxmi Puja', ['Many diyo and wicks दियो, बत्ती', 'Mustard oil or ghee तोरीको तेल, घिउ', 'Picture or statue of Lakshmi and Ganesh लक्ष्मी, गणेशको तस्बिर', 'Sayapatri and makhamali garlands सयपत्री, मखमलीको माला', 'Rice flour, red clay and colours for the path चामलको पिठो, रातो माटो, रङ', 'Coins, notes and the account book सिक्का, नोट, खाता', 'Sel roti and sweets सेल रोटी, मिठाई', 'Red cloth for the altar रातो कपडा', 'Conch and bell शङ्ख, घण्टी']], BASE]],
        ['bhaitika', 'Bhai Tika', 'भाइटीका', 'Kartik Shukla Dwitiya, the last day of Tihar', 'Sisters put the seven-coloured tika on their brothers, and both promise to stand by each other.', [
            ['For the tika', ['Seven colours for the tika सप्तरङ्गी टीका', 'White base for the tika सेतो टीका', 'Makhamali garland मखमलीको माला', 'Dubo garland दुबोको माला', 'Mustard oil तोरीको तेल', 'Walnuts ओखर', 'Water in a kalash जल, कलश', 'Diyo, dhup and wicks दियो, धूप, बत्ती', 'Achheta and flowers अक्षता, फूल']],
            ['To share', ['Sel roti and sweets सेल रोटी, मिठाई', 'Masala of nuts and dried fruit मसला', 'Fruit फलफूल', 'Gift and dakshina उपहार, दक्षिणा', 'Cap for the brother टोपी']]]],
        ['saraswati', 'Saraswati Puja', 'सरस्वती पूजा', 'Magh Shukla Panchami, called Basanta Panchami', 'Students honour the goddess of learning and music, and young children write their first letters.', [
            ['Special for Saraswati Puja', ['Picture or statue of Saraswati सरस्वतीको तस्बिर', 'White or yellow cloth सेतो वा पहेँलो कपडा', 'White and yellow flowers सेतो, पहेँलो फूल', 'Books, notebooks and pens किताब, कापी, कलम', 'Musical instruments बाजा', 'Slate and chalk for first letters पाटी, खरी', 'White chandan श्रीखण्ड', 'Fruit and sweets फलफूल, मिठाई']], BASE]],
        ['teej', 'Haritalika Teej', 'हरितालिका तीज', 'Bhadra Shukla Tritiya', 'Women worship Shiva and Parvati, and sing and dance together. Many also fast.', [
            ['For the puja', ['Picture or linga of Shiva and Parvati शिव, पार्वतीको तस्बिर', 'Bel leaves बेलपत्र', 'Flowers and garlands फूल, माला', 'Diyo, wicks and dhup दियो, बत्ती, धूप', 'Panchamrit पञ्चामृत', 'Fruit and sweets फलफूल, मिठाई', 'Achheta and chandan अक्षता, चन्दन', 'Book of the story कथा पुस्तक']],
            ['To wear and share', ['Red sari or dress रातो सारी', 'Green pote and bangles हरियो पोते, चुरा', 'Sindur and tika, for those who wear them सिन्दूर, टीका', 'Food for dar दर', 'Water and fruit for the fast पानी, फलफूल']]]],
        ['janai', 'Janai Purnima', 'जनै पूर्णिमा', 'The full moon of Shrawan', 'The janai is changed, the protective doro is tied, and families eat kwati.', [
            ['Special for Janai Purnima', ['New janai नयाँ जनै', 'Doro for everyone डोरो', 'Kush कुश', 'Barley and sesame जौ, तिल', 'Achheta and chandan अक्षता, चन्दन', 'Flowers and dubo फूल, दुबो', 'Panchamrit पञ्चामृत', 'Dakshina दक्षिणा']],
            ['For kwati', ['Nine kinds of beans नौ थरी गेडागुडी', 'Jwano and ghee ज्वानो, घिउ', 'Ginger, garlic and spices अदुवा, लसुन, मसला']]]],
        ['chhath', 'Chhath', 'छठ', 'Kartik Shukla Shashthi, over four days', 'Arghya is offered to the setting and the rising Sun, with thanks for life and health.', [
            ['For the arghya', ['Bamboo baskets and nanglo ढाकी, नाङ्लो, सुप', 'Sugarcane उखु', 'Coconut नरिवल', 'Banana bunch केराको घरी', 'Thekuwa ठेकुवा', 'Citrus and seasonal fruit निबुवा, मौसमी फलफूल', 'Turmeric and ginger plants बेसार, अदुवाको बोट', 'Radish and sweet potato मूला, सखरखण्ड', 'Diyo and wicks दियो, बत्ती', 'Sindur सिन्दूर', 'Copper vessel for water and milk तामाको लोटा, जल, दूध']],
            ['For Kharna', ['Rice, milk and jaggery for kheer चामल, दूध, सक्खर', 'Wheat flour and ghee गहुँको पिठो, घिउ', 'New or clean clothes सफा लुगा']]]]
    ].map(function (c) { return { key: c[0], name: c[1], ne: c[2], when: c[3], about: c[4], groups: c[5] }; });

    // ---- Saved ticks ----

    function load() {
        try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (error) { return {}; }
    }
    function save(all) {
        try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (error) { /* private window: ticks last until the page closes */ }
    }
    var ticks = load(), extra = {};
    try { extra = JSON.parse(localStorage.getItem(EXTRA)) || {}; } catch (error) { /* storage is blocked */ }
    function keepExtra() { try { localStorage.setItem(EXTRA, JSON.stringify(extra)); } catch (error) { /* kept until the page closes */ } }

    // ---- The guide below a list ----

    function heading(text, ne) { var h = el('h3', 'puja-heading', text + ' '); h.append(el('span', '', ne, 'ne')); return h; }

    /** The steps, mantras and cautions of a puja. */
    function guide(key) {
        var g = Guide.guide[key], out = [], steps = el('ol', 'puja-steps'), cards = el('div', 'graha-cards');
        g.steps.forEach(function (s) { var li = el('li'); li.append(el('strong', '', s[0]), ' ' + s[1]); steps.append(li); });
        out.push(heading('How it goes', 'विधि'));
        if (g.before) { var ahead = el('ul', 'puja-before'); g.before.forEach(function (t) { ahead.append(el('li', '', t)); }); out.push(el('h4', '', 'Beforehand'), ahead, el('h4', '', 'On the day')); }
        out.push(steps, heading('Mantras for this puja', 'मन्त्र'));
        g.mantras.forEach(function (title) { cards.append(window.Mantras.full(window.Mantras.all.find(function (m) { return m[0] === title; }))); });
        out.push(cards);
        return out;
    }
    function careBox(key) {
        var box = el('div', 'puja-care'), list = el('ul');
        Guide.guide[key].care.forEach(function (t) { list.append(el('li', '', t)); });
        box.append(el('h4', '', 'Take care'), list);
        return box;
    }

    /** When the puja comes next, for those that follow the calendar. */
    function dates(key) {
        var found = (Guide.guide[key].dates || []).map(function (d) { return Guide.next(d, C.todayAD()); }).filter(Boolean);
        if (!found.length) return null;
        var node = el('div', 'puja-dates');
        found.forEach(function (f) {
            var bs = C.toBS(f.ad), line = el('p');
            line.append(el('strong', '', 'Next ' + f.name + ': '), UI.formatAD(f.ad) + (bs ? ', ' + UI.formatBS(bs) + ' BS' : '') + (f.days === 0 ? ' (today)' : f.days === 1 ? ' (tomorrow)' : ' (in ' + f.days + ' days)'));
            node.append(line);
        });
        if (found.some(function (f) { return f.name !== 'Monday'; })) node.append(el('p', 'meta', 'Worked out from the tithi in Kathmandu. Almanacs can differ by a day, so check the official date.'));
        return node;
    }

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
        return [node, careBox('daily')].concat(guide('daily'));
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
        return [mandala(), node, careBox('graha')].concat(guide('graha'));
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
            clear.hidden = hide.hidden = !done.length;
            lists.classList.toggle('only-left', hiding && done.length > 0);
            hide.textContent = hiding ? 'Show everything' : 'Show only what is left';
            ticks[ceremony.key] = done.map(function (box) { return box.value; });
            save(ticks);
        }
        var clear = button('Clear ticks', function () {
            boxes().forEach(function (box) { box.checked = false; });
            update();
        });

        var hiding = false, hide = button('Show only what is left', function () { hiding = !hiding; update(); });

        function row(value, text, ne) {
            var line = el('label'), box = el('input'), words = el('span', '', text);
            box.type = 'checkbox';
            box.value = value;
            box.checked = (ticks[ceremony.key] || []).indexOf(value) >= 0;
            if (ne) words.append(el('span', '', ne, 'ne'));
            line.append(box, words);
            return line;
        }
        ceremony.groups.forEach(function (group) {
            var part = el('fieldset');
            part.append(el('legend', '', group[0]));
            group[1].forEach(function (item) {
                var split = item.search(/[\u0900-\u097F]/);
                part.append(row(group[0] + ': ' + item.slice(0, split).trim(), item.slice(0, split), item.slice(split)));
            });
            lists.append(part);
        });

        // Things the family adds, such as an amount or an item of its own
        var own = el('fieldset', 'samagri-own'), form = el('form', 'samagri-add'), field = el('input'), put = el('button', 'plain', 'Add');
        own.append(el('legend', '', 'Your own items'));
        function addRow(text) {
            var line = row('Own: ' + text, text), remove = button('✕', function () {
                extra[ceremony.key] = extra[ceremony.key].filter(function (t) { return t !== text; });
                keepExtra(); holder.remove(); update(); field.focus();
            }), holder = el('div', 'samagri-line');
            remove.setAttribute('aria-label', 'Remove ' + text);
            holder.append(line, remove);
            own.insertBefore(holder, form);
        }
        field.type = 'text'; field.maxLength = 80; field.placeholder = 'Marigold garlands, 5'; field.setAttribute('aria-label', 'Add your own item');
        put.type = 'submit';
        form.append(field, put);
        form.addEventListener('submit', function (event) {
            var text = field.value.trim(), have = extra[ceremony.key] = extra[ceremony.key] || [];
            event.preventDefault();
            if (!text || have.indexOf(text) >= 0) return;
            have.push(text); keepExtra(); addRow(text); field.value = ''; update();
        });
        own.append(form);
        (extra[ceremony.key] || []).forEach(addRow);
        lists.append(own);

        /** What is still missing, as plain text for a shopkeeper or the family. */
        function listText() {
            return ceremony.name + ' ' + ceremony.ne + '\n' + Array.from(lists.querySelectorAll('fieldset')).map(function (part) {
                var left = Array.from(part.querySelectorAll('label')).filter(function (line) { return !line.querySelector('input').checked; }).map(function (line) { return '- ' + line.textContent.trim(); });
                return left.length ? '\n' + part.querySelector('legend').textContent + '\n' + left.join('\n') + '\n' : '';
            }).join('');
        }
        var share = button('Share list', async function () {
            var text = listText();
            try {
                if (navigator.share) { await navigator.share({ title: ceremony.name, text: text }); return; }
                await navigator.clipboard.writeText(text);
                share.textContent = 'Copied';
            } catch (error) { if (error.name !== 'AbortError') share.textContent = 'Could not copy'; }
            setTimeout(function () { share.textContent = 'Share list'; }, 2500);
        });
        lists.addEventListener('change', update);
        actions.append(button('Print list', function () { window.print(); }), share, hide, clear);
        text.append(title, el('p', 'when', ceremony.when), el('p', '', ceremony.about), count, actions);
        head.append(Art.ceremony(ceremony.key), text);
        update();
        return [head, dates(ceremony.key), careBox(ceremony.key), heading('What to prepare', 'सामग्री'), lists, el('p', 'meta samagri-note', 'A starting list based on common Nepali practice. Items and amounts differ by family, region and gotra, so confirm with your purohit before buying. If something cannot be found, achheta is traditionally offered in its place. Ticks and your own items are saved only in this browser.')].filter(Boolean).concat(guide(ceremony.key));
    }

    /** Tiles to choose a puja, with its pictures or list below. */
    function view(node) {
        var tiles = el('div', 'samagri-tiles'), body = el('div');
        tiles.setAttribute('role', 'group');
        tiles.setAttribute('aria-label', 'Pujas');
        [{ name: 'Daily puja', ne: 'नित्य पूजा', show: daily, art: Art.items[0].draw }, { name: 'Graha puja', ne: 'नवग्रह', show: grahas, art: Art.surya }].concat(CEREMONIES).forEach(function (c, i) {
            var tile = el('button'), picture = c.key ? Art.ceremony(c.key) : c.art();
            tile.type = 'button';
            tile.dataset.key = c.key || '';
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
