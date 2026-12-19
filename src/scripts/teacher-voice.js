/* ============================================================
   TEACHER VOICE — the teacher records the model reading
   ------------------------------------------------------------
   Today the teacher reads each word and letter sound to the child
   live. This lets the teacher record it once, so the game plays the
   teacher's own voice wherever it "speaks":

     • the big letter on the letter page (tap to listen)
     • the 🔊 sound card → the letter's sound
     • ⚡ speed reading → the model reading after each word / 🔊
     • football, colour mixer, Quran tools… (everything that calls speakAr)

   How: teacher menu → «للمعلم: سجّل صوتك للكلمات». A panel opens;
   tap any letter or word in a game, then ● سجّل. Tapping in this mode
   selects the word and does not play the game.

   Storage: IndexedDB on this device only (it is the teacher's voice,
   not the child's, and nothing is uploaded). Until the platform has a
   database again, recordings do not move to other devices.
   ============================================================ */
(function () {
  'use strict';

  const DB_NAME = 'jamea-teacher-voice';
  const STORE = 'clips';
  const MAX_MS = 5000;
  const SOUND_PREFIX = 'sound:';

  const keys = new Set();
  let dbPromise = null;
  let mode = false;
  let target = null;           // { key, label }
  let rec = null;              // { recorder, stream, timer }
  let playing = null;          // current Audio

  /* ---------- storage ---------- */
  function db() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      if (!window.indexedDB) { reject(new Error('no indexedDB')); return; }
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return dbPromise;
  }
  function tx(kind, fn) {
    return db().then(d => new Promise((resolve, reject) => {
      const t = d.transaction(STORE, kind);
      const req = fn(t.objectStore(STORE));
      t.oncomplete = () => resolve(req && req.result);
      t.onerror = () => reject(t.error);
    }));
  }
  function loadKeys() {
    return tx('readonly', s => s.getAllKeys())
      .then(list => { keys.clear(); (list || []).forEach(k => keys.add(k)); updatePanel(); })
      .catch(() => {});
  }

  // Keep harakat: «بَ» and «بُ» are different recordings.
  function keyFor(text) {
    return String(text || '').replace(/[\u200c-\u200f\u0640]/g, '').replace(/\s+/g, ' ').trim();
  }
  function has(text) { return keys.has(keyFor(text)); }

  function stopPlaying() {
    if (playing) { try { playing.pause(); } catch (e) {} playing = null; }
  }

  // Resolves true when a recording was played to the end, false when there is none.
  function play(text) {
    const key = keyFor(text);
    if (!keys.has(key)) return Promise.resolve(false);
    return tx('readonly', s => s.get(key)).then(blob => new Promise(resolve => {
      if (!blob) { resolve(false); return; }
      stopPlaying();
      const url = URL.createObjectURL(blob);
      const a = new Audio(url);
      playing = a;
      const end = ok => { URL.revokeObjectURL(url); if (playing === a) playing = null; resolve(ok); };
      a.onended = () => end(true);
      a.onerror = () => end(false);
      a.play().catch(() => end(false));
    })).catch(() => false);
  }

  function save(key, blob) {
    return tx('readwrite', s => s.put(blob, key)).then(() => { keys.add(key); updatePanel(); });
  }
  function remove(key) {
    return tx('readwrite', s => s.delete(key)).then(() => { keys.delete(key); updatePanel(); });
  }

  /* ---------- the game speaks → the teacher's voice ---------- */
  function currentLetter() {
    const el = document.getElementById('ui-hero-letter');
    return el ? keyFor(el.textContent) : '';
  }

  function hookGame() {
    const speak = window.speakAr;
    if (typeof speak === 'function' && !speak._jvWrapped) {
      const wrapped = function (text) {
        if (mode && text) { select(keyFor(text), keyFor(text)); return; }
        if (has(text)) { play(text); return; }
        return speak.apply(this, arguments);
      };
      wrapped._jvWrapped = true;
      window.speakAr = wrapped;
    }
    const raw = window.playRawSound;
    if (typeof raw === 'function' && !raw._jvWrapped) {
      const wrapped = function () {
        const letter = currentLetter();
        const key = SOUND_PREFIX + letter;
        if (mode && letter) { select(key, 'صوت الحرف ' + letter); return; }
        if (letter && keys.has(key)) { play(key); return; }
        return raw.apply(this, arguments);
      };
      wrapped._jvWrapped = true;
      window.playRawSound = wrapped;
    }
  }

  /* ---------- recording mode: tap a word to choose it ---------- */
  const ARABIC = /[\u0621-\u064A]/;
  const SKIP = '.jv-panel, .fs-nav-arrow, .fs-toggle-btn, .fs-theme-btn, .game-help-btn, .game-help-overlay, ' +
    '#app-nav, nav, .dropdown, .tools-drawer, #gf-start, .jf-focus-bar, .jf-mic, .jf-adult, button.sr-level-btn, ' +
    '.wheel-spin-btn, .btn-secondary, input, select, textarea';

  function textOf(el) {
    return keyFor(el.textContent || '');
  }

  // The smallest element around the tap that holds a short Arabic text.
  function pickTarget(node) {
    if (node && node.closest && node.closest('.sound-card')) {
      const letter = currentLetter();
      return letter ? { key: SOUND_PREFIX + letter, label: 'صوت الحرف ' + letter } : null;
    }
    let el = node && node.nodeType === 1 ? node : node && node.parentElement;
    for (let i = 0; el && i < 5; i++, el = el.parentElement) {
      if (el === document.body) break;
      const t = textOf(el);
      if (t && ARABIC.test(t) && t.length <= 30 && !/[a-zA-Z]{3,}/.test(t)) return { key: t, label: t };
    }
    return null;
  }

  function onTapCapture(e) {
    if (!mode) return;
    const node = e.target;
    if (!node || !node.closest) return;
    if (node.closest(SKIP)) return;
    if (!node.closest('.step-section, .letter-hero, .fs-section-active, .sr-playing')) return;
    const t = pickTarget(node);
    if (!t) return;
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    select(t.key, t.label);
  }

  function select(key, label) {
    if (rec) stopRecording();
    target = { key, label };
    updatePanel();
  }

  /* ---------- recorder ---------- */
  async function startRecording() {
    if (!target || rec) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
      setNote('الميكروفون مش متاح هنا (محتاج https أو localhost)', 'warn');
      return;
    }
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch (e) { setNote('محتاجين إذن الميكروفون', 'warn'); return; }
    stopPlaying();
    const key = target.key;
    const chunks = [];
    const recorder = new MediaRecorder(stream);
    recorder.ondataavailable = ev => { if (ev.data && ev.data.size) chunks.push(ev.data); };
    recorder.onstop = () => {
      stream.getTracks().forEach(t => t.stop());
      if (!chunks.length) { updatePanel(); return; }
      const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
      save(key, blob)
        .then(() => { setNote('✓ اتسجّل', 'ok'); play(key); })
        .catch(() => setNote('ما قدرناش نحفظ التسجيل', 'warn'));
    };
    rec = { recorder, stream, timer: setTimeout(stopRecording, MAX_MS) };
    recorder.start();
    updatePanel();
    setNote('بسجّل… اقرا «' + target.label + '»', 'rec');
  }

  function stopRecording() {
    if (!rec) return;
    const r = rec; rec = null;
    clearTimeout(r.timer);
    try { if (r.recorder.state !== 'inactive') r.recorder.stop(); } catch (e) {}
    updatePanel();
  }

  /* ---------- panel ---------- */
  let panel = null;

  function buildPanel() {
    if (panel) return panel;
    panel = document.createElement('div');
    panel.className = 'jv-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'تسجيل صوت المعلم');
    panel.innerHTML =
      '<div class="jv-info">' +
        '<span class="jv-title">🎙️ صوت المعلم <span class="jv-count"></span></span>' +
        '<span class="jv-note"></span>' +
      '</div>' +
      '<div class="jv-target"></div>' +
      '<div class="jv-row">' +
        '<button type="button" class="jv-btn jv-rec">● سجّل</button>' +
        '<button type="button" class="jv-btn jv-play" aria-label="اسمع">▶</button>' +
        '<button type="button" class="jv-btn jv-del" aria-label="امسح">🗑</button>' +
      '</div>' +
      '<button type="button" class="jv-close" aria-label="إغلاق">✕</button>';
    panel.querySelector('.jv-close').addEventListener('click', () => setMode(false));
    panel.querySelector('.jv-rec').addEventListener('click', () => (rec ? stopRecording() : startRecording()));
    panel.querySelector('.jv-play').addEventListener('click', () => { if (target) play(target.key); });
    panel.querySelector('.jv-del').addEventListener('click', () => {
      if (target && keys.has(target.key)) remove(target.key).then(() => setNote('اتمسح', 'info'));
    });
    document.body.appendChild(panel);
    return panel;
  }

  function setNote(text, kind) {
    if (!panel) return;
    const n = panel.querySelector('.jv-note');
    n.textContent = text || 'الصوت محفوظ على الجهاز ده بس';
    n.className = 'jv-note' + (kind ? ' is-' + kind : '');
  }

  function updatePanel() {
    if (!panel) return;
    const saved = target && keys.has(target.key);
    const t = panel.querySelector('.jv-target');
    t.textContent = target ? target.label : 'اضغط على حرف أو كلمة في اللعبة';
    t.classList.toggle('is-empty', !target);
    t.classList.toggle('is-saved', !!saved);
    panel.querySelector('.jv-count').textContent = keys.size ? ('· متسجّل ' + keys.size) : '';
    const r = panel.querySelector('.jv-rec');
    r.disabled = !target;
    r.textContent = rec ? '■ وقف' : (saved ? '● سجّل تاني' : '● سجّل');
    r.classList.toggle('is-recording', !!rec);
    panel.querySelector('.jv-play').disabled = !saved || !!rec;
    panel.querySelector('.jv-del').disabled = !saved || !!rec;
  }

  function setMode(on) {
    mode = !!on;
    document.body.classList.toggle('jv-mode', mode);
    if (mode) {
      buildPanel();
      target = null;
      setNote('');
      updatePanel();
      panel.classList.add('is-open');
      loadKeys();
    } else {
      stopRecording();
      if (panel) panel.classList.remove('is-open');
    }
    // the game in focus makes room for the bar
    try { window.JameaGameFocus && window.JameaGameFocus.refit(); } catch (e) {}
  }

  function toggleTeacherVoice() { setMode(!mode); }

  function install() {
    hookGame();
    loadKeys();
    document.addEventListener('click', onTapCapture, true);
    document.addEventListener('keydown', e => { if (mode && e.key === 'Escape' && !document.querySelector('.fs-section-active')) setMode(false); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install);
  else install();

  window.toggleTeacherVoice = toggleTeacherVoice;
  window.JameaVoice = { has, play, keyFor, setMode, _keys: keys };
})();
