/*
 * Mantras by category, each with its reading in Latin letters, its meaning and when it is used. Also what to chant today,
 * search, a japa counter and saved mantras. Counts and saved mantras stay in this browser.
 */
(function () {
    'use strict';

    var UI = window.PatroUI, C = window.NepaliCalendar, el = UI.el;
    var $ = function (id) { return document.getElementById(id); };

    // [name, Devanagari lines, how to read it, meaning, when]. A plain string starts a new group.
    var MRITYUNJAYA = ['Maha Mrityunjaya mantra', ['ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम् ।', 'उर्वारुकमिव बन्धनान् मृत्योर्मुक्षीय मामृतात् ॥'], 'Om tryambakam yajamahe, sugandhim pushti-vardhanam, urvarukam iva bandhanan, mrityor mukshiya mamritat', 'We honour the three-eyed Shiva, who nourishes all. May he free us from death as a ripe fruit leaves its stem.', 'During illness, fear or a difficult time.']; // listed under healing and under Shiva

    var CATEGORIES = [
        { name: 'Daily', ne: 'दैनिक', intro: 'Small prayers for the ordinary moments of a day.', mantras: [
            ['Gayatri mantra', ['ॐ भूर्भुवः स्वः', 'तत्सवितुर्वरेण्यं भर्गो देवस्य धीमहि', 'धियो यो नः प्रचोदयात् ॥'], 'Om bhur bhuvah svah, tat savitur varenyam, bhargo devasya dhimahi, dhiyo yo nah prachodayat', 'We meditate on the glorious light of the Sun. May it guide our minds.', 'At sunrise or sunset. Some families chant it only after initiation.'],
            ['On waking', ['कराग्रे वसते लक्ष्मीः करमध्ये सरस्वती ।', 'करमूले तु गोविन्दः प्रभाते करदर्शनम् ॥'], 'Karagre vasate Lakshmih, karamadhye Sarasvati, karamule tu Govindah, prabhate karadarshanam', 'Lakshmi lives at the fingertips, Saraswati in the palm and Govinda at the wrist. So I look at my hands in the morning.', 'As you wake, looking at your open palms.'],
            ['Before stepping on the earth', ['समुद्रवसने देवि पर्वतस्तनमण्डले ।', 'विष्णुपत्नि नमस्तुभ्यं पादस्पर्शं क्षमस्व मे ॥'], 'Samudra-vasane devi, parvata-stana-mandale, Vishnu-patni namas tubhyam, pada-sparsham kshamasva me', 'Mother Earth, clothed by the oceans and adorned by mountains, forgive the touch of my feet.', 'Before your feet touch the floor.'],
            ['While bathing', ['गङ्गे च यमुने चैव गोदावरि सरस्वति ।', 'नर्मदे सिन्धु कावेरि जलेऽस्मिन् सन्निधिं कुरु ॥'], 'Gange cha Yamune chaiva, Godavari Sarasvati, Narmade Sindhu Kaveri, jale ’smin sannidhim kuru', 'May the seven sacred rivers be present in this water.', 'While bathing, or when offering water.'],
            ['Before eating', ['ब्रह्मार्पणं ब्रह्म हविर्ब्रह्माग्नौ ब्रह्मणा हुतम् ।', 'ब्रह्मैव तेन गन्तव्यं ब्रह्मकर्मसमाधिना ॥'], 'Brahmarpanam brahma havir, brahmagnau brahmana hutam, brahmaiva tena gantavyam, brahma-karma-samadhina', 'The offering, the food, the fire and the one who offers are all divine. (Bhagavad Gita 4.24)', 'Before a meal.'],
            ['Lighting the lamp', ['शुभं करोति कल्याणमारोग्यं धनसम्पदा ।', 'शत्रुबुद्धिविनाशाय दीपज्योतिर्नमोऽस्तु ते ॥'], 'Shubham karoti kalyanam, arogyam dhana-sampada, shatru-buddhi-vinashaya, dipa-jyotir namo ’stu te', 'I bow to the light that brings goodness, health and wealth, and removes hostile thoughts.', 'When lighting the evening lamp.'],
            ['Water for the Sun', ['एहि सूर्य सहस्रांशो तेजोराशे जगत्पते ।', 'अनुकम्पय मां भक्त्या गृहाणार्घ्यं दिवाकर ॥'], 'Ehi surya sahasramsho, tejo-rashe jagat-pate, anukampaya mam bhaktya, grihanarghyam divakara', 'Come, Sun of a thousand rays, store of light and lord of the world. Be kind to me and accept this water offered with devotion.', 'While pouring water toward the rising Sun, and at Chhath.'],
            ['Before sleep', ['रामं स्कन्दं हनूमन्तं वैनतेयं वृकोदरम् ।', 'शयने यः स्मरेन्नित्यं दुःस्वप्नस्तस्य नश्यति ॥'], 'Ramam skandam hanumantam, vainateyam vrikodaram, shayane yah smaren nityam, duh-svapnas tasya nashyati', 'Whoever remembers Rama, Skanda, Hanuman, Garuda and Bhima at bedtime is freed from bad dreams.', 'In bed, before you close your eyes.']
        ] },
        { name: 'Peace and healing', ne: 'शान्ति', intro: 'For calm, recovery and goodwill. They comfort the mind and do not replace medical care.', mantras: [
            MRITYUNJAYA,
            ['Peace for everyone', ['ॐ सर्वे भवन्तु सुखिनः सर्वे सन्तु निरामयाः ।', 'सर्वे भद्राणि पश्यन्तु मा कश्चिद्दुःखभाग्भवेत् ॥'], 'Om sarve bhavantu sukhinah, sarve santu niramayah, sarve bhadrani pashyantu, ma kashchid duhkha-bhag bhavet', 'May all be happy and free of illness. May all see what is good, and may no one suffer.', 'To close a prayer or meditation.'],
            ['From darkness to light', ['ॐ असतो मा सद्गमय ।', 'तमसो मा ज्योतिर्गमय ।', 'मृत्योर्मा अमृतं गमय ॥'], 'Om asato ma sad gamaya, tamaso ma jyotir gamaya, mrityor ma amritam gamaya', 'Lead me from untruth to truth, from darkness to light, from death to immortality.', 'When you feel lost or confused.'],
            ['Fullness', ['ॐ पूर्णमदः पूर्णमिदं पूर्णात्पूर्णमुदच्यते ।', 'पूर्णस्य पूर्णमादाय पूर्णमेवावशिष्यते ॥'], 'Om purnam adah purnam idam, purnat purnam udachyate, purnasya purnam adaya, purnam evavashishyate', 'That is whole, this is whole. Take the whole from the whole, and the whole still remains.', 'For contentment and meditation.'],
            ['Mani mantra', ['ॐ मणिपद्मे हूँ'], 'Om mani padme hum', 'The Buddhist mantra of Avalokiteshvara, often read as the jewel in the lotus: compassion joined with wisdom.', 'While walking, turning a prayer wheel or sitting quietly.'],
            ['Peace in all things', ['ॐ द्यौः शान्तिरन्तरिक्षं शान्तिः', 'पृथिवी शान्तिरापः शान्तिरोषधयः शान्तिः ।', 'वनस्पतयः शान्तिर्विश्वे देवाः शान्तिर्ब्रह्म शान्तिः', 'सर्वं शान्तिः शान्तिरेव शान्तिः सा मा शान्तिरेधि ॥', 'ॐ शान्तिः शान्तिः शान्तिः ॥'], 'Om dyauh shantir, antariksham shantih, prithivi shantir, apah shantir, oshadhayah shantih, vanaspatayah shantir, vishve devah shantir, brahma shantih, sarvam shantih, shantir eva shantih, sa ma shantir edhi. Om shantih, shantih, shantih', 'May there be peace in the sky, the air, the earth, the waters, the plants and the trees, in all the gods and in everything. May that peace come to me.', 'At the end of a puja or a gathering.']
        ] },
        { name: 'New beginnings', ne: 'शुभारम्भ', intro: 'Ganesh is remembered first, before any new work.', mantras: [
            ['Vakratunda', ['वक्रतुण्ड महाकाय सूर्यकोटिसमप्रभ ।', 'निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा ॥'], 'Vakratunda mahakaya, surya-koti-sama-prabha, nirvighnam kuru me deva, sarva-karyeshu sarvada', 'Curved-trunked, mighty one, bright as a million suns, keep all my work free of obstacles, always.', 'Before a journey, an exam, a business or a ceremony.'],
            ['Ganesh mantra', ['ॐ गं गणपतये नमः'], 'Om gam Ganapataye namah', 'I bow to Ganapati, the remover of obstacles.', 'Before starting anything, or when work is stuck.'],
            ['Ganesh Gayatri', ['ॐ एकदन्ताय विद्महे वक्रतुण्डाय धीमहि ।', 'तन्नो दन्तिः प्रचोदयात् ॥'], 'Om ekadantaya vidmahe, vakratundaya dhimahi, tanno dantih prachodayat', 'We know the one with a single tusk and meditate on the one with the curved trunk. May he guide us.', 'On Chaturthi and Tuesdays, or before important work.']
        ] },
        { name: 'Learning', ne: 'विद्या', intro: 'For students, teachers and anyone starting to learn.', mantras: [
            ['Before studying', ['सरस्वति नमस्तुभ्यं वरदे कामरूपिणि ।', 'विद्यारम्भं करिष्यामि सिद्धिर्भवतु मे सदा ॥'], 'Sarasvati namas tubhyam, varade kama-rupini, vidyarambham karishyami, siddhir bhavatu me sada', 'Saraswati, giver of blessings, I am beginning my studies. May I always succeed.', 'Before opening your books.'],
            ['Saraswati mantra', ['ॐ ऐं सरस्वत्यै नमः'], 'Om aim Sarasvatyai namah', 'I bow to Saraswati, goddess of knowledge and speech.', 'For focus, music, writing or public speaking.'],
            ['Honouring the teacher', ['गुरुर्ब्रह्मा गुरुर्विष्णुर्गुरुर्देवो महेश्वरः ।', 'गुरुः साक्षात् परं ब्रह्म तस्मै श्रीगुरवे नमः ॥'], 'Gurur Brahma gurur Vishnur, gurur devo Maheshvarah, guruh sakshat param brahma, tasmai shri-gurave namah', 'The teacher is Brahma, Vishnu and Shiva, the supreme made visible. I bow to that teacher.', 'Before a lesson, and on Guru Purnima.'],
            ['Teacher and student together', ['ॐ सह नाववतु । सह नौ भुनक्तु ।', 'सह वीर्यं करवावहै ।', 'तेजस्विनावधीतमस्तु मा विद्विषावहै ॥'], 'Om saha nav avatu, saha nau bhunaktu, saha viryam karavavahai, tejasvi nav adhitam astu, ma vidvishavahai', 'May we both be protected and nourished. May we work with energy, may our study shine, and may we never quarrel.', 'At the start of a class or shared work.'],
            ['Saraswati vandana', ['या कुन्देन्दुतुषारहारधवला या शुभ्रवस्त्रावृता', 'या वीणावरदण्डमण्डितकरा या श्वेतपद्मासना ।', 'या ब्रह्माच्युतशङ्करप्रभृतिभिर्देवैः सदा वन्दिता', 'सा मां पातु सरस्वती भगवती निःशेषजाड्यापहा ॥'], 'Ya kundendu-tushara-hara-dhavala, ya shubhra-vastravrita, ya vina-vara-danda-mandita-kara, ya shveta-padmasana, ya brahmachyuta-shankara-prabhritibhir devaih sada vandita, sa mam patu sarasvati bhagavati, nihshesha-jadyapaha', 'White as jasmine, the moon and snow, dressed in white, holding the veena and seated on a white lotus, honoured always by Brahma, Vishnu and Shiva: may Saraswati protect me and remove all dullness.', 'At Saraswati Puja on Basanta Panchami, and before study or music.']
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
            ['Hanuman prayer', ['मनोजवं मारुततुल्यवेगं', 'जितेन्द्रियं बुद्धिमतां वरिष्ठम् ।', 'वातात्मजं वानरयूथमुख्यं', 'श्रीरामदूतं शरणं प्रपद्ये ॥'], 'Manojavam maruta-tulya-vegam, jitendriyam buddhimatam varishtham, vatatmajam vanara-yutha-mukhyam, shri-Rama-dutam sharanam prapadye', 'Swift as mind and wind, master of the senses, wisest of all, messenger of Rama: I take refuge in you.', 'On Tuesdays and Saturdays, or before travel.'],
            ['Hanuman mantra', ['ॐ हं हनुमते नमः'], 'Om ham hanumate namah', 'I bow to Hanuman.', 'For courage and strength, on Tuesdays and Saturdays.']
        ] },
        { name: 'Devotion', ne: 'भक्ति', intro: 'Short names of the divine that are easy to repeat anywhere.', mantras: [
            ['Vishnu', ['ॐ नमो नारायणाय'], 'Om namo Narayanaya', 'I bow to Narayana, the refuge of all beings.', 'On Ekadashi, or for peace of mind.'],
            ['Krishna', ['ॐ नमो भगवते वासुदेवाय'], 'Om namo bhagavate Vasudevaya', 'I bow to the Lord, Vasudeva.', 'In the morning, or on Krishna Janmashtami.'],
            ['Hare Krishna mahamantra', ['हरे कृष्ण हरे कृष्ण कृष्ण कृष्ण हरे हरे ।', 'हरे राम हरे राम राम राम हरे हरे ॥'], 'Hare Krishna Hare Krishna, Krishna Krishna Hare Hare, Hare Rama Hare Rama, Rama Rama Hare Hare', 'A call to the divine by the names Hari, Krishna and Rama.', 'Sung alone or together, at any time.'],
            ['Shantakaram', ['शान्ताकारं भुजगशयनं पद्मनाभं सुरेशं', 'विश्वाधारं गगनसदृशं मेघवर्णं शुभाङ्गम् ।', 'लक्ष्मीकान्तं कमलनयनं योगिभिर्ध्यानगम्यं', 'वन्दे विष्णुं भवभयहरं सर्वलोकैकनाथम् ॥'], 'Shantakaram bhujaga-shayanam, padma-nabham suresham, vishvadharam gagana-sadrisham, megha-varnam shubhangam, lakshmi-kantam kamala-nayanam, yogibhir dhyana-gamyam, vande vishnum bhava-bhaya-haram, sarva-lokaika-natham', 'I bow to Vishnu, who is calm and rests on the serpent, who holds up the world, wide as the sky and dark as a cloud. He is beloved of Lakshmi, is found in meditation and takes away the fear of life.', 'On Thursdays, Ekadashi and Purnima.'],
            ['Krishna and Govinda', ['कृष्णाय वासुदेवाय देवकीनन्दनाय च ।', 'नन्दगोपकुमाराय गोविन्दाय नमो नमः ॥'], 'Krishnaya vasudevaya, devaki-nandanaya cha, nanda-gopa-kumaraya, govindaya namo namah', 'I bow again and again to Krishna, son of Vasudeva and joy of Devaki, the boy of Nanda the cowherd, Govinda.', 'In daily prayer, and on Krishna Janmashtami.'],
            ['Ram mantra', ['श्री राम जय राम जय जय राम'], 'Shri Ram, jaya Ram, jaya jaya Ram', 'Victory to Rama.', 'At any time, and on Ram Navami. Easy to repeat while walking or working.'],
            ['Three refuges', ['बुद्धं सरणं गच्छामि', 'धम्मं सरणं गच्छामि', 'सङ्घं सरणं गच्छामि'], 'Buddham saranam gacchami, dhammam saranam gacchami, sangham saranam gacchami', 'I go to the Buddha for refuge. I go to the teaching for refuge. I go to the community for refuge.', 'On Buddha Jayanti, or before meditation. This is Pali, the language of early Buddhist texts.']
        ] },
        { name: 'Lord Shiva', ne: 'शिव', intro: 'The best-known mantras and hymns of Shiva, loved at Pashupatinath and in every home. For longer hymns, the opening verse is given unless noted.', mantras: [
            'Short mantras to repeat',
            ['Panchakshara, the five syllables', ['ॐ नमः शिवाय'], 'Om namah Shivaya', 'I bow to Shiva, the auspicious one.', 'Any time, and especially on Mondays, in Shrawan and on Shivaratri.'],
            ['Pashupati mantra', ['ॐ पशुपतये नमः'], 'Om Pashupataye namah', 'I bow to Pashupati, lord of all living beings.', 'When visiting or remembering Pashupatinath.'],
            ['Rudra mantra', ['ॐ नमो भगवते रुद्राय'], 'Om namo bhagavate Rudraya', 'I bow to Lord Rudra, who drives away sorrow.', 'For courage, and while offering water to the linga.'],
            ['Eight names of Shiva', ['ॐ भवाय नमः । ॐ शर्वाय नमः ।', 'ॐ रुद्राय नमः । ॐ पशुपतये नमः ।', 'ॐ उग्राय नमः । ॐ महादेवाय नमः ।', 'ॐ भीमाय नमः । ॐ ईशानाय नमः ॥'], 'Om Bhavaya namah, Om Sharvaya namah, Om Rudraya namah, Om Pashupataye namah, Om Ugraya namah, Om Mahadevaya namah, Om Bhimaya namah, Om Ishanaya namah', 'Salutations to Shiva in his eight forms, which fill earth, water, fire, air, space, Sun, Moon and the soul.', 'While offering flowers or bel leaves, one for each name.'],
            'Vedic mantras',
            MRITYUNJAYA,
            ['Rudra Gayatri', ['ॐ तत्पुरुषाय विद्महे महादेवाय धीमहि ।', 'तन्नो रुद्रः प्रचोदयात् ॥'], 'Om tatpurushaya vidmahe, Mahadevaya dhimahi, tan no Rudrah prachodayat', 'We contemplate the supreme being, Mahadeva. May Rudra inspire us.', 'In the morning or at pradosh, the hour around sunset.'],
            ['From the Shri Rudram', ['नमः शम्भवे च मयोभवे च', 'नमः शङ्कराय च मयस्कराय च', 'नमः शिवाय च शिवतराय च ॥'], 'Namah shambhave cha mayobhave cha, namah shankaraya cha mayaskaraya cha, namah shivaya cha shivataraya cha', 'I bow to the source of peace and joy, to the one who creates them, to Shiva, the most auspicious of all.', 'During Rudri or abhishek.'],
            'Prayers for worship',
            ['Meditation on Shiva', ['ध्यायेन्नित्यं महेशं रजतगिरिनिभं चारुचन्द्रावतंसं', 'रत्नाकल्पोज्ज्वलाङ्गं परशुमृगवराभीतिहस्तं प्रसन्नम् ।', 'पद्मासीनं समन्तात् स्तुतममरगणैर्व्याघ्रकृत्तिं वसानं', 'विश्वाद्यं विश्वबीजं निखिलभयहरं पञ्चवक्त्रं त्रिनेत्रम् ॥'], 'Dhyayen nityam mahesham rajata-giri-nibham charu-chandravatamsam, ratnakalpojjvalangam parashu-mriga-varabhiti-hastam prasannam, padmasinam samantat stutam amara-ganair vyaghra-krittim vasanam, vishvadyam vishva-bijam nikhila-bhaya-haram pancha-vaktram trinetram', 'Meditate always on Shiva, bright as a silver mountain, crowned with the Moon, calm, seated on a lotus, praised by the gods, five-faced and three-eyed, the seed of the world who removes every fear.', 'At the start of Shiva puja, before chanting.'],
            ['Salutation to Umapati', ['वन्दे देवमुमापतिं सुरगुरुं वन्दे जगत्कारणं', 'वन्दे पन्नगभूषणं मृगधरं वन्दे पशूनां पतिम् ।', 'वन्दे सूर्यशशाङ्कवह्निनयनं वन्दे मुकुन्दप्रियं', 'वन्दे भक्तजनाश्रयं च वरदं वन्दे शिवं शङ्करम् ॥'], 'Vande devam umapatim sura-gurum vande jagat-karanam, vande pannaga-bhushanam mriga-dharam vande pashunam patim, vande surya-shashanka-vahni-nayanam vande mukunda-priyam, vande bhakta-janashrayam cha varadam vande shivam shankaram', 'I bow to the husband of Uma, cause of the world, adorned with serpents, lord of beings, whose eyes are Sun, Moon and fire, the refuge of his devotees.', 'In daily prayer.'],
            ['Offering bel leaves', ['त्रिदलं त्रिगुणाकारं त्रिनेत्रं च त्रियायुधम् ।', 'त्रिजन्मपापसंहारम् एकबिल्वं शिवार्पणम् ॥'], 'Tridalam trigunakaram, trinetram cha triyayudham, trijanma-papa-samharam, eka-bilvam shivarpanam', 'This one bel leaf, with three leaflets like the three qualities, three eyes and three weapons, ends the wrongs of three births. I offer it to Shiva.', 'While placing a bel leaf on the linga. First verse of the Bilvashtakam.'],
            ['Karpura gauram', ['कर्पूरगौरं करुणावतारं', 'संसारसारं भुजगेन्द्रहारम् ।', 'सदा वसन्तं हृदयारविन्दे', 'भवं भवानीसहितं नमामि ॥'], 'Karpura-gauram karunavataram, samsara-saram bhujagendra-haram, sada vasantam hridayaravinde, bhavam Bhavani-sahitam namami', 'White as camphor, compassion itself, wearing the serpent king, always living in the lotus of the heart: I bow to Shiva with Bhavani.', 'At the end of aarati.'],
            ['Asking forgiveness', ['करचरणकृतं वाक्कायजं कर्मजं वा', 'श्रवणनयनजं वा मानसं वापराधम् ।', 'विहितमविहितं वा सर्वमेतत् क्षमस्व', 'जय जय करुणाब्धे श्रीमहादेव शम्भो ॥'], 'Kara-charana-kritam vak-kaya-jam karma-jam va, shravana-nayana-jam va manasam vaparadham, vihitam avihitam va sarvam etat kshamasva, jaya jaya karunabdhe shri-mahadeva shambho', 'Forgive every wrong I did with hands, feet, speech, body, ears, eyes or mind, knowingly or not. Victory to you, Mahadeva, ocean of compassion.', 'At the close of worship, or before sleep.'],
            'Hymns',
            ['Shiva Panchakshara Stotra (all five verses)', ['नागेन्द्रहाराय त्रिलोचनाय', 'भस्माङ्गरागाय महेश्वराय ।', 'नित्याय शुद्धाय दिगम्बराय', 'तस्मै नकाराय नमः शिवाय ॥', 'मन्दाकिनीसलिलचन्दनचर्चिताय', 'नन्दीश्वरप्रमथनाथमहेश्वराय ।', 'मन्दारपुष्पबहुपुष्पसुपूजिताय', 'तस्मै मकाराय नमः शिवाय ॥', 'शिवाय गौरीवदनाब्जवृन्द-', 'सूर्याय दक्षाध्वरनाशकाय ।', 'श्रीनीलकण्ठाय वृषध्वजाय', 'तस्मै शिकाराय नमः शिवाय ॥', 'वसिष्ठकुम्भोद्भवगौतमार्य-', 'मुनीन्द्रदेवार्चितशेखराय ।', 'चन्द्रार्कवैश्वानरलोचनाय', 'तस्मै वकाराय नमः शिवाय ॥', 'यक्षस्वरूपाय जटाधराय', 'पिनाकहस्ताय सनातनाय ।', 'दिव्याय देवाय दिगम्बराय', 'तस्मै यकाराय नमः शिवाय ॥'], 'Nagendra-haraya trilochanaya, bhasmanga-ragaya maheshvaraya, nityaya shuddhaya digambaraya, tasmai na-karaya namah shivaya. Mandakini-salila-chandana-charchitaya, nandishvara-pramatha-natha-maheshvaraya, mandara-pushpa-bahu-pushpa-supujitaya, tasmai ma-karaya namah shivaya. Shivaya gauri-vadanabja-vrinda-suryaya dakshadhvara-nashakaya, shri-nilakanthaya vrisha-dhvajaya, tasmai shi-karaya namah shivaya. Vasishtha-kumbhodbhava-gautamarya-munindra-devarchita-shekharaya, chandrarka-vaishvanara-lochanaya, tasmai va-karaya namah shivaya. Yaksha-svarupaya jata-dharaya, pinaka-hastaya sanatanaya, divyaya devaya digambaraya, tasmai ya-karaya namah shivaya', 'Five verses, one for each syllable of na-mah-shi-va-ya. They praise Shiva with his serpent garland, ash, Ganga water, blue throat, matted hair and bow.', 'Daily, or on Mondays. By Adi Shankaracharya.'],
            ['Pashupati Ashtakam', ['पशुपतिं द्युपतिं धरणीपतिं', 'भुजगलोकपतिं च सतीपतिम् ।', 'प्रणतभक्तजनार्तिहरं परं', 'भजत रे मनुजा गिरिजापतिम् ॥'], 'Pashupatim dyupatim dharani-patim, bhujaga-loka-patim cha sati-patim, pranata-bhakta-janarti-haram param, bhajata re manuja girija-patim', 'O people, worship the lord of beings, of heaven, earth and the serpent world, the husband of Sati, who removes the pain of all who bow to him.', 'At Pashupatinath, or at home on Mondays.'],
            ['Lingashtakam', ['ब्रह्ममुरारिसुरार्चितलिङ्गं', 'निर्मलभासितशोभितलिङ्गम् ।', 'जन्मजदुःखविनाशकलिङ्गं', 'तत् प्रणमामि सदाशिवलिङ्गम् ॥'], 'Brahma-murari-surarchita-lingam, nirmala-bhasita-shobhita-lingam, janmaja-duhkha-vinashaka-lingam, tat pranamami sadashiva-lingam', 'I bow to the linga of Sadashiva, worshipped by Brahma, Vishnu and the gods, pure and shining, which ends the sorrow of birth.', 'During abhishek, or on Shivaratri.'],
            ['Rudrashtakam', ['नमामीशमीशान निर्वाणरूपं', 'विभुं व्यापकं ब्रह्मवेदस्वरूपम् ।', 'निजं निर्गुणं निर्विकल्पं निरीहं', 'चिदाकाशमाकाशवासं भजेऽहम् ॥'], 'Namamisham ishana nirvana-rupam, vibhum vyapakam brahma-veda-svarupam, nijam nirgunam nirvikalpam niriham, chidakasham akasha-vasam bhaje ’ham', 'I worship the Lord whose form is freedom, present everywhere, beyond qualities and desire, vast as the sky of consciousness.', 'In the evening. By Tulsidas, in the Ramcharitmanas.'],
            ['Shiva Tandava Stotra', ['जटाटवीगलज्जलप्रवाहपावितस्थले', 'गलेऽवलम्ब्य लम्बितां भुजङ्गतुङ्गमालिकाम् ।', 'डमड्डमड्डमड्डमन्निनादवड्डमर्वयं', 'चकार चण्डताण्डवं तनोतु नः शिवः शिवम् ॥'], 'Jatatavi-galaj-jala-pravaha-pavita-sthale, gale ’valambya lambitam bhujanga-tunga-malikam, damad-damad-damad-daman-ninadavad-damarvayam, chakara chanda-tandavam tanotu nah shivah shivam', 'With Ganga flowing from his matted hair, a great serpent around his neck and the damaru sounding, Shiva danced the fierce Tandava. May he bless us.', 'For energy and strength, often at pradosh. Traditionally credited to Ravana.'],
            ['Shiva Manasa Puja', ['आत्मा त्वं गिरिजा मतिः सहचराः प्राणाः शरीरं गृहं', 'पूजा ते विषयोपभोगरचना निद्रा समाधिस्थितिः ।', 'सञ्चारः पदयोः प्रदक्षिणविधिः स्तोत्राणि सर्वा गिरो', 'यद्यत्कर्म करोमि तत्तदखिलं शम्भो तवाराधनम् ॥'], 'Atma tvam girija matih sahacharah pranah shariram griham, puja te vishayopabhoga-rachana nidra samadhi-sthitih, sancharah padayoh pradakshina-vidhih stotrani sarva giro, yad yat karma karomi tat tad akhilam shambho tavaradhanam', 'You are my soul, Parvati is my mind and my body is your home. My sleep is meditation, my walking is going around you and my words are hymns. Whatever I do, Shambhu, is your worship.', 'When you cannot do a full puja. This is the fourth verse, by Adi Shankaracharya.'],
            ['Nirvana Shatkam', ['मनोबुद्ध्यहङ्कारचित्तानि नाहं', 'न च श्रोत्रजिह्वे न च घ्राणनेत्रे ।', 'न च व्योम भूमिर्न तेजो न वायुः', 'चिदानन्दरूपः शिवोऽहं शिवोऽहम् ॥'], 'Mano-buddhy-ahankara-chittani naham, na cha shrotra-jihve na cha ghrana-netre, na cha vyoma bhumir na tejo na vayuh, chidananda-rupah shivo ’ham shivo ’ham', 'I am not the mind, intellect or ego, not the senses, not the elements. I am pure awareness and joy. I am Shiva, I am Shiva.', 'For meditation. By Adi Shankaracharya.'],
            ['Ardhanarishvara Stotra', ['चाम्पेयगौरार्धशरीरकायै', 'कर्पूरगौरार्धशरीरकाय ।', 'धम्मिल्लकायै च जटाधराय', 'नमः शिवायै च नमः शिवाय ॥'], 'Champeya-gaurardha-sharirakayai, karpura-gaurardha-sharirakaya, dhammillakayai cha jata-dharaya, namah shivayai cha namah shivaya', 'One half golden as the champak flower, one half white as camphor, one with braided hair and one with matted locks: I bow to Parvati and to Shiva.', 'For harmony between husband and wife.'],
            ['Dakshinamurti', ['ॐ नमः प्रणवार्थाय शुद्धज्ञानैकमूर्तये ।', 'निर्मलाय प्रशान्ताय दक्षिणामूर्तये नमः ॥'], 'Om namah pranavarthaya, shuddha-jnanaika-murtaye, nirmalaya prashantaya, dakshinamurtaye namah', 'I bow to Dakshinamurti, the meaning of Om, pure knowledge itself, spotless and at peace.', 'Before study. This is Shiva as the first teacher.'],
            ['Twelve Jyotirlingas', ['सौराष्ट्रे सोमनाथं च श्रीशैले मल्लिकार्जुनम् ।', 'उज्जयिन्यां महाकालमोङ्कारममलेश्वरम् ॥', 'परल्यां वैद्यनाथं च डाकिन्यां भीमशङ्करम् ।', 'सेतुबन्धे तु रामेशं नागेशं दारुकावने ॥', 'वाराणस्यां तु विश्वेशं त्र्यम्बकं गौतमीतटे ।', 'हिमालये तु केदारं घुश्मेशं च शिवालये ॥'], 'Saurashtre somanatham cha, shri-shaile mallikarjunam, ujjayinyam mahakalam, omkaram amaleshvaram, paralyam vaidyanatham cha, dakinyam bhimashankaram, setubandhe tu ramesham, nagesham darukavane, varanasyam tu vishvesham, tryambakam gautami-tate, himalaye tu kedaram, ghushmesham cha shivalaye', 'The names and places of the twelve lingas of light, from Somnath to Ghushmeshwar.', 'In the morning and evening, as a pilgrimage of the mind.']
        ] },
        { name: 'Festivals', ne: 'चाडपर्व', intro: 'Verses said at home during the festivals of Nepal. Wording differs a little between families.', mantras: [
            ['Dashain blessing for women', ['जयन्ती मङ्गला काली भद्रकाली कपालिनी ।', 'दुर्गा क्षमा शिवा धात्री स्वाहा स्वधा नमोऽस्तु ते ॥'], 'Jayanti mangala kali, bhadrakali kapalini, durga kshama shiva dhatri, svaha svadha namo ’stu te', 'I bow to the Goddess in all her names: the victorious, the kind, the dark one, the protector, the patient, the one who holds up the world.', 'While giving tika and jamara to women and girls in Dashain.'],
            ['Dashain blessing for men', ['आयुर्द्रोणसुते श्रियं दशरथे शत्रुक्षयं राघवे', 'ऐश्वर्यं नहुषे गतिश्च पवने मानं च दुर्योधने ।', 'शौर्यं शान्तनवे बलं हलधरे सत्यं च कुन्तीसुते', 'विज्ञानं विदुरे भवतु भवतां कीर्तिश्च नारायणे ॥'], 'Ayur drona-sute shriyam dasharathe, shatru-kshayam raghave, aishvaryam nahushe gatish cha pavane, manam cha duryodhane, shauryam shantanave balam haladhare, satyam cha kunti-sute, vijnanam vidure bhavatu bhavatam, kirtish cha narayane', 'May you have the long life of Ashwatthama, the wealth of Dasharatha, the victory of Rama, the riches of Nahusha, the speed of the wind, the pride of Duryodhana, the courage of Bhishma, the strength of Balarama, the truth of Yudhishthira, the wisdom of Vidura and the fame of Narayana.', 'While giving tika and jamara to men and boys in Dashain.'],
            ['Raksha mantra', ['येन बद्धो बली राजा दानवेन्द्रो महाबलः ।', 'तेन त्वां प्रतिबध्नामि रक्षे मा चल मा चल ॥'], 'Yena baddho bali raja, danavendro maha-balah, tena tvam pratibadhnami, rakshe ma chala ma chala', 'With the thread that bound the mighty king Bali, I bind you. Protection, do not move, do not move.', 'While tying the doro on Janai Purnima and Raksha Bandhan.']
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
    var PLANETS = CATEGORIES.find(function (category) { return category.name === 'Nine planets'; });

    function card(mantra) {
        var node = el('article', 'mantra pictured'), art = window.MantraArt(mantra[0]), verse = el('p', 'verse', undefined, 'sa');
        mantra[1].forEach(function (line) { verse.append(el('span', line.slice(-1) === '॥' ? 'stanza' : '', line)); });
        if (art) node.append(art);
        node.append(el('h4', '', mantra[0]), verse, el('p', 'latin', mantra[2]), el('p', '', mantra[3]), el('p', 'when', mantra[4]));
        return node;
    }

    // ---- Word by word, for the mantras people repeat most ----

    var WORDS = {
        'Gayatri mantra': [['ॐ भूर्भुवः स्वः', 'Om, earth, air and heaven'], ['तत्', 'that'], ['सवितुः', 'of the Sun, the one who awakens'], ['वरेण्यं', 'most worthy'], ['भर्गः', 'light'], ['देवस्य', 'of the divine'], ['धीमहि', 'we meditate on'], ['धियः', 'minds'], ['यः', 'who'], ['नः', 'our'], ['प्रचोदयात्', 'may inspire']],
        'Maha Mrityunjaya mantra': [['त्र्यम्बकं', 'the three-eyed one'], ['यजामहे', 'we worship'], ['सुगन्धिं', 'fragrant'], ['पुष्टिवर्धनम्', 'who makes all life thrive'], ['उर्वारुकम् इव', 'like a ripe cucumber'], ['बन्धनात्', 'from its stem'], ['मृत्योः', 'from death'], ['मुक्षीय', 'may I be freed'], ['मा अमृतात्', 'not from immortality']],
        'Panchakshara, the five syllables': [['ॐ', 'Om'], ['नमः', 'I bow'], ['शिवाय', 'to Shiva, the kind one']],
        'Ganesh mantra': [['ॐ', 'Om'], ['गं', 'gam, the seed sound of Ganesh'], ['गणपतये', 'to the lord of all groups'], ['नमः', 'I bow']],
        'Vakratunda': [['वक्रतुण्ड', 'you with the curved trunk'], ['महाकाय', 'you with the great body'], ['सूर्यकोटिसमप्रभ', 'bright as ten million suns'], ['निर्विघ्नं', 'free of obstacles'], ['कुरु', 'make'], ['मे', 'my'], ['देव', 'O god'], ['सर्वकार्येषु', 'in all work'], ['सर्वदा', 'always']],
        'Saraswati mantra': [['ॐ', 'Om'], ['ऐं', 'aim, the seed sound of Saraswati'], ['सरस्वत्यै', 'to Saraswati'], ['नमः', 'I bow']],
        'Mahalakshmi mantra': [['ॐ', 'Om'], ['श्रीं', 'shrim, the seed sound of Lakshmi'], ['महालक्ष्म्यै', 'to great Lakshmi'], ['नमः', 'I bow']],
        'Durga mantra': [['ॐ', 'Om'], ['दुं', 'dum, the seed sound of Durga'], ['दुर्गायै', 'to Durga, who is hard to defeat'], ['नमः', 'I bow']],
        'Hanuman mantra': [['ॐ', 'Om'], ['हं', 'ham, the seed sound of Hanuman'], ['हनुमते', 'to Hanuman'], ['नमः', 'I bow']],
        'Vishnu': [['ॐ', 'Om'], ['नमो', 'I bow'], ['नारायणाय', 'to Narayana, in whom all beings rest']],
        'Krishna': [['ॐ', 'Om'], ['नमो', 'I bow'], ['भगवते', 'to the Lord'], ['वासुदेवाय', 'to Vasudeva, Krishna']],
        'From darkness to light': [['असतः', 'from what is not real'], ['मा', 'me'], ['सत्', 'to what is real'], ['गमय', 'lead'], ['तमसः', 'from darkness'], ['ज्योतिः', 'to light'], ['मृत्योः', 'from death'], ['अमृतं', 'to immortality']],
        'Peace for everyone': [['सर्वे', 'all'], ['भवन्तु', 'may they be'], ['सुखिनः', 'happy'], ['सन्तु', 'may they be'], ['निरामयाः', 'free of illness'], ['भद्राणि', 'good things'], ['पश्यन्तु', 'may they see'], ['मा कश्चित्', 'may no one'], ['दुःखभाक् भवेत्', 'have a share of sorrow']],
        'Raksha mantra': [['येन', 'by which'], ['बद्धः', 'was bound'], ['बली राजा', 'king Bali'], ['दानवेन्द्रः', 'lord of the Danavas'], ['महाबलः', 'of great strength'], ['तेन', 'with that'], ['त्वां', 'you'], ['प्रतिबध्नामि', 'I bind'], ['रक्षे', 'O protection'], ['मा चल', 'do not move']]
    };

    // ---- Finding a mantra ----

    var ALL = [];
    CATEGORIES.forEach(function (c) { c.mantras.forEach(function (m) { if (typeof m !== 'string' && ALL.indexOf(m) < 0) ALL.push(m); }); });
    function named(title) { return ALL.find(function (m) { return m[0] === title; }); }

    // What people look for, with the mantras that tradition gives for it
    var NEEDS = [
        ['A calm mind', ['Vishnu', 'Peace in all things', 'Mani mantra', 'Nirvana Shatkam']], ['Courage and fear', ['Hanuman mantra', 'Durga mantra', 'Maha Mrityunjaya mantra', 'Rudra mantra']], ['Study and exams', ['Saraswati mantra', 'Saraswati vandana', 'Before studying', 'Dakshinamurti']],
        ['Starting something new', ['Ganesh mantra', 'Vakratunda', 'Ganesh Gayatri', 'Sarva mangala']], ['Work and money', ['Mahalakshmi mantra', 'Lakshmi Gayatri', 'Kubera mantra', 'Ganesh mantra']], ['Illness, alongside a doctor’s care', ['Maha Mrityunjaya mantra', 'Peace for everyone', 'Panchakshara, the five syllables']],
        ['Better sleep', ['Before sleep', 'Asking forgiveness', 'Vishnu']], ['Travel', ['Vakratunda', 'Hanuman prayer', 'Hanuman mantra']], ['Grief and loss', ['From darkness to light', 'Maha Mrityunjaya mantra', 'Three refuges', 'Peace in all things']],
        ['Anger and hurt', ['Asking forgiveness', 'Mani mantra', 'Ram mantra']], ['Marriage and family', ['Ardhanarishvara Stotra', 'Sarva mangala', 'Salutation to Umapati', 'Krishna and Govinda']], ['Gratitude', ['Before eating', 'Fullness', 'Honouring the teacher']]
    ];

    // Sunday to Saturday. The verse of the day's graha is added to these.
    var WEEKDAY = [['Gayatri mantra', 'Water for the Sun'], ['Panchakshara, the five syllables', 'Pashupati mantra'], ['Ganesh mantra', 'Hanuman mantra'], ['Krishna', 'Ganesh Gayatri'], ['Honouring the teacher', 'Shantakaram'], ['Mahalakshmi mantra', 'Durga mantra'], ['Hanuman prayer', 'Maha Mrityunjaya mantra']];

    /** Mantras for the tithi at sunrise, and for pradosh when Trayodashi falls at sunset. */
    function forTithi(day) {
        var i = day.tithi.index, n = i % 15;
        if (n === 3) return ['Chaturthi is the day of Ganesh', ['Vakratunda', 'Ganesh Gayatri']];
        if (i === 7) return ['Shukla Ashtami is the day of the Goddess', ['Ya Devi', 'Sarva mangala']];
        if (n === 10) return ['Ekadashi is the day of Vishnu', ['Vishnu', 'Shantakaram']];
        if (i === 28) return ['Krishna Chaturdashi is the monthly Shivaratri', ['Panchakshara, the five syllables', 'Lingashtakam']];
        if (i === 14) return ['Purnima is the day of Satyanarayan', ['Shantakaram', 'Krishna']];
        if (i === 29) return ['Aunsi is a day to remember ancestors', ['Peace for everyone', 'From darkness to light']];
        if (C.tithiAt(day.sunset).index % 15 === 12) return ['This evening is pradosh, the hour of Shiva', ['Rudra Gayatri', 'Shiva Tandava Stotra']];
        return null;
    }

    /** The category "For today". It changes with the weekday, the tithi and the birth details that were entered. */
    function today() {
        var ad = C.todayAD(), w = new Date(Date.UTC(ad.year, ad.month - 1, ad.day)).getUTCDay(), day = C.panchanga(ad), special = forTithi(day), list = [], used = [];
        function group(title, mantras) { var fresh = mantras.filter(function (m) { return used.indexOf(m) < 0; }); if (fresh.length) { list.push(title); fresh.forEach(function (m) { used.push(m); list.push(m); }); } }
        if (special) group(special[0], special[1].map(named));
        group('For ' + C.WEEKDAYS[w], WEEKDAY[w].map(named).concat([PLANETS.mantras[w]])); // the planets are listed from Sun to Saturn, like the days
        var birth = window.KundaliUI.readBirth('birth'), k = !birth.problem && birth.minutes !== null && birth.place ? window.Kundali.compute(birth.ad, birth.minutes, birth.place) : null;
        if (k) group('From your kundali, for your lagna lord and present mahadasha', window.KundaliDeep.read(k, Date.now(), C.RASHI).upaya.slice(0, 2).map(function (u) { return PLANETS.mantras[u.graha]; }));
        return { intro: 'Today is ' + C.WEEKDAYS[w] + ' ' + C.WEEKDAYS_NE[w] + ', ' + day.tithi.paksha + ' ' + day.tithi.name + ' ' + day.tithi.pakshaNe + ' ' + day.tithi.nameNe + '.' + (k ? '' : ' Enter birth details under Rashi and Kundali to see mantras for your chart here too.'), mantras: list };
    }

    // ---- What is remembered in this browser ----

    function load(key, empty) { try { return JSON.parse(localStorage.getItem(key)) || empty; } catch (error) { return empty; } }
    function store(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (error) { /* private window: kept until the page closes */ } }
    var saved = load('mantra-saved', []), counts = load('mantra-japa', {});
    function dayKey() { var d = C.todayAD(); return d.year + '-' + d.month + '-' + d.day; }
    function tally(title) { var c = counts[title] || { all: 0, day: '', today: 0 }; return { all: c.all, day: dayKey(), today: c.day === dayKey() ? c.today : 0 }; }

    // ---- Hearing it. Only voices on the device are used, so nothing is sent anywhere. ----

    var speech = window.speechSynthesis, voice = null, speaking = null;
    function findVoice() {
        var local = speech.getVoices().filter(function (v) { return v.localService; });
        voice = ['sa', 'ne', 'hi'].map(function (code) { return local.find(function (v) { return v.lang.toLowerCase().indexOf(code) === 0; }); }).find(Boolean) || null;
        document.querySelectorAll('.mantra-hear').forEach(function (b) { b.hidden = !voice; });
    }
    function quiet() { if (speaking) { speaking.textContent = 'Hear it'; speaking = null; } if (speech) speech.cancel(); }
    function hear(mantra, button) {
        var was = speaking === button;
        quiet();
        if (was) return;
        var words = new SpeechSynthesisUtterance(spoken(mantra).join(' ').replace(/[।॥]/g, ', '));
        words.voice = voice; words.lang = voice.lang; words.rate = .7;
        words.onend = words.onerror = function () { if (speaking === button) { speaking = null; button.textContent = 'Hear it'; } };
        speaking = button; button.textContent = 'Stop';
        speech.speak(words);
    }

    /** The lines to repeat: the short form for a graha, otherwise the mantra itself. */
    function spoken(mantra) { var short = /Short form: (.+)$/.exec(mantra[4]); return short ? [short[1]] : mantra[1]; }

    // ---- Cards with tools ----

    function tool(text, label, action) { var b = el('button', 'plain', text); b.type = 'button'; b.setAttribute('aria-label', label); b.addEventListener('click', function () { action(b); }); return b; }

    function fullCard(mantra) {
        var node = card(mantra), row = el('div', 'mantra-tools'), title = mantra[0], words = WORDS[title], done = tally(title);
        if (words) {
            var more = el('details'), list = el('dl', 'mantra-words');
            words.forEach(function (w) { var line = el('div'); line.append(el('dt', '', w[0], 'sa'), el('dd', '', w[1])); list.append(line); });
            more.append(el('summary', '', 'Word by word'), list);
            node.append(more);
        }
        var listen = tool('Hear it', 'Hear ' + title + ' in a computer voice', function (b) { hear(mantra, b); });
        listen.classList.add('mantra-hear'); listen.hidden = !voice;
        var keep = tool('', '', function () {
            var at = saved.indexOf(title);
            if (at < 0) saved.push(title); else saved.splice(at, 1);
            store('mantra-saved', saved); mark(); tabs();
        });
        function mark() { var on = saved.indexOf(title) >= 0; keep.textContent = on ? '★ Saved' : '☆ Save'; keep.setAttribute('aria-label', (on ? 'Remove from saved: ' : 'Save ') + title); keep.setAttribute('aria-pressed', String(on)); }
        mark();
        row.append(tool('Chant', 'Count repetitions of ' + title, function () { openJapa(mantra); }), listen, keep);
        node.append(row);
        if (done.all) node.append(el('p', 'when', 'You have chanted this ' + done.all + ' times' + (done.today ? ', ' + done.today + ' today' : '') + '.'));
        return node;
    }

    // ---- Counting, as on a mala ----

    var dialog = $('japa'), now = null, count = 0, lock = null;

    function goal() { return Number($('japa-goal').value); }
    function drawCount() {
        var g = goal(), rounds = Math.floor(count / g), here = count % g, full = count > 0 && here === 0, c = tally(now[0]);
        $('japa-count').textContent = full ? g : here;
        $('japa-of').textContent = 'of ' + g;
        $('japa-ring').style.strokeDashoffset = 1 - (full ? 1 : here / g);
        $('japa-total').textContent = (rounds ? rounds + (rounds === 1 ? ' round' : ' rounds') + ' finished. ' : '') + 'Today ' + c.today + ', in all ' + c.all + '.';
        $('japa-undo').disabled = !count;
    }
    function change(by) {
        var c = tally(now[0]);
        if (count + by < 0) return;
        count += by; c.today = Math.max(0, c.today + by); c.all = Math.max(0, c.all + by);
        counts[now[0]] = c; store('mantra-japa', counts);
        var finished = by > 0 && count % goal() === 0;
        $('japa-done').textContent = finished ? 'Round complete. Sit quietly for a moment, or go on.' : '';
        if (navigator.vibrate && by > 0) navigator.vibrate(finished ? [120, 80, 120] : 15);
        drawCount();
    }
    async function awake() { try { if (navigator.wakeLock && document.visibilityState === 'visible') lock = await navigator.wakeLock.request('screen'); if (lock && !dialog.open) { lock.release(); lock = null; } } catch (error) { /* the screen may dim, and counting still works */ } }

    function openJapa(mantra) {
        now = mantra; count = 0;
        quiet();
        $('japa-title').textContent = mantra[0];
        $('japa-verse').replaceChildren.apply($('japa-verse'), spoken(mantra).map(function (line) { return el('span', '', line); }));
        $('japa-done').textContent = '';
        $('japa-goal').value = mantra[1].length > 4 ? '11' : '108';
        drawCount();
        dialog.showModal();
        $('japa-tap').focus();
        awake();
    }
    $('japa-tap').addEventListener('click', function () { change(1); });
    $('japa-undo').addEventListener('click', function () { change(-1); if (!count) $('japa-tap').focus(); });
    $('japa-goal').addEventListener('change', function () { count = 0; $('japa-done').textContent = ''; drawCount(); });
    $('japa-close').addEventListener('click', function () { dialog.close(); });
    dialog.addEventListener('close', function () { if (lock) { lock.release(); lock = null; } refresh(); });
    document.addEventListener('visibilitychange', function () { if (dialog.open) awake(); });

    // ---- The list ----

    var view = 'today';

    function fillList(intro, mantras) {
        quiet();
        $('mantra-intro').textContent = intro;
        $('mantra-list').replaceChildren.apply($('mantra-list'), mantras.map(function (m) { return typeof m === 'string' ? el('h3', '', m) : fullCard(m); }));
    }
    function plain(text) { return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[-’'.,]/g, ''); }

    /** Draws the chosen view: 'today', 'saved', 'find', or the number of a category. */
    function refresh() {
        var text = plain($('mantra-search').value.trim()), need = NEEDS[$('mantra-need').value];
        Array.from($('mantra-categories').children).forEach(function (button) { button.setAttribute('aria-pressed', String(button.dataset.view === String(view))); });
        if (view === 'find') {
            var found = text ? ALL.filter(function (m) { return plain([m[0], m[1].join(' '), m[2], m[3], m[4]].join(' ')).indexOf(text) >= 0; }) : need[1].map(named);
            fillList(text ? (found.length ? found.length + (found.length === 1 ? ' mantra' : ' mantras') + ' found.' : 'No mantra found. Try a name such as Shiva or a word such as peace.') : need[0] + '. Choose one and stay with it for some days, as steady practice matters more than variety.', found);
        } else if (view === 'saved') fillList(saved.length ? 'The mantras you saved in this browser.' : 'Nothing saved yet.', saved.map(named).filter(Boolean));
        else { var c = view === 'today' ? today() : CATEGORIES[view]; fillList(c.intro, c.mantras); }
    }
    function choose(next) { view = next; $('mantra-search').value = ''; $('mantra-need').value = ''; refresh(); }

    var ICONS = { today: 'sun', saved: 'star', Daily: 'laxmi', 'Peace and healing': 'vishnu', 'New beginnings': 'new-year', Learning: 'saraswati', Prosperity: 'money', Protection: 'ram', Devotion: 'flute', 'Lord Shiva': 'rudri', Festivals: 'tika', 'Nine planets': 'tab-universe' };

    function tabs() {
        var make = function (key, name, ne) {
            var button = el('button', 'plain', name + ' ');
            button.type = 'button'; button.dataset.view = key;
            button.setAttribute('aria-pressed', String(String(key) === String(view)));
            button.append(el('span', '', ne, 'ne'));
            var icon = window.PatroArt.small(ICONS[key] || ICONS[name]);
            if (icon) button.prepend(icon);
            button.addEventListener('click', function () { choose(key); });
            return button;
        };
        $('mantra-categories').replaceChildren.apply($('mantra-categories'), [make('today', 'For today', 'आज')].concat(saved.length || view === 'saved' ? [make('saved', 'Saved', 'मनपर्ने')] : [], CATEGORIES.map(function (c, i) { return make(i, c.name, c.ne); })));
    }

    $('mantra-search').addEventListener('input', function () { $('mantra-need').value = ''; view = $('mantra-search').value.trim() ? 'find' : 'today'; refresh(); });
    $('mantra-need').append(new Option('Choose', ''));
    NEEDS.forEach(function (n, i) { $('mantra-need').append(new Option(n[0], i)); });
    $('mantra-need').addEventListener('change', function () { $('mantra-search').value = ''; view = $('mantra-need').value ? 'find' : 'today'; refresh(); });
    window.addEventListener('hashchange', function () { if (location.hash === '#mantra' && view === 'today') refresh(); else quiet(); }); // birth details may have been added
    if (speech) { findVoice(); speech.addEventListener('voiceschanged', findVoice); }
    tabs(); refresh();

    // The kundali reading shows the mantra of a graha, Sun to Ketu.
    window.Mantras = { hear: function (lines, button) { hear(['', lines, '', '', ''], button); }, canHear: function () { return !!voice; }, quiet: quiet, full: fullCard, all: ALL, needs: NEEDS, words: WORDS, weekdays: WEEKDAY, forTithi: forTithi, card: card, planet: function (i) { return PLANETS.mantras[i]; } };
})();
