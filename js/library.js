/* Reading: guides to the great Hindu texts, chapter by chapter, with the full Bhagavad Gita (js/gita.js, English in js/gita-en.js) and Ramayana (js/ramayana). Progress, saved verses and notes stay in this browser. */
(function () {
    'use strict';

    var UI = window.PatroUI, el = UI.el;
    var $ = function (id) { return document.getElementById(id); };
    var PLACE = 'reading-place', DONE = 'reading-done', SAVED = 'reading-saved', LOOK = 'reading-look', X = window.LIBRARY_EXTRAS;

    // Chapters: [title, Nepali title, paragraphs, verses]. A verse is [source, lines, meaning], or in the Gita [verse number, meaning].
    var BOOKS = [
        { id: 'gita', name: 'Bhagavad Gita', ne: 'भगवद्गीता', unit: 'Chapter',
            about: 'On the morning of a great war, Arjuna loses heart and Krishna answers him. Their talk, 18 chapters inside the Mahabharata, is about duty, fear, love and how to live. Each chapter here has a short guide, key verses with meaning and the full Sanskrit text.',
            chapters: [
                ['Arjuna’s despair', 'अर्जुनविषादयोग', ['Two armies stand ready at Kurukshetra. Arjuna asks Krishna to drive his chariot between them, and there he sees teachers, cousins, uncles and friends on both sides. His hands shake, his bow slips and he says he would rather beg than win a kingdom this way.', 'The Gita begins with a breakdown, not with wisdom. That is its kindness: it speaks to people at the moment they do not know what to do.'], [[1, 'Dhritarashtra asks: gathered on the holy field of Kurukshetra, eager to fight, what did my sons and the sons of Pandu do?'], [47, 'Having said this, Arjuna put down his bow and arrows and sat in the chariot, his mind overcome with grief.']]],
                ['The way of knowledge', 'साङ्ख्ययोग', ['Krishna begins to teach. The body is born and dies, but the self within is never born and never dies. Grief is natural, but it should not decide what is right.', 'Then comes the heart of the Gita: do your work fully and let go of the result. Arjuna asks what a steady person looks like, and Krishna describes someone who is not thrown by pleasure or pain.'], [[20, 'The self is never born and never dies. It is not killed when the body is killed.'], [47, 'You have a right to your work, but never to its fruits. Do not act for reward, and do not cling to doing nothing.']]],
                ['The way of action', 'कर्मयोग', ['If understanding is so great, asks Arjuna, why act at all? Krishna replies that no one can stay without acting, even for a moment. The question is only how we act.', 'Work done as an offering, for the good of all, does not bind us. Desire and anger are named as the real enemies, because they cover wisdom as smoke covers fire.'], [[21, 'Whatever a great person does, others follow. The example they set becomes the standard for the world.'], [35, 'Better your own duty done imperfectly than another’s done well.']]],
                ['Knowledge and offering', 'ज्ञानकर्मसंन्यासयोग', ['Krishna says he has taught this before, in ages long past, and that he returns whenever goodness declines. He explains that action, inaction and wrong action are hard to tell apart.', 'Many things can be an offering: wealth, discipline, study, even the breath. The highest is knowledge, which burns away confusion as fire turns wood to ash.'], [[7, 'Whenever dharma declines and wrong rises, I bring myself into being.'], [38, 'Nothing in this world purifies like knowledge.']]],
                ['Letting go while acting', 'कर्मसंन्यासयोग', ['Should one leave the world or work in it? Both lead to the same place, says Krishna, but working without attachment is easier for most people.', 'Such a person lives like a lotus leaf, in the water but not wet by it. They see the same spirit in a scholar, a cow, an elephant and a dog.'], [[10, 'One who acts without attachment, offering all work to the divine, is untouched by wrong, as a lotus leaf is untouched by water.'], [18, 'The wise see with an equal eye a learned person, a cow, an elephant, a dog and an outcast.']]],
                ['The way of meditation', 'ध्यानयोग', ['This is a practical chapter. Sit in a clean, quiet place, keep the body steady, eat and sleep in moderation, and bring the mind back each time it wanders.', 'Arjuna complains that the mind is as hard to hold as the wind. Krishna agrees, and says practice and detachment can do it. No honest effort is ever lost, even if it is not finished in one life.'], [[5, 'Lift yourself by yourself. You are your own friend, and you can be your own enemy.'], [35, 'The mind is restless and hard to control, but practice and detachment can hold it.']]],
                ['Knowing the divine', 'ज्ञानविज्ञानयोग', ['Krishna now speaks about himself. Earth, water, fire, air, space, mind and intellect are his outer nature, and life itself is his higher nature.', 'Everything rests on him like pearls on a thread. People turn to him in trouble, in curiosity, in need or in wisdom, and all of them are welcome.'], [[7, 'Nothing is higher than me. Everything is strung on me like pearls on a thread.'], [8, 'I am the taste in water, the light of the Sun and Moon, the Om in the Vedas.']]],
                ['The imperishable', 'अक्षरब्रह्मयोग', ['Arjuna asks what happens at the time of death. Krishna answers that we go toward what fills our mind, so the way to prepare is to remember the divine every day, while doing our work.', 'Worlds arise and dissolve like day and night, but beyond them is something that does not end.'], [[5, 'Whoever leaves the body remembering me comes to me. There is no doubt of this.'], [7, 'So remember me at all times, and fight. In Arjuna’s case, that is his duty.']]],
                ['The royal secret', 'राजविद्याराजगुह्ययोग', ['Krishna shares what he calls the king of secrets, and it is simple. The divine is everywhere, and love is enough to reach it.', 'A leaf, a flower, a fruit or some water offered with devotion is accepted. No one is shut out by birth or by past mistakes.'], [[22, 'Those who think of me with undivided love, I carry what they lack and protect what they have.'], [26, 'A leaf, a flower, a fruit or water, offered with love, I accept.']]],
                ['Divine glories', 'विभूतियोग', ['Arjuna wants to know where to look for the divine. Krishna gives examples: among mountains the Himalaya, among trees the peepal, among rivers the Ganga, among months Margashirsha.', 'The point is not the list. Wherever something shines with beauty, strength or goodness, it is a spark of the same light.'], [[20, 'I am the self seated in the heart of all beings. I am their beginning, middle and end.'], [41, 'Whatever is glorious, beautiful or mighty, know that it comes from a spark of my splendour.']]],
                ['The universal form', 'विश्वरूपदर्शनयोग', ['Arjuna asks to see Krishna’s true form and is given divine sight. He sees all worlds, all gods and all time in one blazing body, and warriors rushing into its mouths like moths into flame.', 'He is filled with wonder and terror, and begs to see his friend’s gentle face again. Krishna returns to his human form and says that only love can truly see him.'], [[12, 'If a thousand suns rose in the sky at once, that might resemble the splendour of that great being.'], [32, 'I am time, the destroyer of worlds. Even without you, the warriors facing you will not remain.']]],
                ['The way of love', 'भक्तियोग', ['This short chapter is one of the most loved. Is it better to worship a form or the formless? Both reach the goal, says Krishna, but the path of love is easier for people with bodies and hearts.', 'He offers steps for everyone: fix your mind on me, or practise, or work for me, or simply let go of results. Then he describes the person he holds dear.'], [[13, 'One who hates no being, who is friendly and kind, free of “mine” and ego, equal in pain and joy, and forgiving, is dear to me.'], [15, 'One who does not disturb the world, and is not disturbed by it, is dear to me.']]],
                ['The field and its knower', 'क्षेत्रक्षेत्रज्ञविभागयोग', ['The body is a field, and there is someone within who knows it. Confusing the two is the root of suffering.', 'Krishna lists what real knowledge looks like, and it is all character: humility, honesty, patience, cleanliness and steadiness. Knowing is a way of living.'], [[28, 'One who sees the same Lord in every being, undying among the dying, truly sees.'], [34, 'As one Sun lights the whole world, the knower of the field lights the whole field.']]],
                ['The three qualities', 'गुणत्रयविभागयोग', ['Nature works through three qualities: sattva, which is clear and calm; rajas, which is restless and driven; and tamas, which is heavy and dull. All of us are a changing mix of them.', 'Even goodness can bind us through pride in being good. One who watches the three come and go without being pulled becomes free.'], [[5, 'Sattva, rajas and tamas, born of nature, bind the undying self to the body.'], [26, 'One who serves me with unwavering love rises beyond the qualities.']]],
                ['The supreme person', 'पुरुषोत्तमयोग', ['Life is pictured as an upside-down peepal tree with roots above and branches below. We are lost among its leaves until we cut attachment and look for the root.', 'The divine lives in every heart, as memory, knowledge and the fire that digests our food. Many families recite this chapter before meals.'], [[14, 'Living in the body as the fire of digestion, joined with the breaths, I digest the food.'], [15, 'I am seated in the hearts of all. From me come memory and knowledge.']]],
                ['Two kinds of nature', 'दैवासुरसम्पद्विभागयोग', ['Krishna describes two tendencies. One is fearless, truthful, gentle and generous. The other is proud, harsh and never satisfied, always counting what it has won.', 'Both live close to us. He names three gates that lead downward: desire, anger and greed.'], [[21, 'Three gates lead to ruin: desire, anger and greed. So give up all three.'], [24, 'Let scripture be your guide in deciding what should and should not be done.']]],
                ['Three kinds of faith', 'श्रद्धात्रयविभागयोग', ['We become what we have faith in. Krishna shows how the three qualities colour everything we do, including what we eat, how we worship and how we give.', 'A true gift is given at the right time and place, to a worthy person, expecting nothing. Kind and truthful speech is a form of prayer too.'], [[15, 'Words that cause no pain, that are true, pleasant and helpful: this is discipline of speech.'], [20, 'A gift given because it is right, to one who cannot repay, at the proper time and place, is pure.']]],
                ['Freedom', 'मोक्षसंन्यासयोग', ['The last chapter gathers everything. Do not abandon your duty, only your grip on its results. Your own work, done with care, is itself worship.', 'Then Krishna does something remarkable: he tells Arjuna to think it over and do as he wishes. Arjuna’s confusion is gone, and he stands up. The Gita ends with a man ready to act.'], [[63, 'I have taught you the deepest wisdom. Reflect on it fully, then do as you choose.'], [66, 'Leave all other supports and take refuge in me alone. I will free you from all wrongs. Do not grieve.'], [78, 'Where there is Krishna, lord of yoga, and Arjuna with his bow, there will be fortune, victory, well-being and justice.']]]
            ] },
        { id: 'ramayana', name: 'Ramayana', ne: 'रामायण', unit: 'Book',
            about: 'Valmiki’s poem of about 24,000 verses in seven books, called kandas. It follows Rama, Sita, Lakshmana and Hanuman through exile, loss and return. In Nepal it is best loved in the verse of Bhanubhakta Acharya, whose Nepali Ramayana is still sung in many homes. Each book here has a short guide and the full text, in Sanskrit and, for books 1 to 6, in English verse.',
            chapters: [
                ['Bala Kanda, the early years', 'बालकाण्ड', ['King Dasharatha of Ayodhya has no heir. After a great sacrifice, four sons are born: Rama, Bharata, Lakshmana and Shatrughna. While still young, Rama and Lakshmana go with the sage Vishwamitra to protect his rites from demons.', 'He leads them to Mithila, where King Janaka will marry his daughter Sita only to a man who can string the bow of Shiva. Rama lifts it, bends it and breaks it. Rama and Sita are married, and Janakpur in Nepal still celebrates that day each year as Bibaha Panchami.', 'To remember: strength is worth having when it protects others.'], [['Valmiki’s first verse', ['मा निषाद प्रतिष्ठां त्वमगमः शाश्वतीः समाः ।', 'यत्क्रौञ्चमिथुनादेकमवधीः काममोहितम् ॥'], 'O hunter, may you find no rest for endless years, for you killed one of a pair of cranes lost in love. Valmiki’s sorrow for a bird became the first verse of the poem.']]],
                ['Ayodhya Kanda, the exile', 'अयोध्याकाण्ड', ['Rama is about to be crowned. The night before, Queen Kaikeyi, stirred by her maid Manthara, claims two old promises from the king: the throne for her son Bharata, and fourteen years in the forest for Rama.', 'Rama accepts without anger so that his father’s word stays true. Sita and Lakshmana refuse to be left behind. Dasharatha dies of grief. Bharata, horrified, begs Rama to return, and when he will not, places Rama’s sandals on the throne and rules only in his name.', 'To remember: this book has no simple villain, only people choosing between love, promise and ambition.'], []],
                ['Aranya Kanda, the forest', 'अरण्यकाण्ड', ['The three live simply among sages. The demoness Shurpanakha desires Rama and attacks Sita, and Lakshmana cuts off her nose. Her brother Ravana, the ten-headed king of Lanka, plans revenge.', 'His uncle Maricha takes the shape of a golden deer. Sita longs for it, Rama follows it, and Lakshmana is drawn away by a false cry. Ravana comes dressed as a holy man and carries Sita off. The old vulture Jatayu fights him and dies telling Rama the truth.', 'To remember: Jatayu lost the fight and is honoured forever for trying.'], []],
                ['Kishkindha Kanda, the friends', 'किष्किन्धाकाण्ड', ['Searching for Sita, Rama meets Hanuman, whose wise and gentle speech wins him at once. Hanuman brings him to Sugriva, an exiled monkey king who has lost his wife and throne to his brother Vali.', 'They promise to help each other. Rama kills Vali from hiding, an act the poem itself lets Vali question. After the rains, search parties go out in every direction. At the southern shore, Jambavan reminds Hanuman of the strength he has forgotten.', 'To remember: sometimes a friend has to tell us what we are capable of.'], []],
                ['Sundara Kanda, the beautiful book', 'सुन्दरकाण्ड', ['Hanuman leaps across the ocean to Lanka. He searches palace after palace and finds Sita under an ashoka tree, thin, guarded and unbroken. He gives her Rama’s ring, and she gives him her jewel and her trust.', 'He lets himself be captured so that he can warn Ravana. When they set his tail alight, he burns the city and returns with the words Rama is waiting for: I have seen Sita.', 'Many people read this book alone, in difficult times. To remember: courage, intelligence and humility can live in one person.'], []],
                ['Yuddha Kanda, the war', 'युद्धकाण्ड', ['The army builds a bridge of stones across the sea. Ravana’s brother Vibhishana, who advised him to return Sita, is thrown out and joins Rama. The battle is long. Lakshmana falls, and Hanuman carries a whole mountain of herbs to save him.', 'Rama kills Ravana and asks that he be given proper funeral rites, because enmity ends with death. Sita passes through fire to answer doubt. They fly home to Ayodhya, and Rama is crowned.', 'To remember: even in victory, Rama honours his enemy.'], [['Found in some editions', ['जननी जन्मभूमिश्च स्वर्गादपि गरीयसी ॥'], 'Mother and motherland are greater than heaven. This line is the national motto of Nepal.']]],
                ['Uttara Kanda, what came after', 'उत्तरकाण्ड', ['Rama rules well, but gossip about Sita’s time in Lanka spreads. He sends her away, though she is expecting. She lives in Valmiki’s ashram and gives birth to twins, Lava and Kusha, who learn the Ramayana and one day sing it before their own father.', 'Asked to prove herself again, Sita calls on her mother, the Earth, who opens and takes her home. Rama is left with his kingdom and his grief.', 'Many scholars think this book was added later, and readers have argued with it for centuries. To remember: a great story can also ask us hard questions.'], []]
            ] },
        { id: 'mahabharata', name: 'Mahabharata', ne: 'महाभारत', unit: 'Book',
            about: 'The longest of the great epics, traditionally composed by Vyasa and said to have been written down by Ganesh. Its 18 books, called parvas, tell of two sets of cousins, the five Pandavas and the hundred Kauravas, and of a war that nobody truly wins.',
            chapters: [
                ['Adi Parva, the beginning', 'आदिपर्व', ['The family line is set out, with its vows, curses and unusual births. The Pandavas and Kauravas grow up together under the teacher Drona, and jealousy grows with them. The Kauravas try to burn the Pandavas alive in a house of lac. They escape, and Arjuna wins Draupadi, who marries all five brothers.'], []],
                ['Sabha Parva, the hall', 'सभापर्व', ['Yudhishthira rules from a dazzling hall that makes Duryodhana burn with envy. He is invited to a game of dice and loses everything: his wealth, his brothers, himself and Draupadi. She is dragged into the court and asks a question no elder can answer. The Pandavas are sent into exile.'], []],
                ['Vana Parva, the forest', 'वनपर्व', ['Twelve years in the forest become an education. The brothers hear the stories of Nala and Damayanti, and of Savitri, who wins her husband back from Death. At a lake, a spirit questions Yudhishthira. What is the greatest wonder? That people die every day, and the rest believe they will live forever.'], []],
                ['Virata Parva, in disguise', 'विराटपर्व', ['The thirteenth year must be spent unrecognised. At King Virata’s court, Yudhishthira becomes a game companion, Bhima a cook, Arjuna a dance teacher, the twins keepers of horses and cattle, and Draupadi a maid. It is the lightest book, and the last quiet before the storm.'], []],
                ['Udyoga Parva, the last efforts', 'उद्योगपर्व', ['The Pandavas ask for their share, even for just five villages. Krishna himself goes as a messenger of peace. Duryodhana refuses to give land the size of a needle’s point. Arjuna chooses Krishna unarmed, and Duryodhana chooses Krishna’s army.'], []],
                ['Bhishma Parva, the grandfather', 'भीष्मपर्व', ['The war begins, and with it the Bhagavad Gita. For ten days old Bhishma leads the Kaurava army, loved by both sides. He falls at last on a bed of arrows and chooses to wait there for the right time to die.'], []],
                ['Drona Parva, the teacher', 'द्रोणपर्व', ['The rules of war begin to break. Young Abhimanyu, who knows how to enter the circular formation but not how to leave, is surrounded and killed. Drona is brought down by a half-truth from Yudhishthira, the man who never lied.'], []],
                ['Karna Parva, the generous one', 'कर्णपर्व', ['Karna, born to Kunti before her marriage and raised by a charioteer, now leads the Kauravas. He has learned that the Pandavas are his brothers and stays loyal to the friend who once stood by him. His wheel sinks into the earth, and Arjuna kills him.'], []],
                ['Shalya Parva, the last day', 'शल्यपर्व', ['Shalya leads for a single day. Duryodhana hides in a lake and is called out to face Bhima with the mace. Bhima strikes him on the thigh, against the rules, and the great war is over.'], []],
                ['Sauptika Parva, the night raid', 'सौप्तिकपर्व', ['Mad with grief for his father Drona, Ashwatthama enters the sleeping camp at night and kills the sons of Draupadi. It is the darkest book, and it shows what revenge becomes when nothing limits it.'], []],
                ['Stri Parva, the women', 'स्त्रीपर्व', ['The women walk through the battlefield looking for their husbands, sons and brothers. Gandhari, mother of a hundred dead sons, curses Krishna’s own clan to destroy itself. The poem stops to count the cost.'], []],
                ['Shanti Parva, peace', 'शान्तिपर्व', ['Yudhishthira wants to give up the throne he has won. From his bed of arrows, Bhishma teaches him about good government, duty in hard times and freedom of the spirit. It is the longest book of all.'], []],
                ['Anushasana Parva, instruction', 'अनुशासनपर्व', ['Bhishma’s teaching continues with giving, kindness and right conduct. The Vishnu Sahasranama, the thousand names of Vishnu, comes from here. When the Sun turns north, Bhishma lets go of life.'], [['A teaching repeated across the epic', ['अहिंसा परमो धर्मः ॥'], 'Not harming others is the highest dharma.']]],
                ['Ashvamedhika Parva, the horse', 'आश्वमेधिकपर्व', ['To heal the kingdom, Yudhishthira holds a horse sacrifice. A half-golden mongoose appears and says that this grand ceremony is worth less than a handful of flour once shared by a starving family.'], []],
                ['Ashramavasika Parva, the hermitage', 'आश्रमवासिकपर्व', ['Old Dhritarashtra, Gandhari and Kunti leave the palace for the forest. For one night Vyasa lets the living meet those who died in the war, and old anger is washed away. The elders later die in a forest fire.'], []],
                ['Mausala Parva, the clubs', 'मौसलपर्व', ['Gandhari’s curse comes true. Krishna’s clan destroys itself in a drunken fight, Krishna leaves the world, and the sea covers his city of Dwarka. Arjuna finds that his great bow no longer obeys him.'], []],
                ['Mahaprasthanika Parva, the great journey', 'महाप्रस्थानिकपर्व', ['The Pandavas give up everything and walk toward the Himalaya. One by one they fall, until only Yudhishthira and a dog remain. Offered heaven without the dog, he refuses. The dog is Dharma himself.'], []],
                ['Svargarohana Parva, heaven', 'स्वर्गारोहणपर्व', ['Yudhishthira finds his enemies in heaven and his family in hell, and chooses to stay with his family. It was a last test. All are united, and hatred is left behind with the body.'], []]
            ] },
        { id: 'vedas', name: 'Vedas', ne: 'वेद', unit: 'Veda',
            about: 'The oldest sacred texts of the Hindu tradition, passed on by memory for well over two thousand years with extraordinary care. They are called shruti, “what was heard”. Each of the four has hymns, ritual explanations, forest teachings and Upanishads.',
            chapters: [
                ['Rigveda, the hymns', 'ऋग्वेद', ['The oldest of the four, with 1,028 hymns in ten books. They praise Agni the fire, Indra the storm, Ushas the dawn, Surya the Sun and many others. The Gayatri mantra comes from its third book.', 'The Rigveda is also full of wonder. One hymn asks how creation began and ends by saying that perhaps even the highest god does not know. Its final hymn is a prayer for people to live and think together.'], [
                    ['Rigveda 1.1.1, the first verse', ['अग्निमीळे पुरोहितं यज्ञस्य देवमृत्विजम् ।', 'होतारं रत्नधातमम् ॥'], 'I praise Agni, the priest who stands in front, god of the sacrifice, giver of treasures.'],
                    ['Rigveda 1.89.1', ['आ नो भद्राः क्रतवो यन्तु विश्वतः'], 'Let good thoughts come to us from every side.'],
                    ['Rigveda 1.164.46', ['एकं सद्विप्रा बहुधा वदन्ति'], 'Truth is one. The wise speak of it in many ways.'],
                    ['Rigveda 10.191.2', ['सं गच्छध्वं सं वदध्वं सं वो मनांसि जानताम् ।'], 'Walk together, speak together, let your minds understand each other.']]],
                ['Yajurveda, the rituals', 'यजुर्वेद', ['The working book of the priest, with the words spoken while offerings are made. It has two main forms, the Krishna (black) and the Shukla (white). Most Brahmin families in Nepal follow the Shukla Yajurveda, in its Madhyandina branch.', 'The Shri Rudram, the great prayer to Shiva, belongs here. So does the Isha Upanishad, which closes the Shukla Yajurveda.'], [['Shukla Yajurveda 40.1', ['ईशा वास्यमिदं सर्वं यत्किञ्च जगत्यां जगत् ।', 'तेन त्यक्तेन भुञ्जीथा मा गृधः कस्य स्विद्धनम् ॥'], 'All that moves in this world is filled with the Lord. Enjoy it by letting go, and do not covet what belongs to anyone.']]],
                ['Samaveda, the songs', 'सामवेद', ['The Veda of melody. Nearly all of its words come from the Rigveda, set to be sung during ritual. It is often called a root of South Asian classical music.', 'In the Gita, Krishna says that among the Vedas he is the Samaveda. The Chandogya and Kena Upanishads belong to it.'], [['Samaveda, the first verse', ['अग्न आ याहि वीतये गृणानो हव्यदातये ।', 'नि होता सत्सि बर्हिषि ॥'], 'Come, Agni, to the feast, praised with song, to carry our offering. Take your seat on the sacred grass.']]],
                ['Atharvaveda, daily life', 'अथर्ववेद', ['The Veda closest to ordinary life. It has prayers for healing, marriage, safe homes, good harvests and peace in the family, along with deep reflections on time and breath. Ayurveda traces its roots here.', 'Its Hymn to the Earth is one of the oldest poems in praise of nature. Three famous Upanishads belong to it: Mundaka, Mandukya and Prashna.'], [['Atharvaveda 12.1.12', ['माता भूमिः पुत्रो अहं पृथिव्याः'], 'The Earth is my mother, and I am her child.']]]
            ] },
        { id: 'upanishads', name: 'Upanishads', ne: 'उपनिषद्', unit: 'Upanishad',
            about: 'The closing part of the Vedas, where ritual gives way to questions. Who am I? What survives death? Students sit near a teacher and ask. These are the eleven most often read, and most of them are short.',
            chapters: [
                ['Isha', 'ईश', ['Only 18 verses, and often placed first. It says the world is filled with the divine, so live fully in it, a hundred years if you can, without grabbing. Knowledge and action are both needed.'], [['Isha 6', ['यस्तु सर्वाणि भूतान्यात्मन्येवानुपश्यति ।', 'सर्वभूतेषु चात्मानं ततो न विजुगुप्सते ॥'], 'One who sees all beings in the self, and the self in all beings, turns away from no one.']]],
                ['Kena', 'केन', ['By whom is the mind sent to its objects? What makes the eye see? The answer is something that cannot itself be seen. In a playful story, the proud gods fail to burn or move a single blade of grass, and learn whose power they were using.'], [['Kena 1.6', ['यन्मनसा न मनुते येनाहुर्मनो मतम् ।', 'तदेव ब्रह्म त्वं विद्धि'], 'What the mind cannot think, but by which the mind thinks: know that as Brahman.']]],
                ['Katha', 'कठ', ['A boy named Nachiketa is sent to Death by his angry father. Death is not at home, and the boy waits three nights. Offered wealth, pleasure and long life, he wants only one thing: to know what happens after we die.', 'Death teaches him that the body is a chariot, the senses its horses, the mind the reins and the intellect the driver.'], [['Katha 1.3.14', ['उत्तिष्ठत जाग्रत प्राप्य वरान्निबोधत ।'], 'Arise, awake, find the great ones and learn.']]],
                ['Prashna', 'प्रश्न', ['Six students bring six questions to the sage Pippalada, who asks them to live with him for a year first. They ask where life comes from, what holds the body together, what breath is, who sleeps and dreams, and what Om means.'], []],
                ['Mundaka', 'मुण्डक', ['There are two kinds of knowledge. One is all we can study, and the other is that by which the undying is known. Two birds sit in one tree: one eats the fruit, the other only watches. India’s national motto comes from here.'], [['Mundaka 3.1.6', ['सत्यमेव जयते नानृतं'], 'Truth alone wins, not untruth.']]],
                ['Mandukya', 'माण्डूक्य', ['The shortest, with only 12 verses. It explains Om through four states: waking, dreaming, deep sleep and the silent awareness behind them all.'], [['Mandukya 2', ['अयमात्मा ब्रह्म'], 'This self is Brahman.']]],
                ['Taittiriya', 'तैत्तिरीय', ['A teacher’s farewell to graduating students: speak the truth, do your duty, never stop learning. It then describes a person in five layers, from food and breath to mind, understanding and joy.'], [['Taittiriya 1.11', ['मातृदेवो भव । पितृदेवो भव ।', 'आचार्यदेवो भव । अतिथिदेवो भव ।'], 'Treat your mother, your father, your teacher and your guest as divine.']]],
                ['Aitareya', 'ऐतरेय', ['In the beginning there was only the self, and it wished to create worlds. The text traces how life enters the body and concludes that awareness itself is what is ultimately real.'], [['Aitareya 3.3', ['प्रज्ञानं ब्रह्म'], 'Consciousness is Brahman.']]],
                ['Chandogya', 'छान्दोग्य', ['Uddalaka teaches his proud son Shvetaketu with everyday things. Salt dissolved in water cannot be seen, yet it is in every sip. A tiny seed holds a great tree. In the same way, the essence of everything is also you.', 'It also tells of Satyakama, who is accepted as a student because he honestly says he does not know who his father is.'], [['Chandogya 6.8.7', ['तत्त्वमसि श्वेतकेतो'], 'You are that, Shvetaketu.']]],
                ['Brihadaranyaka', 'बृहदारण्यक', ['The longest and among the oldest. Yajnavalkya debates in King Janaka’s court, where the scholar Gargi questions him fearlessly. When he divides his property, his wife Maitreyi asks whether wealth can make her immortal. He says no, and she asks for his knowledge instead.'], [['Brihadaranyaka 1.4.10', ['अहं ब्रह्मास्मि'], 'I am Brahman.'], ['Brihadaranyaka 1.3.28', ['असतो मा सद्गमय ।', 'तमसो मा ज्योतिर्गमय ।', 'मृत्योर्मामृतं गमय ॥'], 'Lead me from untruth to truth, from darkness to light, from death to immortality.']]],
                ['Shvetashvatara', 'श्वेताश्वतर', ['Where do we come from, and by what do we live? This Upanishad joins meditation with devotion and names the one Lord as Rudra. It is especially dear to followers of Shiva.'], [['Shvetashvatara 6.11', ['एको देवः सर्वभूतेषु गूढः', 'सर्वव्यापी सर्वभूतान्तरात्मा ।'], 'One God is hidden in all beings, all-pervading, the inner self of everyone.']]]
            ] },
        { id: 'puranas', name: 'Puranas and Swasthani', ne: 'पुराण र स्वस्थानी', unit: 'Text',
            about: 'The Puranas carry the stories of gods, kings and creation to everyone, not only to scholars. Tradition counts 18 great Puranas. Here are the ones most often heard in Nepal, together with the Swasthani, which families read aloud every winter.',
            chapters: [
                ['Swasthani Brata Katha', 'स्वस्थानी व्रतकथा', ['Read one chapter a night for a month, from the full moon of Poush to the full moon of Magh, in homes across Nepal. It has 31 chapters and is told by Kumar to the sage Agastya.', 'It opens with creation, the death of Sati and the marriage of Shiva and Parvati. Then comes the story of Goma, married as a child to an old man, who loses her husband and her home but keeps her faith. Her son Navaraj becomes a king after she observes the Swasthani vow, while Chandravati, who insults the prasad, suffers until she repents.', 'Readers today also discuss how it portrays women, and it can be read with both devotion and questions.'], []],
                ['Bhagavata Purana', 'भागवत पुराण', ['The best loved of the Puranas. King Parikshit has seven days to live and spends them listening to Shuka, which is why it is often recited as a seven-day Saptaha.', 'It has twelve books. The tenth tells of Krishna: the butter thief of Vrindavan, the lifter of Govardhan hill, the flute player and the friend of the poor Sudama. Here too are Dhruva, Prahlada and the ten avatars of Vishnu.'], []],
                ['Shiva Purana', 'शिव पुराण', ['Stories and worship of Shiva: the endless pillar of light, the marriage with Parvati, the births of Ganesh and Kumar, the drinking of the ocean’s poison and the twelve Jyotirlingas. It is often read in the month of Shrawan and around Shivaratri.'], []],
                ['Devi Mahatmya, the Chandi', 'देवीमाहात्म्य (चण्डी)', ['Part of the Markandeya Purana, with 700 verses in 13 chapters, and therefore also called Durga Saptashati. It is recited in Nepal during the nine nights of Dashain.', 'A king who has lost his kingdom and a merchant rejected by his family hear how the Goddess defeated Madhu and Kaitabha, the buffalo demon Mahishasura, and Shumbha and Nishumbha. She is strength itself, and she is also mother, sleep, hunger, memory and forgiveness.'], [['Devi Mahatmya, chapter 5', ['या देवी सर्वभूतेषु मातृरूपेण संस्थिता ।', 'नमस्तस्यै नमस्तस्यै नमस्तस्यै नमो नमः ॥'], 'To the goddess who lives in all beings as mother, I bow again and again.']]],
                ['Vishnu Purana', 'विष्णु पुराण', ['A compact and orderly Purana. It covers creation, the ages of the world, the royal lines and the life of Krishna. The churning of the ocean, from which Lakshmi and the nectar of immortality appear, is told here.'], []],
                ['Garuda Purana', 'गरुड पुराण', ['Vishnu answers the questions of his eagle, Garuda. One part, about death, the soul’s journey and funeral rites, is traditionally read in a house of mourning. The rest covers ethics, medicine, gems and worship.', 'Its vivid descriptions of punishment are meant to turn people toward a kinder life.'], []]
            ] }
    ];

    // Sargas and verses in each book of the Sanskrit Ramayana. The English has books 1 to 6.
    var SARGAS = [[77, 2265], [119, 4307], [75, 2447], [67, 2461], [68, 2810], [131, 5839], [111, 3463]];
    var SARGA_PLACE = 'reading-sarga';

    var book = BOOKS[0], chapter = 0, view = 'today';

    // ---- What is remembered in this browser ----

    function recall(key, empty) { try { return JSON.parse(localStorage.getItem(key)) || empty; } catch (error) { return empty; } }
    function keep(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (error) { /* kept until the page closes */ } }
    var done = recall(DONE, {}), saved = recall(SAVED, []), look = Object.assign({ sa: true, latin: true, en: true, size: 1 }, recall(LOOK, {}));
    if (!Array.isArray(saved)) saved = [];
    saved = saved.filter(function (s) { return s && Number.isInteger(s.c) && Number.isInteger(s.v) && s.c > 0 && s.c < 19 && s.v > 0; });

    // ---- Full texts are large, so each file is loaded only when someone opens it ----

    var loading = {};

    function load(file, done) {
        if (loading[file]) return loading[file].push(done);
        loading[file] = [done];
        var script = el('script');
        script.src = 'js/' + file + '.js';
        script.onload = script.onerror = function () {
            var queue = loading[file];
            delete loading[file];
            script.remove();
            queue.forEach(function (next) { next(); });
        };
        document.head.append(script);
    }

    function withGita(done) {
        var left = ['gita', 'gita-en'].filter(function (f) { return !window[f === 'gita' ? 'GITA' : 'GITA_EN']; }), wait = left.length;
        if (!wait) return done();
        left.forEach(function (f) { load(f, function () { if (!--wait) done(); }); });
    }

    // ---- Verses of the Gita, with tools ----

    function english(c, v) { return window.GITA_EN ? window.GITA_EN[c - 1][v - 1] : ''; }
    function own(c, v) { var key = BOOKS[0].chapters[c - 1][3].find(function (k) { return k[0] === v; }); return key ? key[1] : ''; }
    function findSaved(c, v) { return saved.findIndex(function (s) { return s.c === c && s.v === v; }); }
    function small(text, label, action) { var b = el('button', 'plain', text); b.type = 'button'; b.setAttribute('aria-label', label); b.addEventListener('click', function () { action(b); }); return b; }

    /** One verse: Sanskrit, reading, the plain meaning where there is one, and the full translation. */
    function gitaVerse(c, v, options) {
        options = options || {};
        var data = window.GITA[c - 1][v - 1], node = verse('Verse ' + c + '.' + v, data[0].split('\n'), '', data[1]), row = el('div', 'verse-tools'), name = 'verse ' + c + '.' + v, short = own(c, v), full = english(c, v);
        if (short && !options.plain) node.append(el('p', 'own', short));
        if (full) node.append(el('p', 'besant', full));
        var note = el('textarea'), at = findSaved(c, v);
        note.rows = 2; note.maxLength = 1000; note.placeholder = 'Your note'; note.setAttribute('aria-label', 'Your note on ' + name);
        note.value = at >= 0 && saved[at].note || ''; note.hidden = at < 0;
        note.addEventListener('input', function () { var i = findSaved(c, v); if (i >= 0) { saved[i].note = note.value; keep(SAVED, saved); } });
        var star = small('', '', function () {
            var i = findSaved(c, v);
            if (i >= 0 && saved[i].note && !window.confirm('Remove this verse and your note?')) return;
            if (i >= 0) saved.splice(i, 1); else saved.push({ c: c, v: v, note: '' });
            keep(SAVED, saved); note.value = ''; note.hidden = i >= 0; mark(); shelf();
        });
        function mark() { var on = findSaved(c, v) >= 0; star.textContent = on ? '★ Saved' : '☆ Save'; star.setAttribute('aria-pressed', String(on)); star.setAttribute('aria-label', (on ? 'Remove from saved: ' : 'Save ') + name); }
        mark();
        var listen = small('Hear it', 'Hear ' + name + ' in a computer voice', function (b) { window.Mantras.hear(data[0].split('\n'), b); });
        listen.classList.add('mantra-hear'); listen.hidden = !window.Mantras.canHear();
        row.append(star, listen, small('Share', 'Share ' + name, async function (b) {
            var text = 'Bhagavad Gita ' + c + '.' + v + '\n\n' + data[0] + '\n\n' + (short || full);
            try {
                if (navigator.share) { await navigator.share({ title: 'Bhagavad Gita ' + c + '.' + v, text: text }); return; }
                await navigator.clipboard.writeText(text); b.textContent = 'Copied';
            } catch (error) { if (error.name !== 'AbortError') b.textContent = 'Could not copy'; }
            setTimeout(function () { b.textContent = 'Share'; }, 2500);
        }));
        if (options.link) row.append(small('Open chapter ' + c, 'Open chapter ' + c + ' of the Gita', function () { choose(BOOKS[0]); open(c - 1); }));
        node.append(row, note);
        return node;
    }

    /** What is shown of each verse, and the size of the letters. */
    function applyLook() {
        ['sa', 'latin', 'en'].forEach(function (k) { $('page').classList.toggle('no-' + k, !look[k]); });
        $('page').style.setProperty('--read', look.size);
        $('read-smaller').disabled = look.size <= .85; $('read-larger').disabled = look.size >= 1.6;
    }
    function resize(by) { look.size = Math.round(Math.min(1.6, Math.max(.85, look.size + by)) * 100) / 100; keep(LOOK, look); applyLook(); }
    function lookBar() {
        var bar = el('div', 'look-bar');
        bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Show');
        [['sa', 'Sanskrit'], ['latin', 'Reading in English letters'], ['en', 'English translation']].forEach(function (x) {
            var label = el('label'), box = el('input');
            box.type = 'checkbox'; box.checked = look[x[0]];
            box.addEventListener('change', function () {
                look[x[0]] = box.checked;
                if (!look.sa && !look.latin && !look.en) { look[x[0]] = box.checked = true; return; } // something has to stay
                keep(LOOK, look); applyLook();
            });
            label.append(box, ' ' + x[1]); bar.append(label);
        });
        return bar;
    }

    function verse(source, lines, meaning, roman) {
        var node = el('div', 'quote'), text = el('p', 'verse', undefined, 'sa');
        lines.forEach(function (line) { text.append(el('span', '', line)); });
        node.append(el('p', 'meta', source), text);
        if (roman) node.append(el('p', 'latin', roman.replace(/\n/g, ', ')));
        if (meaning) node.append(el('p', '', meaning));
        return node;
    }

    function gitaText(box, at) {
        withGita(function () {
            if (book.id !== 'gita' || chapter !== at || !box.isConnected) return; // moved on while loading
            if (!window.GITA) return box.replaceChildren(el('p', '', 'The Sanskrit text could not be loaded. Check your connection and open the chapter again.'));
            var verses = window.GITA[at], full = el('details', 'full-text'), list = el('div'), think = el('div', 'think');
            box.replaceChildren(el('h4', '', 'Key verses'), lookBar());
            BOOKS[0].chapters[at][3].forEach(function (key) { box.append(gitaVerse(at + 1, key[0])); });
            think.append(el('h4', '', 'Try this'), el('p', '', X.reflect[at]));
            full.append(el('summary', '', 'Read the full chapter with translation, ' + verses.length + ' verses'), list);
            if (!window.GITA_EN) full.append(el('p', 'form-error', 'The English translation could not be loaded. Check your connection and open the chapter again.'));
            full.addEventListener('toggle', function () { if (full.open && !list.children.length) verses.forEach(function (_, i) { list.append(gitaVerse(at + 1, i + 1, { plain: true })); }); });
            box.append(think, full);
        });
    }

    // ---- The full Ramayana ----

    function savedSargas() {
        try { return JSON.parse(localStorage.getItem(SARGA_PLACE)) || {}; } catch (error) { return {}; }
    }

    function ramayanaText(box, at) {
        var saved = savedSargas(), language = saved.language === 'en' && at < 6 ? 'en' : 'sa', number = saved[at] || 1;
        var full = el('details', 'full-text'), bar = el('div', 'sarga-bar'), select = el('select'), text = el('div', 'sarga'), moves = el('div', 'page-moves');
        var languages = el('div', 'languages');
        full.append(el('summary', '', 'Read the full book, ' + SARGAS[at][0] + ' chapters (sarga), ' + SARGAS[at][1].toLocaleString('en') + ' verses'));
        select.setAttribute('aria-label', 'Chapter (sarga)');
        text.tabIndex = -1;
        languages.setAttribute('role', 'group');
        languages.setAttribute('aria-label', 'Language');
        [['sa', 'Sanskrit'], ['en', 'English']].forEach(function (item) {
            if (item[0] === 'en' && at === 6) return;
            var button = el('button', 'plain', item[1]);
            button.type = 'button';
            button.dataset.language = item[0];
            button.addEventListener('click', function () {
                language = item[0];
                show();
            });
            languages.append(button);
        });
        bar.append(languages, select);
        full.append(bar, text, moves);
        if (at === 6) full.append(el('p', 'meta', 'Griffith did not translate this book, so it is in Sanskrit only.'));

        function data() { return (window.RAMAYANA || {})[language + '-' + (at + 1)]; }

        function remember() {
            var places = savedSargas();
            if (at < 6) places.language = language; // book 7 has no choice to remember
            places[at] = number;
            try { localStorage.setItem(SARGA_PLACE, JSON.stringify(places)); } catch (error) { /* the place is not remembered */ }
        }

        function show(move) {
            var file = language + '-' + (at + 1);
            Array.from(languages.children).forEach(function (button) { button.setAttribute('aria-pressed', String(button.dataset.language === language)); });
            if (!data()) {
                text.replaceChildren(el('p', '', 'Loading…'));
                select.replaceChildren();
                moves.replaceChildren();
                return load('ramayana/' + file, function () {
                    if (!box.isConnected || file !== language + '-' + (at + 1)) return; // moved on while loading
                    if (data()) show(move);
                    else text.replaceChildren(el('p', '', 'The text could not be loaded. Check your connection and choose the language again.'));
                });
            }
            // The English leaves out some cantos, so go to the nearest one at or before the number.
            var english = language === 'en', all = data(), numbers = all.map(function (s, i) { return english ? s[0] : i + 1; }), index = 0;
            numbers.forEach(function (n, i) { if (n <= number) index = i; });
            select.replaceChildren();
            UI.fillSelect(select, numbers.map(function (n, i) { return english ? 'Canto ' + n + '. ' + all[i][1] : 'Sarga ' + n; }), 0);
            select.value = index;
            text.className = 'sarga ' + (english ? 'english' : 'sanskrit');
            text.lang = english ? 'en' : 'sa';
            text.replaceChildren.apply(text, english ? [el('p', '', all[index][2])] : all[index].map(function (v) {
                var row = el('div');
                row.append(el('span', 'meta', v[0]), el('p', '', v[1]));
                return row;
            }));
            moves.replaceChildren();
            [[-1, 'Previous chapter'], [1, 'Next chapter']].forEach(function (step) {
                if (numbers[index + step[0]] === undefined) return;
                var button = el('button', 'plain', step[1]);
                button.type = 'button';
                button.addEventListener('click', function () { go(numbers[index + step[0]]); });
                moves.append(button);
            });
            select.onchange = function () { go(numbers[select.value]); };
            remember();
            if (move) {
                text.focus({ preventScroll: true });
                bar.scrollIntoView();
            }
        }

        function go(to) {
            number = to;
            show(true);
        }

        full.addEventListener('toggle', function () { if (full.open && !text.children.length) show(); });
        box.append(full);
    }

    // ---- Reader ----

    function isDone(b, i) { return (done[b.id] || []).indexOf(i) >= 0; }
    function ticks() { Array.from($('contents').children).forEach(function (item, i) { item.firstChild.classList.toggle('read', isDone(book, i)); item.firstChild.querySelector('.tick').textContent = isDone(book, i) ? ' ✓' : ''; }); }

    function render() {
        view = 'book'; frame();
        var data = book.chapters[chapter], page = $('page'), body = el('div'), moves = el('div', 'page-moves');
        $('book-about').textContent = book.about; ticks();
        Array.from($('contents').children).forEach(function (item, i) {
            if (i === chapter) item.firstChild.setAttribute('aria-current', 'true');
            else item.firstChild.removeAttribute('aria-current');
        });
        $('contents-select').value = chapter;

        page.replaceChildren(el('p', 'meta', book.name + ', ' + book.unit.toLowerCase() + ' ' + (chapter + 1) + ' of ' + book.chapters.length), el('h3', '', data[0]), el('p', 'page-ne', data[1], 'ne'));
        data[2].forEach(function (text) { page.append(el('p', '', text)); });
        page.append(body);
        if (book.id === 'gita') gitaText(body, chapter);
        else data[3].forEach(function (v) { body.append(verse(v[0], v[1], v[2])); });
        if (book.id === 'ramayana') ramayanaText(body, chapter);

        [[-1, 'Previous'], [1, 'Next']].forEach(function (move) {
            var to = book.chapters[chapter + move[0]];
            if (!to) return;
            var button = el('button', move[0] > 0 ? 'generate' : 'plain', move[1] + ': ' + to[0]);
            button.type = 'button';
            button.addEventListener('click', function () { open(chapter + move[0]); });
            moves.append(button);
        });
        var finish = el('p'), at = chapter, which = book, mark = function () { toggle.textContent = isDone(which, at) ? '✓ Read' : 'Mark as read'; toggle.setAttribute('aria-pressed', String(isDone(which, at))); };
        var toggle = small('', 'Mark this ' + book.unit.toLowerCase() + ' as read', function () {
            var list = done[which.id] = done[which.id] || [], i = list.indexOf(at);
            if (i < 0) list.push(at); else list.splice(i, 1);
            keep(DONE, done); mark(); ticks();
        });
        mark(); finish.append(toggle);
        page.append(finish, moves); applyLook();
    }

    // ---- The pages beside the books: today, saved verses, search and who is who ----

    function frame() {
        var inBook = view === 'book';
        document.querySelector('.reader').classList.toggle('alone', !inBook);
        $('book-about').hidden = !inBook;
        window.Mantras.quiet();
        shelf();
    }

    /** The same verse all day, and another one tomorrow. */
    function verseOfDay() {
        var pool = [], seen = {}, d = window.NepaliCalendar.todayAD();
        X.needs.forEach(function (n) { n[1].forEach(function (r) { if (!seen[r]) { seen[r] = true; pool.push(r); } }); });
        BOOKS[0].chapters.forEach(function (c, i) { c[3].forEach(function (k) { var r = [i + 1, k[0]]; if (!seen[r]) { seen[r] = true; pool.push(r); } }); });
        return pool[Math.floor(Date.UTC(d.year, d.month - 1, d.day) / 86400000) * 17 % pool.length];
    }

    /** Draws a page once the Gita is there, unless the reader has moved on. */
    function gitaPage(name, draw) {
        view = name; frame();
        var page = $('page');
        page.replaceChildren(el('p', '', 'Loading…'));
        withGita(function () {
            if (view !== name) return;
            if (!window.GITA) return page.replaceChildren(el('p', '', 'The text could not be loaded. Check your connection and try again.'));
            page.replaceChildren(); draw(page); applyLook();
        });
    }

    function today() {
        gitaPage('today', function (page) {
            var v = verseOfDay(), place = recall(PLACE, null), last = place && BOOKS.find(function (b) { return b.id === place[0]; }), go = el('div', 'form-buttons'), chips = el('div', 'need-chips'), box = el('div');
            page.append(el('h3', '', 'Verse for today'), gitaVerse(v[0], v[1], { link: true }));
            if (last && last.chapters[place[1]]) go.append(small('Continue: ' + last.name + ', ' + last.chapters[place[1]][0], 'Continue reading', function () { choose(last); open(place[1]); }));
            else go.append(small('Start the Gita from chapter 1', 'Start the Gita', function () { choose(BOOKS[0]); open(0); }));
            go.firstChild.className = 'generate';
            page.append(go, el('h4', '', 'What does the Gita say about…'), chips, box);
            X.needs.forEach(function (n) {
                var b = small(n[0], 'Gita verses about ' + n[0], function () {
                    Array.from(chips.children).forEach(function (c) { c.setAttribute('aria-pressed', String(c === b)); });
                    box.replaceChildren.apply(box, n[1].map(function (r) { return gitaVerse(r[0], r[1], { link: true }); }));
                    if (X.heavy.indexOf(n[0]) >= 0) box.prepend(el('p', 'kind-word', X.care));
                });
                b.setAttribute('aria-pressed', 'false'); chips.append(b);
            });
            var list = el('ul', 'progress');
            BOOKS.forEach(function (b) { var n = (done[b.id] || []).length, item = el('li'), bar = el('progress'); bar.max = b.chapters.length; bar.value = n; bar.setAttribute('aria-label', b.name); item.append(el('span', '', b.name), bar, el('span', 'meta', n + ' of ' + b.chapters.length)); list.append(item); });
            page.append(el('h4', '', 'Your progress'), list);
        });
    }

    function savedPage() {
        gitaPage('saved', function (page) {
            page.append(el('h3', '', 'Saved verses'));
            if (!saved.length) { page.append(el('p', '', 'Nothing saved. Press ☆ Save under a verse to keep it here with a note.')); return; }
            saved.slice().sort(function (a, b) { return a.c - b.c || a.v - b.v; }).forEach(function (s) { if (window.GITA[s.c - 1][s.v - 1]) page.append(gitaVerse(s.c, s.v, { link: true })); });
        });
    }

    function people() {
        view = 'people'; frame();
        var page = $('page'), groups = {};
        page.replaceChildren(el('h3', '', 'Who and what'));
        X.people.forEach(function (p) {
            if (!groups[p[2]]) { groups[p[2]] = el('dl', 'reading-lines'); page.append(el('h4', '', p[2] === 'Ideas' ? 'Ideas and names' : 'People of the ' + p[2]), groups[p[2]]); }
            var row = el('div'), name = el('dt', '', p[0] + ' ');
            name.append(el('span', '', p[1], 'ne')); row.append(name, el('dd', '', p[3])); groups[p[2]].append(row);
        });
        applyLook();
    }

    /** Small letters, without accents, hyphens or quotes, so that "sankhya" finds "Sâṅkhya". Nepali signs are kept. */
    function plain(text) { return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').replace(/[-’'‘“”]/g, ''); }

    function search() {
        var typed = $('read-search').value.trim(), q = plain(typed), exact = /^(\d{1,2})[.: ](\d{1,2})$/.exec(typed);
        if (!q) return today();
        gitaPage('search', function (page) {
            var hits = [], guides = [], names = X.people.filter(function (p) { return plain(p.join(' ')).indexOf(q) >= 0; });
            if (exact) { if ((window.GITA[exact[1] - 1] || [])[exact[2] - 1]) hits.push([Number(exact[1]), Number(exact[2])]); }
            else {
                window.GITA.forEach(function (c, i) { c.forEach(function (v, j) { if (plain([v[0], v[1], english(i + 1, j + 1), own(i + 1, j + 1)].join(' ')).indexOf(q) >= 0) hits.push([i + 1, j + 1]); }); });
                BOOKS.forEach(function (b) { b.chapters.forEach(function (c, i) { if (plain([c[0], c[1]].concat(c[2]).join(' ')).indexOf(q) >= 0) guides.push([b, i]); }); });
            }
            page.append(el('h3', '', 'Search'));
            if (!hits.length && !guides.length && !names.length) page.append(el('p', '', 'Nothing found. Try one word, such as fear, or a verse number, such as 2.47.'));
            if (names.length) { var dl = el('dl', 'reading-lines'); names.slice(0, 6).forEach(function (p) { var row = el('div'), dt = el('dt', '', p[0] + ' '); dt.append(el('span', '', p[1], 'ne')); row.append(dt, el('dd', '', p[3])); dl.append(row); }); page.append(el('h4', '', 'Who and what'), dl); }
            if (guides.length) { var box = el('div', 'need-chips'); guides.forEach(function (g) { var t = g[0].name + ': ' + g[0].chapters[g[1]][0]; box.append(small(t, 'Open ' + t, function () { choose(g[0]); open(g[1]); })); }); page.append(el('h4', '', 'In the guides'), box); }
            if (hits.length) { page.append(el('h4', '', hits.length + (hits.length === 1 ? ' verse' : ' verses') + ' of the Gita' + (hits.length > 25 ? ', the first 25 are shown' : ''))); hits.slice(0, 25).forEach(function (r) { page.append(gitaVerse(r[0], r[1], { link: true })); }); }
            page.append(el('p', 'meta', 'This searches the Gita and the guides, but not the full Ramayana.'));
        });
    }

    function open(index) {
        chapter = index;
        render();
        try { localStorage.setItem(PLACE, JSON.stringify([book.id, chapter])); } catch (error) { /* the place is not remembered */ }
        $('page').focus({ preventScroll: true });
        $('page').scrollIntoView();
    }

    function choose(next) {
        book = next;
        $('contents').replaceChildren.apply($('contents'), book.chapters.map(function (data, i) {
            var item = el('li'), button = el('button', '', data[0]), tick = el('span', 'tick');
            button.append(tick);
            button.type = 'button';
            button.addEventListener('click', function () { open(i); });
            item.append(button);
            return item;
        }));
        $('contents-select').replaceChildren();
        UI.fillSelect($('contents-select'), book.chapters.map(function (data, i) { return (i + 1) + '. ' + data[0]; }), 0);
    }

    // ---- Start ----

    function shelf() {
        var make = function (name, ne, on, action) {
            var button = el('button', 'plain', name + ' ');
            button.type = 'button';
            button.append(el('span', '', ne, 'ne'));
            button.setAttribute('aria-pressed', String(on));
            button.addEventListener('click', function () { $('read-search').value = ''; action(); });
            return button;
        };
        var held = $('shelf').contains(document.activeElement) ? Array.from($('shelf').children).indexOf(document.activeElement) : -1;
        $('shelf').replaceChildren.apply($('shelf'), [make('Today', 'आज', view === 'today', today)].concat(BOOKS.map(function (item) {
            var button = make(item.name, item.ne, view === 'book' && item === book, function () { choose(item); chapter = 0; render(); });
            button.prepend(window.PatroArt.cover(item.id));
            return button;
        }), make('Who and what', 'को र के', view === 'people', people), make('Saved', 'मनपर्ने', view === 'saved', savedPage)));
        if (held >= 0 && $('shelf').children[held]) $('shelf').children[held].focus({ preventScroll: true });
    }
    var typing;
    $('read-search').addEventListener('input', function () { clearTimeout(typing); typing = setTimeout(search, 250); });
    $('read-smaller').addEventListener('click', function () { resize(-.15); });
    $('read-larger').addEventListener('click', function () { resize(.15); });
    $('contents-select').addEventListener('change', function () { open(Number(this.value)); });

    // Continue where the reader stopped.
    try {
        var place = JSON.parse(localStorage.getItem(PLACE)), known = place && BOOKS.find(function (b) { return b.id === place[0]; });
        if (known && known.chapters[place[1]]) {
            book = known;
            chapter = place[1];
        }
    } catch (error) { /* start at the beginning */ }
    choose(book);

    // Draw when the section is first opened, so the Gita is not downloaded for other tools.
    function showWhenOpen() {
        if ($('reading').hidden) return;
        window.removeEventListener('hashchange', showWhenOpen);
        today();
    }
    window.addEventListener('hashchange', showWhenOpen);
    window.addEventListener('hashchange', function () { window.Mantras.quiet(); });
    shelf();
    showWhenOpen();
})();
