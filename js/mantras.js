/* Mantras by category, each with its reading in Latin letters, its meaning and when it is used. */
(function () {
    'use strict';

    var UI = window.PatroUI, el = UI.el;
    var $ = function (id) { return document.getElementById(id); };

    // [name, Devanagari lines, how to read it, meaning, when]
    var CATEGORIES = [
        { name: 'Daily', ne: 'दैनिक', intro: 'Small prayers for the ordinary moments of a day.', mantras: [
            ['Gayatri mantra', ['ॐ भूर्भुवः स्वः', 'तत्सवितुर्वरेण्यं भर्गो देवस्य धीमहि', 'धियो यो नः प्रचोदयात् ॥'], 'Om bhur bhuvah svah, tat savitur varenyam, bhargo devasya dhimahi, dhiyo yo nah prachodayat', 'We meditate on the glorious light of the Sun. May it guide our minds.', 'At sunrise or sunset. Some families chant it only after initiation.'],
            ['On waking', ['कराग्रे वसते लक्ष्मीः करमध्ये सरस्वती ।', 'करमूले तु गोविन्दः प्रभाते करदर्शनम् ॥'], 'Karagre vasate Lakshmih, karamadhye Sarasvati, karamule tu Govindah, prabhate karadarshanam', 'Lakshmi lives at the fingertips, Saraswati in the palm and Govinda at the wrist. So I look at my hands in the morning.', 'As you wake, looking at your open palms.'],
            ['Before stepping on the earth', ['समुद्रवसने देवि पर्वतस्तनमण्डले ।', 'विष्णुपत्नि नमस्तुभ्यं पादस्पर्शं क्षमस्व मे ॥'], 'Samudra-vasane devi, parvata-stana-mandale, Vishnu-patni namas tubhyam, pada-sparsham kshamasva me', 'Mother Earth, clothed by the oceans and adorned by mountains, forgive the touch of my feet.', 'Before your feet touch the floor.'],
            ['While bathing', ['गङ्गे च यमुने चैव गोदावरि सरस्वति ।', 'नर्मदे सिन्धु कावेरि जलेऽस्मिन् सन्निधिं कुरु ॥'], 'Gange cha Yamune chaiva, Godavari Sarasvati, Narmade Sindhu Kaveri, jale ’smin sannidhim kuru', 'May the seven sacred rivers be present in this water.', 'While bathing, or when offering water.'],
            ['Before eating', ['ब्रह्मार्पणं ब्रह्म हविर्ब्रह्माग्नौ ब्रह्मणा हुतम् ।', 'ब्रह्मैव तेन गन्तव्यं ब्रह्मकर्मसमाधिना ॥'], 'Brahmarpanam brahma havir, brahmagnau brahmana hutam, brahmaiva tena gantavyam, brahma-karma-samadhina', 'The offering, the food, the fire and the one who offers are all divine. (Bhagavad Gita 4.24)', 'Before a meal.'],
            ['Lighting the lamp', ['शुभं करोति कल्याणमारोग्यं धनसम्पदा ।', 'शत्रुबुद्धिविनाशाय दीपज्योतिर्नमोऽस्तु ते ॥'], 'Shubham karoti kalyanam, arogyam dhana-sampada, shatru-buddhi-vinashaya, dipa-jyotir namo ’stu te', 'I bow to the light that brings goodness, health and wealth, and removes hostile thoughts.', 'When lighting the evening lamp.']
        ] },
        { name: 'Peace and healing', ne: 'शान्ति', intro: 'For calm, recovery and goodwill. They comfort the mind and do not replace medical care.', mantras: [
            ['Maha Mrityunjaya mantra', ['ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम् ।', 'उर्वारुकमिव बन्धनान् मृत्योर्मुक्षीय मामृतात् ॥'], 'Om tryambakam yajamahe, sugandhim pushti-vardhanam, urvarukam iva bandhanan, mrityor mukshiya mamritat', 'We honour the three-eyed Shiva, who nourishes all. May he free us from death as a ripe fruit leaves its stem.', 'During illness, fear or a difficult time.'],
            ['Peace for everyone', ['ॐ सर्वे भवन्तु सुखिनः सर्वे सन्तु निरामयाः ।', 'सर्वे भद्राणि पश्यन्तु मा कश्चिद्दुःखभाग्भवेत् ॥'], 'Om sarve bhavantu sukhinah, sarve santu niramayah, sarve bhadrani pashyantu, ma kashchid duhkha-bhag bhavet', 'May all be happy and free of illness. May all see what is good, and may no one suffer.', 'To close a prayer or meditation.'],
            ['From darkness to light', ['ॐ असतो मा सद्गमय ।', 'तमसो मा ज्योतिर्गमय ।', 'मृत्योर्मा अमृतं गमय ॥'], 'Om asato ma sad gamaya, tamaso ma jyotir gamaya, mrityor ma amritam gamaya', 'Lead me from untruth to truth, from darkness to light, from death to immortality.', 'When you feel lost or confused.'],
            ['Fullness', ['ॐ पूर्णमदः पूर्णमिदं पूर्णात्पूर्णमुदच्यते ।', 'पूर्णस्य पूर्णमादाय पूर्णमेवावशिष्यते ॥'], 'Om purnam adah purnam idam, purnat purnam udachyate, purnasya purnam adaya, purnam evavashishyate', 'That is whole, this is whole. Take the whole from the whole, and the whole still remains.', 'For contentment and meditation.'],
            ['Mani mantra', ['ॐ मणिपद्मे हूँ'], 'Om mani padme hum', 'The Buddhist mantra of Avalokiteshvara, often read as the jewel in the lotus: compassion joined with wisdom.', 'While walking, turning a prayer wheel or sitting quietly.']
        ] },
        { name: 'New beginnings', ne: 'शुभारम्भ', intro: 'Ganesh is remembered first, before any new work.', mantras: [
            ['Vakratunda', ['वक्रतुण्ड महाकाय सूर्यकोटिसमप्रभ ।', 'निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा ॥'], 'Vakratunda mahakaya, surya-koti-sama-prabha, nirvighnam kuru me deva, sarva-karyeshu sarvada', 'Curved-trunked, mighty one, bright as a million suns, keep all my work free of obstacles, always.', 'Before a journey, an exam, a business or a ceremony.'],
            ['Ganesh mantra', ['ॐ गं गणपतये नमः'], 'Om gam Ganapataye namah', 'I bow to Ganapati, the remover of obstacles.', 'Before starting anything, or when work is stuck.']
        ] },
        { name: 'Learning', ne: 'विद्या', intro: 'For students, teachers and anyone starting to learn.', mantras: [
            ['Before studying', ['सरस्वति नमस्तुभ्यं वरदे कामरूपिणि ।', 'विद्यारम्भं करिष्यामि सिद्धिर्भवतु मे सदा ॥'], 'Sarasvati namas tubhyam, varade kama-rupini, vidyarambham karishyami, siddhir bhavatu me sada', 'Saraswati, giver of blessings, I am beginning my studies. May I always succeed.', 'Before opening your books.'],
            ['Saraswati mantra', ['ॐ ऐं सरस्वत्यै नमः'], 'Om aim Sarasvatyai namah', 'I bow to Saraswati, goddess of knowledge and speech.', 'For focus, music, writing or public speaking.'],
            ['Honouring the teacher', ['गुरुर्ब्रह्मा गुरुर्विष्णुर्गुरुर्देवो महेश्वरः ।', 'गुरुः साक्षात् परं ब्रह्म तस्मै श्रीगुरवे नमः ॥'], 'Gurur Brahma gurur Vishnur, gurur devo Maheshvarah, guruh sakshat param brahma, tasmai shri-gurave namah', 'The teacher is Brahma, Vishnu and Shiva, the supreme made visible. I bow to that teacher.', 'Before a lesson, and on Guru Purnima.'],
            ['Teacher and student together', ['ॐ सह नाववतु । सह नौ भुनक्तु ।', 'सह वीर्यं करवावहै ।', 'तेजस्विनावधीतमस्तु मा विद्विषावहै ॥'], 'Om saha nav avatu, saha nau bhunaktu, saha viryam karavavahai, tejasvi nav adhitam astu, ma vidvishavahai', 'May we both be protected and nourished. May we work with energy, may our study shine, and may we never quarrel.', 'At the start of a class or shared work.']
        ] },
        { name: 'Prosperity', ne: 'समृद्धि', intro: 'For gratitude, steady income and a full home.', mantras: [
            ['Mahalakshmi mantra', ['ॐ श्रीं महालक्ष्म्यै नमः'], 'Om shrim Mahalakshmyai namah', 'I bow to Mahalakshmi, giver of beauty and abundance.', 'On Fridays and at Laxmi Puja in Tihar.'],
            ['Lakshmi Gayatri', ['ॐ महालक्ष्म्यै च विद्महे', 'विष्णुपत्न्यै च धीमहि ।', 'तन्नो लक्ष्मीः प्रचोदयात् ॥'], 'Om Mahalakshmyai cha vidmahe, Vishnu-patnyai cha dhimahi, tan no Lakshmih prachodayat', 'We contemplate Mahalakshmi, the wife of Vishnu. May Lakshmi inspire us.', 'In the evening, after lighting the lamp.'],
            ['Kubera mantra', ['ॐ यक्षाय कुबेराय वैश्रवणाय', 'धनधान्याधिपतये धनधान्यसमृद्धिं', 'मे देहि दापय स्वाहा ॥'], 'Om yakshaya Kuberaya Vaishravanaya, dhana-dhanyadhipataye, dhana-dhanya-samriddhim me dehi dapaya svaha', 'Kubera, lord of wealth and grain, grant me plenty.', 'Before opening accounts or starting a business.']
        ] },
        { name: 'Protection', ne: 'रक्षा', intro: 'For courage when you feel afraid or alone.', mantras: [
            ['Sarva mangala', ['सर्वमङ्गलमाङ्गल्ये शिवे सर्वार्थसाधिके ।', 'शरण्ये त्र्यम्बके गौरि नारायणि नमोऽस्तु ते ॥'], 'Sarva-mangala-mangalye, shive sarvartha-sadhike, sharanye tryambake Gauri, Narayani namo ’stu te', 'Source of all that is good, giver of every aim, refuge of all, Narayani, I bow to you.', 'During Dashain and before important events.'],
            ['Ya Devi', ['या देवी सर्वभूतेषु शक्तिरूपेण संस्थिता ।', 'नमस्तस्यै नमस्तस्यै नमस्तस्यै नमो नमः ॥'], 'Ya devi sarva-bhuteshu, shakti-rupena samsthita, namas tasyai namas tasyai, namas tasyai namo namah', 'To the goddess who lives in all beings as strength, I bow again and again.', 'When you need inner strength.'],
            ['Durga mantra', ['ॐ दुं दुर्गायै नमः'], 'Om dum Durgayai namah', 'I bow to Durga, who carries us across difficulty.', 'In fear, or before facing something hard.'],
            ['Hanuman prayer', ['मनोजवं मारुततुल्यवेगं', 'जितेन्द्रियं बुद्धिमतां वरिष्ठम् ।', 'वातात्मजं वानरयूथमुख्यं', 'श्रीरामदूतं शरणं प्रपद्ये ॥'], 'Manojavam maruta-tulya-vegam, jitendriyam buddhimatam varishtham, vatatmajam vanara-yutha-mukhyam, shri-Rama-dutam sharanam prapadye', 'Swift as mind and wind, master of the senses, wisest of all, messenger of Rama: I take refuge in you.', 'On Tuesdays and Saturdays, or before travel.']
        ] },
        { name: 'Devotion', ne: 'भक्ति', intro: 'Short names of the divine that are easy to repeat anywhere.', mantras: [
            ['Shiva', ['ॐ नमः शिवाय'], 'Om namah Shivaya', 'I bow to Shiva, the auspicious one.', 'Any time, and especially on Mondays and Shivaratri.'],
            ['Karpura gauram', ['कर्पूरगौरं करुणावतारं', 'संसारसारं भुजगेन्द्रहारम् ।', 'सदा वसन्तं हृदयारविन्दे', 'भवं भवानीसहितं नमामि ॥'], 'Karpura-gauram karunavataram, samsara-saram bhujagendra-haram, sada vasantam hridayaravinde, bhavam Bhavani-sahitam namami', 'White as camphor, compassion itself, wearing the serpent king, always living in the lotus of the heart: I bow to Shiva with Bhavani.', 'At the end of aarati.'],
            ['Vishnu', ['ॐ नमो नारायणाय'], 'Om namo Narayanaya', 'I bow to Narayana, the refuge of all beings.', 'On Ekadashi, or for peace of mind.'],
            ['Krishna', ['ॐ नमो भगवते वासुदेवाय'], 'Om namo bhagavate Vasudevaya', 'I bow to the Lord, Vasudeva.', 'In the morning, or on Krishna Janmashtami.'],
            ['Hare Krishna mahamantra', ['हरे कृष्ण हरे कृष्ण कृष्ण कृष्ण हरे हरे ।', 'हरे राम हरे राम राम राम हरे हरे ॥'], 'Hare Krishna Hare Krishna, Krishna Krishna Hare Hare, Hare Rama Hare Rama, Rama Rama Hare Hare', 'A call to the divine by the names Hari, Krishna and Rama.', 'Sung alone or together, at any time.']
        ] },
        { name: 'Nine planets', ne: 'नवग्रह', intro: 'Verses from the Navagraha Stotra, traditionally credited to Vyasa. The kundali reading suggests which ones suit you.', mantras: [
            ['Sun सूर्य', ['जपाकुसुमसङ्काशं काश्यपेयं महाद्युतिम् ।', 'तमोऽरिं सर्वपापघ्नं प्रणतोऽस्मि दिवाकरम् ॥'], 'Japa-kusuma-sankasham, kashyapeyam maha-dyutim, tamo ’rim sarva-papa-ghnam, pranato ’smi divakaram', 'I bow to the maker of day, red as the hibiscus, brilliant, enemy of darkness.', 'Sunday. Short form: ॐ सूर्याय नमः'],
            ['Moon चन्द्र', ['दधिशङ्खतुषाराभं क्षीरोदार्णवसम्भवम् ।', 'नमामि शशिनं सोमं शम्भोर्मुकुटभूषणम् ॥'], 'Dadhi-shankha-tusharabham, kshirodarnava-sambhavam, namami shashinam somam, shambhor mukuta-bhushanam', 'I bow to the Moon, white as curd, conch and snow, born of the ocean of milk, the jewel on Shiva’s crown.', 'Monday. Short form: ॐ चन्द्राय नमः'],
            ['Mars मङ्गल', ['धरणीगर्भसम्भूतं विद्युत्कान्तिसमप्रभम् ।', 'कुमारं शक्तिहस्तं तं मङ्गलं प्रणमाम्यहम् ॥'], 'Dharani-garbha-sambhutam, vidyut-kanti-sama-prabham, kumaram shakti-hastam tam, mangalam pranamamy aham', 'I bow to Mars, born of the earth, bright as lightning, the youth who holds a spear.', 'Tuesday. Short form: ॐ मङ्गलाय नमः'],
            ['Mercury बुध', ['प्रियङ्गुकलिकाश्यामं रूपेणाप्रतिमं बुधम् ।', 'सौम्यं सौम्यगुणोपेतं तं बुधं प्रणमाम्यहम् ॥'], 'Priyangu-kalika-shyamam, rupenapratimam budham, saumyam saumya-gunopetam, tam budham pranamamy aham', 'I bow to Mercury, dark as the priyangu bud, matchless in form, gentle in nature.', 'Wednesday. Short form: ॐ बुधाय नमः'],
            ['Jupiter बृहस्पति', ['देवानां च ऋषीणां च गुरुं काञ्चनसन्निभम् ।', 'बुद्धिभूतं त्रिलोकेशं तं नमामि बृहस्पतिम् ॥'], 'Devanam cha rishinam cha, gurum kanchana-sannibham, buddhi-bhutam trilokesham, tam namami brihaspatim', 'I bow to Jupiter, teacher of gods and sages, golden, wisdom itself.', 'Thursday. Short form: ॐ बृहस्पतये नमः'],
            ['Venus शुक्र', ['हिमकुन्दमृणालाभं दैत्यानां परमं गुरुम् ।', 'सर्वशास्त्रप्रवक्तारं भार्गवं प्रणमाम्यहम् ॥'], 'Hima-kunda-mrinalabham, daityanam paramam gurum, sarva-shastra-pravaktaram, bhargavam pranamamy aham', 'I bow to Venus, white as snow and jasmine, great teacher of the daityas, who explains every scripture.', 'Friday. Short form: ॐ शुक्राय नमः'],
            ['Saturn शनि', ['नीलाञ्जनसमाभासं रविपुत्रं यमाग्रजम् ।', 'छायामार्तण्डसम्भूतं तं नमामि शनैश्चरम् ॥'], 'Nilanjana-samabhasam, ravi-putram yamagrajam, chhaya-martanda-sambhutam, tam namami shanaishcharam', 'I bow to slow-moving Saturn, dark blue, son of the Sun and Chhaya, elder brother of Yama.', 'Saturday. Short form: ॐ शनैश्चराय नमः'],
            ['Rahu राहु', ['अर्धकायं महावीर्यं चन्द्रादित्यविमर्दनम् ।', 'सिंहिकागर्भसम्भूतं तं राहुं प्रणमाम्यहम् ॥'], 'Ardha-kayam maha-viryam, chandraditya-vimardanam, simhika-garbha-sambhutam, tam rahum pranamamy aham', 'I bow to Rahu, half-bodied and powerful, who troubles the Sun and Moon, born of Simhika.', 'Often Saturday. Short form: ॐ राहवे नमः'],
            ['Ketu केतु', ['पलाशपुष्पसङ्काशं तारकाग्रहमस्तकम् ।', 'रौद्रं रौद्रात्मकं घोरं तं केतुं प्रणमाम्यहम् ॥'], 'Palasha-pushpa-sankasham, taraka-graha-mastakam, raudram raudratmakam ghoram, tam ketum pranamamy aham', 'I bow to Ketu, red as the palash flower, head of stars and planets, fierce and awe-inspiring.', 'Often Tuesday. Short form: ॐ केतवे नमः']
        ] }
    ];

    function card(mantra) {
        var node = el('article', 'mantra'), verse = el('p', 'verse', undefined, 'sa');
        mantra[1].forEach(function (line) { verse.append(el('span', '', line)); });
        node.append(el('h4', '', mantra[0]), verse, el('p', 'latin', mantra[2]), el('p', '', mantra[3]), el('p', 'when', mantra[4]));
        return node;
    }

    function show(index) {
        var category = CATEGORIES[index];
        Array.from($('mantra-categories').children).forEach(function (button, i) { button.setAttribute('aria-pressed', String(i === index)); });
        $('mantra-intro').textContent = category.intro;
        $('mantra-list').replaceChildren.apply($('mantra-list'), category.mantras.map(card));
    }

    CATEGORIES.forEach(function (category, i) {
        var button = el('button', 'plain', category.name + ' ');
        button.type = 'button';
        button.append(el('span', '', category.ne, 'ne'));
        button.addEventListener('click', function () { show(i); });
        $('mantra-categories').append(button);
    });
    show(0);

    // The kundali reading shows the mantra of a graha, Sun to Ketu.
    window.Mantras = { card: card, planet: function (i) { return CATEGORIES[CATEGORIES.length - 1].mantras[i]; } };
})();
