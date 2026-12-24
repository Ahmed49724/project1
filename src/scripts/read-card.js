/* ============================================================
   READ CARD — Jigsaw Puzzle Spelling & Magnetic Word Assembly
   ------------------------------------------------------------
   Pedagogical metaphor:
     • Each letter + haraka is a car motor / jigsaw puzzle piece.
     • On screen, multi-letter words open as separate interlocking
       jigsaw puzzle pieces so the child can sound out piece by piece
       (e.g. «أَ» … «أَ»).
     • When the teacher taps «✓ صح» (or «ركّب البازل»), the jigsaw
       pieces magnetically snap & lock together («مسكوا في بعض»)
       and reveal the unified connected Arabic word!

   API: JameaReadCard.open({ word, team, pieces, wheelNumber, puzzle, timerMs })
        → Promise<true | false | 'timeout' | null>
        timerMs: optional countdown shown on the card. It stops for good once the
        child starts recording (they began reading in time); if it runs out first
        the card closes with 'timeout'.
   ============================================================ */
(function () {
  'use strict';

  const RECORD_MAX_MS = 7000;
  const SPEAK_AFTER_SNAP_MS = 350;   // the snap sound first, then the word
  const PRAISE = [
    ['أحسنت! اتجمعت الكلمة', 'Well done! The word came together'],
    ['ممتاز! ركّبت الكلمة صح', 'Excellent! You built the word'],
    ['برافو! قراءة رائعة', 'Bravo! Lovely reading'],
    ['رائع! قطع البازل اتجمعت', 'Wonderful! The pieces fit together']
  ];
  const AGAIN = [
    ['نجرّبها مرة تانية بهدوء', 'Let’s try it again, nice and slowly'],
    ['قربت! نتهجّى كل قطعة لوحدها', 'So close! Let’s sound out one piece at a time']
  ];
  const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

  let root = null;
  let session = null; // { word, units, assembled, resolve, rec, url, audio, sayTimer, spoken, done }

  // the page's language, whatever the language of the word on the card
  const T = (ar, en) => (typeof currentLang !== 'undefined' && currentLang === 'en' ? en : ar);
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const toAr = n => String(n).replace(/\d/g, d => AR_DIGITS[Number(d)]);
  // 1 2 3 on English words and in the English interface, ١ ٢ ٣ otherwise
  const num = n => (session && isLatin(session.word) ? String(n) : T(toAr(n), String(n)));
  const wait = ms => new Promise(r => setTimeout(r, ms));

  function el(tag, cls, html) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  // Letters with their harakat: «بَابٌ» → ['بَ', 'ا', 'بٌ'], «أَأَ» → ['أَ', 'أَ']
  function graphemes(word) {
    const out = [];
    for (const ch of String(word || '')) {
      if (/[\u064B-\u0655\u0670]/.test(ch) && out.length) out[out.length - 1] += ch;
      else if (ch === 'ـ' || /[\s:،؛؟.!«»﴾﴿]/.test(ch)) continue;
      else if (/[اى]/.test(ch) && out.length && out[out.length - 1].includes('\u064B')) out[out.length - 1] += ch;   // «بًا»: written, not read
      else out.push(ch);
    }
    return out;
  }

  // A word with no Arabic letters (the English stage) reads left to right.
  function isLatin(word) { return !/[\u0600-\u06FF]/.test(String(word || '')) && /[A-Za-z]/.test(String(word || '')); }

  function resolveUnits(word, explicitPieces) {
    if (Array.isArray(explicitPieces)) {
      const cleaned = explicitPieces
        .map(p => String(p || '').replace(/ـ/g, '').trim())
        .filter(Boolean);
      if (cleaned.length >= 2) return cleaned;
    }
    // English word: phonics pieces (c·a·t, sh·o·p) when the English stage is loaded
    if (isLatin(word) && typeof window.jameaEnPieces === 'function') return window.jameaEnPieces(word);
    return graphemes(word);
  }

  /* ---------- Motor cue (إشارة الموتور): which way the mouth moves ---------- */
  // The first haraka in the piece decides: fatha ↑ (open), kasra ↓ (down), damma ◯ (round lips).
  const MOTORS = {
    fatha: { ar: 'فتحة: افتح فمك لفوق', en: 'Fatha: open your mouth up', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V5M6 11l6-6 6 6"/></svg>' },
    kasra: { ar: 'كسرة: انزل بفكّك لتحت', en: 'Kasra: drop your jaw down', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v15M6 13l6 6 6-6"/></svg>' },
    damma: { ar: 'ضمة: ضمّ شفايفك', en: 'Damma: round your lips', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><circle cx="12" cy="12" r="6.5"/></svg>' }
  };
  function motorOf(unit) {
    const m = String(unit || '').match(/[\u064B-\u0650]/);
    if (!m) return /^[اىآ]$/.test(unit) ? 'fatha' : '';
    return { '\u064B': 'fatha', '\u064E': 'fatha', '\u0650': 'kasra', '\u064D': 'kasra', '\u064F': 'damma', '\u064C': 'damma' }[m[0]];
  }

  // Letters that never join the letter after them, so a partial word needs no «ـ».
  const NON_CONNECTORS = 'اأإآدذرزوؤءةى';
  function partialText(units, count) {
    const text = units.slice(0, count).join('');
    const base = text.replace(/[\u064B-\u0655\u0670]/g, '');
    if (!/[\u0600-\u06FF]/.test(base)) return text;   // English letters never join with «ـ»
    return NON_CONNECTORS.includes(base.slice(-1)) ? text : text + 'ـ';
  }

  function playSnapSound() {
    try {
      if (typeof window.playToneEnhanced === 'function') {
        window.playToneEnhanced(523, 'triangle', 0.09, 0.12);
        setTimeout(() => window.playToneEnhanced(784, 'sine', 0.14, 0.14), 95);
      } else if (typeof window.playTone === 'function') {
        window.playTone(620, 'triangle', 0.1, 0.1);
      }
    } catch (e) {}
  }

  /* ---------- Build Overlay DOM ---------- */
  function build() {
    if (root) return root;
    root = el('div', 'jr-overlay');
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');

    const micSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="11" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><path d="M12 17v4M8 21h8"/></svg>';

    root.innerHTML =
      '<div class="jr-timer" hidden><div class="jr-timer-fill"></div></div>' +
      '<div class="jr-top">' +
        '<div class="jr-badges">' +
          '<span class="jr-wheel-badge"></span>' +
          '<span class="jr-team"></span>' +
        '</div>' +
        '<button type="button" class="jr-icon jr-close">✕</button>' +
      '</div>' +
      '<div class="jr-stage">' +
        '<div class="jr-word" dir="rtl" lang="ar" hidden></div>' +
        '<div class="jr-puzzle-area" dir="rtl" lang="ar" hidden>' +
          '<div class="jr-puzzle-row"></div>' +
          '<div class="jr-joined-word"></div>' +
        '</div>' +
        '<div class="jr-tools">' +
          '<button type="button" class="jr-pill jr-split"></button>' +
          '<button type="button" class="jr-pill jr-model"></button>' +
        '</div>' +
      '</div>' +
      '<div class="jr-child">' +
        '<button type="button" class="jr-pill jr-replay"></button>' +
        '<div class="jr-hint" aria-live="polite"></div>' +
      '</div>' +
      '<div class="jr-adult">' +
        '<span class="jr-adult-label"></span>' +
        '<div class="jr-adult-row">' +
          '<button type="button" class="jr-judge jr-yes"></button>' +
          '<button type="button" class="jr-mic"><span class="jr-rec-dot" aria-hidden="true"></span><span class="jr-mic-icon" aria-hidden="true">' + micSvg + '</span><span class="jr-mic-label"></span></button>' +
          '<button type="button" class="jr-judge jr-no"></button>' +
        '</div>' +
      '</div>' +
      '<div class="jr-burst" aria-hidden="true"></div>';

    document.body.appendChild(root);

    const on = (sel, fn) => root.querySelector(sel).addEventListener('click', e => { e.stopPropagation(); fn(); });
    on('.jr-close', () => finish(null));
    on('.jr-mic', () => (session && session.rec ? stopRecording() : startRecording()));
    on('.jr-replay', replay);
    on('.jr-split', toggleAssemble);
    on('.jr-model', playModel);
    on('.jr-yes', () => finish(true));
    on('.jr-no', () => finish(false));
    root.addEventListener('keydown', e => { if (e.key === 'Escape') finish(null); });
    return root;
  }

  // The card is built once and the language may change between two words, so every open writes these.
  function labelCard() {
    const text = (sel, ar, en) => { root.querySelector(sel).textContent = T(ar, en); };
    root.dir = T('rtl', 'ltr');
    root.lang = T('ar', 'en');
    root.setAttribute('aria-label', T('استهجِ واقرأ الكلمة', 'Sound out and read the word'));
    root.querySelector('.jr-close').setAttribute('aria-label', T('إغلاق', 'Close'));
    text('.jr-model', 'اسمع النطق', 'Hear the word');
    text('.jr-replay', 'اسمع صوتك', 'Hear yourself');
    text('.jr-adult-label', 'للمعلم', 'For teacher');
    text('.jr-no', '↺ مرة تانية', '↺ Try again');
    if (session.units.length >= 2) text('.jr-yes', '✓ صح (ركّب الكلمة)', '✓ Got it (Snap word)');
    else text('.jr-yes', '✓ صح', '✓ Got it');
  }

  function setHint(text, kind) {
    const h = root.querySelector('.jr-hint');
    h.textContent = text || '';
    h.className = 'jr-hint' + (kind ? ' is-' + kind : '');
  }

  function renderStage() {
    if (!session) return;
    const plainWord = root.querySelector('.jr-word');
    const puzzleArea = root.querySelector('.jr-puzzle-area');
    const puzzleRow = root.querySelector('.jr-puzzle-row');
    const splitBtn = root.querySelector('.jr-split');

    const isMulti = session.units.length >= 2;
    if (!isMulti) {
      // Single letter/sound (e.g. «أَ»): show big clear word
      puzzleArea.hidden = true;
      plainWord.hidden = false;
      plainWord.textContent = session.word;
      plainWord.style.setProperty('--jr-len', '3');
      splitBtn.hidden = true;
      return;
    }

    plainWord.hidden = true;
    puzzleArea.hidden = false;
    splitBtn.hidden = false;

    puzzleRow.style.setProperty('--pz-count', String(Math.max(2, session.units.length)));
    puzzleRow.innerHTML = '';

    session.units.forEach((unit, idx) => {
      const piece = el('div', 'jr-pz-piece');
      piece.setAttribute('role', 'button');
      piece.setAttribute('tabindex', '0');
      piece.setAttribute('aria-label', T('قطعة ', 'Piece ') + (idx + 1) + ': ' + unit);
      piece.style.setProperty('--pz-len', unit.length);
      const motor = motorOf(unit);
      const motorLabel = motor && T(MOTORS[motor].ar, MOTORS[motor].en);
      const motorHtml = motor
        ? '<span class="jr-pz-motor is-' + motor + '" role="img" aria-label="' + motorLabel + '" title="' + motorLabel + '">' + MOTORS[motor].svg + '</span>'
        : '';
      piece.innerHTML =
        '<span class="jr-pz-step">' + num(idx + 1) + '</span>' +
        '<span class="jr-pz-glyph">' + unit + '</span>' + motorHtml;
      piece.addEventListener('click', (e) => {
        e.stopPropagation();
        tapPiece(piece, idx);
      });
      piece.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tapPiece(piece, idx); }
      });
      puzzleRow.appendChild(piece);
    });

    syncAssembleUI(false);
  }

  function pointAt(piece, idx) {
    root.querySelectorAll('.jr-pz-piece').forEach(p => p.classList.remove('is-pointed'));
    piece.classList.add('is-pointed');
    try { if (typeof window.playTone === 'function') window.playTone(540 + idx * 70, 'sine', 0.08, 0.06); } catch (err) {}
    setTimeout(() => piece.classList.remove('is-pointed'), 650);
  }

  // Tap the pieces in order: 1 then 2 snap together («كَتَـ»), then 3 completes «كَتَبَ».
  function tapPiece(piece, idx) {
    if (!session || session.done) return;
    const s = session;
    if (s.assembled || idx < s.joined) { pointAt(piece, idx); return; }
    if (idx > s.joined) {
      piece.classList.remove('is-wrong');
      void piece.offsetWidth;
      piece.classList.add('is-wrong');
      setTimeout(() => piece.classList.remove('is-wrong'), 450);
      setHint(T('ابدأ بالقطعة رقم ', 'Start with piece ') + num(s.joined + 1), 'info');
      return;
    }
    s.joined++;
    pointAt(piece, idx);
    if (s.joined === s.units.length) {
      s.assembled = true;
      syncAssembleUI(true);
      sayAssembled();
      setHint(T('اتجمعت! اقرأ الكلمة كلها', 'It snapped together! Now read the whole word'), 'info');
      return;
    }
    if (s.joined >= 2) setTimeout(playSnapSound, 120);
    syncAssembleUI(false);
    setHint(T(`استهجِ القطعة رقم ${num(s.joined + 1)} واضغط عليها`, `Sound out piece ${num(s.joined + 1)} and tap it`), 'info');
  }

  function syncAssembleUI(withSound) {
    if (!session || !root) return;
    const s = session;
    const puzzleArea = root.querySelector('.jr-puzzle-area');
    const splitBtn = root.querySelector('.jr-split');
    const partial = !s.assembled && s.joined >= 2;
    puzzleArea.classList.toggle('is-assembled', !!s.assembled);
    puzzleArea.classList.toggle('is-partial', partial);
    root.querySelectorAll('.jr-pz-piece').forEach((p, i) => {
      p.classList.toggle('is-read', s.assembled || i < s.joined);
      p.classList.toggle('is-joined', partial && i > 0 && i < s.joined);
    });
    root.querySelector('.jr-joined-word').textContent = s.assembled ? s.word : partial ? partialText(s.units, s.joined) : '';
    splitBtn.textContent = s.assembled ? T('فكّ قطع البازل', 'Take the pieces apart') : T('ركّب قطع البازل', 'Snap the puzzle');
    if (withSound && s.assembled) playSnapSound();
  }

  function toggleAssemble() {
    if (!session || session.units.length < 2) return;
    session.assembled = !session.assembled;
    session.joined = session.assembled ? session.units.length : 0;
    syncAssembleUI(true);
    if (session.assembled) sayAssembled();
    else clearTimeout(session.sayTimer);
  }

  // The pieces of an English word locked together: the child hears the blended word.
  // Arabic is never spoken by the browser. Calm mode stays silent, and so does an open
  // microphone, which would record this voice over the child's.
  function sayAssembled() {
    const s = session;
    clearTimeout(s.sayTimer);
    if (!isLatin(s.word) || typeof window.speakEn !== 'function') return;
    if (window.JameaCare && window.JameaCare.get().calm) return;
    s.sayTimer = setTimeout(() => {
      if (session !== s || s.rec) return;
      try { if (s.audio) s.audio.pause(); } catch (e) {}
      s.spoken = true;
      window.speakEn(s.word);
    }, SPEAK_AFTER_SNAP_MS);
  }

  function hasModel() {
    return !!(session && window.JameaVoice && window.JameaVoice.has(session.word));
  }
  function playModel() {
    if (!session || !hasModel()) return;
    window.JameaVoice.play(session.word);
  }

  /* ---------- Child's Local Voice Recording ---------- */
  async function startRecording() {
    if (!session || session.rec || session.done) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
      setHint(T('استهجِ كل قطعة بصوت عالي (الميكروفون غير متاح هنا)', 'Sound out each piece out loud (no microphone here)'), 'info');
      return;
    }
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch (e) { setHint(T('استهجِ بصوت عالي (نحتاج إذن الميكروفون)', 'Sound it out loud (the microphone needs permission)'), 'info'); return; }
    if (!session || session.done) { stream.getTracks().forEach(t => t.stop()); return; }

    const chunks = [];
    const recorder = new MediaRecorder(stream);
    const mine = session;
    recorder.ondataavailable = ev => { if (ev.data && ev.data.size) chunks.push(ev.data); };
    recorder.onstop = () => {
      stream.getTracks().forEach(t => t.stop());
      if (mine !== session || mine.done || !chunks.length) return;
      dropAudio();
      mine.url = URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType || 'audio/webm' }));
      root.classList.add('has-voice');
      setMic('idle');
      setHint(T('🔊 اسمع قراءتك…', '🔊 Listen to your reading…'), 'info');
      replay();                         // plays by itself as soon as the recording stops
    };
    session.rec = { recorder, stream, timer: setTimeout(stopRecording, RECORD_MAX_MS) };
    clearCountdown(true);              // the child started reading in time
    recorder.start();
    setMic('recording');
    setHint(T('بسمعك… استهجِ القطع واقرأ الكلمة', 'I’m listening… sound out the pieces and read the word'), 'rec');
  }

  function stopRecording() {
    if (!session || !session.rec) return;
    const r = session.rec; session.rec = null;
    clearTimeout(r.timer);
    try { if (r.recorder.state !== 'inactive') r.recorder.stop(); } catch (e) {}
    setMic('idle');
  }

  function cancelRecording() {
    if (!session || !session.rec) return;
    const r = session.rec; session.rec = null;
    clearTimeout(r.timer);
    try { r.recorder.onstop = null; if (r.recorder.state !== 'inactive') r.recorder.stop(); } catch (e) {}
    try { r.stream.getTracks().forEach(t => t.stop()); } catch (e) {}
    setMic('idle');
  }

  function replay() {
    if (!session || !session.url) return;
    try { if (session.audio) session.audio.pause(); } catch (e) {}
    session.audio = new Audio(session.url);
    session.audio.play().catch(() => {});
  }

  function dropAudio() {
    if (!session) return;
    try { if (session.audio) session.audio.pause(); } catch (e) {}
    if (session.url) URL.revokeObjectURL(session.url);
    session.audio = null;
    session.url = null;
  }

  function setMic(state) {
    const m = root.querySelector('.jr-mic');
    m.classList.toggle('is-recording', state === 'recording');
    root.classList.toggle('is-recording', state === 'recording');
    m.setAttribute('aria-pressed', state === 'recording' ? 'true' : 'false');
    m.querySelector('.jr-mic-label').textContent = state === 'recording' ? T('خلّصت', 'Done')
      : root.classList.contains('has-voice') ? T('سجّل تاني', 'Again') : T('سجّل', 'Record');
  }

  /* ---------- Optional countdown (games that play against the clock) ---------- */
  function startCountdown(ms) {
    const bar = root.querySelector('.jr-timer');
    const fill = root.querySelector('.jr-timer-fill');
    bar.hidden = false;
    bar.classList.remove('is-stopped', 'is-low');
    fill.style.transition = 'none';
    fill.style.width = '100%';
    void fill.offsetWidth;
    fill.style.transition = 'width ' + ms + 'ms linear';
    fill.style.width = '0%';
    const mine = session;
    mine.countdown = {
      low: setTimeout(() => bar.classList.add('is-low'), Math.max(0, ms - 1500)),
      end: setTimeout(() => { if (session === mine && !mine.done) finish('timeout'); }, ms)
    };
  }

  // keepVisible: the bar freezes where it is (the child is reading), instead of disappearing.
  function clearCountdown(keepVisible) {
    if (!session || !session.countdown) return;
    clearTimeout(session.countdown.low);
    clearTimeout(session.countdown.end);
    session.countdown = null;
    const bar = root.querySelector('.jr-timer');
    const fill = root.querySelector('.jr-timer-fill');
    fill.style.width = getComputedStyle(fill).width;
    fill.style.transition = 'none';
    if (keepVisible) bar.classList.add('is-stopped');
    else bar.hidden = true;
  }

  /* ---------- Verdict & Snap-Together Celebration ---------- */
  function burst() {
    const b = root.querySelector('.jr-burst');
    b.innerHTML = '';
    for (let i = 0; i < 14; i++) {
      const s = el('span', 'jr-star', '★');
      const a = (Math.PI * 2 * i) / 14;
      s.style.setProperty('--dx', Math.round(Math.cos(a) * (120 + Math.random() * 120)) + 'px');
      s.style.setProperty('--dy', Math.round(Math.sin(a) * (90 + Math.random() * 110)) + 'px');
      b.appendChild(s);
    }
  }

  async function finish(correct) {
    if (!session || session.done) return;
    const s = session;
    clearCountdown(correct !== 'timeout');
    s.done = true;
    cancelRecording();

    if (correct === true) {
      // Snap the puzzle pieces together first so the child watches them lock into the word!
      if (s.units.length >= 2 && !s.assembled) {
        s.assembled = true;
        syncAssembleUI(true);
      }
      if (s.units.length >= 2 && !s.spoken) sayAssembled();
      root.classList.add('is-ok');
      setHint(T(...pick(PRAISE)), 'ok');
      burst();
      try { window.playMatchPro ? window.playMatchPro() : playSnapSound(); } catch (e) {}
      try { window.addStars && window.addStars(1); } catch (e) {}
      await wait(s.units.length >= 2 ? 1650 : 1100);
    } else if (correct === false) {
      clearTimeout(s.sayTimer);
      if (s.units.length >= 2 && (s.assembled || s.joined)) {
        s.assembled = false;
        s.joined = 0;
        syncAssembleUI(false);
      }
      root.classList.add('is-again');
      setHint(T(...pick(AGAIN)), 'again');
      if (hasModel()) { await window.JameaVoice.play(s.word); await wait(300); }
      else await wait(1350);
    } else if (correct === 'timeout') {
      root.classList.add('is-again');
      setHint(T('⏰ خلص الوقت!', '⏰ Time’s up!'), 'again');
      await wait(1300);
    }

    dropAudio();
    root.classList.remove('is-open', 'is-ok', 'is-again', 'has-voice', 'is-recording');
    root.querySelector('.jr-timer').hidden = true;
    document.documentElement.classList.remove('jr-open');
    session = null;
    s.resolve(correct === true || correct === false || correct === 'timeout' ? correct : null);
  }

  /* ---------- Open Full-Screen Puzzle Read Card ---------- */
  function open(opts) {
    const word = String((opts && opts.word) || '').replace(/ـ/g, '').trim();
    if (!word) return Promise.resolve(true);
    build();
    if (session) finish(null);

    const units = resolveUnits(word, opts && opts.pieces);
    const latin = isLatin(word);
    root.classList.toggle('is-en', latin);
    root.querySelectorAll('.jr-word, .jr-puzzle-area').forEach(n => {
      n.setAttribute('dir', latin ? 'ltr' : 'rtl');
      n.setAttribute('lang', latin ? 'en' : 'ar');
    });

    return new Promise(resolve => {
      session = {
        word,
        units,
        assembled: false,
        joined: 0,
        resolve,
        rec: null,
        url: null,
        audio: null,
        countdown: null,
        sayTimer: 0,
        spoken: false,
        done: false
      };
      labelCard();
      root.classList.remove('is-ok', 'is-again', 'has-voice', 'is-recording');
      root.querySelector('.jr-timer').hidden = true;

      const team = opts && opts.team;
      const t = root.querySelector('.jr-team');
      t.textContent = team === 'x' ? T('دور فريق X', 'Team X’s turn') : team === 'o' ? T('دور فريق O', 'Team O’s turn') : '';
      t.className = 'jr-team' + (team ? ' is-' + team : '');

      const wb = root.querySelector('.jr-wheel-badge');
      wb.textContent = (opts && opts.wheelNumber)
        ? T(`العجلة: رقم ${opts.wheelNumber} · استهجِ القطع واقرأ`, `Wheel: number ${opts.wheelNumber} · sound out and read`)
        : '';

      root.querySelector('.jr-model').hidden = !hasModel();
      renderStage();
      setMic('idle');
      setHint(units.length >= 2 ? T(`استهجِ القطعة رقم ${num(1)} واضغط عليها، وبعدين اللي بعدها`, `Sound out piece ${num(1)} and tap it, then the next`) : '');
      root.classList.add('is-open');
      document.documentElement.classList.add('jr-open');
      if (opts && opts.timerMs > 0) startCountdown(opts.timerMs);
      root.querySelector('.jr-mic').focus({ preventScroll: true });
    });
  }

  window.JameaReadCard = { open, graphemes, isOpen: () => !!session, _finish: finish };
})();
