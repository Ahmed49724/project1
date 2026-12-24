/* ============================================================
   EXTRA GAMES — the games that had left the lesson pages, back again
   ------------------------------------------------------------
   The word bag, spot it, race the clock, count it, put the letters
   in order — plus the letter detective.
   One set of game sections serves every lesson: it moves to the
   lesson that is open and plays with that lesson's own words.

   Shared rules: a miss costs nothing (the tile shakes, the child tries
   again), a round is short, and the words shown are words the child
   can already read. lesson-journey.js shows the sections.
   ============================================================ */
(function () {
  'use strict';

  const T = (ar, en) => (typeof currentLang !== 'undefined' && currentLang === 'en' ? en : ar);
  const shuffle = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const uniq = list => [...new Set(list.filter(Boolean))];
  const plain = w => w.replace(/[\u064B-\u0655\u0670ـ]/g, '');
  const sound = name => { try { window[name] && window[name](); } catch (e) {} };
  const stars = n => { try { addStars(n); } catch (e) {} };

  /* ---------- the words of the lesson that is open ---------- */
  // «بًا»: the alef that carries a tanween is written, not read, so it stays with its letter.
  function units(word) {
    if (/[A-Za-z]/.test(word)) return window.jameaEnPieces ? window.jameaEnPieces(word) : [...word];
    const out = [];
    for (const ch of word) {
      if (/[\u064B-\u0655\u0670]/.test(ch) && out.length) out[out.length - 1] += ch;
      else if (/[اى]/.test(ch) && out.length && /\u064B/.test(out[out.length - 1])) out[out.length - 1] += ch;
      else if (ch !== 'ـ') out.push(ch);
    }
    return out;
  }
  const hasLetter = L => w => { const p = plain(w); return L === 'أ' ? /[أإآ]/.test(p) : p.includes(L[0]); };
  // (the alef of «وَالشَّمْسِ» is silent: it is not a madd)
  const MADD = { 'ا': /(?<!^[وفبكلت]\u064E)(?<=\u064E\u0651?|\u0651\u064E)ا|^[وفبكلت]\u064Eا(?![ء-ي][\u0651\u0652]|ل(?![ً-ْ]))/, 'و': /\u064F\u0651?و(?![\u064B-\u0652])|\u0651\u064Fو(?![\u064B-\u0652])/, 'ي': /\u0650\u0651?ي(?![\u064B-\u0652])|\u0651\u0650ي(?![\u064B-\u0652])/ };
  const MADD_WORDS = {
    'ا': ['بَابُ', 'تَاجُ', 'دَارُ', 'نَارُ', 'عَامُ', 'قَالَ'],
    'و': ['تُوتُ', 'حُوتُ', 'نُورُ', 'سُورُ', 'دُودُ', 'عُودُ'],
    'ي': ['تِينُ', 'فِيلُ', 'طِينُ', 'دِينُ', 'رِيحُ', 'عِيدُ']
  };
  const OPEN_WORDS = ['كَتَبَ', 'قَرَأَ', 'ذَهَبَ', 'وَلَدُ', 'قَلَمُ', 'جَمَلُ', 'رَجُلُ', 'سَمَكُ'];

  function lessonOf(screen) {
    const level = screen.replace('-screen', '');
    const bank = name => ((window.ADVANCED_LEVELS_DB || {})[name] || { words: [] }).words;
    if (level === 'letter') {
      const key = document.getElementById('ui-hero-letter').textContent.trim(), data = lettersDB[key];
      if (!data) return null;
      const has = hasLetter(key), before = ARABIC_LETTERS.slice(0, ARABIC_LETTERS.indexOf(key));
      const pool = L => [].concat(lettersDB[L].cardWords || [], lettersDB[L].splitWords || [], lettersDB[L].xoWords || []);
      const words = uniq(pool(key)).filter(has);
      return { id: key, mark: key, words, others: uniq(before.flatMap(pool)).filter(w => !has(w)), has, counts: w => [...plain(w)].filter(c => (key === 'أ' ? /[أإآ]/.test(c) : c === key[0])).length,
        ask: T('أين الكلمة التي فيها حرف', 'Which word has the letter') };
    }
    if (level === 'english-letter') {
      const x = window.jameaEnLetter;
      if (!x) return null;
      return { id: 'en ' + x.letter, mark: x.letter, words: uniq(x.words), others: uniq(x.others), en: true, ask: T('أين الكلمة التي فيها صوت', 'Which word has the sound'),
        counts: w => units(w).filter(p => p === x.letter).length };
    }
    if (level === 'madd') {
      const char = (window.currentMaddChar || 'ا'), re = MADD[char];
      return { id: 'madd ' + char, mark: char, words: uniq(bank('madd')), others: uniq(Object.keys(MADD_WORDS).filter(c => c !== char).flatMap(c => MADD_WORDS[c]).concat(OPEN_WORDS)).filter(w => !re.test(w)),
        ask: T('أين الكلمة التي فيها مدّ بحرف', 'Which word has the long vowel') };
    }
    if (level === 'english') {
      const x = window.jameaEnGroup;
      return x ? { id: 'en-group ' + x.letter, mark: x.letter, words: uniq(x.words), others: uniq(x.others), en: true, ask: T('أين الكلمة التي فيها صوت', 'Which word has the sound') } : null;
    }
    const marks = { sukoon: ['ـْ', /\u0652/, T('أين الكلمة التي فيها سكون', 'Which word has a sukoon')], shadda: ['ـّ', /\u0651/, T('أين الكلمة التي فيها شدة', 'Which word has a shadda')], tanween: ['ـً ـٌ ـٍ', /[\u064B-\u064D]/, T('أين الكلمة التي فيها تنوين', 'Which word has a tanween')] };
    if (!marks[level]) return null;
    const re = marks[level][1];
    return { id: level, mark: marks[level][0], words: uniq(bank(level)).filter(w => re.test(w)), others: OPEN_WORDS.concat(MADD_WORDS['ا'], MADD_WORDS['و'], MADD_WORDS['ي']).filter(w => !re.test(w)), ask: marks[level][2] };
  }

  /* ---------- the pictures of the word bag ---------- */
  // em: the emoji; img: our own picture in public/bag, used instead of the emoji when there is one.
  // aka: first letters of other names a child may give the picture («هلال» is also «قمر»), so it
  // is never offered as a wrong answer for those letters.
  const pic = (w, em, { img = '', aka = '' } = {}) => ({ w, em, img, aka: aka.split(' ') });
  const BAG_AR = {
    'أ': [pic('أَسَد', '🦁', { img: 'lion.png', aka: 'ل' }), pic('أَرْنَب', '🐰', { img: 'rabbit.png' }), pic('أَنَانَاس', '🍍')],
    'ب': [pic('بَطَّة', '🦆', { img: 'duck.png' }), pic('بِطْرِيق', '🐧', { img: 'penguin.png' }), pic('بَقَرَة', '🐄', { aka: 'ث' })],
    'ت': [pic('تُفَّاحَة', '🍎', { img: 'apple.png' }), pic('تِمْسَاح', '🐊', { img: 'crocodile.png' }), pic('تَاج', '👑')],
    'ث': [pic('ثَعْلَب', '🦊'), pic('ثُعْبَان', '🐍', { aka: 'ح أ' }), pic('ثَوْر', '🐂', { aka: 'ب' })],
    'ج': [pic('جَمَل', '🐪', { aka: 'ن' }), pic('جَزَر', '🥕'), pic('جَرَس', '🔔')],
    'ح': [pic('حِصَان', '🐴', { aka: 'خ ف' }), pic('حُوت', '🐳'), pic('حَقِيبَة', '🎒', { aka: 'ش' })],
    'خ': [pic('خَرُوف', '🐑', { aka: 'ن غ ك' }), pic('خُبْز', '🍞', { aka: 'ع ت' }), pic('خَيْمَة', '⛺')],
    'د': [pic('دُبّ', '🐻'), pic('دَجَاجَة', '🐔', { aka: 'ف' }), pic('دَرَّاجَة', '🚲', { aka: 'ع ب' })],
    'ذ': [pic('ذُرَة', '🌽'), pic('ذِئْب', '🐺'), pic('ذَهَب', '🥇', { aka: 'م' })],
    'ر': [pic('رَجُل', '👨', { aka: 'أ' }), pic('رُوبُوت', '🤖', { aka: 'إ أ' }), pic('رِسَالَة', '💌', { aka: 'ظ ق' })],
    'ز': [pic('زَرَافَة', '🦒'), pic('زَهْرَة', '🌸', { aka: 'و' }), pic('زَوْرَق', '🚤', { aka: 'ق م ل' })],
    'س': [pic('سَمَكَة', '🐟', { aka: 'ح' }), pic('سَيَّارَة', '🚗', { aka: 'ع' }), pic('سَاعَة', '⌚')],
    'ش': [pic('شَمْس', '☀️', { img: 'sun.png' }), pic('شَجَرَة', '🌳'), pic('شَمْعَة', '🕯️')],
    'ص': [pic('صَقْر', '🦅', { aka: 'ن ط' }), pic('صَارُوخ', '🚀'), pic('صَابُون', '🧼')],
    'ض': [pic('ضِفْدَع', '🐸'), pic('ضِرْس', '🦷', { aka: 'س' }), pic('ضَوْء', '💡', { aka: 'م ل ن' })],
    'ط': [pic('طَائِرَة', '✈️'), pic('طَبْل', '🥁'), pic('طَمَاطِم', '🍅', { aka: 'ب ق' })],
    'ظ': [pic('ظَرْف', '✉️', { aka: 'ر ب' }), pic('ظَبْي', '🦌', { aka: 'غ أ' }), pic('ظِلّ', '👤', { aka: 'ر ش' })],
    'ع': [pic('عِنَب', '🍇'), pic('عُصْفُور', '🐦', { aka: 'ط' }), pic('عَسَل', '🍯')],
    'غ': [pic('غَزَال', '🦌', { aka: 'ظ أ' }), pic('غَيْمَة', '☁️', { aka: 'س' }), pic('غُورِيلَّا', '🦍', { aka: 'ق' })],
    'ف': [pic('فِيل', '🐘', { img: 'elephant.png' }), pic('فَرَاشَة', '🦋'), pic('فَرَاوِلَة', '🍓')],
    'ق': [pic('قِطَّة', '🐱', { img: 'cat.png', aka: 'هـ ب' }), pic('قَمَر', '🌕', { aka: 'ب' }), pic('قَلَم', '✏️', { aka: 'م' })],
    'ك': [pic('كِتَاب', '📖', { aka: 'م' }), pic('كَلْب', '🐶', { aka: 'ج', img: 'dog.png' }), pic('كُرَة', '⚽')],
    'ل': [pic('لَيْمُون', '🍋'), pic('لُعْبَة', '🧸', { aka: 'د' }), pic('لَبَن', '🥛', { aka: 'ح ك' })],
    'م': [pic('مَوْز', '🍌'), pic('مِفْتَاح', '🔑'), pic('مَسْجِد', '🕌', { aka: 'ج' })],
    'ن': [pic('نَمْلَة', '🐜', { img: 'ant.png', aka: 'ح' }), pic('نَحْلَة', '🐝', { aka: 'ح' }), pic('نَجْمَة', '⭐')],
    'هـ': [pic('هِلَال', '🌙', { aka: 'ق' }), pic('هَدِيَّة', '🎁', { aka: 'ص ع' }), pic('هَاتِف', '📱', { aka: 'ج م ت' })],
    'و': [pic('وَرْدَة', '🌹', { aka: 'ز' }), pic('وَرَقَة', '📄', { aka: 'ص' }), pic('وَلَد', '👦', { aka: 'ط ص' })],
    'ي': [pic('يَد', '✋', { aka: 'ك' }), pic('يَمَامَة', '🕊️', { aka: 'ح ط' }), pic('يَقْطِين', '🎃', { aka: 'ق' })]
  };
  const BAG_EN = {
    s: [pic('sun', '☀️', { img: 'sun.png' }), pic('snake', '🐍'), pic('sock', '🧦')],
    a: [pic('ant', '🐜', { img: 'ant.png', aka: 'i b' }), pic('apple', '🍎', { img: 'apple.png' }), pic('alligator', '🐊', { aka: 'c' })],
    t: [pic('tent', '⛺'), pic('tiger', '🐯'), pic('tomato', '🍅')],
    i: [pic('insect', '🐞', { aka: 'l b' }), pic('iguana', '🦎', { aka: 'l' }), pic('ill', '🤒', { aka: 's' })],
    p: [pic('penguin', '🐧', { img: 'penguin.png' }), pic('pizza', '🍕'), pic('pig', '🐷')],
    n: [pic('nose', '👃'), pic('nut', '🥜', { aka: 'p' }), pic('noodles', '🍜', { aka: 's b' })],
    c: [pic('cat', '🐱', { img: 'cat.png' }), pic('car', '🚗'), pic('carrot', '🥕')],
    k: [pic('key', '🔑'), pic('kite', '🪁'), pic('kangaroo', '🦘')],
    e: [pic('egg', '🥚'), pic('elephant', '🐘', { img: 'elephant.png' }), pic('envelope', '✉️', { aka: 'l m' })],
    h: [pic('hat', '🎩'), pic('horse', '🐴'), pic('house', '🏠')],
    r: [pic('rabbit', '🐰', { img: 'rabbit.png', aka: 'b' }), pic('rocket', '🚀'), pic('robot', '🤖')],
    m: [pic('mouse', '🐭'), pic('moon', '🌙'), pic('monkey', '🐵')],
    d: [pic('duck', '🦆', { img: 'duck.png' }), pic('dog', '🐶', { aka: 'p', img: 'dog.png' }), pic('dolphin', '🐬')],
    g: [pic('goat', '🐐'), pic('guitar', '🎸'), pic('grapes', '🍇')],
    o: [pic('octopus', '🐙'), pic('orange', '🍊'), pic('ox', '🐂', { aka: 'b c' })],
    u: [pic('umbrella', '☂️'), pic('up', '⬆️', { aka: 'a' }), pic('unlock', '🔓', { aka: 'l o' })],
    l: [pic('lion', '🦁', { img: 'lion.png' }), pic('lemon', '🍋'), pic('leaf', '🍃')],
    f: [pic('fish', '🐟'), pic('frog', '🐸'), pic('fox', '🦊')],
    b: [pic('ball', '⚽', { aka: 'f s' }), pic('bee', '🐝', { aka: 'i' }), pic('banana', '🍌')],
    j: [pic('jet', '✈️', { aka: 'p a' }), pic('jeans', '👖', { aka: 't p' }), pic('juice', '🧃', { aka: 'b d' })],
    z: [pic('zebra', '🦓'), pic('zero', '0️⃣', { aka: 'o n' }), pic('zip', '🤐', { aka: 'f m qu sh' })],
    w: [pic('web', '🕸️', { aka: 's' }), pic('watch', '⌚', { aka: 'c' }), pic('watermelon', '🍉', { aka: 'm' })],
    v: [pic('van', '🚐', { aka: 'b c' }), pic('violin', '🎻'), pic('volcano', '🌋', { aka: 'm' })],
    y: [pic('yo-yo', '🪀'), pic('yarn', '🧶', { aka: 'w b' }), pic('yacht', '⛵', { aka: 'b s' })],
    ch: [pic('chick', '🐥', { aka: 'b d' }), pic('cheese', '🧀'), pic('cherries', '🍒')],
    sh: [pic('ship', '🚢', { aka: 'b' }), pic('sheep', '🐑', { aka: 'l' }), pic('shark', '🦈', { aka: 'f' })],
    th: [pic('thumb', '👍'), pic('three', '3️⃣', { aka: 'n' }), pic('thermometer', '🌡️')],
    qu: [pic('queen', '👸', { aka: 'p' }), pic('question', '❓'), pic('quiet', '🤫', { aka: 'sh' })]
  };
  const BAG_SIZE = 3;
  const SAME_K = ['c', 'k', 'qu'];                 // three spellings that begin with one sound
  const bagKey = L => (L.en ? L.mark : L.id);
  const bagOf = L => (L.en ? BAG_EN : BAG_AR);
  const hasBagItems = L => (bagOf(L)[bagKey(L)] || []).length >= BAG_SIZE;
  // Pictures that cannot be named with the lesson's letter or sound. As many of our own pictures as
  // the right answers have, so the style of a picture never tells which cards are right.
  function bagDistractors(L, taken) {
    const key = bagKey(L), bag = bagOf(L), seen = new Set(taken.map(x => x.em));
    const other = Object.keys(bag).filter(k => k !== key && !(L.en && SAME_K.includes(k) && SAME_K.includes(key))).flatMap(k => bag[k])
      .filter(x => !x.aka.includes(key) && !(L.en && x.w.startsWith(key)));
    const fresh = shuffle(other).filter(x => !seen.has(x.em) && seen.add(x.em));
    const ours = taken.filter(x => x.img).length;
    if (!ours) return fresh.slice(0, BAG_SIZE);
    return [...fresh.filter(x => x.img).slice(0, ours), ...fresh.filter(x => !x.img)].slice(0, BAG_SIZE);
  }
  // public/bag: Vite serves it at /bag/, a plain file server at /public/bag/.
  const bagImg = (file, cls) => `<img class="${cls}" src="/bag/${file}" alt="" decoding="async" draggable="false" onerror="this.onerror=null;this.src='/public/bag/${file}'">`;
  function bagPicture(item) {
    if (item.img) return bagImg(item.img, 'xg-bag-art');
    const journey = window.JameaJourney;
    return journey && journey.notoIcon ? journey.notoIcon(item.em, 112) : item.em;
  }

  /* ---------- the games ---------- */
  const GAMES = {
    'x-bag':    { icon: '🎒', ar: 'حقيبة الكلمات', en: 'Sound bag', ok: L => hasBagItems(L), play: wordBag },
    'x-spot':   { icon: '🎯', ar: 'اكتشف الكلمة', en: 'Spot it', ok: L => L.words.length > 1 && L.others.length > 1, play: spot },
    'x-hunt':   { icon: '⏱️', ar: 'صيد الكلمات', en: 'Word hunt', ok: L => L.words.length > 3 && L.others.length > 3, play: hunt },
    'x-count':  { icon: '🔢', ar: 'كم مرة؟', en: 'How many?', ok: L => !!L.counts && L.words.some(w => L.counts(w) > 1) && L.others.length > 0, play: count },
    'x-sort':   { icon: '🧩', ar: 'رتّب الحروف', en: 'Letter order', ok: L => sortable(L).length > 0, play: sort }
  };
  const sortable = L => L.words.filter(w => { const u = units(w); return u.length >= 2 && u.length <= 6 && new Set(u).size > 1; });

  let lesson = null, run = 0, timer = 0;           // run: a restarted game ignores the timers of the old one
  const body = name => document.getElementById(name + '-body');
  const later = (ms, fn) => { const mine = run; setTimeout(() => { if (mine === run) fn(); }, ms); };
  const word = w => `<bdi class="xg-w" ${lesson.en ? 'dir="ltr" lang="en"' : 'dir="rtl" lang="ar"'}>${w}</bdi>`;
  const mark = after => `<span class="xg-nb"><b class="xg-mark" ${lesson.en ? 'dir="ltr"' : 'lang="ar"'}>${lesson.mark}</b>${after || ''}</span>`;
  const head = (at, of, ask) => `<div class="xg-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${of}" aria-valuenow="${at}"><i style="width:${Math.round(at / of * 100)}%"></i></div><p class="xg-ask">${ask}</p>`;
  const miss = b => { b.classList.remove('is-miss'); void b.offsetWidth; b.classList.add('is-miss'); sound('playErrorPro'); };

  function end(name, text) {
    stars(5); sound('playVictorySound');
    const journey = window.JameaJourney, trophy = journey && journey.notoIcon ? journey.notoIcon('🏆', 80) : '🏆';
    body(name).innerHTML = `<div class="xg-end"><span aria-hidden="true">${trophy}</span><b>${T('أحسنت!', 'Well done!')}</b><p>${text}</p><button type="button" class="xg-go" data-again="${name}">${T('العب مرة أخرى', 'Play again')}</button></div>`;
  }
  // Rounds of "tap the right tile": a miss dims that tile and the child goes on trying.
  function rounds(name, list, draw, summary) {
    let at = 0, first = 0;
    (function next() {
      if (at >= list.length) return end(name, summary(first, list.length));
      const r = draw(list[at]);
      let clean = true, done = false;
      const el = body(name);
      el.innerHTML = head(at, list.length, r.ask) + (r.above || '') + `<div class="xg-tiles">${r.options.map((o, i) => `<button type="button" class="xg-tile" data-i="${i}">${o.html}</button>`).join('')}</div>`;
      el.querySelector('.xg-tiles').onclick = e => {
        const b = e.target.closest('.xg-tile');
        if (!b || done || b.disabled) return;
        if (!r.options[+b.dataset.i].right) { clean = false; miss(b); b.disabled = true; return; }
        done = true; b.classList.add('is-right'); sound('playMatchPro');
        if (clean) first++;
        at++;
        later(850, next);
      };
      if (r.ready) r.ready(el);
    })();
  }
  const firstTry = (n, of) => T(`${n} من ${of} من أول محاولة`, `${n} of ${of} on the first try`);
  const deal = (list, n) => { const out = []; while (out.length < n) out.push(...shuffle(list)); return out.slice(0, n); };

  function spot(name) {
    rounds(name, deal(lesson.words, 8), w => ({
      ask: lesson.ask + ' ' + mark(T('؟', '?')),
      options: shuffle([w, ...shuffle(lesson.others).slice(0, 2)]).map(x => ({ html: word(x), right: x === w }))
    }), firstTry);
  }

  function count(name) {
    const many = lesson.words.filter(w => lesson.counts(w) > 1), one = lesson.words.filter(w => lesson.counts(w) === 1);
    const list = shuffle([...deal(many, 3), ...(one.length ? deal(one, 3) : []), ...deal(lesson.others, 2)]);
    rounds(name, list, w => ({
      ask: T('كم مرة ترى', 'How many times do you see') + ' ' + mark(T('؟', '?')),
      above: `<div class="xg-big">${word(w)}</div>`,
      options: [0, 1, 2, 3].map(n => ({ html: String(n), right: n === lesson.counts(w) }))
    }), firstTry);
  }

  function hunt(name) {
    const el = body(name), SECS = 30, GOAL = 10;      // without the clock the round ends at the goal
    el.innerHTML = `<p class="xg-ask">${T('اصطد كل كلمة فيها', 'Catch every word with')} ${mark()}</p><div class="xg-end"><button type="button" class="xg-go">${T('ابدأ على مهلك', 'Start, no clock')}</button><button type="button" class="xg-soft" data-clock>⏱️ ${T('تحدي 30 ثانية', '30-second challenge')}</button></div>`;
    el.querySelector('.xg-go').onclick = () => begin(false);
    el.querySelector('[data-clock]').onclick = () => begin(true);
    const begin = timed => {
      let left = SECS, hits = 0;
      const deck = () => shuffle([...shuffle(lesson.words).slice(0, 4), ...shuffle(lesson.others).slice(0, 5)]);
      el.innerHTML = `<div class="xg-hud">${timed ? `<span>⏱️ <b data-left>${left}</b></span>` : ''}<span>⭐ <b data-hits>0</b>${timed ? '' : ' / ' + GOAL}</span></div><p class="xg-ask">${T('اصطد كل كلمة فيها', 'Catch every word with')} ${mark()}</p><div class="xg-tiles is-nine"></div>`;
      const grid = el.querySelector('.xg-tiles');
      const fill = () => { grid.innerHTML = deck().map(w => `<button type="button" class="xg-tile" data-right="${lesson.words.includes(w) ? 1 : 0}">${word(w)}</button>`).join(''); };
      fill();
      grid.onclick = e => {
        const b = e.target.closest('.xg-tile');
        if (!b || b.disabled || left <= 0) return;
        if (b.dataset.right !== '1') return miss(b);
        b.disabled = true; b.classList.add('is-right'); hits++; sound('playClickPro');
        el.querySelector('[data-hits]').textContent = hits;
        if (!timed && hits >= GOAL) { left = 0; later(600, finish); return; }
        if (!grid.querySelector('[data-right="1"]:not(:disabled)')) later(350, fill);
      };
      const finish = () => end(name, T(`اصطدت ${hits} كلمة`, `You caught ${hits} words`));
      clearInterval(timer);
      if (!timed) return;
      const mine = run;
      timer = setInterval(() => {
        if (mine !== run || !el.isConnected) return clearInterval(timer);
        if (!el.offsetParent) return;                          // the child is on another station: the clock waits
        const n = el.querySelector('[data-left]');
        left--; if (n) n.textContent = left;
        if (left <= 0) { clearInterval(timer); finish(); }
      }, 1000);
    };
  }

  function sort(name) {
    const list = shuffle(sortable(lesson)).slice(0, 5);
    let at = 0;
    (function next() {
      if (at >= list.length) return end(name, T(`رتّبت ${list.length} كلمات`, `You built ${list.length} words`));
      const target = units(list[at]), placed = [];
      let pool = shuffle(target.map((u, i) => ({ u, i })));
      while (pool.map(p => p.u).join('') === target.join('')) pool = shuffle(pool);
      const el = body(name), dir = lesson.en ? 'ltr' : 'rtl';
      const hear = window.JameaVoice && window.JameaVoice.has(list[at]);
      el.innerHTML = head(at, list.length, T('اضغط الحروف بالترتيب لتكوّن الكلمة', 'Tap the letters in order to build the word')) +
        `<div class="xg-slots" dir="${dir}">${target.map(() => '<span></span>').join('')}</div><div class="xg-tiles" dir="${dir}">${pool.map((p, k) => `<button type="button" class="xg-tile" data-k="${k}">${word(p.u)}</button>`).join('')}</div>` +
        `<div class="xg-row">${hear ? `<button type="button" class="xg-soft" data-hear>🔊 ${T('اسمع الكلمة', 'Hear the word')}</button>` : ''}<button type="button" class="xg-soft" data-hint>💡 ${T('ساعدني', 'Help me')}</button></div>`;
      const put = b => {
        const p = pool[+b.dataset.k], slot = el.querySelectorAll('.xg-slots span')[placed.length];
        placed.push(p.u); slot.innerHTML = word(p.u); slot.className = 'is-full'; b.disabled = true; b.classList.add('is-used'); sound('playClickPro');
        if (placed.length < target.length) return;
        el.querySelector('.xg-slots').outerHTML = `<div class="xg-big is-right">${word(list[at])}</div>`;
        el.querySelector('.xg-row').hidden = true;
        sound('playMatchPro'); if (hear) window.JameaVoice.play(list[at]);
        at++;
        later(1700, next);
      };
      el.querySelector('.xg-tiles').onclick = e => {
        const b = e.target.closest('.xg-tile');
        if (!b || b.disabled) return;
        if (pool[+b.dataset.k].u === target[placed.length]) put(b); else miss(b);
      };
      el.querySelector('[data-hint]').onclick = () => { const b = [...el.querySelectorAll('.xg-tile:not(:disabled)')].find(x => pool[+x.dataset.k].u === target[placed.length]); if (b) put(b); };
      if (hear) el.querySelector('[data-hear]').onclick = () => window.JameaVoice.play(list[at]);
    })();
  }

  // The cards carry no word until they are caught: the child names the picture and listens to its first sound.
  function wordBag(name) {
    const right = shuffle(bagOf(lesson)[bagKey(lesson)]).slice(0, BAG_SIZE);
    const cards = shuffle([...right, ...bagDistractors(lesson, right)]);
    const el = body(name);
    let got = 0;
    el.innerHTML = head(0, BAG_SIZE, (lesson.en ? T('ضع في الحقيبة الصور التي تبدأ بصوت', 'Put in the bag the pictures that start with') : T('ضع في الحقيبة الصور التي تبدأ بحرف', 'Put in the bag the pictures that start with')) + ' ' + mark()) +
      `<div class="xg-bag-stage"><div class="xg-bag-holder">${bagImg('bag.png', 'xg-bag-img')}<b class="xg-bag-badge" ${lesson.en ? 'dir="ltr" lang="en"' : 'lang="ar"'}>${lesson.mark}</b></div>
        <div class="xg-bag-side"><b class="xg-bag-count" dir="ltr">0 / ${BAG_SIZE}</b><div class="xg-bag-loot" aria-hidden="true"></div></div></div>
      <p class="xg-bag-hint" role="status"></p>
      <div class="xg-bag-grid">${cards.map((c, i) => `<button type="button" class="xg-bag-card" data-i="${i}" aria-label="${T('صورة', 'Picture')} ${i + 1}"><span class="xg-bag-pic" aria-hidden="true">${bagPicture(c)}</span><span class="xg-bag-word"></span></button>`).join('')}</div>`;
    const hint = el.querySelector('.xg-bag-hint'), bag = el.querySelector('.xg-bag-img');
    el.querySelector('.xg-bag-grid').onclick = e => {
      const b = e.target.closest('.xg-bag-card');
      if (!b || b.disabled || got >= BAG_SIZE) return;
      const item = cards[+b.dataset.i];
      el.querySelectorAll('.xg-bag-card.is-miss').forEach(x => x.classList.remove('is-miss'));
      if (!right.includes(item)) {
        miss(b);
        hint.innerHTML = lesson.en
          ? T(`هذه لا تبدأ بصوت ${mark()} — جرّب صورة أخرى`, `That doesn't start with ${mark()} — try another!`)
          : T(`هذه لا تبدأ بحرف ${mark()} — جرّب صورة أخرى`, `That doesn't start with ${mark()} — try another!`);
        return;
      }
      got++;
      hint.textContent = '';
      b.disabled = true; b.classList.add('is-right'); b.setAttribute('aria-label', item.w);
      b.querySelector('.xg-bag-word').innerHTML = word(item.w);
      sound('playMatchPro');
      if (lesson.en && window.speakEn) window.speakEn(item.w);
      bag.classList.remove('is-catch'); void bag.offsetWidth; bag.classList.add('is-catch');
      el.querySelector('.xg-bag-loot').insertAdjacentHTML('beforeend', `<span>${bagPicture(item)}</span>`);
      el.querySelector('.xg-bag-count').textContent = `${got} / ${BAG_SIZE}`;
      const bar = el.querySelector('.xg-bar');
      bar.setAttribute('aria-valuenow', got); bar.firstElementChild.style.width = Math.round(got / BAG_SIZE * 100) + '%';
      // time to read (and in English, hear) the last word before the trophy
      if (got === BAG_SIZE) later(1500, () => end(name, right.map(x => word(x.w)).join(T('، ', ', '))));
    };
  }

  // The word shows only while the teacher holds the button.
  function peek(btn, out, html) {
    const show = () => { out.innerHTML = html(); }, hide = () => { out.textContent = ''; };
    btn.onpointerdown = show; btn.onpointerup = btn.onpointerleave = btn.onpointercancel = btn.onblur = hide;
    btn.oncontextmenu = e => e.preventDefault();
    btn.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(); } }; btn.onkeyup = hide;
  }

  /* ---------- sections ---------- */
  const el = html => { const d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; };
  const sectionFor = name => el(`<div class="step-section xg" data-section="${name}"><div class="section-head-row"><div class="section-heading" style="margin-bottom:0;"><span class="section-badge">${GAMES[name].icon}</span> <span class="stage-title"></span></div>
      <button type="button" class="btn-secondary" data-again="${name}"></button></div><div class="xg-body" id="${name}-body"></div></div>`);
  const sections = Object.keys(GAMES).map(sectionFor);
  // Another file's game (montessori-games.js), before any lesson opens: it gets its section and lives by the same rules.
  function add(name, game) { GAMES[name] = game; sections.push(sectionFor(name)); }
  document.addEventListener('click', e => { const b = e.target.closest('[data-again]'); if (b) start(b.dataset.again); });

  function start(name) {
    if (!lesson || !GAMES[name] || !body(name)) return;
    run++; clearInterval(timer);
    GAMES[name].play(name);
  }
  // Called by lesson-journey.js when a lesson opens: the games move to it and take its words.
  function attach(screen, layout) {
    lesson = lessonOf(screen);
    run++; clearInterval(timer);
    const foot = [...layout.children].find(e => e.classList.contains('en-station-foot')) || null;
    sections.forEach(s => {
      const g = GAMES[s.dataset.section];
      s.classList.remove('lj-off', 'en-off');
      s.querySelector('.stage-title').textContent = T(g.ar, g.en);
      s.querySelector('.btn-secondary').innerHTML = '<i class="fas fa-rotate-right"></i> ' + T('إعادة', 'Restart');
      s.querySelector('.xg-body').innerHTML = '';
      s.classList.toggle('stage-hidden', !lesson || !g.ok(lesson));
      layout.insertBefore(s, foot);
    });
    if (typeof window._installFsButtons === 'function') try { window._installFsButtons(); } catch (e) {}
  }

  // The letter detective draws itself (main.js) wherever this box is.
  function detectiveBox() {
    const layout = document.querySelector('#letter-screen .letter-layout');
    if (!layout || document.getElementById('section-detective')) return;
    const box = el('<div data-section="x-detective" id="section-detective" style="display:none"><div id="det-dynamic-container"></div><div id="ui-shapes-compare"></div></div>');
    layout.insertBefore(box, layout.querySelector('.letter-finale-section'));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', detectiveBox); else detectiveBox();

  window.JameaExtra = { attach, start, add, peek, bagImg, games: GAMES, lesson: () => lesson, units,
    bagAr: BAG_AR, bagEn: BAG_EN, bagPicHtml: bagPicture,
    kit: { T, shuffle, plain, sound, stars, later, body, word, mark, head, miss, end } };
})();
