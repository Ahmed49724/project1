/* ============================================================
   ISLAMIC STUDIES TRACK — faith, worship, daily du‘as, manners, seerah
   ------------------------------------------------------------
   Rules for this file:
   • only what the great majority of Muslims agree on, in a child's words;
   • every hadith is short, authentic and carries its source;
   • no drawing of any prophet, companion or angel: words and symbols only;
   • a qualified person should review it before it is published.
   A lesson is: cards to look at (icon, Arabic, English), questions
   [ask, askEn, answer, answerEn, wrong options…] and orders to arrange.
   ============================================================ */
(function () {
  'use strict';
  var L = window.JameaLearn, t = L.t, pick = L.pick, shuffle = L.shuffle;

  function say(text) { return '<p class="is-say">' + text + '</p>'; }
  function card(icon, big) { return function () { return '<div class="is-card"><span aria-hidden="true">' + L.iconHtml(icon, 64) + '</span>' + (big ? say(big) : '') + '</div>'; }; }
  function row(list) { return function () { return '<div class="is-row">' + list.map(function (x, i) { return '<button type="button" class="is-step" aria-pressed="false"><i>' + (i + 1) + '</i><span aria-hidden="true">' + L.iconHtml(x[0], 46) + '</span><b>' + t(x[1], x[2]) + '</b></button>'; }).join('') + '</div>'; }; }
  // The child acts a step out, then touches its card to tick it; a second touch clears it.
  document.addEventListener('click', function (e) {
    var step = e.target.closest('.is-row .is-step');
    if (!step) return;
    step.setAttribute('aria-pressed', String(step.classList.toggle('is-checked')));
    L.tone('tap');
  });
  function see(html, ar, en) { return { html: html, ar: ar, en: en }; }
  // [ask, askEn, [answer, answerEn], [wrong, wrongEn], …]
  function q(ask, askEn) { return { ask: ask, askEn: askEn, opts: [].slice.call(arguments, 2) }; }
  function o(ask, askEn, items) { return { ask: ask, askEn: askEn, items: items }; }

  function lesson(id, ar, en, cards, bank, tipAr, tipEn) {
    var bag = [];
    return {
      id: id, ar: ar, en: en, see: cards, tipAr: tipAr, tipEn: tipEn, count: Math.min(6, bank.length), bank: bank,   // bank: also read by JameaReview
      make: function () {
        if (!bag.length) bag = shuffle(bank);
        var x = bag.pop();
        if (x.items) {
          var names = x.items.map(function (i) { return t(i[0], i[1]); });
          return { type: 'order', ask: t(x.ask, x.askEn), items: names, ok: function (v) { return v.join('|') === names.join('|'); } };
        }
        var opts = x.opts.map(function (v) { return typeof v === 'string' ? v : t(v[0], v[1]); });
        return { type: 'choose', wide: true, ask: t(x.ask, x.askEn), options: opts, answer: opts[0], ok: function (v) { return v === opts[0]; }, hint: t('تذكّر ما شاهدناه في أول الدرس.', 'Remember what we saw at the start.') };
      }
    };
  }

  var faith = [
    lesson('f1', 'من خلقني؟', 'Who made me?',
      [see(card('🌍☀️🌙'), 'من خلق الشمس والقمر والبحر والشجر؟ الله وحده خلق كل شيء.', 'Who made the sun, the moon, the sea and the trees? Allah alone made everything.'),
        see(card('💚'), 'الله يرانا ويسمعنا ويحبنا إذا أطعناه. نحبه، ونشكره، ونعبده وحده.', 'Allah sees us and hears us. We love Him, thank Him, and worship Him alone.')],
      [q('من خلق السماء والأرض؟', 'Who made the sky and the earth?', ['الله', 'Allah'], ['الناس', 'People'], ['الشمس', 'The sun']),
        q('من نعبد؟', 'Whom do we worship?', ['الله وحده', 'Allah alone'], ['القمر', 'The moon'], ['لا أحد', 'No one']),
        q('ماذا نقول إذا رأينا نعمة من الله؟', 'What do we say when we enjoy a blessing?', ['الحمد لله', 'Alhamdulillah'], ['مع السلامة', 'Goodbye'], ['لا شيء', 'Nothing']),
        q('هل يرانا الله في كل مكان؟', 'Does Allah see us everywhere?', ['نعم، دائمًا', 'Yes, always'], ['في النهار فقط', 'Only in the day'], ['لا', 'No'])],
      'ابدأ بنزهة: ورقة شجر، نملة، سحابة. اسأل: من صنع هذا؟ ثم اصمت ودعه يفكر.', 'Begin with a walk: a leaf, an ant, a cloud. Ask who made it, then stay quiet and let the child think.'),
    lesson('f2', 'الشهادتان', 'The two testimonies',
      [see(card('☝️', 'أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ'), 'لا أحد يستحق العبادة إلا الله.', 'No one deserves worship but Allah.'),
        see(card('📖', 'وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ'), 'ومحمد ﷺ أرسله الله ليعلّمنا، فنحبه ونتبعه.', 'And Muhammad ﷺ was sent by Allah to teach us; we love him and follow him.')],
      [o('رتّب الشهادة الأولى', 'Put the first testimony in order', [['أَشْهَدُ', 'أَشْهَدُ'], ['أَنْ لَا إِلَٰهَ', 'أَنْ لَا إِلَٰهَ'], ['إِلَّا', 'إِلَّا'], ['اللَّهُ', 'اللَّهُ']]),
        q('ما معنى «لا إله إلا الله»؟', 'What does “la ilaha illa Allah” mean?', ['لا معبود بحق إلا الله', 'None deserves worship but Allah'], ['الله أكبر', 'Allah is the greatest'], ['السلام عليكم', 'Peace be upon you']),
        q('من محمد ﷺ؟', 'Who is Muhammad ﷺ?', ['رسول الله', 'The Messenger of Allah'], ['ملك من الملائكة', 'An angel'], ['ملك من الملوك', 'A king']),
        q('ماذا نقول إذا ذُكر اسم النبي؟', 'What do we say when the Prophet is mentioned?', ['صلى الله عليه وسلم', 'Peace and blessings be upon him'], ['بسم الله', 'In the name of Allah'], ['إن شاء الله', 'God willing'])],
      'قلها أمامه ببطء ثلاث مرات، ثم دعه يكمل آخر كلمة، ثم آخر كلمتين، وهكذا.', 'Say it slowly three times, let the child finish the last word, then the last two, and so on.'),
    lesson('f3', 'أركان الإسلام الخمسة', 'The five pillars of Islam',
      [see(row([['☝️', 'الشهادتان', 'Testimony'], ['🕌', 'الصلاة', 'Prayer'], ['🤲', 'الزكاة', 'Zakat'], ['🌙', 'صوم رمضان', 'Fasting Ramadan'], ['🕋', 'الحج', 'Hajj']]), 'الإسلام مثل البيت، وهذه خمسة أعمدة تحمله.', 'Islam is like a house, and five pillars hold it up.'),
        see(card('🏠', '«بُنِيَ الإِسْلَامُ عَلَى خَمْسٍ»'), 'هكذا قال النبي ﷺ. رواه البخاري ومسلم.', '“Islam is built on five.” (Bukhari and Muslim)')],
      [o('رتّب أركان الإسلام', 'Put the pillars in order', [['الشهادتان', 'Testimony'], ['الصلاة', 'Prayer'], ['الزكاة', 'Zakat'], ['صوم رمضان', 'Fasting'], ['الحج', 'Hajj']]),
        q('كم عدد أركان الإسلام؟', 'How many pillars are there?', ['خمسة', 'Five'], ['ثلاثة', 'Three'], ['سبعة', 'Seven']),
        q('أي ركن نعطي فيه من مالنا للفقراء؟', 'In which pillar do we give to the poor?', ['الزكاة', 'Zakat'], ['الحج', 'Hajj'], ['الصوم', 'Fasting']),
        q('أي ركن نذهب فيه إلى مكة؟', 'Which pillar takes us to Makkah?', ['الحج', 'Hajj'], ['الصلاة', 'Prayer'], ['الزكاة', 'Zakat']),
        q('في أي شهر نصوم؟', 'In which month do we fast?', ['رمضان', 'Ramadan'], ['شوال', 'Shawwal'], ['المحرم', 'Muharram'])],
      'ابنيا خيمة من خمسة أعواد، ثم اسحبا عودًا. ماذا حدث؟', 'Build a tent on five sticks, then pull one away. What happens?'),
    lesson('f4', 'أركان الإيمان الستة', 'The six pillars of faith',
      [see(row([['💚', 'الله', 'Allah'], ['✨', 'الملائكة', 'Angels'], ['📚', 'الكتب', 'Books'], ['📜', 'الرسل', 'Messengers'], ['⚖️', 'اليوم الآخر', 'The Last Day'], ['🍃', 'القدر', 'Destiny']]), 'الإيمان في القلب: نؤمن بالله، وملائكته، وكتبه، ورسله، واليوم الآخر، والقدر خيره وشره.', 'Faith lives in the heart: in Allah, His angels, His books, His messengers, the Last Day, and destiny.')],
      [q('كم عدد أركان الإيمان؟', 'How many pillars of faith?', ['ستة', 'Six'], ['خمسة', 'Five'], ['أربعة', 'Four']),
        q('أي كتاب نزل على محمد ﷺ؟', 'Which book was sent to Muhammad ﷺ?', ['القرآن', 'The Quran'], ['التوراة', 'The Torah'], ['الإنجيل', 'The Gospel']),
        q('أي كتاب نزل على موسى عليه السلام؟', 'Which book was sent to Musa?', ['التوراة', 'The Torah'], ['القرآن', 'The Quran'], ['الزبور', 'The Psalms']),
        q('أي ملك نزل بالوحي؟', 'Which angel brought the revelation?', ['جبريل عليه السلام', 'Jibril'], ['ميكائيل عليه السلام', 'Mika’il'], ['إسرافيل عليه السلام', 'Israfil']),
        q('أي هذه من أركان الإيمان؟', 'Which of these is a pillar of faith?', ['الإيمان بالملائكة', 'Belief in the angels'], ['الحج', 'Hajj'], ['الزكاة', 'Zakat'])],
      'فرّق له ببساطة: أركان الإسلام أعمال نفعلها، وأركان الإيمان أشياء نصدق بها في قلوبنا.', 'Keep it simple: the pillars of Islam are things we do; the pillars of faith are things we believe.')
  ];

  var worship = [
    lesson('w1', 'الوضوء خطوة خطوة', 'Wudu, step by step',
      [see(row([['🤍', 'النية والتسمية', 'Intention, Bismillah'], ['👐', 'غسل الكفين', 'Hands'], ['💧', 'المضمضة والاستنشاق', 'Mouth and nose'], ['🙂', 'غسل الوجه', 'Face'], ['💪', 'غسل اليدين إلى المرفقين', 'Arms to the elbows'], ['💆', 'مسح الرأس والأذنين', 'Wipe head and ears'], ['🦶', 'غسل القدمين إلى الكعبين', 'Feet to the ankles']]), 'نبدأ باليمين، ولا نسرف في الماء.', 'Start with the right side, and do not waste water.'),
        see(card('💧', '«الطُّهُورُ شَطْرُ الإِيمَانِ»'), 'الطهارة نصف الإيمان. رواه مسلم.', '“Purity is half of faith.” (Muslim)')],
      [o('رتّب الوضوء', 'Put wudu in order', [['غسل الكفين', 'Hands'], ['المضمضة والاستنشاق', 'Mouth and nose'], ['غسل الوجه', 'Face'], ['غسل اليدين إلى المرفقين', 'Arms'], ['مسح الرأس', 'Wipe the head'], ['غسل القدمين', 'Feet']]),
        q('ماذا نقول في أول الوضوء؟', 'What do we say as we begin?', ['بسم الله', 'Bismillah'], ['آمين', 'Ameen'], ['السلام عليكم', 'Peace be upon you']),
        q('ماذا نفعل بالرأس؟', 'What do we do with the head?', ['نمسحه', 'Wipe it'], ['نغسله ثلاث مرات', 'Wash it three times'], ['لا شيء', 'Nothing']),
        q('إلى أين نغسل اليدين؟', 'How far do we wash the arms?', ['إلى المرفقين', 'To the elbows'], ['إلى الكتفين', 'To the shoulders'], ['الأصابع فقط', 'Fingers only']),
        q('أيهما نغسل أولًا؟', 'Which do we wash first?', ['اليمنى', 'The right'], ['اليسرى', 'The left'])],
      'توضأ أمامه بصمت وببطء، ثم دعه يتوضأ وحده. لا تصحح أثناء الوضوء، بل أعد العرض في المرة التالية.', 'Do wudu in front of the child slowly and silently, then let them try. Do not interrupt; show it again next time.'),
    lesson('w2', 'الصلوات الخمس', 'The five prayers',
      [see(row([['🌅', 'الفجر · 2', 'Fajr · 2'], ['☀️', 'الظهر · 4', 'Dhuhr · 4'], ['🌤️', 'العصر · 4', 'Asr · 4'], ['🌇', 'المغرب · 3', 'Maghrib · 3'], ['🌙', 'العشاء · 4', 'Isha · 4']]), 'خمس صلوات في اليوم. العدد بجانب الاسم هو عدد ركعات الفرض.', 'Five prayers a day. The number is how many rak‘ahs.')],
      [o('رتّب الصلوات من أول اليوم', 'Order the prayers through the day', [['الفجر', 'Fajr'], ['الظهر', 'Dhuhr'], ['العصر', 'Asr'], ['المغرب', 'Maghrib'], ['العشاء', 'Isha']]),
        q('كم ركعة صلاة الفجر؟', 'How many rak‘ahs in Fajr?', '2', '3', '4'), q('كم ركعة صلاة المغرب؟', 'How many in Maghrib?', '3', '2', '4'), q('كم ركعة صلاة العشاء؟', 'How many in Isha?', '4', '3', '2'),
        q('أي صلاة وقتها بعد غروب الشمس مباشرة؟', 'Which prayer comes right after sunset?', ['المغرب', 'Maghrib'], ['الظهر', 'Dhuhr'], ['الفجر', 'Fajr']),
        q('إلى أين نتجه في الصلاة؟', 'Where do we face in prayer?', ['الكعبة في مكة', 'The Ka‘bah in Makkah'], ['الشمس', 'The sun'], ['أي جهة', 'Anywhere'])],
      'علّقا جدولًا فيه خمس خانات، ويضع الطفل علامته بنفسه بعد كل صلاة. لا جوائز مالية.', 'Hang a chart with five boxes for the child to mark. No money prizes.'),
    lesson('w3', 'كيف أصلي؟', 'How do I pray?',
      [see(row([['🙌', 'تكبيرة الإحرام', 'Opening takbir'], ['📖', 'القيام والفاتحة', 'Standing, al-Fatiha'], ['🙇', 'الركوع', 'Bowing'], ['🧍', 'الرفع من الركوع', 'Rising'], ['🤲', 'السجود مرتين', 'Two prostrations'], ['🪑', 'الجلوس والتشهد', 'Sitting, tashahhud'], ['👋', 'التسليم', 'Salam']]), 'الصلاة لقاء مع الله، فنقف هادئين.', 'Prayer is a meeting with Allah, so we stand calmly.'),
        see(card('🙇', 'سُبْحَانَ رَبِّيَ الْعَظِيمِ'), 'هذا ذكر الركوع. وفي السجود نقول: سبحان ربي الأعلى.', 'This is said in bowing. In prostration: Subhana Rabbiyal-A‘la.')],
      [o('رتّب أعمال الركعة', 'Put the prayer in order', [['تكبيرة الإحرام', 'Takbir'], ['قراءة الفاتحة', 'Al-Fatiha'], ['الركوع', 'Bowing'], ['الرفع من الركوع', 'Rising'], ['السجود', 'Prostration']]),
        q('ماذا نقول في الركوع؟', 'What do we say in bowing?', 'سبحان ربي العظيم', 'سبحان ربي الأعلى', 'الله أكبر كبيرًا'), q('ماذا نقول في السجود؟', 'What do we say in prostration?', 'سبحان ربي الأعلى', 'سبحان ربي العظيم', 'السلام عليكم ورحمة الله'),
        q('بماذا نبدأ الصلاة؟', 'What opens the prayer?', 'الله أكبر', 'السلام عليكم ورحمة الله', 'سمع الله لمن حمده'), q('بماذا نختم الصلاة؟', 'What closes the prayer?', 'السلام عليكم ورحمة الله', 'الله أكبر', 'ربنا ولك الحمد'),
        q('أي سورة نقرؤها في كل ركعة؟', 'Which surah is read in every rak‘ah?', ['الفاتحة', 'Al-Fatiha'], ['الناس', 'An-Nas'], ['الفيل', 'Al-Fil'])],
      'هناك اختلافات يسيرة بين المذاهب في الهيئات. علّمه كما تصلي أسرته.', 'Schools differ slightly in some positions. Teach it the way the family prays.'),
    lesson('w4', 'رمضان والعيد', 'Ramadan and Eid',
      [see(card('🌙'), 'في رمضان نصوم من الفجر إلى المغرب: لا نأكل ولا نشرب، ونحفظ ألسنتنا من الكلام السيئ.', 'In Ramadan we fast from dawn to sunset, and guard our tongues.'),
        see(card('🎉'), 'بعد رمضان عيد الفطر، وفي ذي الحجة عيد الأضحى.', 'After Ramadan comes Eid al-Fitr; in Dhul-Hijjah, Eid al-Adha.')],
      [q('متى يبدأ الصائم صومه؟', 'When does the fast begin?', ['عند الفجر', 'At dawn'], ['عند الظهر', 'At noon'], ['عند المغرب', 'At sunset']), q('متى يفطر الصائم؟', 'When does the fast end?', ['عند المغرب', 'At sunset'], ['عند العصر', 'In the afternoon'], ['عند الفجر', 'At dawn']),
        q('ما الوجبة التي نأكلها قبل الفجر؟', 'What is the meal before dawn?', ['السحور', 'Suhoor'], ['الإفطار', 'Iftar'], ['العشاء', 'Dinner']), q('أي عيد يأتي بعد رمضان؟', 'Which Eid follows Ramadan?', ['عيد الفطر', 'Eid al-Fitr'], ['عيد الأضحى', 'Eid al-Adha']),
        q('في أي شهر نزل القرآن؟', 'In which month was the Quran sent down?', ['رمضان', 'Ramadan'], ['صفر', 'Safar'], ['رجب', 'Rajab'])],
      'الطفل الصغير لا يجب عليه الصوم. شجّعه على ساعات قليلة إن أحب، دون ضغط.', 'Young children need not fast. A few hours if they wish, never under pressure.'),
    lesson('w5', 'الحج إلى بيت الله', 'The journey of Hajj',
      [see(row([['🤍', 'الإحرام', 'Ihram'], ['🕋', 'الطواف', 'Tawaf'], ['🏃', 'السعي', 'Sa‘i'], ['⛰️', 'عرفة', 'Arafah']]), 'نلبس الإحرام، ونطوف حول الكعبة سبع مرات، ونسعى بين الصفا والمروة، ونقف في عرفة.', 'We wear ihram, circle the Ka‘bah seven times, walk between Safa and Marwah, and stand at Arafah.'),
        see(card('🕋', 'لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ'), 'التلبية: معناها جئنا إليك يا رب طائعين.', 'The talbiyah: here we are, O Allah.')],
      [q('كم مرة نطوف حول الكعبة؟', 'How many times do we circle the Ka‘bah?', ['سبع مرات', 'Seven'], ['ثلاث مرات', 'Three'], ['خمس مرات', 'Five']), q('أين الكعبة؟', 'Where is the Ka‘bah?', ['في مكة', 'In Makkah'], ['في المدينة', 'In Madinah'], ['في القدس', 'In Jerusalem']),
        q('بين أي جبلين نسعى؟', 'Between which hills do we walk?', ['الصفا والمروة', 'Safa and Marwah'], ['أحد وحراء', 'Uhud and Hira']), q('من بنى الكعبة مع ابنه إسماعيل؟', 'Who built the Ka‘bah with his son Isma‘il?', ['إبراهيم عليه السلام', 'Ibrahim'], ['نوح عليه السلام', 'Nuh'], ['موسى عليه السلام', 'Musa'])],
      'مثّلا الرحلة في البيت حول كرسي، وعدّا الأشواط بصوت مسموع.', 'Act the journey around a chair at home and count the rounds aloud.')
  ];

  function dua(id, ar, en, items, tipAr, tipEn) {     // items: [icon, when, whenEn, words, source]
    var bank = items.map(function (x, i) {
      return { ask: 'ماذا نقول ' + x[1] + '؟', askEn: 'What do we say ' + x[2] + '?', opts: [x[3]].concat(items.filter(function (y, j) { return j !== i; }).slice(0, 3).map(function (y) { return y[3]; })) };
    }).concat(items.map(function (x, i) {
      return { ask: 'متى نقول: «' + x[3] + '»؟', askEn: 'When do we say: «' + x[3] + '»?', opts: [[x[1], x[2]]].concat(items.filter(function (y, j) { return j !== i; }).slice(-3).map(function (y) { return [y[1], y[2]]; })) };
    }));
    return lesson(id, ar, en, items.map(function (x) { return see(card(x[0], x[3]), 'نقولها ' + x[1] + '. (' + x[4] + ')', 'We say it ' + x[2] + '.'); }), bank, tipAr, tipEn);
  }
  var duas = [
    dua('a1', 'أذكار الطعام', 'Around food', [
      ['🍽️', 'قبل الأكل', 'before eating', 'بِسْمِ اللَّهِ', 'متفق عليه'],
      ['😋', 'بعد الأكل', 'after eating', 'الْحَمْدُ لِلَّهِ', 'رواه مسلم'],
      ['🤔', 'إذا نسينا التسمية في أول الأكل', 'if we forgot at the start', 'بِسْمِ اللَّهِ أَوَّلَهُ وَآخِرَهُ', 'رواه أبو داود والترمذي']],
    'الذكر يثبت في مكانه: قله على المائدة لا في الدرس فقط.', 'A du‘a sticks where it belongs: say it at the table, not only in the lesson.'),
    dua('a2', 'النوم والاستيقاظ', 'Sleeping and waking', [
      ['🌙', 'عند النوم', 'when going to sleep', 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا', 'رواه البخاري'],
      ['🌅', 'عند الاستيقاظ', 'on waking', 'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ', 'رواه البخاري']],
    'اكتبها بخط جميل وعلّقها بجانب السرير، واقرآها معًا كل ليلة.', 'Write it beautifully, hang it by the bed and read it together each night.'),
    dua('a3', 'السلام والعطاس', 'Greeting and sneezing', [
      ['👋', 'إذا قابلنا أحدًا', 'when we meet someone', 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ', 'رواه أبو داود والترمذي'],
      ['🤧', 'إذا عطسنا', 'when we sneeze', 'الْحَمْدُ لِلَّهِ', 'رواه البخاري'],
      ['💬', 'لمن عطس وحمد الله', 'to one who sneezed and praised Allah', 'يَرْحَمُكَ اللَّهُ', 'رواه البخاري'],
      ['🎁', 'لمن صنع لنا معروفًا', 'to one who does us a kindness', 'جَزَاكَ اللَّهُ خَيْرًا', 'رواه الترمذي']],
    'العبوها: واحد يعطس والثاني يرد، ثم تبادلا.', 'Play it: one sneezes, the other answers, then swap.'),
    dua('a4', 'أذكار اليوم', 'Through the day', [
      ['🚪', 'عند الخروج من البيت', 'when leaving home', 'بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', 'رواه أبو داود والترمذي'],
      ['🚿', 'عند دخول الحمّام', 'before entering the bathroom', 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ', 'متفق عليه'],
      ['🕌', 'عند دخول المسجد', 'when entering the mosque', 'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ', 'رواه مسلم'],
      ['📚', 'إذا أردنا الزيادة من العلم', 'when we want more knowledge', 'رَبِّ زِدْنِي عِلْمًا', 'سورة طه: 114']],
    'واحد كل أسبوع يكفي. علّق البطاقة على الباب نفسه.', 'One a week is enough. Hang the card on the door itself.')
  ];

  function manner(id, ar, en, icon, hadith, source, ex, exEn, bank, tipAr, tipEn) {
    return lesson(id, ar, en, [see(card(icon, '«' + hadith + '»'), 'قال النبي ﷺ. (' + source + ')', 'The Prophet ﷺ said. (' + source.replace('متفق عليه', 'Bukhari and Muslim').replace('رواه مسلم', 'Muslim').replace('رواه البخاري', 'Bukhari').replace('رواه الترمذي', 'Tirmidhi') + ')'), see(card(icon), ex, exEn)], bank, tipAr, tipEn);
  }
  var manners = [
    manner('m1', 'الصدق', 'Truthfulness', '💎', 'إِنَّ الصِّدْقَ يَهْدِي إِلَى الْبِرِّ', 'متفق عليه', 'كسر زيد الكوب، فذهب إلى أمه وقال: أنا كسرته، آسف. كان خائفًا، لكنه صدق.', 'Zayd broke a cup, went to his mother and said: I did it, I am sorry. He was afraid, but he told the truth.',
      [q('كسرتَ شيئًا ولم يرك أحد. ماذا تفعل؟', 'You broke something and no one saw. What do you do?', ['أقول الحقيقة وأعتذر', 'Tell the truth and say sorry'], ['أقول إن أخي كسره', 'Say my brother did it'], ['أخفيه', 'Hide it']), q('إلى أين يهدي الصدق؟', 'Where does truthfulness lead?', ['إلى البر والخير', 'To goodness'], ['إلى الشر', 'To harm']), q('وعدت صديقك أن تلعب معه. ماذا تفعل؟', 'You promised to play with a friend. You…', ['أفي بوعدي', 'Keep the promise'], ['أنسى الأمر', 'Forget it'], ['أكذب عليه', 'Lie to him']), q('كيف كان يُلقَّب النبي ﷺ قبل النبوة؟', 'What was the Prophet ﷺ called before prophethood?', ['الصادق الأمين', 'The Truthful, the Trustworthy'], ['القوي', 'The Strong'], ['الغني', 'The Rich'])],
      'إذا اعترف طفلك بخطأ فاشكر صدقه أولًا، ثم عالجا الخطأ. العقاب عند الصدق يعلّم الكذب.', 'When a child owns up, thank the honesty first, then mend the mistake. Punishing truth teaches lying.'),
    manner('m2', 'بر الوالدين', 'Kindness to parents', '👨‍👩‍👧', 'أُمُّكَ… ثُمَّ أُمُّكَ… ثُمَّ أُمُّكَ… ثُمَّ أَبُوكَ', 'متفق عليه', 'سأل رجل: من أحق الناس بحسن صحبتي؟ قال: «أمك». قال: ثم من؟ حتى ذكر النبي ﷺ الأم ثلاث مرات، ثم الأب. نساعدهما، ونكلمهما بأدب، وندعو لهما.', 'A man asked who most deserves his good company. The Prophet ﷺ named the mother three times, then the father. We help, speak kindly and pray for them.',
      [q('نادتك أمك وأنت تلعب. ماذا تفعل؟', 'Your mother calls while you play. You…', ['أجيبها فورًا بأدب', 'Answer at once, politely'], ['أتظاهر أني لم أسمع', 'Pretend not to hear'], ['أرفع صوتي', 'Shout']), q('كم مرة ذكر النبي ﷺ الأم قبل الأب؟', 'How many times was the mother named first?', '3', '1', '2'), q('كيف تساعد أباك المتعب؟', 'How do you help your tired father?', ['أحضر له الماء وأخفض صوتي', 'Bring water and lower my voice'], ['ألعب بصوت عالٍ', 'Play loudly'], ['أطلب منه أشياء كثيرة', 'Ask for many things']), q('أكمل الدعاء: رب ارحمهما…', 'Complete: Rabbi-rhamhuma…', 'كما ربياني صغيرًا', 'وزدني علمًا', 'وعافني')],
      'الطفل يتعلم البر مما يراه: كلّم والديك أمامه بلطف.', 'Children learn this by watching: speak gently to your own parents in front of them.'),
    manner('m3', 'الرحمة', 'Mercy', '🐈', 'مَنْ لَا يَرْحَمُ لَا يُرْحَمُ', 'متفق عليه', 'سقى رجل كلبًا عطشان من البئر، فشكر الله له وغفر له. (متفق عليه) الرحمة بالناس والحيوان والنبات.', 'A man gave water from a well to a thirsty dog, and Allah forgave him. (Bukhari and Muslim) Mercy is for people, animals and plants.',
      [q('رأيت قطة عطشى. ماذا تفعل؟', 'You see a thirsty cat. You…', ['أضع لها ماء', 'Put out water'], ['أطاردها', 'Chase it'], ['أمضي وأتركها', 'Walk away']), q('طفل جديد يجلس وحده. ماذا تفعل؟', 'A new child sits alone. You…', ['أدعوه ليلعب معنا', 'Invite them to play'], ['أضحك عليه', 'Laugh at them'], ['أتجاهله', 'Ignore them']), q('ماذا سقى الرجل من البئر؟', 'What did the man give water to?', ['كلبًا عطشان', 'A thirsty dog'], ['شجرة', 'A tree'], ['حصانًا', 'A horse']), q('سقط أخوك وبكى. ماذا تفعل؟', 'Your brother falls and cries. You…', ['أساعده وأطمئنه', 'Help and comfort him'], ['أقول له: لا تبكِ!', 'Say: don’t cry!'], ['أكمل اللعب', 'Keep playing'])],
      'أعطه مسؤولية حقيقية: نبتة يسقيها أو طائر يطعمه.', 'Give a real duty: a plant to water or a bird to feed.'),
    manner('m4', 'الكلمة الطيبة', 'Kind words', '🌷', 'الْكَلِمَةُ الطَّيِّبَةُ صَدَقَةٌ', 'متفق عليه', 'كلمة «شكرًا» صدقة، و«من فضلك» صدقة، و«أحسنت» صدقة. لا نحتاج إلى مال لنتصدق.', '“Thank you”, “please” and “well done” are all charity. We need no money for it.',
      [q('أخطأ زميلك في القراءة. ماذا تقول؟', 'A classmate misreads. You say…', ['حاول مرة ثانية، أنت قادر', 'Try again, you can do it'], ['أنت لا تعرف شيئًا', 'You know nothing'], ['ها ها ها', 'Ha ha ha']), q('أعطاك صديقك قلمًا. ماذا تقول؟', 'A friend lends you a pen. You say…', ['جزاك الله خيرًا', 'May Allah reward you'], ['لا شيء', 'Nothing'], ['أريد قلمًا أفضل', 'I want a better one']), q('أكمل: الكلمة الطيبة…', 'Complete: a kind word is…', ['صدقة', 'charity'], ['ضعف', 'weakness'], ['لعبة', 'a game']), q('غضبت من أخيك. ماذا تفعل؟', 'You are angry with your brother. You…', ['أهدأ ثم أتكلم بأدب', 'Calm down, then speak politely'], ['أصرخ في وجهه', 'Shout at him'], ['أضربه', 'Hit him'])],
      'ضعا «شجرة الكلمات الطيبة»: كل كلمة طيبة ورقة تُلصق.', 'Make a “kind words tree”: each kind word adds a leaf.'),
    manner('m5', 'حب الخير للناس', 'Wishing good for others', '🤝', 'لَا يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لِأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ', 'متفق عليه', 'إن كنت تحب أن يشاركك الناس، فشاركهم. وإن كنت تحب أن يسامحوك، فسامحهم.', 'If you like others to share with you, share with them. If you like to be forgiven, forgive.',
      [q('معك قطعتا حلوى وصديقك ليس معه. ماذا تفعل؟', 'You have two sweets, your friend none. You…', ['أعطيه واحدة', 'Give one'], ['آكلهما أمامه', 'Eat both in front of them'], ['أخفيهما', 'Hide them']), q('فاز صديقك في السباق. ماذا تفعل؟', 'Your friend wins the race. You…', ['أهنئه وأفرح له', 'Congratulate and be glad'], ['أغضب منه', 'Get angry'], ['أقول إنه غش', 'Say they cheated']), q('ماذا نحب لإخواننا؟', 'What do we wish for others?', ['ما نحب لأنفسنا', 'What we wish for ourselves'], ['أقل مما عندنا', 'Less than we have'], ['لا شيء', 'Nothing']), q('اعتذر لك زميلك. ماذا تفعل؟', 'A classmate says sorry. You…', ['أسامحه', 'Forgive them'], ['لا أكلمه أبدًا', 'Never speak to them'], ['أرد الخطأ بخطأ', 'Do the same back'])],
      'عند الخلاف اسأل: لو كنتَ مكانه ماذا كنت تحب؟', 'In a quarrel ask: if you were them, what would you like?'),
    manner('m6', 'النظافة وحفظ الطريق', 'Cleanliness', '🧹', 'وَتُمِيطُ الْأَذَى عَنِ الطَّرِيقِ صَدَقَةٌ', 'متفق عليه', 'أن نرفع الحجر أو الزجاج من طريق الناس صدقة، ومن باب أولى ألا نرمي نحن شيئًا.', 'Moving a stone or glass from the path is charity; so of course we throw nothing there ourselves.',
      [q('رأيت زجاجًا على الأرض. ماذا تفعل؟', 'You see broken glass. You…', ['أخبر كبيرًا ليرفعه', 'Tell a grown-up to move it'], ['ألعب به', 'Play with it'], ['أتركه', 'Leave it']), q('أكلت موزة في الشارع. أين القشرة؟', 'You ate a banana outside. The peel goes…', ['في سلة المهملات', 'In the bin'], ['على الأرض', 'On the ground'], ['تحت المقعد', 'Under the bench']), q('ماذا نغسل قبل الأكل؟', 'What do we wash before eating?', ['أيدينا', 'Our hands'], ['لا شيء', 'Nothing']), q('إماطة الأذى عن الطريق…', 'Clearing harm from the path is…', ['صدقة', 'charity'], ['عيب', 'shameful'])],
      'الزجاج والأشياء الحادة للكبار فقط. علّمه أن ينبّه ولا يلمس.', 'Glass and sharp things are for adults. Teach the child to point it out, not touch.')
  ];

  var seerah = [
    lesson('s1', 'مولد النبي ﷺ', 'The Prophet’s birth',
      [see(card('🕋'), 'وُلد محمد ﷺ في مكة عام الفيل. مات أبوه عبد الله قبل أن يولد.', 'Muhammad ﷺ was born in Makkah in the Year of the Elephant. His father Abdullah died before his birth.'), see(card('🏜️'), 'أرضعته حليمة السعدية في البادية. ثم ماتت أمه آمنة وعمره ست سنوات، فرباه جده عبد المطلب، ثم عمه أبو طالب.', 'Halimah nursed him in the desert. His mother Aminah died when he was six; his grandfather, then his uncle Abu Talib, raised him.')],
      [q('أين وُلد النبي ﷺ؟', 'Where was the Prophet ﷺ born?', ['مكة', 'Makkah'], ['المدينة', 'Madinah'], ['الطائف', 'Ta’if']), q('في أي عام وُلد؟', 'In which year?', ['عام الفيل', 'Year of the Elephant'], ['عام الهجرة', 'Year of the Hijrah']), q('ما اسم أمه؟', 'His mother’s name?', ['آمنة', 'Aminah'], ['حليمة', 'Halimah'], ['خديجة', 'Khadijah']), q('من أرضعته في البادية؟', 'Who nursed him in the desert?', ['حليمة السعدية', 'Halimah'], ['آمنة', 'Aminah'], ['فاطمة', 'Fatimah']), o('من رعاه بالترتيب؟', 'Who cared for him, in order?', [['أمه آمنة', 'His mother'], ['جده عبد المطلب', 'His grandfather'], ['عمه أبو طالب', 'His uncle']])],
      'احكِ ولا تقرأ. وتوقف عند يُتمه ﷺ: كيف كان يشعر؟ لذلك أوصانا باليتيم.', 'Tell it, do not read it. Pause at his being an orphan ﷺ; that is why he taught us to care for orphans.'),
    lesson('s2', 'الصادق الأمين', 'The trustworthy',
      [see(card('🐑'), 'رعى الغنم وهو صغير، ثم عمل بالتجارة، فسماه الناس الصادق الأمين.', 'He herded sheep, then traded, and people called him the Truthful, the Trustworthy.'), see(card('🪨'), 'اختلفت قريش: من يضع الحجر الأسود؟ فوضعه على ثوب، وأمسكت كل قبيلة بطرف، فرضي الجميع.', 'Quraysh argued over who would set the Black Stone. He put it on a cloth and each tribe held an edge: everyone was pleased.')],
      [q('ماذا عمل النبي ﷺ وهو صغير؟', 'What was his work as a boy?', ['رعي الغنم', 'Herding sheep'], ['صيد السمك', 'Fishing'], ['البناء', 'Building']), q('كيف حل خلاف الحجر الأسود؟', 'How did he settle the Black Stone quarrel?', ['وضعه على ثوب وحملوه معًا', 'On a cloth they lifted together'], ['وضعه وحده', 'Alone'], ['تركه', 'Left it']), q('لماذا سُمي الأمين؟', 'Why was he called al-Amin?', ['لأنه يحفظ الأمانات', 'He kept what people trusted to him'], ['لأنه غني', 'He was rich'], ['لأنه قوي', 'He was strong']), q('من زوجته الأولى؟', 'Who was his first wife?', ['خديجة رضي الله عنها', 'Khadijah'], ['عائشة رضي الله عنها', 'A’ishah'], ['حليمة', 'Halimah'])],
      'مثّلوا قصة الحجر: وسادة على ملاءة، وكل طفل يمسك طرفًا.', 'Act it out: a cushion on a sheet, each child holding an edge.'),
    lesson('s3', 'اقرأ: بداية الوحي', 'Read: the first revelation',
      [see(card('⛰️'), 'كان يتعبد في غار حراء. ولما بلغ أربعين سنة نزل عليه جبريل عليه السلام بأول الآيات: اقرأ.', 'He used to worship in the cave of Hira. At forty, Jibril came with the first words: Read.'), see(card('🏠'), 'رجع إلى بيته يرتجف، فطمأنته خديجة وآمنت به. وآمن أبو بكر وعلي وزيد رضي الله عنهم.', 'He came home trembling; Khadijah comforted him and believed. So did Abu Bakr, Ali and Zayd.')],
      [q('ما أول كلمة نزلت من القرآن؟', 'What was the first word revealed?', ['اقرأ', 'Read'], ['الحمد', 'Praise'], ['قل', 'Say']), q('أين نزل الوحي أول مرة؟', 'Where did revelation first come?', ['غار حراء', 'The cave of Hira'], ['غار ثور', 'The cave of Thawr'], ['المسجد النبوي', 'The Prophet’s mosque']), q('كم كان عمره؟', 'How old was he?', ['40 سنة', '40'], ['25 سنة', '25'], ['63 سنة', '63']), q('من أول من آمن به؟', 'Who believed first?', ['خديجة رضي الله عنها', 'Khadijah'], ['أبو لهب', 'Abu Lahab'], ['حليمة', 'Halimah'])],
      'اربطها بما يتعلمه الطفل الآن: أول أمر في ديننا هو القراءة.', 'Tie it to what the child is learning now: our first command was to read.'),
    lesson('s4', 'الهجرة إلى المدينة', 'The Hijrah',
      [see(card('🕸️'), 'آذت قريش المسلمين، فهاجر النبي ﷺ مع أبي بكر رضي الله عنه، واختبآ في غار ثور ثلاث ليال.', 'Quraysh harmed the Muslims, so the Prophet ﷺ left with Abu Bakr and stayed three nights in the cave of Thawr.'), see(card('🕌'), 'استقبله أهل المدينة بالفرح، وبنى المسجد، وجعل المهاجرين والأنصار إخوة. ومن الهجرة يبدأ التاريخ الهجري.', 'Madinah welcomed him with joy. He built the mosque and made the Emigrants and Helpers brothers. The Hijri calendar starts here.')],
      [q('من صاحبه في الهجرة؟', 'Who went with him?', ['أبو بكر الصديق', 'Abu Bakr'], ['عمر بن الخطاب', 'Umar'], ['أبو طالب', 'Abu Talib']), q('في أي غار اختبآ؟', 'In which cave did they stay?', ['غار ثور', 'Thawr'], ['غار حراء', 'Hira']), q('ماذا بنى في المدينة؟', 'What did he build in Madinah?', ['المسجد', 'The mosque'], ['قصرًا', 'A palace'], ['سوقًا', 'A market']), q('من الأنصار؟', 'Who were the Ansar?', ['أهل المدينة الذين نصروه', 'The people of Madinah who helped him'], ['أهل مكة الذين هاجروا', 'Those who left Makkah'], ['تجار الشام', 'Traders of Syria']), o('رتّب الأحداث', 'Put the events in order', [['المولد', 'Birth'], ['نزول الوحي', 'Revelation'], ['الهجرة', 'Hijrah'], ['فتح مكة', 'Makkah opened']])],
      'ارسما طريق الهجرة من مكة إلى المدينة على خريطة.', 'Draw the road from Makkah to Madinah on a map.'),
    lesson('s5', 'فتح مكة والعفو', 'Makkah and forgiveness',
      [see(card('🕋'), 'رجع النبي ﷺ إلى مكة في السنة الثامنة للهجرة منتصرًا متواضعًا، فأزال الأصنام من حول الكعبة وعفا عن أهلها.', 'In the eighth year he returned to Makkah victorious and humble, removed the idols and forgave its people.'), see(card('💚'), 'حج حجة الوداع، ثم توفي في المدينة وعمره ثلاث وستون سنة، وترك لنا القرآن وسنته. نحبه ونصلي عليه ﷺ.', 'He made his farewell Hajj and died in Madinah at sixty-three, leaving us the Quran and his Sunnah.')],
      [q('ماذا فعل بأهل مكة لما فتحها؟', 'What did he do with the people of Makkah?', ['عفا عنهم', 'Forgave them'], ['طردهم', 'Drove them out'], ['سجنهم', 'Jailed them']), q('ماذا أزال من حول الكعبة؟', 'What did he remove from around the Ka‘bah?', ['الأصنام', 'The idols'], ['الأشجار', 'Trees'], ['البيوت', 'Houses']), q('أين دُفن النبي ﷺ؟', 'Where is he buried?', ['المدينة', 'Madinah'], ['مكة', 'Makkah'], ['الطائف', 'Ta’if']), q('كم كان عمره لما توفي؟', 'How old was he when he died?', '63', '40', '80')],
      'اسأل: من يستطيع أن يعفو وهو قوي؟ احكِ موقفًا عفوت فيه.', 'Ask: who can forgive when strong? Share a time you forgave.')
  ];

  var prophets = [
    lesson('p1', 'آدم ونوح', 'Adam and Nuh',
      [see(card('🌱'), 'آدم عليه السلام أول إنسان خلقه الله من طين، وعلّمه الأسماء كلها. أخطأ فتاب، فتاب الله عليه.', 'Adam was the first person. Allah made him from clay and taught him the names of all things. He slipped, repented, and Allah forgave him.'), see(card('🚢'), 'نوح عليه السلام دعا قومه زمنًا طويلًا، وبنى السفينة بأمر الله، فنجّاه الله ومن آمن معه من الطوفان.', 'Nuh called his people for a very long time, built the ark by Allah’s command, and was saved with the believers from the flood.')],
      [q('من أول إنسان؟', 'Who was the first person?', ['آدم عليه السلام', 'Adam'], ['نوح عليه السلام', 'Nuh'], ['إبراهيم عليه السلام', 'Ibrahim']), q('مم خلق الله آدم؟', 'From what was Adam made?', ['من طين', 'Clay'], ['من نور', 'Light'], ['من نار', 'Fire']), q('من بنى السفينة؟', 'Who built the ark?', ['نوح عليه السلام', 'Nuh'], ['موسى عليه السلام', 'Musa'], ['يونس عليه السلام', 'Yunus']), q('ماذا فعل آدم لما أخطأ؟', 'What did Adam do after his mistake?', ['تاب إلى الله', 'Repented'], ['كذب', 'Lied'], ['غضب', 'Got angry'])],
      'لا نرسم الأنبياء. ارسما السفينة والبحر والحيوانات.', 'We do not draw prophets. Draw the ark, the sea and the animals.'),
    lesson('p2', 'إبراهيم وإسماعيل', 'Ibrahim and Isma‘il',
      [see(card('🔥'), 'كسر إبراهيم عليه السلام الأصنام، فألقاه قومه في النار، فجعلها الله بردًا وسلامًا عليه.', 'Ibrahim broke the idols. His people threw him into a fire, and Allah made it cool and safe for him.'), see(card('🕋'), 'ثم بنى الكعبة مع ابنه إسماعيل عليهما السلام. وماء زمزم خرج لإسماعيل وأمه هاجر.', 'He built the Ka‘bah with his son Isma‘il. Zamzam sprang up for Isma‘il and his mother Hajar.')],
      [q('كيف صارت النار على إبراهيم؟', 'What became of the fire?', ['بردًا وسلامًا', 'Cool and safe'], ['أشد حرارة', 'Hotter'], ['ماء', 'Water']), q('من ساعده في بناء الكعبة؟', 'Who helped him build the Ka‘bah?', ['إسماعيل عليه السلام', 'Isma‘il'], ['يوسف عليه السلام', 'Yusuf'], ['نوح عليه السلام', 'Nuh']), q('ما الماء الذي خرج لهاجر وابنها؟', 'Which water sprang up for Hajar and her son?', ['زمزم', 'Zamzam'], ['الكوثر', 'Al-Kawthar'], ['النيل', 'The Nile']), q('ماذا كسر إبراهيم؟', 'What did Ibrahim break?', ['الأصنام', 'The idols'], ['السفينة', 'A ship'], ['الباب', 'A door'])],
      'اسأل: كيف عرف إبراهيم أن الأصنام لا تنفع؟', 'Ask: how did Ibrahim know the idols could not help?'),
    lesson('p3', 'يوسف ويونس', 'Yusuf and Yunus',
      [see(card('🌾'), 'رمى إخوة يوسف أخاهم في البئر حسدًا. صبر، ثم صار أمينًا على خزائن مصر، ولما جاءوه سامحهم.', 'Yusuf’s brothers threw him in a well out of envy. He was patient, came to keep Egypt’s stores, and forgave them.'), see(card('🐋', 'لَا إِلَٰهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ'), 'ابتلع الحوت يونس عليه السلام، فدعا الله بهذا الدعاء، فنجّاه. (سورة الأنبياء: 87)', 'The whale swallowed Yunus. He called on Allah with these words and was saved. (Quran 21:87)')],
      [q('أين ألقى الإخوة يوسف؟', 'Where did the brothers throw Yusuf?', ['في البئر', 'In a well'], ['في البحر', 'In the sea'], ['في النار', 'In a fire']), q('ماذا فعل يوسف بإخوته في النهاية؟', 'What did Yusuf do in the end?', ['سامحهم', 'Forgave them'], ['حبسهم', 'Jailed them'], ['طردهم', 'Sent them off']), q('من ابتلعه الحوت؟', 'Who was swallowed by the whale?', ['يونس عليه السلام', 'Yunus'], ['يوسف عليه السلام', 'Yusuf'], ['موسى عليه السلام', 'Musa']), q('ماذا فعل يونس في بطن الحوت؟', 'What did Yunus do inside?', ['دعا الله', 'Called on Allah'], ['نام', 'Slept'], ['غضب', 'Got angry'])],
      'قصة يوسف طويلة: قسّمها على ليالٍ، وقف كل ليلة عند سؤال.', 'Yusuf’s story is long: spread it over nights and stop each time at a question.'),
    lesson('p4', 'موسى وعيسى', 'Musa and ‘Isa',
      [see(card('🌊'), 'أمر الله موسى عليه السلام أن يضرب البحر بعصاه، فانشق طريقًا، ونجا المؤمنون من فرعون.', 'Allah told Musa to strike the sea with his staff. A path opened and the believers escaped Pharaoh.'), see(card('🌴'), 'وعيسى عليه السلام ابن مريم، خلقه الله بلا أب، وتكلم في المهد، وكان يشفي المرضى بإذن الله.', '‘Isa, son of Maryam, was created without a father, spoke in the cradle, and healed the sick by Allah’s leave.')],
      [q('ماذا حدث للبحر لما ضربه موسى بعصاه؟', 'What happened to the sea?', ['انشق', 'It split'], ['جف كله', 'It all dried up'], ['تجمد', 'It froze']), q('ممن نجا موسى وقومه؟', 'From whom did they escape?', ['فرعون', 'Pharaoh'], ['أبرهة', 'Abrahah'], ['أبي لهب', 'Abu Lahab']), q('من أم عيسى عليه السلام؟', 'Who was the mother of ‘Isa?', ['مريم', 'Maryam'], ['آمنة', 'Aminah'], ['هاجر', 'Hajar']), q('بإذن من كان عيسى يشفي المرضى؟', 'By whose leave did ‘Isa heal?', ['بإذن الله', 'By Allah’s leave'], ['بنفسه', 'By himself'])],
      'شدّد على العبارة «بإذن الله»: المعجزة من الله وحده.', 'Stress “by Allah’s leave”: the miracle is from Allah alone.')
  ];

  L.add({
    id: 'islamic', ar: 'الدراسات الإسلامية', en: 'Islamic Studies',
    leadAr: 'نعرف ربنا، ونتعلم عبادتنا، ونعيش أخلاق نبينا ﷺ.', leadEn: 'Know our Lord, learn our worship, live the manners of our Prophet ﷺ.',
    noteAr: 'محتوى أولي مبسّط للأطفال، ويُستحسن أن يراجعه متخصص شرعي. في مسائل الفروع اتبع ما تعمل به أسرتك.', noteEn: 'A simplified first course; a qualified reviewer is recommended. In details of practice, follow your family’s school.',
    units: [
      { icon: '💚', ar: 'العقيدة', en: 'Faith', subAr: 'أركان الإسلام والإيمان', subEn: 'Pillars of Islam and of faith', lessons: faith },
      { icon: '🕌', ar: 'العبادات', en: 'Worship', subAr: 'الوضوء والصلاة ورمضان والحج', subEn: 'Wudu, prayer, Ramadan, Hajj', lessons: worship },
      { icon: '🤲', ar: 'أذكار يومي', en: 'Daily du‘as', subAr: 'أدعية صحيحة لكل موقف', subEn: 'Authentic words for each moment', lessons: duas },
      { icon: '🌷', ar: 'الأخلاق', en: 'Manners', subAr: 'حديث وموقف واختيار', subEn: 'A hadith, a situation, a choice', lessons: manners },
      { icon: '🏜️', ar: 'السيرة النبوية', en: 'Seerah', subAr: 'من المولد إلى فتح مكة', subEn: 'From birth to the opening of Makkah', lessons: seerah },
      { icon: '🚢', ar: 'قصص الأنبياء', en: 'Stories of the prophets', subAr: 'عِبر من القرآن', subEn: 'Lessons from the Quran', lessons: prophets }
    ]
  });

  // Everything a religious reviewer must read, as plain Arabic (tools/build_religious_review.py makes the sheet).
  window.JameaReview = function () {
    // an animated icon goes back to its emoji, so the reviewer's sheet reads the same as before
    function plain(html) { var d = document.createElement('div'); d.innerHTML = String(html).replace(/<img class="j-noto"[^>]*createTextNode\('([^']*)'\)[^>]*>/g, '$1').replace(/<\/(div|p|b|i)>/g, ' $&'); return d.textContent.replace(/\s+/g, ' ').trim(); }
    function first(v) { return typeof v === 'string' ? v : v[0]; }
    var mean = window.JameaQuran.meanings, names = window.JAMEA_QURAN.names;
    var surahs = Object.keys(mean).sort(function (a, b) { return (a === '1' ? 0 : 200 - a) - (b === '1' ? 0 : 200 - b); }).map(function (n) {
      return { id: 'q' + n, title: names[n][0], rows: ['المعنى: ' + mean[n][0]].concat(mean[n][2].map(function (w) { return w[0] + ': ' + w[1]; })) };
    });
    var tajweed = L.lessons('quran').filter(function (l) { return !l.surah; }).map(function (l) { return { id: l.id, title: l.ar, rows: l.see.map(function (s) { return s.ar; }) }; });
    return [{ title: 'معاني السور', lessons: surahs }, { title: 'التجويد المبسّط', lessons: tajweed }].concat(L.tracks.islamic.units.map(function (u) {
      return { title: u.ar, lessons: u.lessons.map(function (l) {
        return { id: l.id, title: l.ar, rows: l.see.map(function (s) { return plain(s.html() + ' ') + ' — ' + s.ar; }).concat(l.bank.map(function (x) {
          return x.items ? x.ask + '. الجواب: ' + x.items.map(first).join(' ← ') : x.ask + ' الجواب: ' + first(x.opts[0]);
        })) };
      }) };
    }));
  };
})();
