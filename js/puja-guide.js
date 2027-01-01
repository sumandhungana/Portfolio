/*
 * How each puja goes: the order of the day, mantras, what to take care with, and the next dates.
 * The steps are an outline of common Nepali practice. A purohit leads the longer ceremonies.
 */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory;
    else root.PujaGuide = factory(root.NepaliCalendar);
})(typeof self !== 'undefined' ? self : this, function (C) {
    'use strict';

    var DAY = 86400000, FIRE = 'Keep loose clothes, shawls and children away from the fire and lamps, let smoke out, and have water or sand within reach.';
    var HONEY = 'Never give honey to a baby under one year, not even a taste. It can cause infant botulism, a dangerous illness. Panchamrit contains honey too.';

    // before: what to do ahead. steps: [title, what happens]. mantras: titles from mantras.js. care: things to watch for.
    var GUIDE = {
        daily: { steps: [['Bathe and sit', 'Wear clean clothes and sit facing east or north. Light the diyo and dhup.'], ['Sip and settle', 'Take a few drops of clean water, breathe slowly and say what the puja is for.'], ['Remember Ganesh', 'Every puja begins with Ganesh, so that nothing stands in the way.'], ['Offer five things', 'Chandan, flowers, dhup, light and food. This short form is called panchopachara (पञ्चोपचार).'], ['Chant', 'Repeat one mantra 11 or 108 times.'], ['Aarati', 'Move the lamp in slow circles and ring the bell.'], ['Ask pardon and share', 'Ask forgiveness for any mistake, bow, and share the prasad.']],
            mantras: ['Vakratunda', 'Lighting the lamp', 'Asking forgiveness'], care: ['Put out the diyo and dhup before you leave the room.'] },
        graha: { steps: [['Sankalpa', 'The priest says the name, gotra, place, date and purpose.'], ['Ganesh and kalash', 'Ganesh is worshipped and the kalash is filled and honoured.'], ['Invite the grahas', 'Each graha is called to its own place in the mandala, with Surya in the centre.'], ['Offer to each', 'Each one receives its colour, grain, flower and mantra.'], ['Hom', 'Ghee and the wood of each graha are offered to the fire.'], ['Give', 'Grain and cloth are given away, and everyone receives tika and prasad.']],
            mantras: ['Ganesh mantra'], care: [FIRE, 'You do not need a costly stone or ritual. Sincerity and giving are the heart of it.'] },
        nwaran: { before: ['Ask the priest for the nakshatra and the first syllable of the name.', 'Clean the house and wash the clothes used since the birth.'], steps: [['Purify', 'The home is sprinkled with water and panchagavya, and the days of sutak end.'], ['Sankalpa and Ganesh puja', 'The family states the purpose, and Ganesh is worshipped.'], ['Hom', 'Offerings are made for the health and long life of the baby.'], ['The name', 'The name from the nakshatra is written on a pipal leaf and whispered into the baby’s ear.'], ['Threads', 'Yellow threads are tied for protection.'], ['See the Sun', 'In many families, the baby is carried outside and shown to the Sun.'], ['Blessings', 'Elders give tika and the family eats together.']],
            mantras: ['Gayatri mantra', 'Maha Mrityunjaya mantra'], care: [HONEY, 'Keep the baby warm and well away from the smoke of the hom. Ask visitors to wash their hands.', 'Tie threads loosely, never around the neck, and take them off before sleep.'] },
        pasni: { before: ['Choose the day with the priest.', 'Ask a health worker if the baby is ready. Most babies start other food at about six months.'], steps: [['Bathe and dress', 'The baby wears new clothes and a cap.'], ['Ganesh puja', 'A short puja asks for health and a good appetite.'], ['First rice', 'The elders feed a tiny taste of soft kheer, one after another.'], ['Tika and gifts', 'Everyone gives tika, blessings and a gift.'], ['Choose an object', 'In many families, the baby reaches for a book, pen, soil or jewellery, to guess at the future for fun.'], ['Feast', 'The family and guests eat together.']],
            mantras: ['Before eating', 'Vakratunda'], care: [HONEY, 'Use soft, smooth food without nuts or added salt, and give only tiny amounts. Use one clean spoon, and do not put coins in the baby’s mouth.', 'Babies tire quickly, so let only a few people feed and the rest just bless.'] },
        gunyo: { before: ['Ask the girl what she would like, and choose the gunyo and cholo together.'], steps: [['Bathe and dress', 'The girl wears clean clothes for the puja.'], ['Ganesh puja', 'The family asks for health, wisdom and courage.'], ['The gunyo and cholo', 'Her mother or an elder gives the dress, with pote and bangles.'], ['Tika and blessings', 'Everyone gives tika, sagun and a few words of blessing.'], ['Family meal', 'The day ends with food and photographs.']],
            mantras: ['Saraswati mantra', 'Sarva mangala'], care: ['This is a celebration of growing up. It has nothing to do with being ready for marriage, and school goes on as before.'] },
        bratabandha: { before: ['Fix the date with the priest.', 'The day before, hold the preparatory puja and remember the ancestors.', 'Prepare the jagge.'], steps: [['Ganesh and kalash', 'The puja begins at the jagge.'], ['Shaving the head', 'The hair is cut and a small tuft, the tupi, is left.'], ['Dress of a student', 'The boy bathes and puts on the yellow cloth, belt and staff.'], ['Janai', 'The sacred thread is placed over the left shoulder.'], ['Gayatri mantra', 'The guru teaches the mantra privately, under a cloth.'], ['Bhiksha', 'The boy asks for alms, first from his mother.'], ['Return home', 'The time as a student ends, and the boy is dressed in new clothes and welcomed.']],
            mantras: ['Gayatri mantra', 'Honouring the teacher'], care: ['Use a new blade for each boy, so that no infection is passed on.', FIRE, 'Make sure that the boy eats and drinks enough. It is a long day.'] },
        bibah: { before: ['Fix the lagna with the priest.', 'Collect the papers for registering the marriage at the ward office.', 'Prepare the jagge and the clothes.'], steps: [['Swayamvar', 'The couple exchange garlands and rings.'], ['Welcoming the groom', 'The groom is received with tika, and with madhuparka, a mix of curd, honey and ghee.'], ['Kanyadan', 'The bride’s parents place her hand in the groom’s.'], ['Hom and lava', 'Ghee and puffed rice are offered to the fire.'], ['Around the fire', 'The couple walk around the fire and take seven steps, each with a promise.'], ['Sindur', 'The groom puts sindur in the bride’s hair and gives the pote.'], ['Blessings', 'Elders give tika, and the bride is welcomed to her new home.']],
            mantras: ['Sarva mangala', 'Ardhanarishvara Stotra'], care: ['In Nepal, both must be at least 20 and both must agree freely. Giving or asking for dowry is against the law.', FIRE, 'Some sindur contains lead or mercury. Buy one that is tested or plant-based.'] },
        griha: { before: ['Finish the water, power and kitchen work, and clean the whole house.', 'Hang the toran the day before.'], steps: [['At the door', 'The family worships the doorway and enters together with the full kalash.'], ['Ganesh and kalash', 'The puja begins in the main room.'], ['Vastu puja', 'The guardian of the house and the directions are honoured.'], ['Hom', 'The fire blesses the rooms.'], ['Boil milk', 'Milk is boiled on the new stove until it rises, as a sign of plenty.'], ['Flag and tulsi', 'The flag is raised and the tulsi is planted.'], ['Share food', 'Guests and neighbours are fed. Many families sleep there on the first night.']],
            mantras: ['Vakratunda', 'Peace in all things'], care: [FIRE, 'Take care on the roof when you raise the flag, and keep the pole away from power lines.'] },
        satyanarayan: { dates: ['purnima', 'ekadashi'], before: ['Many people fast or eat lightly until the puja.', 'Make the prasad from flour, ghee, sugar, milk and banana.'], steps: [['Set the place', 'Tie the banana plants at four corners and place the picture or shaligram on yellow cloth.'], ['Ganesh, kalash and grahas', 'They are worshipped first.'], ['Worship Vishnu', 'Offer panchamrit, tulsi, yellow flowers and the prasad.'], ['The story', 'The five parts are read aloud, and conch and bell sound after each part.'], ['Aarati', 'Everyone joins in.'], ['Prasad', 'Nobody should leave without it. That is the lesson of the story.']],
            mantras: ['Vishnu', 'Shantakaram'], care: ['Make the prasad fresh and share it the same day.', HONEY] },
        rudri: { dates: ['monday', 'shivaratri'], before: ['Wash the bel leaves and choose whole ones with three leaflets.'], steps: [['Sankalpa', 'State the name, gotra and purpose.'], ['Ganesh puja', 'Ganesh is worshipped first.'], ['Nyasa', 'The priest prepares the body and mind with short mantras.'], ['Abhishek', 'Water and milk flow over the linga while the Rudri is recited.'], ['Offer', 'Chandan, bhasma, bel leaves and white flowers are placed on the linga.'], ['Aarati and pardon', 'Finish with Karpura gauram and ask forgiveness.']],
            mantras: ['Panchakshara, the five syllables', 'Offering bel leaves', 'Karpura gauram'], care: ['Dhatura is poisonous. Never taste it, keep it from children and animals, and wash your hands after touching it.'] },
        ghatasthapana: { dates: ['ghatasthapana'], before: ['Clean the puja room, the dashain ghar.', 'Soak the barley overnight if your family does so.'], steps: [['Prepare the bed', 'Spread clean sand or soil in the tray and mix in barley.'], ['Set the kalash', 'Fill it with water and add coins, betel nut and leaves, with the coconut on top.'], ['Invite Durga', 'Call the goddess into the kalash at the right time of day.'], ['Sow and cover', 'Water the barley and keep it out of the sun, so that the jamara grows yellow.'], ['Nine days', 'Sprinkle water, light the lamp and read the Saptashati each day.'], ['Tika', 'On Vijaya Dashami, elders give tika and jamara.']],
            mantras: ['Durga mantra', 'Ya Devi', 'Dashain blessing for women', 'Dashain blessing for men'], care: ['Keep the jamara damp, not wet, or it grows mould. Do not leave the lamp burning alone.'] },
        shraddha: { dates: ['sorha'], before: ['Find the tithi of the death, and the names and gotra of three generations.', 'Eat one simple meal without meat, garlic or onion the day before.'], steps: [['Bathe and sit', 'Wear a clean dhoti and a kush ring.'], ['Sankalpa', 'Say the names and gotra of the ancestors.'], ['Tarpan', 'Offer water with sesame, barley and kush.'], ['Pinda', 'Offer the pinda to three generations.'], ['Feed others', 'Set food aside for the cow, crow and dog.'], ['Give', 'Offer sidha and dakshina, and then the family eats together.']],
            mantras: ['Peace for everyone', 'From darkness to light'], care: ['Grief can return on this day. Tell stories about the person, and look after each other.', 'In many homes daughters perform shraddha too. Ask your priest what your family follows.'] },
        laxmi: { dates: ['laxmi'], before: ['Clean and decorate the house, above all the doorway.', 'Make garlands of sayapatri and makhamali.'], steps: [['Light the house', 'At dusk, place diyo at the doors, windows and stairs.'], ['Draw the path', 'Draw footprints with rice flour from the door to the puja place.'], ['Ganesh first', 'Ganesh is worshipped before Lakshmi.'], ['Worship Lakshmi', 'Offer flowers, lights, sweets, coins and the account book or key of the house.'], ['Aarati', 'The family sings together.'], ['Share', 'Share sweets, and enjoy bhailo with the neighbours.']],
            mantras: ['Ganesh mantra', 'Mahalakshmi mantra', 'Lakshmi Gayatri'], care: ['Keep diyo away from curtains, and put them out before you sleep.', 'Firecrackers injure people every year and frighten animals. Lamps are enough.'] },
        bhaitika: { dates: ['bhaitika'], before: ['Make the makhamali and dubo garlands.', 'Prepare the masala and sel roti.'], steps: [['Mandap', 'The brother sits while the sister draws a circle of oil and water around him for protection.'], ['Break the walnut', 'A walnut is broken at the door to keep harm away.'], ['Seven colours', 'The sister places the seven-coloured tika on his forehead.'], ['Garland and oil', 'She gives the garland of makhamali, which does not fade, and touches oil to his hair.'], ['The brother’s tika', 'He gives tika in return, with a gift and his promise to stand by her.'], ['Eat together', 'They share sel roti, fruit and masala.']],
            mantras: ['Peace for everyone'], care: ['Use skin-safe colours, and try a little first on children.', 'Anyone without a sister or brother can share tika with a cousin or friend.'] },
        saraswati: { dates: ['saraswati'], before: ['Clean the books, instruments and study table.'], steps: [['Set the place', 'Put the picture on white or yellow cloth, with books, pens and instruments beside it.'], ['Ganesh first', 'Ganesh is worshipped before Saraswati.'], ['Worship Saraswati', 'Offer white and yellow flowers, chandan and fruit.'], ['First letters', 'Young children write their first letters, often ॐ or क.'], ['Chant and rest', 'Chant her mantra. In many homes the books rest for the day.'], ['Prasad', 'Share fruit and sweets.']],
            mantras: ['Saraswati mantra', 'Saraswati vandana', 'Before studying'], care: ['Let a child enjoy the first letters, and do not turn it into a test.'] },
        teej: { dates: ['teej'], before: ['Dar is eaten the evening before. Include fruit, curd and plenty of water.'], steps: [['Bathe and dress', 'Women bathe and often wear red, with green pote.'], ['Shiva and Parvati', 'Offer bel leaves, flowers and fruit at a temple or at home.'], ['The lamp', 'A lamp is lit and kept through the evening.'], ['The story', 'The story of Parvati and her devotion to Shiva is read.'], ['Song and dance', 'Women sing and dance together.'], ['End the fast', 'The fast ends the next morning after a puja.']],
            mantras: ['Panchakshara, the five syllables', 'Salutation to Umapati'], care: ['A fast without water can be dangerous in pregnancy, while breastfeeding, and with diabetes, kidney disease or regular medicine. Drinking water and eating fruit is also accepted practice, so ask a doctor and choose what is safe.', 'Nobody should be made to fast.'] },
        janai: { dates: ['janai'], before: ['Shave, bathe and eat one clean meal the day before.', 'Soak the beans for kwati three or four days ahead.'], steps: [['Bathe', 'Take a bath, at a river where that is the custom.'], ['Remember the rishis', 'Offer water to the seven rishis.'], ['New janai', 'Those who wear the janai change it with the Gayatri mantra.'], ['Doro', 'The priest or an elder ties the protective thread, on the right wrist for men and the left for women in many families.'], ['Kwati', 'The family eats kwati, a soup of nine sprouted beans.'], ['Later', 'By custom, the doro is tied to the tail of a cow at Laxmi Puja.']],
            mantras: ['Raksha mantra', 'Gayatri mantra'], care: ['Rivers are high in this season, so stay near the bank.', 'Boil kwati well, because undercooked beans can make you ill.'] },
        chhath: { dates: ['chhath'], before: ['On the first two days, eat clean, simple food and prepare thekuwa.', 'Clean the ghat and the baskets.'], steps: [['Nahay khay', 'The first day begins with a bath and one clean meal.'], ['Kharna', 'On the second evening, kheer is offered and eaten, and the long fast begins.'], ['Evening arghya', 'On the main day, stand in the water and offer arghya to the setting Sun.'], ['Night', 'Families sing and keep the lamps burning.'], ['Morning arghya', 'Offer arghya to the rising Sun on the last day.'], ['Prasad', 'The fast ends, and thekuwa and fruit are shared with everyone.']],
            mantras: ['Water for the Sun', 'Gayatri mantra'], care: ['The fast is long and without water. Anyone who is pregnant, diabetic, ill or on medicine should ask a doctor first.', 'Mind deep water and slippery steps, and keep hold of children.'] }
    };

    // ---- Dates ----

    // rashi: where the Sun is at the new moon that begins the lunar month. index: tithi, 0 to 29 from that new moon.
    // at: the moment of the day that decides, as 'sunrise', 'sunset' or 'midnight'.
    var FESTIVAL = {
        ghatasthapana: ['Ghatasthapana', 5, 0, 'sunrise'], laxmi: ['Laxmi Puja', 5, 29, 'sunset'], bhaitika: ['Bhai Tika', 6, 1, 'sunrise'], chhath: ['Chhath, evening arghya', 6, 5, 'sunset'], saraswati: ['Basanta Panchami', 9, 4, 'sunrise'],
        shivaratri: ['Maha Shivaratri', 9, 28, 'midnight'], teej: ['Haritalika Teej', 4, 2, 'sunrise'], janai: ['Janai Purnima', 3, 14, 'sunrise'], sorha: ['Sorha Shraddha begins', 4, 15, 'sunrise']
    };

    function after(ad, days) { var d = new Date(Date.UTC(ad.year, ad.month - 1, ad.day + days)); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() }; }
    function moment(ad, at) { var sun = C.sunTimes(ad); return at === 'sunrise' ? sun.sunrise : at === 'sunset' ? sun.sunset : at === 'afternoon' ? sun.sunrise + .7 * (sun.sunset - sun.sunrise) : C.birthTime(ad, 1440); }

    /** The new moon nearest to a moment. */
    function newMoon(ts) {
        for (var i = 0; i < 4; i++) { var e = C.sky(ts).elongation; ts -= (e > 180 ? e - 360 : e) / 12.19075 * DAY; }
        return ts;
    }
    /** Rashi that names the lunar month in which ts falls, or -1 in an extra month (adhik maas). */
    function lunarMonth(ts) {
        var start = newMoon(ts - C.sky(ts).elongation / 12.19075 * DAY), rashi = C.sky(start).sunRashi;
        return C.sky(newMoon(start + 29.53 * DAY)).sunRashi === rashi ? -1 : rashi;
    }

    /** The tithi around noon of a day, with the lunar month it belongs to: { index, rashi, tithi }. */
    function tithiOf(ad) {
        var ts = C.birthTime(ad, 720), t = C.tithiAt(ts);
        return { index: t.index, rashi: C.sky(newMoon(ts - C.sky(ts).elongation / 12.19075 * DAY)).sunRashi, tithi: t };
    }

    /** The next day of a festival or a repeating day, from today: { name, ad, days }. key: a name, or a row like those in FESTIVAL. */
    function next(key, today, limit) {
        for (var days = 0; days < (limit || 800); days++) {
            var ad = after(today, days), f = Array.isArray(key) ? key : FESTIVAL[key];
            if (key === 'monday') { if (new Date(Date.UTC(ad.year, ad.month - 1, ad.day)).getUTCDay() === 1) return { name: 'Monday', ad: ad, days: days }; continue; }
            var ts = moment(ad, f ? f[3] : 'sunrise'), i = C.tithiAt(ts).index;
            if (!f) { if (key === 'purnima' ? i === 14 : i % 15 === 10) return { name: key === 'purnima' ? 'Purnima' : 'Ekadashi', ad: ad, days: days }; continue; }
            // A short tithi can fall between two days, so the day after it counts when the tithi itself was skipped.
            var before = C.tithiAt(moment(after(ad, -1), f[3])).index, hit = i === f[2] && before !== f[2] || i === (f[2] + 1) % 30 && before === (f[2] + 29) % 30;
            if (!hit) continue;
            if (lunarMonth(f[2] === 29 && i === 0 ? ts - DAY : ts) === f[1]) return { name: f[0], ad: ad, days: days };
        }
        return null;
    }

    // ---- Festivals for the calendar, in any year ----

    // name, Nepali, picture in patro-art.js, rashi of the month, tithi, moment of the day, and 1 for the big ones
    var YEARLY = [
        ['Ram Navami', 'राम नवमी', 'ram', 11, 8, 'sunrise', 1], ['Mother’s Day, Mata Tirtha Aunsi', 'आमाको मुख हेर्ने दिन', 'mother', 11, 29, 'sunrise', 1], ['Akshaya Tritiya', 'अक्षय तृतीया', 'satyanarayan', 0, 2, 'sunrise'], ['Buddha Jayanti', 'बुद्ध जयन्ती', 'stupa', 0, 14, 'sunrise', 1], ['Guru Purnima', 'गुरु पूर्णिमा', 'guru', 2, 14, 'sunrise', 1],
        ['Nag Panchami', 'नाग पञ्चमी', 'serpent', 3, 4, 'sunrise', 1], ['Janai Purnima and Raksha Bandhan', 'जनै पूर्णिमा', 'janai', 3, 14, 'sunrise', 1], ['Gai Jatra', 'गाईजात्रा', 'cow', 3, 15, 'sunrise', 1], ['Krishna Janmashtami', 'कृष्ण जन्माष्टमी', 'flute', 3, 22, 'midnight', 1], ['Father’s Day, Kushe Aunsi', 'बुबाको मुख हेर्ने दिन', 'father', 3, 29, 'sunrise', 1],
        ['Haritalika Teej', 'हरितालिका तीज', 'teej', 4, 2, 'sunrise', 1], ['Ganesh Chaturthi', 'गणेश चतुर्थी', 'star', 4, 3, 'sunrise'], ['Rishi Panchami', 'ऋषि पञ्चमी', 'guru', 4, 4, 'sunrise'], ['Indra Jatra', 'इन्द्रजात्रा', 'mask', 4, 13, 'sunrise', 1], ['Sorha Shraddha begins', 'सोह्र श्राद्ध सुरु', 'shraddha', 4, 15, 'sunrise'], ['Jitiya', 'जितिया', 'hands', 4, 22, 'sunrise'],
        ['Ghatasthapana', 'घटस्थापना', 'ghatasthapana', 5, 0, 'sunrise', 1], ['Fulpati', 'फूलपाती', 'flower', 5, 6, 'sunrise', 1], ['Maha Ashtami', 'महाअष्टमी', 'tika', 5, 7, 'sunrise', 1], ['Maha Navami', 'महानवमी', 'tika', 5, 8, 'sunrise', 1], ['Vijaya Dashami, Dashain tika', 'विजया दशमी', 'tika', 5, 9, 'afternoon', 1], ['Kojagrat Purnima', 'कोजाग्रत पूर्णिमा', 'moon', 5, 14, 'sunset'],
        ['Kukur Tihar', 'कुकुर तिहार', 'laxmi', 5, 28, 'sunrise', 1], ['Laxmi Puja', 'लक्ष्मी पूजा', 'laxmi', 5, 29, 'sunset', 1], ['Bhai Tika', 'भाइटीका', 'bhaitika', 6, 1, 'sunrise', 1], ['Chhath', 'छठ', 'chhath', 6, 5, 'sunset', 1], ['Haribodhini Ekadashi', 'हरिबोधिनी एकादशी', 'vishnu', 6, 10, 'sunrise'], ['Bala Chaturdashi', 'बाला चतुर्दशी', 'rudri', 6, 28, 'sunrise'],
        ['Bibaha Panchami', 'विवाह पञ्चमी', 'bibah', 7, 4, 'sunrise'], ['Yomari Punhi and Udhauli', 'योमरी पुन्हि', 'yomari', 7, 14, 'sunrise', 1], ['Swasthani begins', 'स्वस्थानी सुरु', 'saraswati', 8, 14, 'sunrise'], ['Sonam Lhosar', 'सोनाम ल्होसार', 'flags', 9, 0, 'sunrise', 1], ['Basanta Panchami, Saraswati Puja', 'वसन्त पञ्चमी', 'saraswati', 9, 4, 'sunrise', 1], ['Maha Shivaratri', 'महाशिवरात्रि', 'rudri', 9, 28, 'midnight', 1],
        ['Gyalpo Lhosar', 'ग्याल्पो ल्होसार', 'flags', 10, 0, 'sunrise', 1], ['Fagu Purnima, Holi', 'फागु पूर्णिमा', 'holi', 10, 14, 'midnight', 1], ['Ghode Jatra', 'घोडेजात्रा', 'horse', 10, 29, 'sunset', 1]
    ];
    // By the Nepali date: name, Nepali, picture, month, day, first year, 1 for the big ones
    var FIXED = [['Nepali New Year', 'नयाँ वर्ष', 'new-year', 1, 1, 0, 1], ['Republic Day', 'गणतन्त्र दिवस', 'flag', 2, 15, 2065, 1], ['Saune Sankranti', 'साउने सङ्क्रान्ति', 'sun', 4, 1, 0], ['Constitution Day', 'संविधान दिवस', 'flag', 6, 3, 2073, 1], ['Tamu Lhosar', 'तमु ल्होसार', 'flags', 9, 15, 0, 1], ['Prithvi Jayanti', 'पृथ्वी जयन्ती', 'flag', 9, 27, 0], ['Maghe Sankranti and Maghi', 'माघे सङ्क्रान्ति', 'laddu', 10, 1, 0, 1], ['Martyrs’ Day', 'शहीद दिवस', 'candle', 10, 16, 2012], ['Democracy Day', 'प्रजातन्त्र दिवस', 'flag', 11, 7, 2008]];

    var kept = new Map();
    function indexAt(ad, at) { var key = at + Date.UTC(ad.year, ad.month - 1, ad.day); if (!kept.has(key)) { if (kept.size > 6000) kept.clear(); kept.set(key, C.tithiAt(moment(ad, at)).index); } return kept.get(key); }

    /** What is celebrated on a day, worked out from the tithi and the Nepali date: { name, ne, art, big }. */
    function festivals(ad, bs) {
        var out = [], month = {};
        FIXED.forEach(function (f) { if (f[3] === bs.month && f[4] === bs.day && bs.year >= f[5]) out.push({ name: f[0], ne: f[1], art: f[2], big: !!f[6] }); });
        if (ad.month === 12 && ad.day === 25) out.push({ name: 'Christmas', ne: 'क्रिसमस', art: 'tree', big: true });
        YEARLY.forEach(function (f) {
            var i = indexAt(ad, f[5]);
            if (f[5] === 'afternoon') { // the last afternoon with the tithi, for the Dashain tika
                var hit = i === f[4] ? indexAt(after(ad, 1), f[5]) !== f[4] : indexAt(ad, 'sunrise') === f[4] && indexAt(after(ad, -1), f[5]) !== f[4]; // or the sunrise, when it misses every afternoon
                if (hit && lunarMonth(moment(ad, i === f[4] ? f[5] : 'sunrise')) === f[3]) out.push({ name: f[0], ne: f[1], art: f[2], big: !!f[6] });
                return;
            }
            if (i !== f[4] && i !== (f[4] + 1) % 30) return;
            var before = indexAt(after(ad, -1), f[5]);
            if (!(i === f[4] && before !== f[4] || i !== f[4] && before === (f[4] + 29) % 30)) return;
            var ts = moment(ad, f[5]); if (f[4] === 29 && i === 0) ts -= DAY;
            if (month[ts] === undefined) month[ts] = lunarMonth(ts);
            if (month[ts] === f[3]) out.push({ name: f[0], ne: f[1], art: f[2], big: !!f[6] });
        });
        return out;
    }

    return { festivals: festivals, guide: GUIDE, next: next, tithiOf: tithiOf, FESTIVAL: FESTIVAL };
});
