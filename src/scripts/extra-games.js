/* ============================================================
   EXTRA GAMES — the games that had left the lesson pages, back again
   ------------------------------------------------------------
   Spot it, race the clock, count it, put the letters in order,
   listen and choose, mix the colours — plus the letter detective.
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

  /* ---------- the games ---------- */
  const GAMES = {
    'x-spot':   { icon: '🎯', ar: 'اكتشف الكلمة', en: 'Spot it', ok: L => L.words.length > 1 && L.others.length > 1, play: spot },
    'x-hunt':   { icon: '⏱️', ar: 'صيد في 30 ثانية', en: '30-second hunt', ok: L => L.words.length > 3 && L.others.length > 3, play: hunt },
    'x-count':  { icon: '🔢', ar: 'كم مرة؟', en: 'How many?', ok: L => !!L.counts && L.words.some(w => L.counts(w) > 1) && L.others.length > 0, play: count },
    'x-sort':   { icon: '🧩', ar: 'رتّب الحروف', en: 'Letter order', ok: L => sortable(L).length > 0, play: sort },
    'x-listen': { icon: '👂', ar: 'اسمع واختر', en: 'Listen & choose', ok: L => L.words.length > 2, play: listen },
    'x-colors': { icon: '🎨', ar: 'مزج الألوان', en: 'Colour mixer', ok: L => L.words.length > 2, play: colors }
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
    body(name).innerHTML = `<div class="xg-end"><span aria-hidden="true">🏆</span><b>${T('أحسنت!', 'Well done!')}</b><p>${text}</p><button type="button" class="xg-go" data-again="${name}">${T('العب مرة أخرى', 'Play again')}</button></div>`;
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
    const el = body(name), SECS = 30;
    el.innerHTML = `<p class="xg-ask">${T('اصطد كل كلمة فيها', 'Catch every word with')} ${mark()}</p><div class="xg-end"><button type="button" class="xg-go">${T('ابدأ', 'Start')}</button></div>`;
    el.querySelector('.xg-go').onclick = () => {
      let left = SECS, hits = 0;
      const deck = () => shuffle([...shuffle(lesson.words).slice(0, 4), ...shuffle(lesson.others).slice(0, 5)]);
      el.innerHTML = `<div class="xg-hud"><span>⏱️ <b data-left>${left}</b></span><span>⭐ <b data-hits>0</b></span></div><p class="xg-ask">${T('اصطد كل كلمة فيها', 'Catch every word with')} ${mark()}</p><div class="xg-tiles is-nine"></div>`;
      const grid = el.querySelector('.xg-tiles');
      const fill = () => { grid.innerHTML = deck().map(w => `<button type="button" class="xg-tile" data-right="${lesson.words.includes(w) ? 1 : 0}">${word(w)}</button>`).join(''); };
      fill();
      grid.onclick = e => {
        const b = e.target.closest('.xg-tile');
        if (!b || b.disabled || left <= 0) return;
        if (b.dataset.right !== '1') return miss(b);
        b.disabled = true; b.classList.add('is-right'); hits++; sound('playClickPro');
        el.querySelector('[data-hits]').textContent = hits;
        if (!grid.querySelector('[data-right="1"]:not(:disabled)')) later(350, fill);
      };
      clearInterval(timer);
      const mine = run;
      timer = setInterval(() => {
        if (mine !== run || !el.isConnected) return clearInterval(timer);
        if (!el.offsetParent) return;                          // the child is on another station: the clock waits
        const n = el.querySelector('[data-left]');
        left--; if (n) n.textContent = left;
        if (left <= 0) { clearInterval(timer); end(name, T(`اصطدت ${hits} كلمة`, `You caught ${hits} words`)); }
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

  // The word shows only while the teacher holds the button.
  function peek(btn, out, html) {
    const show = () => { out.innerHTML = html(); }, hide = () => { out.textContent = ''; };
    btn.onpointerdown = show; btn.onpointerup = btn.onpointerleave = btn.onpointercancel = btn.onblur = hide;
    btn.oncontextmenu = e => e.preventDefault();
    btn.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(); } }; btn.onkeyup = hide;
  }

  // With a recording the child hears it; without one the teacher peeks at the word and says it.
  function listen(name) {
    let nth = 0;
    rounds(name, deal(lesson.words, 6), w => {
      const has = window.JameaVoice && window.JameaVoice.has(lesson.en ? 'en:' + w : w), key = lesson.en ? 'en:' + w : w;
      return {
        ask: T('اسمع الكلمة، ثم اخترها', 'Listen, then choose the word'),
        above: `<div class="xg-row">${has ? `<button type="button" class="xg-go" data-hear>🔊 ${T('اسمع', 'Listen')}</button>` : `<button type="button" class="xg-soft" data-peek>${T('للمعلم: اضغط مطولًا لترى الكلمة وقُلها', 'Teacher: hold to see the word, then say it')}</button><span class="xg-peek" aria-live="polite"></span>`}</div>`,
        options: shuffle([w, ...shuffle(lesson.words.filter(x => x !== w)).slice(0, 3)]).map(x => ({ html: word(x), right: x === w })),
        ready: el => {
          const h = el.querySelector('[data-hear]'), p = el.querySelector('[data-peek]'), out = el.querySelector('.xg-peek');
          if (h) { h.onclick = () => window.JameaVoice.play(key); if (nth++) later(300, () => window.JameaVoice.play(key)); }
          if (p) {
            peek(p, out, () => word(w));
          }
        }
      };
    }, firstTry);
  }

  // The recipe shows the colours; each jar holds a word. Read the word and its colour goes in the pot.
  const PAINT = ['#ef4444', '#3b82f6', '#facc15', '#22c55e', '#a855f7', '#f97316'];
  const mix = list => 'rgb(' + [1, 3, 5].map(i => Math.round(list.reduce((s, h) => s + parseInt(h.slice(i, i + 2), 16), 0) / list.length)).join(',') + ')';
  function colors(name) {
    let level = 0;
    (function next() {
      if (level >= 3) return end(name, T('مزجت كل الألوان', 'You mixed every colour'));
      const n = Math.min(6, lesson.words.length), need = Math.min(level + 2, n - 1);
      const jars = shuffle(lesson.words).slice(0, n).map((w, i) => ({ w, c: PAINT[i] })), goal = shuffle(jars).slice(0, need), added = [];
      const el = body(name);
      const dots = list => list.map(j => `<i style="background:${j.c}"></i>`).join('');
      el.innerHTML = head(level, 3, T('اختر ألوان الوصفة، واقرأ كلمة كل لون ليدخل الوعاء', 'Pick the recipe colours, and read each word to pour it')) +
        `<div class="xg-pots"><div><span class="xg-pot" style="background:${mix(goal.map(j => j.c))}"></span><small>${T('الهدف', 'Goal')}</small><p class="xg-dots">${dots(goal)}</p></div><div><span class="xg-pot" data-mine></span><small>${T('وعاؤك', 'Your pot')}</small><p class="xg-dots" data-added></p></div></div>` +
        `<div class="xg-tiles">${jars.map((j, i) => `<button type="button" class="xg-tile xg-jar" data-i="${i}" style="--jar:${j.c}">${word(j.w)}</button>`).join('')}</div>`;
      let busy = false;
      el.querySelector('.xg-tiles').onclick = e => {
        const b = e.target.closest('.xg-jar');
        if (!b || b.disabled || busy) return;
        const j = jars[+b.dataset.i];
        if (!goal.includes(j)) return miss(b);
        busy = true;
        const mine = run, gate = typeof _readGate === 'function' ? _readGate(j.w) : Promise.resolve(true);
        gate.then(ok => {
          busy = false;
          if (ok !== true || mine !== run) return;
          added.push(j); b.disabled = true; b.classList.add('is-right');
          el.querySelector('[data-mine]').style.background = mix(added.map(x => x.c));
          el.querySelector('[data-added]').innerHTML = dots(added);
          if (added.length === goal.length) { sound('playMatchPro'); stars(2); level++; later(1300, next); }
        });
      };
    })();
  }

  /* ---------- sections ---------- */
  const el = html => { const d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; };
  const sections = Object.keys(GAMES).map(name => {
    const g = GAMES[name];
    const s = el(`<div class="step-section xg" data-section="${name}"><div class="section-head-row"><div class="section-heading" style="margin-bottom:0;"><span class="section-badge">${g.icon}</span> <span class="stage-title"></span></div>
      <button type="button" class="btn-secondary" data-again="${name}"></button></div><div class="xg-body" id="${name}-body"></div></div>`);
    return s;
  });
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

  window.JameaExtra = { attach, start, peek, games: GAMES, lesson: () => lesson, units };
})();
