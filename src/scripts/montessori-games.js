/* ============================================================
   MONTESSORI GAMES — six language works from the Montessori shelf
   ------------------------------------------------------------
     m-train      where is the sound: start, middle or end of the word?
     m-baskets    sort pictures into two baskets of easily confused sounds
     m-3part      match pictures and labels, then check with the control cards
     m-alphabet   build the word with the moveable alphabet (consonants red, vowels blue)
     m-sandpaper  trace the letter in the sand
     m-action     read the card, then do it
   They are registered in extra-games.js, which owns the sections, the lesson's words, the
   picture banks and the shared rules: a miss costs nothing, and a round is short.
   Arabic is heard only from the teacher's recordings; English uses speakEn.
   ============================================================ */
(function () {
  'use strict';

  const X = window.JameaExtra;
  if (!X) return;
  const { T, shuffle, plain, sound, stars, later, body, word, mark, head, miss, end } = X.kit;
  const { bagAr, bagEn, bagPicHtml, units } = X;

  /* ---------- pictures ---------- */
  const picture = (w, em, aka = '') => ({ w, em, img: '', aka: aka.split(' ') });
  // Every English picture by its word: the bag's own pictures win over the decodable words' emojis.
  const enPic = {};
  Object.entries(Object.assign({}, window.jameaEnPics, { tie: '👔', fries: '🍟', sheep: '🐑', house: '🏠', toilet: '🚽', statue: '🗽', tiger: '🐯', spider: '🕷️' }))
    .forEach(([w, em]) => { enPic[w] = picture(w, em); });
  Object.values(bagEn).flat().forEach(x => { enPic[x.w] = x; });
  // The bag holds first sounds only. These sounds are heard inside the word.
  const INSIDE = {
    ai: 'rain snail train', oa: 'boat goat soap', ie: 'pie tie fries', ee: 'bee tree sheep', or: 'corn fork horn', ng: 'king ring song', oo: 'moon spoon boot',
    x: 'fox box six', ou: 'cloud mouth house', oi: 'oil point toilet', ue: 'blue glue statue', er: 'letter tiger spider', ar: 'car star shark'
  };

  const lesson = () => X.lesson();
  const keyOf = L => (L.en ? L.mark : L.id);
  const isLetterLesson = L => (L.en ? !!(bagEn[L.mark] || INSIDE[L.mark]) : !!bagAr[L.id]);
  const picsOf = (key, en) => (!en ? bagAr[key] : bagEn[key] || INSIDE[key].split(' ').map(w => enPic[w]));
  const oneName = x => !x.aka.some(Boolean);         // a picture every child calls by the same name
  const distinct = list => { const seen = new Set(); return list.filter(x => !seen.has(x.em) && !seen.has(x.w) && seen.add(x.em) && seen.add(x.w)); };
  const decodable = words => words.map(w => enPic[w]).filter(Boolean);
  // Pictures from outside the lesson's letter, the letters already learned first.
  function otherPics(L) {
    if (L.en) return [...shuffle(decodable(L.others)), ...shuffle(Object.keys(bagEn).filter(k => k !== L.mark).flatMap(k => bagEn[k]).filter(oneName))];
    const at = ARABIC_LETTERS.indexOf(L.id), from = keys => shuffle(keys.flatMap(k => bagAr[k]).filter(oneName));
    return [...from(ARABIC_LETTERS.slice(0, at)), ...from(ARABIC_LETTERS.slice(at + 1))];
  }

  /* ---------- hearing and showing ---------- */
  const canHear = w => (lesson().en ? !!window.speakEn : !!(window.JameaVoice && window.JameaVoice.has(w)));
  const hear = w => { if (!canHear(w)) return; if (lesson().en) window.speakEn(w); else window.JameaVoice.play(w); };
  const langAttr = () => (lesson().en ? 'dir="ltr" lang="en"' : 'dir="rtl" lang="ar"');
  // The picture card. When the word can be heard, a tap says it.
  const cue = x => (canHear(x.w)
    ? `<button type="button" class="mt-cue" data-hear="${x.w}" aria-label="${T('اسمع الكلمة', 'Hear the word')}"><span class="mt-pic" aria-hidden="true">${bagPicHtml(x)}</span><i aria-hidden="true">🔊</i></button>`
    : `<div class="mt-cue"><span class="mt-pic" aria-hidden="true">${bagPicHtml(x)}</span></div>`);
  const HINT = '<p class="xg-bag-hint mt-hint" role="status"></p>';
  const replay = (node, cls) => { node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); };
  function paint(name, html) {
    const el = body(name);
    el.innerHTML = `<div class="mt">${html}</div>`;
    el.firstElementChild.addEventListener('click', e => { const b = e.target.closest('[data-hear]'); if (b) hear(b.dataset.hear); });
    return el;
  }
  const firstTry = (n, of) => T(`${n} من ${of} من أول محاولة`, `${n} of ${of} on the first try`);

  /* ---------- 1. the sound train ---------- */
  const SPOTS = [['start', 'أول الكلمة', 'Start'], ['middle', 'وسط الكلمة', 'Middle'], ['end', 'آخر الكلمة', 'End']];
  const TRAIN_WORDS = 6;
  const isTarget = (L, u) => (L.en ? u === L.mark : L.id === 'أ' ? /[أإآ]/.test(plain(u)) : plain(u) === L.id[0]);
  // The place of the letter, or '' when the word does not fit: the letter comes twice, or it is a
  // long vowel (the و of «حوت» is not the sound وَ).
  function spotOf(L, w) {
    const list = units(w), hits = list.map((u, i) => (isTarget(L, u) ? i : -1)).filter(i => i >= 0), at = hits[0];
    if (hits.length !== 1 || list.length < 2) return '';
    if (!L.en && /[وي]/.test(L.id) && at > 0 && list[at].length === 1) return '';
    return at === 0 ? 'start' : at === list.length - 1 ? 'end' : 'middle';
  }
  // Real words of the reading bank, for أ whose own lesson is syllables only. (أ to خ and ظ are drills.)
  const bankWords = () => ARABIC_LETTERS.slice(ARABIC_LETTERS.indexOf('د')).filter(k => k !== 'ظ').flatMap(k => window.JAMEA_ARABIC.letters[k].words);
  function trainItems(L) {
    const pics = distinct(L.en ? [...decodable(L.words), ...picsOf(L.mark, true)] : [...bagAr[L.id], ...otherPics(L)]).filter(x => spotOf(L, x.w));
    const written = words => shuffle([...new Set(words)].filter(w => spotOf(L, w) && !pics.some(x => x.w === w)).map(w => ({ w })));
    // ن و ي open all their own lesson words, so the bank keeps words with them in the middle and at the end
    let items = [...shuffle(pics), ...written([...L.words, ...(!L.en && window.JAMEA_ARABIC.moreShapes[L.id] || [])])];
    if (!L.en && items.length < TRAIN_WORDS) items = [...items, ...written(bankWords())];
    // one from each place in turn, so the answer is not always the same carriage
    const piles = SPOTS.map(s => items.filter(x => spotOf(L, x.w) === s[0])), out = [];
    while (out.length < TRAIN_WORDS && piles.some(p => p.length)) piles.forEach(p => { if (p.length && out.length < TRAIN_WORDS) out.push(p.shift()); });
    return shuffle(out);
  }
  // Drawn facing left, the way an English word starts; montessori.css turns it round for Arabic.
  const ENGINE = '<svg class="mt-engine" viewBox="0 0 120 110" aria-hidden="true"><path d="M20 22h20l-4 24H24z" fill="#7c4a21"/><rect x="16" y="16" width="28" height="9" rx="4" fill="#d97706"/><rect x="12" y="44" width="66" height="38" rx="17" fill="#dc2626"/><rect x="66" y="22" width="44" height="60" rx="8" fill="#b91c1c"/><rect x="60" y="14" width="56" height="11" rx="5" fill="#d97706"/><rect x="77" y="33" width="24" height="20" rx="5" fill="#fef3c7"/><circle cx="17" cy="60" r="6" fill="#fde68a"/><path d="M4 90l10-13h14v13z" fill="#7c4a21"/><rect x="12" y="79" width="100" height="9" rx="4" fill="#7c4a21"/><g fill="#92400e" stroke="#fcd34d" stroke-width="4"><circle cx="36" cy="93" r="12"/><circle cx="62" cy="93" r="12"/><circle cx="96" cy="93" r="12"/></g></svg>';
  function train(name) {
    const L = lesson(), list = trainItems(L);
    let at = 0, first = 0;
    (function next() {
      if (at >= list.length) return end(name, firstTry(first, list.length));
      const x = list[at], right = spotOf(L, x.w);
      let clean = true, done = false;
      const el = paint(name, head(at, list.length, T('أين تسمع', 'Where do you hear') + ' ' + mark(T('؟', '?'))) +
        (x.em ? cue(x) : `<div class="xg-big">${word(x.w)}</div>`) + '<div class="mt-reveal"></div>' +
        `<div class="mt-train" dir="${L.en ? 'ltr' : 'rtl'}">${ENGINE}${SPOTS.map(([id, ar, en]) => `<button type="button" class="mt-car" data-spot="${id}"><b class="mt-load" aria-hidden="true"></b><span dir="auto">${T(ar, en)}</span></button>`).join('')}</div>` + HINT);
      const hint = el.querySelector('.mt-hint');
      el.querySelector('.mt-train').onclick = e => {
        const b = e.target.closest('.mt-car');
        if (!b || done) return;
        if (b.dataset.spot !== right) {
          clean = false; miss(b);
          hint.textContent = T('قل الكلمة ببطء، واستمع: أين الصوت؟', 'Say the word slowly and listen: where is the sound?');
          return;
        }
        done = true; if (clean) first++;
        hint.textContent = '';
        b.classList.remove('is-miss'); b.classList.add('is-right'); b.querySelector('.mt-load').textContent = L.mark;
        el.querySelector('.mt-reveal').innerHTML = `<bdi class="xg-w" ${langAttr()}>${units(x.w).map(u => (isTarget(L, u) ? `<span class="mt-gold">${u}</span>` : u)).join('')}</bdi>`;
        if (!x.em) el.querySelector('.xg-big').hidden = true;
        sound('playMatchPro'); hear(x.w);
        at++; later(2100, next);
      };
    })();
  }

  /* ---------- 2. the sorting baskets ---------- */
  const PARTNER_AR = { 'أ': 'ع', 'ب': 'ت', 'ت': 'ط', 'ث': 'س', 'ج': 'ح', 'ح': 'هـ', 'خ': 'ح', 'د': 'ض', 'ذ': 'ظ', 'ر': 'ز', 'ز': 'ذ', 'س': 'ص', 'ش': 'س', 'ص': 'س',
    'ض': 'د', 'ط': 'ت', 'ظ': 'ذ', 'ع': 'أ', 'غ': 'ع', 'ف': 'ق', 'ق': 'ك', 'ك': 'ق', 'ل': 'ن', 'م': 'ن', 'ن': 'م', 'هـ': 'ح', 'و': 'ي', 'ي': 'و' };
  // No pair says the same sound (c and k), and none holds the other (x ends in s, qu starts with k).
  const PARTNER_EN = { s: 'z', a: 'e', t: 'd', i: 'e', p: 'b', n: 'm', c: 'g', k: 'g', e: 'i', h: 'f', r: 'l', m: 'n', d: 't', g: 'k', o: 'u', u: 'o', l: 'r', f: 'v', b: 'p', j: 'ch', z: 's',
    w: 'v', v: 'f', y: 'j', ch: 'sh', sh: 'ch', th: 's', qu: 'ch', ai: 'ee', oa: 'oo', ie: 'ee', ee: 'ai', or: 'ar', ng: 'n', oo: 'oa', x: 'sh', ou: 'oa', oi: 'ou', ue: 'oa', er: 'ar', ar: 'or' };
  // Used only when a bag picture has another name that belongs in the other basket («حصان» is also «خيل»).
  const SPARE = { 'ح': picture('حَلِيب', '🥛', 'ل ك'), u: picture('unhappy', '😞', 's') };
  const PER_BASKET = 3;
  function basketItems(L, key, partner) {
    const side = (own, other) => [...shuffle(picsOf(own, L.en)), SPARE[own]].filter(x => x && !x.aka.includes(other))
      .slice(0, PER_BASKET).map(x => Object.assign({ basket: own }, x));
    return shuffle([...side(key, partner), ...side(partner, key)]);
  }
  // The weave: strips that go over and under, each row a little narrower than the one above.
  const WEAVE = [0, 1, 2, 3].map(r => { const cell = (156 - r * 6) / 9; return Array.from({ length: 9 }, (_, c) => `<rect x="${(22 + r * 3 + c * cell).toFixed(1)}" y="${66 + r * 15}" width="${(cell - 1.5).toFixed(1)}" height="13" rx="4" fill="${(r + c) % 2 ? '#c98a45' : '#e3b272'}"/>`).join(''); }).join('');
  const BASKET = `<svg viewBox="0 0 200 140" aria-hidden="true"><path d="M42 56C42 4 158 4 158 56" fill="none" stroke="#a8692c" stroke-width="10" stroke-linecap="round"/><path d="M42 56C42 4 158 4 158 56" fill="none" stroke="#e3b272" stroke-width="4" stroke-dasharray="9 8"/><path d="M16 56h168l-15 66q-2 10-13 10H44q-11 0-13-10z" fill="#a8692c"/>${WEAVE}<rect x="10" y="48" width="180" height="16" rx="8" fill="#b97a38"/><path d="M18 56h164" stroke="#efc78e" stroke-width="4" stroke-dasharray="11 8" stroke-linecap="round"/></svg>`;
  function baskets(name) {
    const L = lesson(), key = keyOf(L), partner = (L.en ? PARTNER_EN : PARTNER_AR)[key], items = basketItems(L, key, partner);
    const ask = !L.en || (bagEn[key] && bagEn[partner])
      ? T('بأي صوت تبدأ الصورة؟ ضعها في سلتها', 'Which sound does it start with? Put it in its basket')
      : T('أي صوت تسمع في الكلمة؟ ضعها في سلتها', 'Which sound do you hear? Put it in its basket');
    let at = 0, first = 0, clean = true, busy = false;
    const el = paint(name, `<div class="mt-top"></div><div class="mt-reveal"></div><div class="mt-baskets">${shuffle([key, partner]).map(k =>
      `<button type="button" class="mt-basket" data-key="${k}" aria-label="${T('سلة', 'Basket')} ${k}"><span class="mt-loot" aria-hidden="true"></span>${BASKET}<b class="mt-medal" ${langAttr()}>${k}</b></button>`).join('')}</div>` + HINT);
    const hint = el.querySelector('.mt-hint'), reveal = el.querySelector('.mt-reveal');
    function next() {
      if (at >= items.length) return end(name, firstTry(first, items.length));
      busy = false; clean = true; reveal.textContent = '';
      el.querySelector('.mt-top').innerHTML = head(at, items.length, ask) + cue(items[at]);
    }
    el.querySelector('.mt-baskets').onclick = e => {
      const b = e.target.closest('.mt-basket');
      if (!b || busy) return;
      const x = items[at];
      if (b.dataset.key !== x.basket) {
        clean = false; miss(b);
        hint.textContent = T('قل اسم الصورة ببطء، ثم جرّب السلة الأخرى', 'Say its name slowly, then try the other basket');
        return;
      }
      busy = true; if (clean) first++;
      hint.textContent = '';
      el.querySelectorAll('.is-miss').forEach(m => m.classList.remove('is-miss'));
      reveal.innerHTML = word(x.w);
      replay(b, 'is-catch');
      b.querySelector('.mt-loot').insertAdjacentHTML('beforeend', `<span>${bagPicHtml(x)}</span>`);
      sound('playMatchPro'); hear(x.w);
      at++; later(1700, next);
    };
    next();
  }

  /* ---------- 3. the three-part cards ---------- */
  const PAIRS = 4;
  function cardPairs(L) {
    const own = distinct([...(L.en ? shuffle(decodable(L.words)) : []), ...shuffle(picsOf(keyOf(L), L.en))]).slice(0, PAIRS / 2);
    return shuffle(distinct([...own, ...otherPics(L)]).slice(0, PAIRS));
  }
  function threePart(name) {
    const pairs = cardPairs(lesson()), labels = shuffle(pairs);
    let chosen = null, got = 0;
    const el = paint(name, head(0, PAIRS, T('اختر صورة، ثم اختر كلمتها', 'Tap a picture, then its word')) +
      `<div class="mt-3p"><div class="mt-3p-row">${pairs.map((x, i) => `<button type="button" class="mt-3p-card mt-3p-pic" data-w="${x.w}" aria-pressed="false" aria-label="${T('صورة', 'Picture')} ${i + 1}"><span class="mt-pic" aria-hidden="true">${bagPicHtml(x)}</span></button>`).join('')}</div>
      <div class="mt-3p-row">${labels.map(x => `<button type="button" class="mt-3p-card mt-3p-word" data-w="${x.w}" aria-pressed="false">${word(x.w)}</button>`).join('')}</div></div>` + HINT);
    const hint = el.querySelector('.mt-hint'), isPic = c => c.classList.contains('mt-3p-pic');
    const choose = b => {
      if (chosen) { chosen.classList.remove('is-picked'); chosen.setAttribute('aria-pressed', 'false'); }
      chosen = b;
      if (b) { b.classList.add('is-picked'); b.setAttribute('aria-pressed', 'true'); }
    };
    el.querySelector('.mt-3p').onclick = e => {
      const b = e.target.closest('.mt-3p-card');
      if (!b || b.disabled) return;
      const other = chosen;
      el.querySelectorAll('.is-miss').forEach(m => m.classList.remove('is-miss'));
      if (!other || isPic(other) === isPic(b)) { choose(other === b ? null : b); sound('playClickPro'); return; }
      choose(null);
      if (other.dataset.w !== b.dataset.w) {
        miss(b); replay(other, 'is-miss');
        hint.textContent = T('اقرأ أول حرف في الكلمة، ثم جرّب مرة أخرى', 'Read the first letter of the word, then try again');
        return;
      }
      got++; hint.textContent = '';
      [b, other].forEach(c => { c.disabled = true; c.classList.add('is-right'); });
      const bar = el.querySelector('.xg-bar');
      bar.setAttribute('aria-valuenow', got); bar.firstElementChild.style.width = got / PAIRS * 100 + '%';
      sound('playMatchPro'); hear(b.dataset.w);
      if (got === PAIRS) later(1500, () => controlCards(name, pairs));
    };
  }
  function controlCards(name, pairs) {
    stars(5); sound('playVictorySound');
    paint(name, `<h3 class="mt-control-title">${T('بطاقات المراقبة', 'Control Cards')}</h3><p class="xg-ask">${T('قارن وتأكد بنفسك', 'Look and check your work')}</p>
      <div class="mt-3p-row">${pairs.map(x => `<div class="mt-3p-card mt-control"><i aria-hidden="true">✓</i><span class="mt-pic" aria-hidden="true">${bagPicHtml(x)}</span>${word(x.w)}</div>`).join('')}</div>
      <div class="xg-row"><button type="button" class="xg-go" data-again="${name}">${T('العب مرة أخرى', 'Play again')}</button></div>`);
  }

  /* ---------- 4. the moveable alphabet ---------- */
  const MAT_WORDS = 5, MAX_PIECES = 6, DISTRACTORS = 3;
  const isVowel = (L, p) => (L.en ? /^[aeiou]/ : /^[اويأإآى]/).test(p);
  const LOOKALIKES = [['c', 'k', 'ck', 'qu'], ['ا', 'أ', 'إ', 'آ']];   // never offered as wrong letters for each other
  function matItems(L) {
    const fits = x => { const n = units(x.w).length; return n >= 2 && n <= MAX_PIECES; };
    const readable = L.en ? [...shuffle(decodable(L.words)), ...shuffle(decodable(L.others))] : [];
    return distinct([...readable, ...shuffle(picsOf(keyOf(L), L.en)), ...otherPics(L)]).filter(fits).slice(0, MAT_WORDS);
  }
  function wrongLetters(L, pieces) {
    const all = L.en ? [...'aeioustpnmdgbfhlrck'] : ['ا', 'و', 'ي', ...ARABIC_LETTERS.filter(k => !/[أوي]/.test(k)).map(k => k[0])];
    const free = shuffle(all).filter(p => !pieces.includes(p) && !LOOKALIKES.some(g => g.includes(p) && pieces.some(q => g.includes(q))));
    const vowel = free.find(p => isVowel(L, p)), consonants = free.filter(p => !isVowel(L, p));
    return (vowel ? [vowel, ...consonants] : consonants).slice(0, DISTRACTORS);
  }
  function alphabet(name) {
    const L = lesson(), list = matItems(L), dir = L.en ? 'ltr' : 'rtl';
    const kind = p => (isVowel(L, p) ? 'is-vowel' : 'is-cons');
    let at = 0;
    (function next() {
      if (at >= list.length) return end(name, T(`كوّنت ${list.length} كلمات`, `You built ${list.length} words`));
      const x = list[at], target = units(x.w).map(u => (L.en ? u : plain(u)));
      const tray = shuffle([...target, ...wrongLetters(L, target)]);
      let placed = 0;
      const el = paint(name, head(at, list.length, T('ما هذه؟ كوّن الكلمة بالحروف', 'What is it? Build the word')) +
        `<div class="mt-mat">${cue(x)}<div class="mt-slots" dir="${dir}">${target.map(() => '<span></span>').join('')}</div></div>
        <div class="mt-tray" dir="${dir}">${tray.map((p, i) => `<button type="button" class="mt-letter ${kind(p)}" data-i="${i}">${word(p)}</button>`).join('')}</div>` + HINT +
        `<div class="xg-row"><button type="button" class="xg-soft" data-help>💡 ${T('ساعدني', 'Help me')}</button></div>`);
      const hint = el.querySelector('.mt-hint'), help = el.querySelector('[data-help]');
      const put = b => {
        const slot = el.querySelectorAll('.mt-slots span')[placed];
        slot.innerHTML = word(target[placed]); slot.className = 'is-full ' + kind(target[placed]);
        b.disabled = true; hint.textContent = ''; placed++;
        sound('playClickPro');
        if (placed < target.length) return;
        el.querySelector('.mt-slots').outerHTML = `<div class="xg-big is-right mt-joined">${word(x.w)}</div>`;
        el.querySelector('.mt-tray').classList.add('is-done'); help.disabled = true;
        sound('playMatchPro'); hear(x.w);
        at++; later(2000, next);
      };
      el.querySelector('.mt-tray').onclick = e => {
        const b = e.target.closest('.mt-letter');
        if (!b || b.disabled) return;
        if (tray[+b.dataset.i] === target[placed]) return put(b);
        miss(b);
        hint.textContent = placed ? T('قل الكلمة ببطء: ما الصوت التالي؟', 'Say the word slowly: what comes next?') : T('قل الكلمة ببطء: ما أول صوت؟', 'Say the word slowly: what comes first?');
      };
      help.onclick = () => put([...el.querySelectorAll('.mt-letter:not(:disabled)')].find(b => tray[+b.dataset.i] === target[placed]));
    })();
  }

  /* ---------- 5. the sandpaper letter ---------- */
  const BOARD = { w: 640, h: 480 }, GLYPH = { w: 440, h: 340 };
  const MAX_FONT = 440;                              // bigger, and the strokes grow thicker than a finger's trace
  const INK = 44, REACH = 34, STEP = 10;             // the trace's width, how near counts, the grid of points
  const ENOUGH = 0.8;                                // the share of the letter that must be traced
  // Where the pen starts, as a share of the letter's box (dots included). It snaps to the nearest ink.
  const START = { 'أ': [0.5, 0.45], 'ب': [1, 0], 'ت': [1, 0.45], 'ث': [1, 0.55], 'ج': [0, 0.1], 'ح': [0, 0.1], 'خ': [0, 0.35], 'د': [0.4, 0], 'ذ': [0.4, 0.45], 'ر': [1, 0], 'ز': [1, 0.45], 'س': [1, 0.1], 'ش': [1, 0.5],
    'ص': [0.5, 0.4], 'ض': [0.5, 0.5], 'ط': [0.3, 0.8], 'ظ': [0.3, 0.8], 'ع': [0.75, 0.1], 'غ': [0.75, 0.35], 'ف': [0.85, 0.45], 'ق': [0.8, 0.45], 'ك': [1, 0], 'ل': [1, 0], 'م': [0.4, 0.1], 'ن': [1, 0.4], 'هـ': [0.7, 0], 'و': [0.6, 0.2], 'ي': [0.95, 0.1],
    s: [1, 0.1], a: [0.1, 0.15], t: [0.4, 0], i: [0.5, 0.45], c: [1, 0.15], e: [0.1, 0.5], d: [0.8, 0.4], g: [0.95, 0.1], o: [0.7, 0], l: [0.3, 0], f: [1, 0.1], j: [0.7, 0.4], q: [0.95, 0.1] };
  const TOP_LEFT = [0, 0];                           // every other English letter
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const boxOf = list => {
    const xs = list.map(p => p.x), ys = list.map(p => p.y), x = Math.min(...xs), y = Math.min(...ys);
    return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
  };
  function sandpaper(name) {
    const L = lesson(), letter = keyOf(L), family = L.en ? '600 {}px "Baloo 2", sans-serif' : '600 {}px "Noto Naskh Arabic", serif';
    const fontOf = size => family.replace('{}', size);
    const el = paint(name, `<div class="xg-bar"><i style="width:0"></i></div><p class="xg-ask">${T('تتبّع الحرف بإصبعك وقل صوته', 'Trace the letter with your finger and say its sound')}</p>
      <div class="mt-sand"><canvas class="mt-guide" width="${BOARD.w}" height="${BOARD.h}" role="img" aria-label="${T('الحرف', 'Letter')} ${letter}"></canvas><canvas class="mt-ink" width="${BOARD.w}" height="${BOARD.h}" aria-hidden="true"></canvas></div>
      <p class="mt-banner" role="status"></p><div class="xg-row"><button type="button" class="xg-soft" data-clear>${T('امسح وجرّب تاني', 'Clear & trace again')}</button></div>`);
    const guide = el.querySelector('.mt-guide'), ink = el.querySelector('.mt-ink'), pen = ink.getContext('2d');
    const bar = el.querySelector('.xg-bar i'), banner = el.querySelector('.mt-banner'), clearBtn = el.querySelector('[data-clear]');
    let points = [], box = null, pointer = null, last = null, traced = 0, covered = 0, done = false;

    function setText(g, font) { g.font = font; g.direction = L.en ? 'ltr' : 'rtl'; g.textAlign = 'left'; }
    function inkPoints(text, x, y, font) {           // the points of the grid that lie on the written letter
      const c = document.createElement('canvas');
      c.width = BOARD.w; c.height = BOARD.h;
      const g = c.getContext('2d', { willReadFrequently: true });
      setText(g, font); g.fillText(text, x, y);
      const alpha = g.getImageData(0, 0, BOARD.w, BOARD.h).data, out = [];
      for (let py = 0; py < BOARD.h; py += STEP) for (let px = 0; px < BOARD.w; px += STEP) if (alpha[(py * BOARD.w + px) * 4 + 3] > 128) out.push({ x: px, y: py, hit: false });
      return out;
    }
    function drawGuide() {
      const g = guide.getContext('2d'), TRY = 200;
      g.clearRect(0, 0, BOARD.w, BOARD.h);
      setText(g, fontOf(TRY));
      let m = g.measureText(letter);
      const fit = Math.min(GLYPH.w / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight), GLYPH.h / (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent));
      const font = fontOf(Math.min(MAX_FONT, Math.floor(TRY * fit)));
      setText(g, font);
      m = g.measureText(letter);
      const x = BOARD.w / 2 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, y = BOARD.h / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
      g.fillStyle = '#a06a35'; g.fillText(letter, x, y);
      points = inkPoints(letter, x, y, font);
      if (!points.length) return;
      box = boxOf(points);
      // a two-letter sound starts with its first letter
      const opening = L.en ? inkPoints(letter[0], x, y, font) : points, b = boxOf(opening), at = START[L.en ? letter[0] : letter] || TOP_LEFT;
      const want = { x: b.x + at[0] * b.w, y: b.y + at[1] * b.h };
      const start = opening.reduce((best, p) => (dist(p, want) < dist(best, want) ? p : best));
      g.beginPath(); g.arc(start.x, start.y, 13, 0, Math.PI * 2);
      g.fillStyle = '#fde68a'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#d97706'; g.stroke();
    }
    function clear() {
      pen.clearRect(0, 0, BOARD.w, BOARD.h);
      points.forEach(p => { p.hit = false; });
      pointer = last = null; traced = covered = 0; done = false;
      bar.style.width = '0'; banner.textContent = '';
      clearBtn.className = 'xg-soft';
    }
    // The canvas may be scaled (phone, full screen): the finger is measured on the board's own grid.
    const where = e => { const r = ink.getBoundingClientRect(); return { x: (e.clientX - r.left) * BOARD.w / r.width, y: (e.clientY - r.top) * BOARD.h / r.height }; };
    const inBox = p => p.x > box.x - REACH && p.x < box.x + box.w + REACH && p.y > box.y - REACH && p.y < box.y + box.h + REACH;
    function stroke(to) {
      const from = last || to, length = dist(from, to), steps = Math.max(1, Math.ceil(length / STEP));
      pen.lineCap = pen.lineJoin = 'round'; pen.lineWidth = INK; pen.strokeStyle = '#f6b73c';
      pen.beginPath(); pen.moveTo(from.x, from.y); pen.lineTo(to.x + 0.01, to.y); pen.stroke();   // + 0.01: a tap leaves a dot
      last = to;
      if (!points.length) return;
      if (inBox(to)) traced += length;
      for (let i = 0; i <= steps; i++) {
        const p = { x: from.x + (to.x - from.x) * i / steps, y: from.y + (to.y - from.y) * i / steps };
        points.forEach(q => { if (!q.hit && dist(p, q) < REACH) { q.hit = true; covered++; } });
      }
      const share = covered / points.length;
      bar.style.width = Math.min(100, share / ENOUGH * 100) + '%';
      // the distance too: a few taps are not tracing
      if (share >= ENOUGH && traced >= Math.max(box.w, box.h)) finish();
    }
    function finish() {
      done = true; pointer = null;
      stars(3); sound('playMatchPro');
      if (L.en) hear(picsOf(letter, true)[0].w);     // a word with the sound: a letter alone is read by its name
      banner.textContent = T('أحسنت! تتبّعت الحرف ✨', 'Great tracing! ✨');
      clearBtn.className = 'xg-go';
    }
    ink.onpointerdown = e => {
      if (done || pointer !== null || e.button > 0) return;
      e.preventDefault();
      pointer = e.pointerId; last = null;
      try { ink.setPointerCapture(pointer); } catch (err) { /* the finger is already up */ }
      stroke(where(e));
    };
    ink.onpointermove = e => { if (e.pointerId === pointer && !done) stroke(where(e)); };
    ink.onpointerup = ink.onpointercancel = ink.onlostpointercapture = e => { if (e.pointerId === pointer) pointer = null; };
    clearBtn.onclick = clear;
    drawGuide();
    // the web font may arrive later: the letter is written again, unless the child has begun
    if (document.fonts) document.fonts.load(fontOf(200), letter).then(() => { if (guide.isConnected && last === null) drawGuide(); }).catch(() => {});
  }

  /* ---------- 6. the action cards ---------- */
  // [the word, picture, Arabic meaning, English meaning, how the picture moves]
  const ACTIONS_AR = [['قِفْ', '🧍', 'قم على قدميك', 'Stand up', 'rise'], ['اِجْلِسْ', '🪑', 'اقعد على الكرسي', 'Sit down', 'drop'], ['اِقْفِزْ', '🦘', 'اقفز مثل الكنغر', 'Jump', 'hop'], ['صَفِّقْ', '👏', 'صفّق بيديك', 'Clap', 'beat'],
    ['اِبْتَسِمْ', '🙂', 'أرني ابتسامتك', 'Smile', 'beat'], ['لَوِّحْ', '👋', 'حرّك يدك للتحية', 'Wave', 'wave'], ['دُرْ حَوْلَكَ', '🔄', 'لفّ دورة كاملة', 'Spin around', 'spin'], ['اِرْفَعْ يَدَكَ', '🙌', 'يدك إلى أعلى', 'Raise your hand', 'rise']];
  const ACTIONS_EN = [['hop', '🦘', 'اقفز', 'Jump up and down', 'hop'], ['clap', '👏', 'صفّق', 'Hit your hands together', 'beat'], ['sit', '🪑', 'اجلس', 'Get on a chair', 'drop'], ['nod', '🙂', 'حرّك رأسك: نعم', 'Move your head: yes', 'drop'],
    ['spin', '🔄', 'دُر حولك', 'Turn round and round', 'spin'], ['stand', '🧍', 'قف', 'Get up on your feet', 'rise'], ['wave', '👋', 'لوّح بيدك', 'Move your hand: hello', 'wave'], ['tap', '👆', 'انقر بإصبعك', 'Touch it with a finger', 'beat'],
    ['snap', '🫰', 'فرقع بإصبعيك', 'Click your fingers', 'beat'], ['grin', '😁', 'ابتسم ابتسامة كبيرة', 'Show a big smile', 'beat']];
  const ACTION_CARDS = 5;
  function action(name) {
    const L = lesson(), list = shuffle(L.en ? ACTIONS_EN : ACTIONS_AR).slice(0, ACTION_CARDS);
    let at = 0;
    (function next() {
      if (at >= list.length) return end(name, T(`قرأت ونفّذت ${list.length} بطاقات`, `You read and did ${list.length} cards`));
      const [w, em, ar, en, move] = list[at];
      const el = paint(name, head(at, list.length, T('اقرأ البطاقة بصوتك، ثم نفّذها', 'Read the card aloud, then do it')) +
        `<div class="mt-act"><b>${word(w)}</b><div class="mt-act-back" aria-live="polite"></div></div><div class="xg-row"><button type="button" class="xg-go">${T('اقلب البطاقة', 'Flip card')}</button></div>`);
      const card = el.querySelector('.mt-act'), btn = el.querySelector('.xg-go');
      const didIt = () => { btn.disabled = true; stars(1); sound('playMatchPro'); at++; later(500, next); };
      btn.onclick = () => {
        card.classList.add('is-flipped');
        card.querySelector('.mt-act-back').innerHTML = `<span class="mt-act-pic is-${move}" aria-hidden="true">${window.JameaJourney.notoIcon(em, 120)}</span><p>${T(ar, en)}</p>`;
        sound('playClickPro'); hear(w);
        btn.textContent = T('نفّذتها! ✓', 'I did it! ✓');
        btn.onclick = didIt;
      };
    })();
  }

  const add = (name, icon, ar, en, play) => X.add(name, { icon, ar, en, ok: isLetterLesson, play });
  add('m-train', '🚂', 'قطار الأصوات', 'Sound Train', train);
  add('m-baskets', '🧺', 'سلتان للتصنيف', 'Sorting Baskets', baskets);
  add('m-3part', '🃏', 'بطاقات الأجزاء الثلاثة', 'Three-Part Cards', threePart);
  add('m-alphabet', '🔤', 'سجادة الأبجدية المتحركة', 'Moveable Alphabet', alphabet);
  add('m-sandpaper', '✋', 'حروف الصنفرة', 'Sandpaper Letters', sandpaper);
  add('m-action', '🏃', 'اقرأ ونفّذ!', 'Action Cards', action);
})();
