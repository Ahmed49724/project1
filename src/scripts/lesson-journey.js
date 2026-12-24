/* ============================================================
   LESSON JOURNEY — one short station at a time
   ------------------------------------------------------------
   A letter page holds 15 activities in one long scroll. A child of
   five sees a wall; a teacher hunts for the next activity. Here the
   same activities are shown as a few short stations:

     hear and say → build → shape → read → play and discover → extra games

   - «ألعاب إضافية» is a shelf: every game of the lesson as a card, the
     returned games (extra-games.js) first. A card opens its game.

   - The activities themselves are not moved or changed: a station
     only decides which of them are visible.
   - «اعرض الكل» gives the teacher the full page back, and the choice
     is remembered on this device.
   - Each station carries a short "how to present it" note.
   - Nothing is locked: the teacher leads the lesson.
   ============================================================ */
(function () {
  'use strict';

  const SHOW_ALL_KEY = 'jamea_learn_show_all';
  const T = (ar, en) => (typeof currentLang !== 'undefined' && currentLang === 'en' ? en : ar);

  /* ---------- the teacher's tip in Arabic while the child's screen stays English ---------- */
  const TIP_KEY = 'jamea_tip_ar';
  let tipInArabic = false;
  try { tipInArabic = localStorage.getItem(TIP_KEY) === '1'; } catch (e) {}

  // Writes a tip into its paragraph. In the English interface, a tip that exists in both
  // languages also gets a button that changes this paragraph only. learn-core.js uses it too.
  function fillTip(p, ar, en, format = text => text) {
    if (!T('', 'en') || !ar || !en) { p.innerHTML = format(T(ar, en) || ar); return; }
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tip-lang-btn';
    const draw = () => {
      p.innerHTML = format(tipInArabic ? ar : en);
      p.lang = tipInArabic ? 'ar' : 'en';
      p.dir = tipInArabic ? 'rtl' : 'ltr';
      button.textContent = tipInArabic ? 'Read tip in English' : 'قراءة الإرشاد بالعربية';
      button.lang = tipInArabic ? 'en' : 'ar';
    };
    button.addEventListener('click', () => {
      tipInArabic = !tipInArabic;
      try { localStorage.setItem(TIP_KEY, tipInArabic ? '1' : '0'); } catch (e) {}
      draw();
    });
    draw();
    p.after(button);
  }

  // The Montessori shelf: the word bag of extra-games.js, then the six games of montessori-games.js.
  const MONTESSORI = ['x-bag', 'm-train', 'm-baskets', 'm-3part', 'm-alphabet', 'm-sandpaper', 'm-action'];
  const EXTRA = own => ({ icon: '🎲', ar: 'ألعاب إضافية', en: 'Extra games', extra: true, secs: [...MONTESSORI, 'x-spot', 'x-hunt', 'x-count', 'x-sort', 'x-detective', ...own],
    tipAr: 'هذه المحطة للمكافأة أو لمراجعة سريعة في يوم آخر. دع الطفل يختار اللعبة بنفسه، وتكفي لعبتان في الجلسة.',
    tipEn: 'Use this station as a reward or a quick review on another day. Let the child choose; two games are enough for one sitting.' });

  // The emojis that Google Noto has an animated picture of (keys without \uFE0F). Any other emoji stays as text.
  const NOTO_ANIMATED = {
    '🎯': '1f3af', '⏰': '23f0', '⏳': '23f3', '👂': '1f442', '🔎': '1f50e', '📚': '1f4da', '🎡': '1f3a1', '🎠': '1f3a0',
    '⚡': '26a1', '❌': '274c', '🏆': '1f3c6', '✨': '2728', '⚽': '26bd', '✍': '270d', '✏': '270f', '❓': '2753',
    '💬': '1f4ac', '🎲': '1f3b2', '🌟': '1f31f', '🌈': '1f308', '🪄': '1fa84', '🔮': '1f52e', '💯': '1f4af', '🔔': '1f514',
    '💡': '1f4a1', '👀': '1f440', '🎉': '1f389', '🌱': '1f331', '💚': '1f49a', '❤': '2764', '💧': '1f4a7', '🌍': '1f30d',
    '🔥': '1f525', '🚀': '1f680', '⚖': '2696', '🙌': '1f64c', '👋': '1f44b', '💪': '1f4aa', '🙂': '1f642', '🏠': '1f3e0',
    '🍃': '1f343', '🌅': '1f305', '🌇': '1f307', '👏': '1f44f', '👍': '1f44d', '👑': '1f451', '💎': '1f48e', '🎈': '1f388',
    '🎊': '1f38a', '✅': '2705'
  };

  // The animated picture of an emoji. The emoji itself is returned when there is no picture or the
  // device asks for less motion, and it takes the picture's place when that cannot load.
  function notoIcon(emoji, size = 48) {
    const clean = String(emoji || '').replace(/\uFE0F/g, '').trim();
    const code = NOTO_ANIMATED[clean];
    if (!code || window.JameaCare.get().calm || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return emoji;
    return `<img class="j-noto" src="https://fonts.gstatic.com/s/e/notoemoji/latest/${code}/512.webp" alt="" width="${size}" height="${size}" loading="lazy" decoding="async" onerror="this.replaceWith(document.createTextNode('${String(emoji).replace(/'/g, '')}'))">`;
  }

  // section → picture on the shelf
  const PICTURES = {
    '3': '🪄', '4': '🪄', '5': '✍️', '6': '📚', '6.5': '🎡', '6.89': '⚡', '6.91': '👀',
    '7': '❓', '8': '💡', '9': '❌', '10': '🌟', football: '⚽', '4-cards': '💬',
    split: '📚', wheel: '🎡', speed: '⚡', cups: '👀', missing: '❓', questions: '❓',
    story: '💡', xo: '❌', quran: '🌟', detective: '🔎',
    'x-spot': '🎯', 'x-hunt': '⏰', 'x-count': '💯', 'x-sort': '🪄', 'x-detective': '🔎',
    'm-train': '🚂', 'm-baskets': '🧺', 'm-3part': '🃏', 'm-alphabet': '🔤', 'm-sandpaper': '✋', 'm-action': '🏃'
  };
  const DEFAULT_PICTURE = '🎲';

  function gameIconHtml(name) {
    if (name === 'x-bag') return `<span class="lj-game-ico" aria-hidden="true">${window.JameaExtra.bagImg('bag.png', 'lj-game-bag')}</span>`;
    const emoji = PICTURES[name] || PICTURES[name.replace(/^[a-z]+-/, '')] || DEFAULT_PICTURE;
    return `<span class="lj-game-ico" aria-hidden="true">${notoIcon(emoji, 64)}</span>`;
  }

  const LETTER_STATIONS = [
    { icon: '👂', ar: 'اسمع وقول', en: 'Hear & say', secs: ['dna', '2-motors', '2'],
      tipAr: 'قل الصوت بنفسك ثلاث مرات قبل أن تطلبه: «هذا صوت…»، ثم «أين صوت…؟»، ثم «ما هذا الصوت؟». لا تنتقل حتى ينطقه الطفل وحده.',
      tipEn: 'Say the sound yourself three times first: "This is…", then "Show me…", then "What is this?". Move on when the child says it alone.' },
    { icon: '🪄', ar: 'وصّل', en: 'Build', secs: ['3', '4'],
      tipAr: 'مرّر إصبعك تحت المقطع بلا توقف بين الصوتين. إن توقف الطفل فقل الصوت الأول ومدّه حتى يلحق بالثاني.',
      tipEn: 'Slide your finger under the blend without a gap. If the child stops, hold the first sound until they join the second.' },
    { icon: '✍️', ar: 'شكل الحرف', en: 'Shape', secs: ['5', '7'],
      tipAr: 'قبل الاختيار اسأل: «أين الحرف؟ أول الكلمة أم وسطها أم آخرها؟». دع الطفل يرسم الشكل بإصبعه في الهواء.',
      tipEn: 'Before choosing, ask: "Start, middle or end of the word?" Let the child trace the shape in the air.' },
    { icon: '📚', ar: 'اقرأ', en: 'Read', pick: true, secs: ['6', '6.5', '6.89'],
      tipAr: 'الدقة قبل السرعة. إن أخطأ الطفل فأشر إلى الحرف ولا تقل الكلمة؛ امنحه خمس ثوانٍ ليصحح نفسه.',
      tipEn: 'Accuracy before speed. On an error, point to the letter instead of saying the word, and wait five seconds.' },
    { icon: '🎯', ar: 'العب واكتشف', en: 'Play', pick: true, secs: ['x-bag', '6.91', '8', '9', '10', 'football'],
      tipAr: 'اختر لعبة أو اثنتين، لا كلها. اختم بالقصة أو الآية: يبحث الطفل عن حرفه في نص حقيقي.',
      tipEn: 'Pick one or two games, not all. End with the story or verse: the child finds the letter in real text.' },
    EXTRA([])
  ];

  const stageStations = [
    { icon: '👂', ar: 'تعرّف', en: 'Meet it', parts: ['dna', 'selectors', 'motors', '2-motors', '2'],
      tipAr: 'قارن أمام الطفل بين المقطع بالعلامة ومن غيرها، واسأله: «ماذا تغيّر في الصوت؟» قبل أن تشرح القاعدة.',
      tipEn: 'Show the syllable with and without the mark and ask "What changed?" before giving the rule.' },
    { icon: '📚', ar: 'اقرأ', en: 'Read', pick: true, parts: ['3', '4-cards', '5', '4', 'wheel', 'speed'],
      tipAr: 'ابدأ بالمقطع ثم الكلمة. اطلب من الطفل أن يشير إلى العلامة وهو يقرأها.',
      tipEn: 'Syllable first, then the word. Ask the child to point to the mark while reading it.' },
    { icon: '🎯', ar: 'العب واكتشف', en: 'Play', pick: true, parts: ['cups', 'missing', 'xo', 'story', 'quran', 'detective'],
      tipAr: 'لعبة «كمّل الناقص» هي مقياس الفهم: من يحلها وحده فهم العلامة.',
      tipEn: '"Missing part" is the real check: a child who solves it alone has understood the mark.' },
    { extra: true, parts: ['questions'] }
  ];

  const ENGLISH_STATIONS = [
    { icon: '👂', ar: 'اسمع وقول', en: 'Hear & say', secs: ['enletter-dna', 'enletter-motors', 'enletter-car'],
      tipAr: 'انطق صوت الحرف لا اسمه: s هي «سسس» وليست «إس». انتبه للجسر المكتوب تحت الحرف، ففيه الفرق عن العربية.',
      tipEn: 'Say the sound, not the name: s is "sss", not "ess". The note under the letter says how it differs from Arabic.' },
    { icon: '🪄', ar: 'وصّل', en: 'Blend', secs: ['enletter-two', 'enletter-three'],
      tipAr: 'القراءة هنا من اليسار إلى اليمين: ضع إصبعك على أول حرف من اليسار دائمًا.',
      tipEn: 'Reading goes left to right: always start with a finger on the left letter.' },
    { icon: '✍️', ar: 'شكل الحرف', en: 'Shape', secs: ['enletter-shapes', 'enletter-missing'],
      tipAr: 'الحرف الإنجليزي له شكلان: كبير وصغير، ولا يتصل بجاره.',
      tipEn: 'Each letter has two forms, capital and small, and never joins its neighbour.' },
    { icon: '📚', ar: 'اقرأ', en: 'Read', pick: true, secs: ['enletter-split', 'enletter-wheel', 'enletter-speed'],
      tipAr: 'احذر الحركة الزائدة: stop وليست «إستوب».',
      tipEn: 'Watch for an extra vowel: stop, not "istop".' },
    { icon: '🎯', ar: 'العب', en: 'Play', pick: true, secs: ['x-bag', 'enletter-cups', 'enletter-story', 'enletter-xo', 'finale'],
      tipAr: 'لعبة أو اثنتان تكفيان، ثم القصة.',
      tipEn: 'One or two games are enough, then the story.' },
    EXTRA([])
  ];

  const forLevel = level => stageStations.map(s => (s.extra ? EXTRA(s.parts.map(p => level + '-' + p)) : Object.assign({}, s, { secs: s.parts.map(p => level + '-' + p) })));

  // The tile games read where the tiles sit on screen, so they (re)start when their station shows.
  const call = (name, arg) => () => { if (typeof window[name] === 'function') window[name](arg); };
  const RESTART = {
    '3': call('initTwoLetterXO'), '4': call('initThreeLetterXO'), '6': call('initSplitWordsXO'),
    'enletter-two': call('englishLetterTwoXO'), 'enletter-three': call('englishLetterThreeXO'), 'enletter-split': call('englishLetterSplitXO')
  };
  ['sukoon', 'madd', 'shadda', 'tanween'].forEach(level => {
    RESTART[level + '-3'] = call('initLevelPuzzleXO', level + '-syllables');
    RESTART[level + '-4'] = call('initLevelPuzzleXO', level + '-words');
    RESTART[level + '-5'] = call('initLevelPuzzleXO', level + '-cards');
    RESTART[level + '-4-cards'] = RESTART[level + '-4'];
  });

  [...MONTESSORI, 'x-spot', 'x-hunt', 'x-count', 'x-sort'].forEach(name => { RESTART[name] = () => window.JameaExtra.start(name); });

  const heroText = id => { const el = document.getElementById(id); return el ? el.textContent : ''; };
  const LESSONS = {
    'letter-screen': { stations: LETTER_STATIONS, key: () => heroText('ui-hero-letter') },
    'sukoon-screen': { stations: forLevel('sukoon'), key: () => 'sukoon' },
    'madd-screen': { stations: forLevel('madd'), key: () => 'madd ' + heroText('ui-hero-madd') },
    'shadda-screen': { stations: forLevel('shadda'), key: () => 'shadda' },
    'tanween-screen': { stations: forLevel('tanween'), key: () => 'tanween' },
    'english-letter-screen': { stations: ENGLISH_STATIONS, key: () => heroText('ui-hero-enletter') }
  };

  const state = {};              // screen id → { key, at, visited:Set, started:Set }
  let showAll = false;
  try { showAll = localStorage.getItem(SHOW_ALL_KEY) === '1'; } catch (e) {}

  const layoutOf = id => document.querySelector('#' + id + ' .letter-layout');

  function sectionName(el) {
    if (el.dataset && el.dataset.section) return el.dataset.section;
    if (el.id === 'section-football-review') return 'football';
    if (el.classList.contains('letter-finale-section') || el.querySelector(':scope > #enletter-done')) return 'finale';
    // The closing "back to the menu" card of the advanced stages has no section name.
    if (el.classList.contains('step-section') && el.querySelector(':scope > .next-level-btn, :scope .next-level-btn')) return 'finale';
    return '';
  }

  function build(id) {
    const layout = layoutOf(id);
    if (!layout || layout.querySelector(':scope > .lj-bar')) return;
    const bar = document.createElement('nav');
    bar.className = 'lj-bar';
    const tip = document.createElement('details');
    tip.className = 'lj-tip';
    const picker = document.createElement('div');
    picker.className = 'lj-pick';
    const shelf = document.createElement('div');
    shelf.className = 'lj-shelf';
    const foot = document.createElement('div');
    foot.className = 'lj-foot';
    const back = layout.querySelector(':scope > .letter-nav');
    if (back) back.after(bar, tip, picker, shelf); else layout.prepend(bar, tip, picker, shelf);
    layout.append(foot);
    bar.addEventListener('click', e => {
      const b = e.target.closest('[data-lj]');
      if (b) go(id, +b.dataset.lj, true);
      if (e.target.closest('.lj-all')) toggleAll(id);
    });
    tip.addEventListener('click', e => { if (e.target.closest('.lj-all')) toggleAll(id); });
    picker.addEventListener('click', e => {
      const b = e.target.closest('[data-pick]');
      if (!b) return;
      state[id].picked[state[id].at] = b.dataset.pick;
      apply(id); render(id);
    });
    shelf.addEventListener('click', e => {
      const b = e.target.closest('[data-game]');
      if (!b) return;
      state[id].game = b.dataset.game;
      if (b.dataset.game) worked({ kind: 'game', id: b.dataset.game });
      apply(id); render(id);
      if (b.dataset.game) window.scrollTo({ top: shelf.getBoundingClientRect().top + window.scrollY - 92 - layoutOf(id).querySelector('.lj-bar').offsetHeight, behavior: 'instant' });
      else window.scrollTo({ top: 0, behavior: 'instant' });
    });
    foot.addEventListener('click', e => {
      const b = e.target.closest('[data-lj]');
      if (b) go(id, +b.dataset.lj, true);
    });
  }

  function render(id) {
    const layout = layoutOf(id), st = state[id], list = LESSONS[id].stations;
    if (!layout || !st) return;
    const bar = layout.querySelector(':scope > .lj-bar');
    bar.setAttribute('aria-label', T('محطات الدرس', 'Lesson stations'));
    bar.innerHTML = '<div class="lj-steps">' + list.map((s, i) => {
      const on = !showAll && i === st.at, done = st.visited.has(i) && !on;
      return `<button type="button" class="lj-step${on ? ' is-on' : ''}${done ? ' is-done' : ''}" data-lj="${i}"${on ? ' aria-current="step"' : ''}>
        <span class="lj-dot" aria-hidden="true">${done ? '✓' : notoIcon(s.icon, 26)}</span><span class="lj-name">${T(s.ar, s.en)}</span></button>`;
    }).join('') + `</div><button type="button" class="lj-all" aria-pressed="${showAll}">${showAll ? T('محطة محطة', 'One by one') : T('اعرض الكل', 'Show all')}</button>${window.JameaCare.toolsButton()}`;

    const tip = layout.querySelector(':scope > .lj-tip');
    tip.hidden = showAll;
    tip.innerHTML = `<summary>${T('ركن المعلم: كيف تقدّم هذه المحطة', 'Teacher: how to present this station')}</summary><p></p><button type="button" class="lj-all lj-all-tip">${T('اعرض الكل', 'Show all')}</button>`;
    fillTip(tip.querySelector('p'), list[st.at].tipAr, list[st.at].tipEn);

    const picker = layout.querySelector(':scope > .lj-pick');
    const options = pickable(id);
    picker.hidden = options.length < 2;
    picker.innerHTML = options.map(o =>
      `<button type="button" class="lj-chip${o.name === st.picked[st.at] ? ' is-on' : ''}" data-pick="${o.name}" aria-pressed="${o.name === st.picked[st.at]}">${o.title}</button>`).join('');

    centre(bar.querySelector('.lj-steps')); centre(picker);

    const shelf = layout.querySelector(':scope > .lj-shelf');
    shelf.hidden = showAll || !list[st.at].extra;
    shelf.innerHTML = shelf.hidden ? '' : st.game
      ? `<button type="button" class="lj-chip lj-back" data-game="">${T('كل الألعاب', 'All games')}</button>`
      : shelfHtml(id);

    const foot = layout.querySelector(':scope > .lj-foot');
    const finale = [...layout.children].find(el => sectionName(el) === 'finale');
    layout.append(...(finale ? [finale, foot] : [foot]));
    const next = list[st.at + 1], prev = st.at > 0;
    foot.hidden = showAll;
    foot.innerHTML = window.JameaCare.moveButton() + (prev ? `<button type="button" class="lj-prev" data-lj="${st.at - 1}">${T('السابق', 'Back')}</button>` : '') +
      (next ? `<button type="button" class="lj-next" data-lj="${st.at + 1}"><small>${T('المحطة التالية', 'Next station')}</small><span>${next.icon} ${T(next.ar, next.en)}</span></button>` : '');
  }

  // Bring the chosen step or chip into its strip, without moving the page.
  function centre(strip) {
    const on = strip && strip.querySelector('.is-on');
    if (!on || strip.scrollWidth <= strip.clientWidth) return;
    const a = on.getBoundingClientRect(), b = strip.getBoundingClientRect();
    strip.scrollLeft += a.left + a.width / 2 - (b.left + b.width / 2);
  }

  function shelfHtml(id) {
    const list = LESSONS[id].stations, extra = list.find(s => s.extra);
    const group = (title, games) => (games.length ? `<h3>${title}</h3><div class="lj-games">${games.map(g =>
      `<button type="button" class="lj-game" data-game="${g.name}">${gameIconHtml(g.name)}<b>${g.title}</b></button>`).join('')}</div>` : '');
    return group(T('أنشطة منتسوري', 'Montessori Activities'), activities(id, MONTESSORI)) +
      group(T('ألعاب إضافية', 'Extra games'), activities(id, extra.secs.filter(name => !MONTESSORI.includes(name)))) +
      group(T('كل ألعاب الدرس', 'All the lesson games'), list.filter(s => s.pick).flatMap(s => activities(id, s.secs.filter(name => !extra.secs.includes(name)))));
  }

  // In a "pick" station the child sees one activity, and chooses among the rest by name.
  function pickable(id) {
    const st = state[id], station = LESSONS[id].stations[st.at];
    return showAll || !station.pick ? [] : activities(id, station.secs);
  }
  function activities(id, names) {
    const found = [...layoutOf(id).children].map(el => ({ el, name: sectionName(el) }));
    return names.map(name => found.find(f => f.name === name))
      .filter(f => f && f.name !== 'finale' && f.el.childElementCount && f.el.style.display !== 'none' && !f.el.classList.contains('stage-hidden'))
      .map(f => {
        const t = ['.sec-title-ar', '.stage-title', '.section-heading'].map(q => f.el.querySelector(q)).find(Boolean);
        const own = t && [...t.childNodes].filter(n => n.nodeType === 3 || !n.matches('small, .section-badge, .gi')).map(n => n.textContent).join(' ');
        const halves = (own || '').split(/[·—]/);
        const small = T('', 'en') && f.el.querySelector('.stage-title-en');
        const text = (small ? small.textContent : T('', 'en') && halves[1] || halves[0]).replace(/\(.*?\)/g, '').replace(/\s+/g, ' ').trim();
        return { name: f.name, title: f.name === 'football' ? T('مباراة كرة', 'Football') : f.name === 'x-detective' ? T('محقق الحروف', 'Letter detective') : /-questions$/.test(f.name) ? T('أدوات الاستفهام', 'Question words') : text || f.name };
      });
  }

  function apply(id) {
    const layout = layoutOf(id), st = state[id], lesson = LESSONS[id];
    layout.classList.toggle('lj-extra', !showAll && !!lesson.stations[st.at].extra);
    const station = lesson.stations[st.at], known = new Set(lesson.stations.flatMap(s => s.secs));
    const options = pickable(id).map(o => o.name);
    if (options.length && !options.includes(st.picked[st.at])) st.picked[st.at] = options[0];
    const shown = [];
    let n = 0;
    [...layout.children].forEach(el => {
      const name = sectionName(el);
      if (el.classList.contains('stage-step')) { el.classList.toggle('lj-off', !showAll); return; }
      if (!name) return;
      // A section may stand in two stations (the word bag); one no station knows about stays reachable in the last.
      const here = known.has(name) ? station.secs.includes(name) : st.at === lesson.stations.length - 1;
      const on = showAll || (station.extra ? (st.game ? name === st.game : name === 'finale') : here && (!options.includes(name) || name === st.picked[st.at]));
      el.classList.toggle('lj-off', !on);
      if (!on) return;
      shown.push(name);
      const badge = el.querySelector('.section-badge');
      if (badge && !badge.classList.contains('gi-host') && !el.classList.contains('stage-hidden')) badge.textContent = String(++n);
    });
    requestAnimationFrame(() => {
      restCar();
      shown.forEach(name => {
        if (!RESTART[name] || st.started.has(name)) return;
        st.started.add(name);
        try { RESTART[name](); } catch (e) { console.warn('journey:', name, e); }
      });
      window.dispatchEvent(new Event('resize'));       // the car canvas measures its box again
    });
    try { if (typeof initSectionDots === 'function') initSectionDots(); } catch (e) {}
  }

  // The car draws 60 times a second. While its station is closed it sleeps, so the
  // other games stay smooth on a weak phone.
  function restCar() {
    const games = [];
    try { games.push(phaserGame); } catch (e) {}
    try { games.push(PhaserManager.getGame()); } catch (e) {}
    new Set(games).forEach(g => {
      if (!g || !g.isBooted || !g.loop || !g.canvas) return;
      const seen = !!g.canvas.offsetParent;
      if (seen && !g.loop.running) g.loop.wake();
      else if (!seen && g.loop.running) g.loop.sleep();
    });
  }
  setInterval(restCar, 1000);

  const STATION_WEIGHT = 0.5;       // two stations are as much work as one short lesson
  // mission.js ticks its steps from this
  function worked(detail) { document.dispatchEvent(new CustomEvent('jamea:worked', { detail })); }

  function go(id, at, scroll) {
    const st = state[id];
    if (!st) return;
    if (showAll) { showAll = false; remember(); }
    st.game = '';
    if (at > st.at && !st.visited.has(st.at)) window.JameaCare.worked(STATION_WEIGHT);
    st.visited.add(st.at);
    st.at = Math.max(0, Math.min(LESSONS[id].stations.length - 1, at));
    worked({ kind: 'station', screen: id, at: st.at });
    apply(id); render(id);
    if (scroll) window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function remember() { try { localStorage.setItem(SHOW_ALL_KEY, showAll ? '1' : '0'); } catch (e) {} }
  function toggleAll(id) {
    showAll = !showAll; remember();
    apply(id); render(id);
  }

  function start(id) {
    if (!LESSONS[id] || !layoutOf(id)) return;
    build(id);
    const key = LESSONS[id].key(), old = state[id];
    // Changing the practice letter inside a stage keeps the child on the same station.
    if (window.JameaExtra) window.JameaExtra.attach(id, layoutOf(id));
    if (!old || old.key !== key) state[id] = { key, game: '', at: 0, visited: new Set(), started: new Set(), picked: {} };
    else old.started = new Set();
    apply(id); render(id);
  }

  function install() {
    const show = window._showScreen;
    if (typeof show !== 'function' || show._ljWrapped) return;
    const wrapped = function (id) {
      const r = show.apply(this, arguments);
      const dash = document.getElementById('dashboard-screen');
      if (dash) dash.style.display = 'none';            // a lesson can be opened by a direct link
      if (LESSONS[id]) setTimeout(() => start(id), 0);
      return r;
    };
    wrapped._ljWrapped = true;
    window._showScreen = wrapped;

    const setLang = window.setLanguage;
    if (typeof setLang === 'function') {
      window.setLanguage = function () {
        const r = setLang.apply(this, arguments);
        const open = Object.keys(state).find(id => layoutOf(id).offsetParent);
        if (open && window.JameaExtra) {               // the extra games are written in the page's language
          window.JameaExtra.attach(open, layoutOf(open));
          state[open].started.forEach(name => { if (/^[xm]-/.test(name)) state[open].started.delete(name); });
          apply(open);
        }
        Object.keys(state).forEach(render);
        const letter = heroText('ui-hero-letter');
        if (letter && typeof renderLetterSound === 'function') renderLetterSound(letter);
        document.dispatchEvent(new CustomEvent('jamea:lang'));
        return r;
      };
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install);
  else install();
  window.JameaJourney = { go, start, state, fillTip, notoIcon };
})();
