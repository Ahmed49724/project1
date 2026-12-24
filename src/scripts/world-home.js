/* ============================================================
   WORLD HOME — the home page and the teacher's page
   ------------------------------------------------------------
   Home: three tracks in the language of the interface, how far the
   child has come, and one clear next step.
   Teacher (#teacher): what the child has mastered, what needs help,
   what is due for review, a ready plan for today's session, where to
   start by age, and a short report to copy for the family.
   Everything is read from this device; nothing is sent anywhere.
   ============================================================ */
(function () {
  'use strict';
  var L = window.JameaLearn, t = L.t;
  var LEVELS = window.JameaEnglishLevels;          // english-levels.js: the English stages before the islands
  var LEARN = ['math', 'quran', 'islamic'].concat(LEVELS.map(function (x) { return x.id; }));
  function $(sel) { return document.querySelector(sel); }

  function arabic() {
    var done = typeof playerProgress !== 'undefined' && playerProgress.completed ? playerProgress.completed.length : 0;
    return { done: Math.min(done, 28), total: 28 };
  }
  function english() {                               // the four levels, then the islands
    return sum(LEVELS.map(function (x) { return L.summary(x.id); }).concat(islands()));
  }
  function islands() {
    var p = {};
    try { p = JSON.parse(localStorage.getItem('jamea_en_progress_' + (window.studentCode || 'guest'))) || {}; } catch (e) {}
    return { done: (p.done || []).length, total: 7 };
  }
  function pct(s) { return s.total ? Math.round(s.done / s.total * 100) : 0; }
  function bar(s, unit) {
    return '<span class="wh-bar"><i style="width:' + pct(s) + '%"></i></span><span class="wh-count"><bdi dir="ltr">' + s.done + ' / ' + s.total + '</bdi> ' + unit + '</span>';
  }

  /* ---------- home ---------- */
  var CARDS = {
    ar: ['العربي · القرآن · الإسلاميات', 'Arabic · Quran · Islamic Studies', 'العربي والقرآن والإسلاميات', 'Arabic, Quran and Islamic Studies', 'الحروف والقراءة، وجزء عمّ، والعبادات والأخلاق', 'Letters and reading, Juz ‘Amma, worship and manners'],
    en: ['نسخة تجريبية', 'Beta', 'اللغة الإنجليزية', 'English', 'أصوات الحروف ثم القراءة، خطوة خطوة', 'Letter sounds, then reading, step by step'],
    math: ['من العدّ إلى المعادلات', 'From counting to equations', 'الرياضيات', 'Mathematics', 'الأعداد والكسور والجبر بمواد منتسوري', 'Numbers, fractions and algebra with Montessori materials']
  };
  function card(sel, key, status) {
    var el = $(sel), c = CARDS[key];
    if (!el) return;
    el.querySelector('.dash-card-tag').textContent = t(c[0], c[1]);
    el.querySelector('h2').textContent = t(c[2], c[3]);
    el.querySelector('p').textContent = t(c[4], c[5]);
    el.querySelector('.dash-card-cta > span').textContent = t('ادخل المسار', 'Open');
    el.setAttribute('aria-label', t(c[2], c[3]));
    progress(el, status);
  }
  function progress(el, html) {
    var p = el.querySelector('.wh-prog');
    if (!p) { p = document.createElement('div'); p.className = 'wh-prog'; el.querySelector('.dash-card-cta').before(p); }
    p.innerHTML = html;
  }
  function sum(list) { return list.reduce(function (a, s) { return { done: a.done + s.done, total: a.total + s.total }; }, { done: 0, total: 0 }); }

  /* ---------- the last Arabic letter or English stop opened ---------- */
  // Kept per student: { kind: 'letter' | 'en-group' | 'en-letter', id, group, labelAr, labelEn, at }
  function visitKey() { return 'jamea_last_visit_' + (window.studentCode || 'guest'); }
  function lastVisit() {
    try {
      var v = JSON.parse(localStorage.getItem(visitKey()));
      return v && v.kind && v.at > 0 ? v : null;
    } catch (e) { return null; }
  }
  function saveVisit(v) {
    v.at = Date.now();
    try { localStorage.setItem(visitKey(), JSON.stringify(v)); } catch (e) {}
  }
  function isOpen(id) { var el = document.getElementById(id); return !!el && el.style.display === 'block'; }
  function noteLetter() {
    var key = typeof activeLetterKey !== 'undefined' && activeLetterKey;
    if (!key || !lettersDB[key] || !isOpen('letter-screen')) return;
    saveVisit({ kind: 'letter', id: key, labelAr: 'حرف ' + key, labelEn: 'Letter ' + (LETTER_NAMES_EN[key] || '') + ' ' + key });
  }
  // A locked group opens no screen, so it is not a visit.
  function noteEnglish() {
    var group = 0, x = window.jameaEnLetter;
    try { group = +(JSON.parse(localStorage.getItem('jamea_en_progress_' + (window.studentCode || 'guest'))) || {}).last || 0; } catch (e) {}
    if (isOpen('english-letter-screen') && x) saveVisit({ kind: 'en-letter', id: x.letter, group: group, labelAr: 'حرف ' + x.letter, labelEn: 'Letter ' + x.letter });
    else if (isOpen('english-screen')) saveVisit({ kind: 'en-group', id: group, group: group, labelAr: 'المجموعة ' + (group + 1), labelEn: 'Group ' + (group + 1) });
  }
  function noteAfter(name, note) {
    var open = window[name];
    if (typeof open !== 'function') return;
    // main.js and ui-polish.js mark the function they have already wrapped: keep their marks.
    window[name] = Object.assign(function () {
      var r = open.apply(this, arguments);
      try { note(); } catch (e) { console.warn('last visit:', e); }
      return r;
    }, open);
  }
  noteAfter('openLetter', noteLetter);
  // english-stage.js moves between letters with its own inner functions, so its buttons are watched too.
  ['openEnglishStage', 'openEnglishGroup', 'openEnglishLetter', 'englishGroupStep', 'englishLetterStep', 'englishLetterDone', 'englishLetterBack']
    .forEach(function (name) { noteAfter(name, noteEnglish); });

  function resumeVisit(v) {
    if (!v) return;
    if (v.kind === 'letter') {
      if (typeof _navShowBack === 'function') _navShowBack(true);
      window.openLetter(v.id);
      return;
    }
    window.openEnglishGroup(v.group);                    // a letter opens inside its group
    if (!isOpen('english-screen')) window.setDashTrack('en');   // the teacher locked the groups again
    else if (v.kind === 'en-letter') window.openEnglishLetter(v.id);
  }

  // The last lesson tried in Math, Quran or Islamic Studies; once mastered, the next one.
  function lastLesson() {
    var best = null;
    LEARN.forEach(function (id) {
      var data = L.load(id).lessons;
      Object.keys(data).forEach(function (k) { if (data[k].at > (best ? best.at : 0)) best = { track: id, id: k, at: data[k].at, mastered: data[k].mastered }; });
    });
    var half = L.paused();
    if (half && half.at > (best ? best.at : 0)) return half;
    if (!best) return null;
    var same = !best.mastered && L.lessons(best.track).find(function (l) { return l.id === best.id; });
    best.lesson = same || L.nextLesson(best.track);
    return best.lesson ? best : null;
  }
  // Opens what was used last. False when nothing was.
  function resume() {
    var visit = lastVisit(), last = lastLesson();
    if (visit && (!last || visit.at > last.at)) resumeVisit(visit);
    else if (last) L.openLesson(last.track, last.lesson.id);
    else return false;
    return true;
  }
  // The one step to offer: whatever was used last, else nothing (the child chooses).
  function continueButton() {
    var visit = lastVisit(), last = lastLesson(), data, where, what;
    if (visit && (!last || visit.at > last.at)) {
      data = 'data-visit';
      where = visit.kind === 'letter' ? t('اللغة العربية', 'Arabic') : t('الإنجليزية', 'English');
      what = L.esc(t(visit.labelAr, visit.labelEn));
    } else if (last) {
      data = 'data-go="' + last.track + '/' + last.lesson.id + '"';
      where = t(L.tracks[last.track].ar, L.tracks[last.track].en);
      what = t(last.lesson.ar, last.lesson.en);
    } else return '';
    return '<button type="button" class="wh-go" ' + data + '><small>' + t('أكمل في ', 'Continue in ') + where + '</small>' + what + '</button>';
  }
  function drawHome() {
    var dash = document.getElementById('dashboard-screen');
    if (!dash || !L.tracks.math || !window.studentCode) return;
    var dir = t('rtl', 'ltr');
    dash.querySelectorAll('.dashboard-grid').forEach(function (g) { g.dir = dir; });
    var lesson = t('درسًا', 'lessons');
    card('.dash-view-choose .dash-card[onclick*="\'ar\'"]', 'ar', bar(sum([arabic(), L.summary('quran'), L.summary('islamic')]), lesson));
    card('.dash-card-english', 'en', bar(english(), t('خطوة', 'steps')));
    card('.dash-card-math', 'math', bar(L.summary('math'), lesson));
    var inner = [['openArabicJourney', arabic(), t('حرفًا', 'letters')], ['openQuranJourney', L.summary('quran'), lesson], ['openIslamicsJourney', L.summary('islamic'), lesson]];
    inner.forEach(function (x) {
      var el = $('.dash-view-ar .dash-card[onclick*="' + x[0] + '"]');
      if (el) { progress(el, bar(x[1], x[2])); el.querySelector('.dash-card-cta > span').textContent = t('ادخل', 'Open'); }
    });

    var strip = document.getElementById('wh-today');
    if (!strip) {
      strip = document.createElement('div');
      strip.id = 'wh-today'; strip.className = 'wh-today dash-view-choose';
      $('.dash-choose-grid').before(strip);
      strip.onclick = function (e) {
        var b = e.target.closest('button');
        if (!b || b.dataset.mission) return;               // mission.js opens its own steps
        if ('visit' in b.dataset) resumeVisit(lastVisit());
        else if (b.dataset.go) { var p = b.dataset.go.split('/'); L.openLesson(p[0], p[1]); }
        else L.openTrack('teacher');
      };
    }
    strip.dir = dir;
    var html = continueButton();
    drawEnglishLevels();
    window.JameaCare.apply();
    strip.innerHTML = window.JameaMission.html() + html + '<button type="button" class="wh-teacher-btn">📋 ' + t('للمعلم والأهل', 'Teacher and family') + '</button>';
  }

  /* ---------- the Arabic map: the guide and the stages ---------- */
  // The island of each stage is public/worlds/ar-1 … ar-6, in this order.
  var ARABIC_STAGES = [
    ['alphabet', 'الحروف', 'Alphabet'], ['sukoon', 'السكون', 'Sukoon'], ['madd', 'المدود', 'Madd'],
    ['shadda', 'الشدة', 'Shadda'], ['tanween', 'التنوين', 'Tanween'], ['verbs', 'معمل الأفعال', 'Verb Lab']
  ];
  function arabicState(key, lettersDone) {
    if (key === 'alphabet') return lettersDone ? 'done' : 'current';
    if (key === 'verbs') return '';
    // Madd is three stages (madd_a, madd_w, madd_y): one open is enough to enter.
    return playerProgress.unlocked.some(function (k) { return k.split('_')[0] === key; }) ? '' : 'locked';
  }
  // Goes through the map's own buttons, so a stage still locked asks for its stars as before.
  function openArabicStage(key) {
    if (key === 'verbs') { window.openLanguageUnderstanding(); return; }
    window.switchMapNode(key, $('#home-screen .j-node[onclick*="\'' + key + '\'"]'));
    var levels = document.querySelectorAll('#content-' + key + ' .lvl2-btn');
    if (levels.length === 1 && levels[0].classList.contains('unlocked')) levels[0].click();
    else L.glideTo($('#home-screen .dynamic-content-shell'));
  }
  function drawArabicAdventure() {
    var home = document.getElementById('home-screen'), hero = home && home.querySelector('.ar-adv-hero');
    if (!home || !window.studentCode) return;
    if (!hero) {
      hero = document.createElement('section');
      hero.className = 'jw-world ar-adv-hero';
      home.prepend(hero);
      home.addEventListener('click', function (e) {
        var node = e.target.closest('[data-ar-stage]');
        if (node) openArabicStage(node.dataset.arStage);
        else if (e.target.closest('.lvl2-btn')) drawArabicAdventure();     // a stage may have just been unlocked
      });
    }
    var s = arabic(), all = s.done === s.total;
    hero.dir = t('rtl', 'ltr');
    hero.innerHTML = '<div class="ar-adv-top">' + L.guideHtml('arabic-guide.png', 'ar-adv-guide', '<p><b>' +
        (all ? t('ما شاء الله! أتقنت الحروف كلها 🎉', 'Wonderful! You mastered every letter 🎉') : t('أهلًا بك في رحلة العربية!', 'Welcome to your Arabic journey!')) + '</b></p>' +
        '<p><bdi dir="ltr">' + s.done + ' / ' + s.total + '</bdi> ' + t('حرفًا متقنًا', 'letters mastered') + '</p>') + '</div>' +
      '<nav class="jw-adv-path" aria-label="' + t('مراحل العربية', 'Arabic stages') + '">' + ARABIC_STAGES.map(function (x, i) {
        return L.stageNode({ attr: 'data-ar-stage="' + x[0] + '"', img: 'ar-' + (i + 1), name: t(x[1], x[2]), state: arabicState(x[0], all) });
      }).join('') + '</nav>';
  }

  /* ---------- the English map: four levels, then the islands ---------- */
  function drawEnglishLevels() {
    var intro = $('.en-path .en-path-intro'), hero = document.getElementById('en-levels');
    if (!intro || !window.studentCode) return;
    if (!hero) {
      hero = document.createElement('section');
      hero.id = 'en-levels';
      hero.className = 'jw-world';
      intro.before(hero);
      hero.addEventListener('click', function (e) {
        var node = e.target.closest('[data-en-level]');
        if (!node) return;
        if (node.dataset.enLevel === 'islands') L.glideTo(intro); else L.openTrack(node.dataset.enLevel);
      });
    }
    var all = LEVELS.map(function (x) { return Object.assign({ s: L.summary(x.id) }, x); }).concat({ id: 'islands', img: 'en-5', ar: 'القراءة والألعاب', en: 'Reading and games', s: islands() });
    var now = all.find(function (x) { return x.s.done < x.s.total; });
    hero.dir = t('rtl', 'ltr');
    hero.innerHTML = '<div class="jw-adv-bubble is-alone"><p><b>' + (now ? t('أهلًا بك في رحلة الإنجليزية! نحن الآن في: ', 'Welcome to your English journey! We are at: ') + t(now.ar, now.en) : t('أحسنت! أتقنت المستويات كلها 🎉', 'Well done! You mastered every level 🎉')) + '</b></p>' +
        '<p>' + t('أصوات، ثم دمج، ثم الماجيك e، ثم حروف تمشي معًا، ثم قراءة وألعاب.', 'Sounds, then blending, then magic e, then letter teams, then reading and games.') + '</p></div>' +
      '<nav class="jw-adv-path" aria-label="' + t('مستويات الإنجليزية', 'English levels') + '">' + all.map(function (x, i) {
        return L.stageNode({ attr: 'data-en-level="' + x.id + '"', img: x.img, n: i + 1, name: t(x.ar, x.en), state: x.s.done === x.s.total ? 'done' : x === now ? 'current' : '' });
      }).join('') + '</nav>';
  }

  /* ---------- the teacher's page ---------- */
  function stuck() {                 // tried and not yet mastered, latest first
    var out = [];
    LEARN.forEach(function (id) {
      var data = L.load(id).lessons;
      L.lessons(id).forEach(function (l) { var p = data[l.id]; if (p && !p.mastered) out.push({ track: id, lesson: l, p: p }); });
    });
    return out.sort(function (a, b) { return b.p.at - a.p.at; });
  }
  function overview() {
    return [[t('اللغة العربية', 'Arabic'), arabic(), t('حرفًا', 'letters')], [t('القرآن الكريم', 'Quran'), L.summary('quran'), t('درسًا', 'lessons')], [t('الدراسات الإسلامية', 'Islamic Studies'), L.summary('islamic'), t('درسًا', 'lessons')],
      [t('الرياضيات', 'Mathematics'), L.summary('math'), t('درسًا', 'lessons')], [t('الإنجليزية', 'English'), english(), t('خطوة', 'steps')]];
  }
  function plan() {
    var due = LEARN.filter(function (id) { return L.dueLessons(id).length; }), help = stuck()[0], out = [];
    if (due.length) out.push(['5', t('مراجعة: ', 'Review: ') + due.map(function (id) { return t(L.tracks[id].ar, L.tracks[id].en); }).join(t('، ', ', ')), due[0], null, true]);
    else out.push(['5', t('تهيئة: اسأله عمّا تعلمه آخر مرة، ودعه يعلّمك هو', 'Warm-up: ask what was learned last time and let the child teach you')]);
    if (help) out.push(['8', t('أعد بالمادة: ', 'Again, with the material: ') + t(help.lesson.ar, help.lesson.en), help.track, help.lesson.id]);
    LEARN.filter(function (id) { return !help || id !== help.track; }).slice(0, help ? 1 : 2).forEach(function (id) {
      var n = L.nextLesson(id);
      if (n) out.push(['8', t(L.tracks[id].ar, L.tracks[id].en) + ': ' + t(n.ar, n.en), id, n.id]);
    });
    out.push(['4', t('لعبة من صفحة الحرف، ثم يختار الطفل كيف يختم', 'A game from the letter page, then the child chooses how to finish')]);
    return out;
  }
  function report() {
    var list = stuck().slice(0, 3).map(function (x) { return t(x.lesson.ar, x.lesson.en); });
    return t('تقرير جامع · ', 'Jamea report · ') + (window.studentCode || '') + '\n' + overview().map(function (r) { return '• ' + r[0] + ': ' + r[1].done + ' / ' + r[1].total; }).join('\n') +
      (list.length ? '\n' + t('نعمل الآن على: ', 'Working on: ') + list.join(t('، ', ', ')) : '');
  }
  var AGES = [
    ['3–4', 'أصوات الحروف باللمس والحكاية، العدّ حتى 5، سورة الفاتحة والإخلاص سماعًا', 'Letter sounds by touch and story, counting to 5, listening to al-Fatiha and al-Ikhlas'],
    ['5–6', 'قراءة كلمات قصيرة، أصدقاء العشرة، قصار السور، الوضوء، أول مجموعة إنجليزية', 'Short words, friends of ten, short surahs, wudu, the first English group'],
    ['7–8', 'المد والشدة والتنوين، الجمع والطرح بالاستبدال، الضرب، الصلاة والسيرة', 'Madd, shadda, tanween; exchange in + and −; multiplication; prayer and seerah'],
    ['9–10', 'القسمة والكسور، إتمام جزء عمّ، التجويد المبسّط', 'Division and fractions, completing Juz ‘Amma, first tajweed'],
    ['11–12', 'السالب والميزان: المعادلات الأولى', 'Negatives and the balance: first equations'],
    ['13+', 'معادلتان معًا، التحليل، القانون العام', 'Simultaneous equations, factorising, the quadratic formula']
  ];
  var RULES = [
    ['اعرض ببطء وبكلمات قليلة، ثم اترك المادة للطفل.', 'Show slowly with few words, then leave the material to the child.'],
    ['«هذا…»، ثم «أعطني…»، ثم «ما هذا؟». لا تنتقل إلى السؤال الثالث قبل أن ينجح الثاني.', '“This is…”, “Give me…”, “What is this?”. Do not reach the third before the second succeeds.'],
    ['الخطأ معلومة لك: يقول أي درس نعيد، لا أي طفل أضعف.', 'A mistake is information: it tells you which lesson to repeat.'],
    ['امدح الجهد والطريقة: «أعجبني أنك راجعت بنفسك»، لا «أنت عبقري».', 'Praise effort and method: “I like how you checked it yourself.”'],
    ['توقف وهو ما زال راغبًا في المزيد. عشرون دقيقة تكفي الصغير.', 'Stop while the child still wants more. Twenty minutes is enough for a young one.']
  ];
  function drawTeacher(host) {
    var help = stuck().slice(0, 6), mins = plan();
    host.innerHTML = '<header class="jw-head"><div><h1>' + t('للمعلم والأهل', 'Teacher and family') + '</h1><p>' + t('تقدّم الطالب ', 'Progress of ') + '<bdi>' + L.esc(window.studentCode || '') + '</bdi>' + t(' كما هو محفوظ على هذا الجهاز.', ' as saved on this device.') + '</p></div>' +
      '<button type="button" class="jw-soft" data-report>' + t('انسخ تقريرًا', 'Copy a report') + '</button></header>' +
      '<section class="wh-sec"><h2>' + t('حصة اليوم', 'Today’s session') + '</h2><ol class="wh-plan">' + mins.map(function (x) {
        return '<li><b>' + x[0] + ' ' + t('د', 'min') + '</b><span>' + x[1] + '</span>' + (x[2] ? '<button type="button" class="jw-soft" data-open="' + x[2] + (x[3] ? '/' + x[3] : '') + '">' + t('افتح', 'Open') + '</button>' : '') + '</li>';
      }).join('') + '</ol></section>' +
      window.JameaCare.panel() +
      '<section class="wh-sec"><h2>' + t('أين وصل؟', 'How far so far?') + '</h2><div class="wh-over">' + overview().map(function (r) { return '<div><b>' + r[0] + '</b>' + bar(r[1], r[2]) + '</div>'; }).join('') + '</div></section>' +
      '<section class="wh-sec"><h2>' + t('يحتاج إلى إعادة', 'Needs another go') + '</h2>' + (help.length ? '<div class="wh-help">' + help.map(function (x) {
        return '<button type="button" class="jw-lesson" data-open="' + x.track + '/' + x.lesson.id + '"><span class="jw-lesson-n"><bdi dir="ltr">' + Math.round(x.p.last * 100) + '%</bdi></span><span>' + t(x.lesson.ar, x.lesson.en) + '<small>' + t(L.tracks[x.track].ar, L.tracks[x.track].en) + '</small></span></button>';
      }).join('') + '</div>' : '<p class="jw-small">' + t('لا شيء الآن. ستظهر هنا الدروس التي جرّبها الطفل ولم يتقنها بعد.', 'Nothing now. Lessons tried but not yet mastered will show here.') + '</p>') + '</section>' +
      '<section class="wh-sec"><h2>' + t('من أين أبدأ؟', 'Where to start?') + '</h2><p class="jw-small">' + t('العمر تقريبي. ابدأ من حيث ينجح الطفل بسهولة، لا من حيث «يجب» أن يكون.', 'Ages are rough. Start where the child succeeds with ease, not where they “should” be.') + '</p><dl class="wh-ages">' +
        AGES.map(function (a) { return '<div><dt><bdi dir="ltr">' + a[0] + '</bdi></dt><dd>' + t(a[1], a[2]) + '</dd></div>'; }).join('') + '</dl></section>' +
      '<section class="wh-sec"><h2>' + t('أدوات المعلم', 'Teacher tools') + '</h2><p class="jw-small">' + t('سجّل أصوات الحروف مرة واحدة فيسمعها الطفل بصوتك في كل الألعاب. وانقل تقدّم الطالب إلى جهاز آخر بملف: ما أتقنه على الجهازين يبقى كله.', 'Record the letter sounds once and the child hears your voice in every game. Move progress to another device with a file: what was mastered on either device is kept.') + '</p>' +
        '<div class="vs-row"><button type="button" class="jw-soft" data-voice-page>🎙️ ' + t('سجّل صوتك', 'Record your voice') + '</button><button type="button" class="jw-soft" data-save>' + t('احفظ التقدّم في ملف', 'Save progress to a file') + '</button><button type="button" class="jw-soft" data-load>' + t('افتح ملف تقدّم', 'Open a progress file') + '</button></div></section>' +
      '<section class="wh-sec"><h2>' + t('خمس قواعد في الحصة', 'Five rules for the session') + '</h2><ul class="wh-rules">' + RULES.map(function (r) { return '<li>' + t(r[0], r[1]) + '</li>'; }).join('') + '</ul></section>';
    host.onclick = function (e) {
      if (host.dataset.track !== 'teacher') return;
      var b = e.target.closest('button');
      if (!b) return;
      if (window.JameaCare.choose(b)) { var y = window.scrollY; drawTeacher(host); window.scrollTo(0, y); }
      else if (b.dataset.open) { var p = b.dataset.open.split('/'); if (p[1]) L.openLesson(p[0], p[1]); else { L.openTrack(p[0]); L.startReview(p[0]); } }
      else if ('voicePage' in b.dataset) L.openTrack('voice');
      else if ('save' in b.dataset) exportPlatformBackup();
      else if ('load' in b.dataset) triggerPlatformImport();
      else if ('report' in b.dataset) {
        var ok = function () { showToast(t('نُسخ التقرير', 'Report copied'), 2000); }, no = function () { window.prompt(t('انسخ التقرير', 'Copy the report'), report()); };
        if (navigator.clipboard) navigator.clipboard.writeText(report()).then(ok, no); else no();
      }
    };
  }
  L.add({ id: 'teacher', ar: 'للمعلم والأهل', en: 'Teacher and family', units: [], page: drawTeacher });

  /* ---------- keep the home page fresh ---------- */
  var _set = window.setDashTrack;
  window.setDashTrack = function () { var r = _set.apply(this, arguments); drawHome(); return r; };
  var _back = window.backToDashboard;
  window.backToDashboard = function () { var r = _back.apply(this, arguments); drawHome(); return r; };
  document.addEventListener('jamea:lang', drawHome);
  var _show = window._showScreen;
  window._showScreen = Object.assign(function (id) {        // keeps the marks of ui-polish.js, like noteAfter
    var r = _show.apply(this, arguments);
    if (id === 'home-screen') drawArabicAdventure();
    return r;
  }, _show);
  document.addEventListener('jamea:lang', drawArabicAdventure);

  // Works without internet after the first visit (public/sw.js). Needs https or localhost.
  if ('serviceWorker' in navigator && window.isSecureContext) window.addEventListener('load', function () {
    navigator.serviceWorker.register('/sw.js').then(function () { return navigator.serviceWorker.ready; }).then(function (reg) {
      var used = performance.getEntriesByType('resource').filter(function (r) { return /^(script|link|css|img)$/.test(r.initiatorType); }).map(function (r) { return r.name; });
      reg.active.postMessage({ keep: [window.location.origin + '/'].concat(used) });
    }).catch(function (e) { console.warn('Offline copy not available:', e); });
  });
  window.JameaHome = { draw: drawHome, plan: plan, report: report, resume: resume };
})();
