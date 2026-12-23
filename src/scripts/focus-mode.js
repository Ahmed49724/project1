/* ============================================================
   FOCUS MODE — one task, one big word, the whole screen
   ------------------------------------------------------------
   For children aged 5–8. While ⚡ Speed Reading runs, the game
   becomes a full-screen stage:

     • the word fills about half the screen;
     • progress is 10 dots (no English HUD, no score mid-round);
     • no countdown: the child reads at their own pace;
     • the child taps 🎤 and reads aloud.

   Two ways to check the reading:

   1. AUTO (🤖) — speech recognition hears the child and the word is
      corrected automatically: right → green, next word; not heard right →
      the child hears the correct reading and tries again (2 tries), then
      the word is marked "again" (orange, never red) and the game moves on.
      This sends the child's voice to the browser's speech service (Google
      in Chrome), so it is OFF until a parent/teacher turns it on for this
      student after the parent's consent.

   2. ADULT — without consent (or where the browser has no speech
      recognition), the child hears their own recording and the teacher or
      parent taps ✓ / ✗. Recordings never leave the device in this mode.

   It wraps the game's own functions; the game logic is unchanged.
   ============================================================ */
(function () {
  'use strict';

  const RECORD_MAX_MS = 6000;
  const AUTO_TRIES = 2;
  const FEEDBACK_MIN_MS = 900;   // right / again stays visible at least this long, even with no audio
  const AI_CONSENT_PREFIX = 'jamea_ai_voice_consent_';

  let activeEl = null;
  let results = [];          // per word: true / false / undefined
  let busy = false;          // a judgement is being shown / model audio is playing
  let tries = 0;             // auto mode: failed tries on the current word
  let rec = null;            // { recorder, stream, recognition, timer, chunks, auto }
  let micState = 'idle';     // idle / recording / thinking / locked
  let hintText = null;       // () => the hint on screen, in the current language

  // Every label is written for both homes: Arabic-speaking and English-speaking.
  function T(ar, en) {
    // eslint-disable-next-line no-undef
    return typeof currentLang !== 'undefined' && currentLang === 'en' ? en : ar;
  }

  /* ---------- game state (main.js top-level `let`, shared by name) ---------- */
  function sr() {
    // eslint-disable-next-line no-undef
    return typeof _srState !== 'undefined' ? _srState : null;
  }
  function currentWord() {
    const s = sr();
    return s && s.words ? (s.words[s.currentIdx] || '') : '';
  }
  function studentKey() {
    return AI_CONSENT_PREFIX + (window.studentCode || 'guest');
  }
  function aiConsented() {
    try { return localStorage.getItem(studentKey()) === 'yes'; } catch (e) { return false; }
  }
  function speechRecognitionCtor() {
    return window.SpeechRecognition || window.webkitSpeechRecognition || null;
  }
  function autoMode() {
    return aiConsented() && !!speechRecognitionCtor();
  }
  function toast(msg) {
    if (typeof window.showToast === 'function') window.showToast(msg);
  }
  const wait = ms => new Promise(r => setTimeout(r, ms));

  /* ---------- model pronunciation ---------- */
  // Real recordings win: window.JAMEA_WORD_AUDIO = { 'بَابٌ': '/audio/bab.mp3', ... }
  // Arabic is never read by the browser's robot voice: no recording means silence.
  function hasModel(word) {
    return !!((window.JameaVoice && window.JameaVoice.has(word)) ||
      (window.JAMEA_WORD_AUDIO && window.JAMEA_WORD_AUDIO[word]) ||
      isLatin(word));
  }
  function playModel(word) {
    return new Promise(resolve => {
      let finished = false;
      const done = () => { if (!finished) { finished = true; resolve(); } };
      // 1) the teacher's own recording (teacher-voice.js)
      if (window.JameaVoice && window.JameaVoice.has(word)) {
        window.JameaVoice.play(word).then(done, done);
        setTimeout(done, 6000);
        return;
      }
      const url = window.JAMEA_WORD_AUDIO && window.JAMEA_WORD_AUDIO[word];
      if (url) {
        const a = new Audio(url);
        a.onended = done; a.onerror = done;
        a.play().catch(done);
        setTimeout(done, 4000);
        return;
      }
      if (isLatin(word)) {
        if (typeof window.speakEn === 'function') window.speakEn(word);
        setTimeout(done, 1200);
        return;
      }
      done();
    });
  }

  // Plays the model (if any) while the feedback is on screen.
  function showFeedback(word) {
    return Promise.all([playModel(word).then(() => wait(250)), wait(FEEDBACK_MIN_MS)]);
  }

  function playTone(ok) {
    try {
      if (ok && typeof window.playMatchPro === 'function') window.playMatchPro();
      else if (typeof window.playToneEnhanced === 'function') window.playToneEnhanced(ok ? 880 : 360, 'triangle', 0.15, 0.08);
    } catch (e) {}
  }

  /* ---------- does what was heard match the word? ---------- */
  const isLatin = s => /[A-Za-z]/.test(s || '') && !/[\u0600-\u06FF]/.test(s);
  const normalizeLatin = s => (s || '').toLowerCase().replace(/[^a-z\s]/g, '').replace(/\s+/g, ' ').trim();
  function normalizeArabic(s) {
    return (s || '')
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')   // harakat, dagger alef, tatweel
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/[^\u0621-\u064A\s]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function editDistance(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
    }
    return d[a.length][b.length];
  }
  // Speech recognition writes words without harakat and sometimes drops or swaps a
  // letter in a child's voice, so a near match (1 letter off) counts — but only for long
  // words (6+ letters). Short words stay exact: «احمر» must not pass for «احمد»
  // (د/ر is exactly the kind of mix-up we want to catch).
  function judgeHeard(alternatives, word) {
    const clean = isLatin(word) ? normalizeLatin : normalizeArabic;
    const target = clean(word).replace(/\s/g, '');
    const heard = alternatives.map(a => clean(a)).filter(Boolean);
    const candidates = [];
    heard.forEach(h => { candidates.push(h.replace(/\s/g, '')); h.split(' ').forEach(w => candidates.push(w)); });
    const ok = !!target && candidates.some(c =>
      c === target || (target.length >= 6 && editDistance(c, target) <= 1)
    );
    return { ok, heard: heard[0] || '' };
  }

  /* ---------- UI ---------- */
  function el(tag, cls, html) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  function buildStage(playing) {
    if (playing.querySelector('.jf-focus-bar')) return;

    const bar = el('div', 'jf-focus-bar');
    const close = el('button', 'jf-focus-btn jf-focus-close', '✕');
    close.type = 'button';
    close.addEventListener('click', e => { e.stopPropagation(); quit(); });
    const dots = el('div', 'jf-dots'); dots.setAttribute('aria-hidden', 'true');
    const listen = el('button', 'jf-focus-btn jf-focus-listen', '🔊');
    listen.type = 'button';
    listen.addEventListener('click', e => { e.stopPropagation(); playModel(currentWord()); });
    bar.append(close, dots, listen);
    playing.insertBefore(bar, playing.firstChild);

    // Feedback line for the child
    const child = el('div', 'jf-child');
    const hint = el('div', 'jf-hint');
    hint.dir = 'auto';                 // an English line can quote an Arabic word, and the reverse
    child.append(hint);

    // Bottom row: ✓ · 🎤 · ✗ — the mic sits between the adult's buttons
    // (with auto correction only the mic shows).
    const mic = el('button', 'jf-mic', '<span class="jf-rec-dot" aria-hidden="true"></span><span class="jf-mic-icon">🎤</span><span class="jf-mic-label"></span>');
    mic.type = 'button';
    mic.addEventListener('click', e => { e.stopPropagation(); rec ? stopRecording() : startRecording(); });
    const adult = el('div', 'jf-adult');
    adult.append(el('div', 'jf-adult-label'));
    const row = el('div', 'jf-adult-row');
    const yes = el('button', 'jf-judge jf-judge-yes');
    const no = el('button', 'jf-judge jf-judge-no');
    yes.type = no.type = 'button';
    yes.addEventListener('click', e => { e.stopPropagation(); finishWord(true); });
    no.addEventListener('click', e => { e.stopPropagation(); finishWord(false); });
    row.append(yes, mic, no);
    adult.append(row);

    const answers = playing.querySelector('.sr-answer-btns');
    playing.insertBefore(child, answers || null);
    playing.insertBefore(adult, answers || null);
  }

  // The stage is built once and reused, so its labels are written on every entry and language switch.
  function syncLabels() {
    if (!activeEl) return;
    const $ = sel => activeEl.querySelector(sel);
    $('.jf-focus-close').setAttribute('aria-label', T('إغلاق', 'Close'));
    $('.jf-focus-listen').setAttribute('aria-label', T('استمع', 'Listen'));
    $('.jf-adult-label').textContent = T('للمعلم / ولي الأمر', 'For teacher / parent');
    $('.jf-judge-yes').textContent = T('✓ صح', '✓ Got it');
    $('.jf-judge-no').textContent = T('✗ لسه', '✗ Not yet');
    $('.jf-mic-label').textContent = micLabel();
    $('.jf-hint').textContent = hintText ? hintText() : '';
  }

  function micLabel() {
    if (micState === 'recording') return rec && rec.auto ? T('بسمعك…', 'Listening…') : T('خلّصت', 'I’m done');
    if (micState === 'thinking') return T('لحظة…', 'One moment…');
    return T('سجّل', 'Read aloud');
  }

  function renderDots() {
    if (!activeEl) return;
    const s = sr();
    const box = activeEl.querySelector('.jf-dots');
    if (!s || !box) return;
    const n = s.words.length;
    if (box.children.length !== n) box.innerHTML = '<span class="jf-dot"></span>'.repeat(n);
    [...box.children].forEach((d, i) => {
      d.className = 'jf-dot' +
        (i === s.currentIdx ? ' is-now' : '') +
        (results[i] === true ? ' is-ok' : results[i] === false ? ' is-again' : '');
    });
  }

  // text: () => string (so a language switch can write it again), or nothing to clear the line.
  function setHint(text, kind) {
    const h = activeEl && activeEl.querySelector('.jf-hint');
    if (!h) return;
    hintText = text || null;
    h.textContent = text ? text() : '';
    h.className = 'jf-hint' + (kind ? ' is-' + kind : '');
  }

  function setJudgeDisabled(disabled) {
    if (activeEl) activeEl.querySelectorAll('.jf-judge').forEach(b => { b.disabled = disabled; });
  }

  function setMicState(state) {
    const m = activeEl && activeEl.querySelector('.jf-mic');
    if (!m) return;
    micState = state;
    m.classList.toggle('is-recording', state === 'recording');
    activeEl.classList.toggle('jf-recording', state === 'recording');
    m.classList.toggle('is-thinking', state === 'thinking');
    m.disabled = state === 'thinking' || state === 'locked';
    m.querySelector('.jf-mic-label').textContent = micLabel();
  }

  function flash(kind) {
    if (!activeEl) return;
    activeEl.classList.remove('jf-judged-ok', 'jf-judged-again');
    if (kind) activeEl.classList.add(kind === 'ok' ? 'jf-judged-ok' : 'jf-judged-again');
  }

  function stopTimer() {
    const s = sr();
    if (!s) return;
    clearTimeout(s.autoAdvanceTimeout);
    clearInterval(s.timerInterval);
    const fill = typeof window._srResolve === 'function' ? window._srResolve('sr-timer-fill') : null;
    if (fill) fill.style.transition = 'none';
  }

  /* ---------- recording ---------- */
  const micPermissionText = () => T('محتاجين إذن الميكروفون', 'Please allow the microphone so we can hear you');
  const readAloudText = () => T('اقرا الكلمة بصوت عالي…', 'Read the word out loud…');

  async function startRecording() {
    if (busy || rec) return;
    stopTimer();                       // no countdown while the child reads aloud
    const auto = autoMode();
    const word = currentWord();

    if (auto) {
      startRecognition(word);
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
      setHint(() => T('الميكروفون مش متاح هنا (محتاج https أو localhost)', 'The microphone can’t be used here (it needs https or localhost)'), 'warn');
      return;
    }
    const s = sr();
    const words = s && s.words;
    const idx = s && s.currentIdx;
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (e) {
      setHint(micPermissionText, 'warn');
      return;
    }
    // While the permission prompt was open: closed, new round, next word, word already judged, or a second tap.
    if (!activeEl || (s && (s.words !== words || s.currentIdx !== idx)) || busy || rec) {
      stream.getTracks().forEach(t => t.stop());
      return;
    }
    const chunks = [];
    const recorder = new MediaRecorder(stream);
    recorder.ondataavailable = ev => { if (ev.data && ev.data.size) chunks.push(ev.data); };
    recorder.onstop = () => {
      stream.getTracks().forEach(t => t.stop());
      if (!chunks.length) return;
      const url = URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType || 'audio/webm' }));
      const audio = new Audio(url);
      setHint(() => T('🔊 اسمع نفسك…', '🔊 Hear yourself read…'), 'info');  // plays by itself as soon as the recording stops
      audio.onended = () => URL.revokeObjectURL(url);   // the recording is not kept
      audio.play().catch(() => URL.revokeObjectURL(url));
    };
    rec = { recorder, stream, chunks, recognition: null, timer: null, auto: false };
    recorder.start();
    setMicState('recording');
    setHint(readAloudText, 'info');
    rec.timer = setTimeout(stopRecording, RECORD_MAX_MS);
  }

  // AUTO: recognition only — it stops by itself when the child goes quiet.
  function startRecognition(word) {
    const Ctor = speechRecognitionCtor();
    const r = new Ctor();
    r.lang = isLatin(word) ? 'en-US' : 'ar-SA';
    r.interimResults = false;
    r.continuous = false;
    r.maxAlternatives = 5;
    let alts = null;
    let failed = null;
    r.onresult = ev => { alts = [...ev.results[0]].map(a => a.transcript); };
    r.onerror = ev => { failed = ev.error || 'error'; };
    r.onend = () => {
      const mine = rec && rec.recognition === r;
      if (mine) { clearTimeout(rec.timer); rec = null; }
      if (!mine && !alts) return;                       // cancelled
      onHeard(word, alts, failed);
    };
    rec = { recognition: r, timer: null, auto: true };
    try { r.start(); } catch (e) { rec = null; setHint(() => T('🤖 الميكروفون مش جاهز، جرّب تاني', '🤖 The microphone isn’t ready yet — tap to try again'), 'warn'); return; }
    setMicState('recording');
    setHint(readAloudText, 'info');
    rec.timer = setTimeout(() => { try { r.stop(); } catch (e) {} }, RECORD_MAX_MS);
  }

  async function onHeard(word, alts, failed) {
    if (!activeEl || word !== currentWord()) return;   // the word changed meanwhile
    setMicState('idle');

    if (!alts || !alts.length) {
      // Nothing heard: not the child's fault, doesn't count as a try.
      const msg = failed === 'not-allowed' || failed === 'service-not-allowed'
        ? micPermissionText
        : failed === 'network'
          ? () => T('🤖 محتاج إنترنت للتصحيح', '🤖 I need the internet to check your reading')
          : () => T('ما سمعتش كويس، سجّل تاني بصوت أعلى 🎤', 'I couldn’t hear you well — try again, a little louder 🎤');
      setHint(msg, 'warn');
      return;
    }

    const { ok, heard } = judgeHeard(alts, word);
    if (ok) {
      setHint(() => T('👏 برافو!', '👏 Well done!'), 'ok');
      finishWord(true);
      return;
    }

    tries++;
    const model = hasModel(word);
    if (tries >= AUTO_TRIES) {
      setHint(() => model
        ? T('اسمعها كده 👂', 'Listen closely 👂')
        : T('نقرأها مع المعلم ونحاول تاني ✨', 'Read it together with your teacher ✨'), 'again');
      finishWord(false);
      return;
    }
    // Not quite: hear the right reading (when there is one), then try again.
    const s = sr();
    const words = s && s.words;
    busy = true;
    setMicState('locked');
    flash('again');
    setHint(() => T('🤖 سمعت «' + (heard || '؟') + '» — ', '🤖 Heard “' + (heard || '?') + '” — ') +
      (model
        ? T('اسمعها وجرّب تاني', 'listen, then try again')
        : T('اقرأها بهدوء وحاول تاني ✨', 'take your time and try again ✨')), 'again');
    playTone(false);
    await showFeedback(word);
    if (!activeEl || (s && s.words !== words) || word !== currentWord()) return;   // closed or moved on meanwhile
    flash(null);
    busy = false;
    setMicState('idle');
  }

  function stopRecording() {
    if (!rec) return;
    if (rec.auto) { try { rec.recognition.stop(); } catch (e) {} setMicState('thinking'); return; }
    const r = rec; rec = null;
    clearTimeout(r.timer);
    try { if (r.recorder.state !== 'inactive') r.recorder.stop(); } catch (e) {}
    setMicState('idle');
  }

  function cancelRecording() {
    if (!rec) return;
    const r = rec; rec = null;
    clearTimeout(r.timer);
    if (r.auto) {
      try { r.recognition.onend = null; r.recognition.abort(); } catch (e) {}
    } else {
      try { r.recorder.onstop = null; if (r.recorder.state !== 'inactive') r.recorder.stop(); } catch (e) {}
      try { r.stream.getTracks().forEach(t => t.stop()); } catch (e) {}
    }
    setMicState('idle');
  }

  /* ---------- end of a word (auto or adult) ---------- */
  async function finishWord(correct) {
    const s = sr();
    if (!s || busy) return;
    busy = true;
    const words = s.words;
    cancelRecording();
    stopTimer();
    results[s.currentIdx] = correct;
    renderDots();
    flash(correct ? 'ok' : 'again');
    setMicState('locked');
    setJudgeDisabled(true);
    await showFeedback(currentWord());           // the child hears the right reading (when there is one) either way
    if (!activeEl || s.words !== words) return;   // closed or restarted while the word was playing
    flash(null);
    setJudgeDisabled(false);
    busy = false;
    if (typeof window.speedReadAnswer === 'function') window.speedReadAnswer(correct);
  }

  /* ---------- enter / exit ---------- */
  function enterFocus(playing) {
    if (!playing) return;
    if (activeEl && activeEl !== playing) exitFocus();
    buildStage(playing);
    playing.classList.add('jf-focus');
    document.body.classList.add('jf-focus-open');
    const first = activeEl !== playing;
    activeEl = playing;
    syncLabels();
    if (first) refitGame();
  }

  // game-focus.js scales the fullscreen game; the stage needs it unscaled.
  function refitGame() {
    try { window.JameaGameFocus && window.JameaGameFocus.refit(); } catch (e) {}
  }

  function exitFocus() {
    cancelRecording();
    if (activeEl) activeEl.classList.remove('jf-focus', 'jf-no-timer', 'jf-auto', 'jf-judged-ok', 'jf-judged-again');
    document.body.classList.remove('jf-focus-open');
    const was = activeEl;
    activeEl = null;
    busy = false;
    if (was) refitGame();
  }

  function quit() {
    if (typeof window.speedReadRestart === 'function') window.speedReadRestart();
    exitFocus();
  }

  function playingEl() {
    return typeof window._srResolve === 'function' ? window._srResolve('sr-playing') : null;
  }

  function onNextWord() {
    const s = sr();
    const playing = playingEl();
    if (!s || !playing || playing.style.display === 'none') return;
    if (s.currentIdx === 0) results = [];
    // The countdown ran out on the previous word: show it as "again".
    if (s.currentIdx > 0 && results[s.currentIdx - 1] === undefined) results[s.currentIdx - 1] = false;
    enterFocus(playing);
    cancelRecording();
    busy = false;
    tries = 0;
    flash(null);
    setMicState('idle');
    setJudgeDisabled(false);          // the last round may have been closed mid-feedback
    // No recording for this word: no dead 🔊 button.
    playing.querySelector('.jf-focus-listen').hidden = !hasModel(currentWord());
    const auto = autoMode();
    playing.classList.toggle('jf-auto', auto);
    setHint(auto ? () => T('🎤 اضغط وسجّل — 🤖 هصحّحلك', '🎤 Tap and read — 🤖 I’ll check it for you') : null);
    // The countdown runs as in the game; it stops once the child starts recording.
    playing.classList.remove('jf-no-timer');
    renderDots();
  }

  // Wrap a global game function; top-level function declarations live on window,
  // so the game's own internal calls go through the wrapper too.
  function wrap(name, after) {
    const original = window[name];
    if (typeof original !== 'function' || original._jfWrapped) return;
    const wrapped = function () {
      const result = original.apply(this, arguments);
      try { after(); } catch (e) { console.warn('focus-mode:', e); }
      return result;
    };
    wrapped._jfWrapped = true;
    window[name] = wrapped;
  }

  function install() {
    wrap('_srNextWord', onNextWord);
    wrap('_srShowResults', exitFocus);
    wrap('speedReadRestart', exitFocus);
  }

  document.addEventListener('keydown', e => {
    if (activeEl && e.key === 'Escape') quit();
  });
  document.addEventListener('jamea:lang', syncLabels);

  /* ---------- teacher / parent: AI auto-correction consent ---------- */
  function toggleAiVoiceHint() {
    if (aiConsented()) {
      if (window.confirm(T(
        'إيقاف التصحيح التلقائي بالذكاء الاصطناعي لهذا الطالب؟\n(هيرجع المعلم / ولي الأمر يصحح بالزراير)',
        'Turn off AI voice checking for this student?\n(The teacher or parent will mark the reading with the buttons again.)'
      ))) {
        try { localStorage.removeItem(studentKey()); } catch (e) {}
        toast(T('🤖 التصحيح التلقائي: متوقف', '🤖 Auto voice check is off'));
      }
      return;
    }
    if (!speechRecognitionCtor()) {
      window.alert(T(
        'المتصفح ده ما بيدعمش التعرف على الكلام. استخدم Chrome أو Edge.',
        'This browser can’t recognise speech. Please use Chrome or Edge.'
      ));
      return;
    }
    const ok = window.confirm(T(
      'تشغيل التصحيح التلقائي بالذكاء الاصطناعي لهذا الطالب؟\n\n' +
      '• صوت الطفل وهو بيقرا هيتبعت لخدمة التعرف على الكلام في المتصفح (Google في Chrome) عشان تصحح القراءة.\n' +
      '• جامع مش بتحفظ الصوت، بس الخدمة دي خارج جامع.\n' +
      '• لازم موافقة ولي الأمر قبل التشغيل، وتقدر توقفه في أي وقت.\n\n' +
      'ولي الأمر موافق؟',
      'Turn on AI voice checking for this student?\n\n' +
      '• While the child reads, their voice is sent to the browser’s speech recognition service (Google in Chrome) to check the reading.\n' +
      '• Jamea does not keep the recording, but that service is outside Jamea.\n' +
      '• A parent must agree before this is turned on, and you can turn it off at any time.\n\n' +
      'Does the parent agree?'
    ));
    if (!ok) return;
    try { localStorage.setItem(studentKey(), 'yes'); } catch (e) {}
    toast(T('🤖 التصحيح التلقائي: شغّال لهذا الطالب', '🤖 Auto voice check is on for this student'));
  }
  window.toggleAiVoiceHint = toggleAiVoiceHint;

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install);
  else install();

  window.JameaFocusMode = { enter: enterFocus, exit: exitFocus, normalizeArabic, judgeHeard, _onHeard: onHeard };
})();
