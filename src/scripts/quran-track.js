/* ============================================================
   QURAN TRACK — al-Fatiha, the whole of Juz 'Amma, and first tajweed
   ------------------------------------------------------------
   Each surah is one studio with two modes, then «try»:
     reading   word by word → the mushaf and listening → word bubbles → ayah train → hide and recite
     meanings  the big idea → word treasures → match → memory cards → find the word
   The text comes only from quran-data.js (copied from the reference,
   never typed here). The recitation comes from everyayah.com, single
   words from audio.qurancdn.com, and what was heard is kept on the
   device; nothing synthetic ever reads the Quran.
   The short meanings are simplified for children from well-known
   tafsir; they are an introduction, not a translation.
   ============================================================ */
(function () {
  'use strict';
  var L = window.JameaLearn, Q = window.JAMEA_QURAN, t = L.t, rnd = L.rnd, pick = L.pick, shuffle = L.shuffle;
  // The reference marks two kinds of tanween with a small meem after it; the mushaf fonts have
  // their own signs. Open tanween (idgham, ikhfa): ًۭ ٌۭ ٍۢ. Tanween turned to m (iqlab): ًۢ ٌۢ ٍۭ.
  var SIGNS = { '\u064b\u06ed': '\u08f0', '\u064c\u06ed': '\u08f1', '\u064d\u06e2': '\u08f2', '\u064b\u06e2': '\u064e\u06e2', '\u064c\u06e2': '\u064f\u06e2', '\u064d\u06ed': '\u0650\u06ed' };
  Object.keys(Q.text).forEach(function (n) {
    Q.text[n] = Q.text[n].map(function (a) { return a.replace(/[\u064b-\u064d][\u06e2\u06ed]/g, function (x) { return SIGNS[x]; }); });
  });
  var AUDIO = 'https://everyayah.com/data/', WBW = 'https://audio.qurancdn.com/wbw/';
  var RECITERS = [
    ['Husary_Muallim_128kbps', 'الحصري (المصحف المعلّم)', 'Al-Husary (teaching)'],
    ['Minshawy_Teacher_128kbps', 'المنشاوي مع ترديد الأطفال', 'Al-Minshawi with children'],
    ['Husary_128kbps', 'الحصري (مرتل)', 'Al-Husary (murattal)'],
    ['Alafasy_128kbps', 'مشاري العفاسي', 'Mishary Alafasy']
  ];
  var PREF = 'jamea_learn_reciter';

  function pad(n) { return ('00' + n).slice(-3); }
  function num(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function bare(s) { return s.replace(/[^\u0621-\u064a\u0671]/g, ''); }
  function qz(text) { return '<span class="qz" lang="ar" dir="rtl">' + text + '</span>'; }
  function mark(n) { return '<span class="qz-n">﴿' + num(n) + '﴾</span>'; }
  function reciter() {
    var saved = stored(PREF);
    return RECITERS.some(function (r) { return r[0] === saved; }) ? saved : RECITERS[0][0];
  }

  /* ---------- what the family chose, kept on this device ---------- */
  var ZOOM = { key: 'jamea_qz_scale', min: 0.85, max: 1.45, step: 0.15 }, COLOR_KEY = 'jamea_qz_color', SILENT_KEY = 'jamea_qz_silent';
  function stored(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function store(key, value) { try { localStorage.setItem(key, value); } catch (e) {} }
  // The mode opened last, and the finished stations of every part: { '<surah>-<from>': { decode: 1, … } }.
  var MODE_KEY = 'jamea_qz_mode', DONE_KEY = 'jamea_qz_done';
  function allDone() { try { return Object.assign({}, JSON.parse(stored(DONE_KEY))); } catch (e) { return {}; } }
  function savedDone(part) { return Object.assign({}, allDone()[part]); }
  function saveDone(part, finished) { var all = allDone(); all[part] = finished; store(DONE_KEY, JSON.stringify(all)); }
  function clampScale(n) { return Math.round(Math.min(ZOOM.max, Math.max(ZOOM.min, n)) * 100) / 100; }
  // Nothing saved, or a damaged value, means the normal size.
  function savedScale() { var n = parseFloat(stored(ZOOM.key)); return n > 0 ? clampScale(n) : 1; }

  /* ---------- syllables in six colours: display only, the text itself is never changed ---------- */
  // A letter with every mark written on it; the two are never separated.
  var LETTER = /[\s\S][\u064b-\u065f\u0670\u06d6-\u06ed\u08f0-\u08f2]*/g;
  var HARAKA = /[\u064b-\u0650\u08f0-\u08f2]/;          // tanween, fatha, damma, kasra
  var ENDS_IN_LAM = /\u0644[\u064b-\u065f\u0670\u06d6-\u06ed\u08f0-\u08f2]*$/, ALEF = /^[\u0622\u0623\u0625\u0627\u0671]/;
  var WASL = '\u0671', NOT_READ = /[\u06df\u06e0]/;     // the small signs the mushaf puts on an unread letter
  // A letter with a haraka starts a syllable; sukoon, madd and silent letters stay with the one before.
  // Lam and the alef after it are drawn as one shape (لأ), so they always share a colour;
  // an alif wasl alone is no syllable, so it takes the doubled letter after it (ٱلَّ).
  function syllables(word) {
    return (word.match(LETTER) || []).reduce(function (syls, letter) {
      var last = syls.length - 1;
      if (last < 0 || (HARAKA.test(letter) && syls[last] !== WASL && !(ENDS_IN_LAM.test(syls[last]) && ALEF.test(letter)))) syls.push(letter);
      else syls[last] += letter;
      return syls;
    }, []);
  }
  // An ayah as words: { syls, first: the number of its first syllable in the ayah, lead, tail: a sign standing before it (۞) or after it (ۖ ۩) }.
  function wordsOf(text) {
    var words = [], n = 0, lead = '';
    text.split(' ').forEach(function (token) {
      if (!bare(token)) {
        if (words.length) words[words.length - 1].tail += ' ' + token; else lead += token + ' ';
        return;
      }
      var syls = syllables(token);
      words.push({ syls: syls, first: n, lead: lead, tail: '' });
      n += syls.length; lead = '';
    });
    return words;
  }
  // Letters that are written but not read. At the start of an ayah the alif wasl is read, so it stays dark;
  // a lam and its alef stay in one piece.
  function markSilent(syl, startsAyah) {
    var before = '';
    return syl.match(LETTER).map(function (letter, i) {
      var silent = !ENDS_IN_LAM.test(before) && (NOT_READ.test(letter) || (letter.charAt(0) === WASL && !(startsAyah && !i)));
      before = letter;
      return silent ? '<span class="qz-silent">' + letter + '</span>' : letter;
    }).join('');
  }
  // One word (or only its syllable number `only`) with the colours and the fading that are switched on.
  function paintWord(word, look, only) {
    return word.syls.map(function (syl, i) {
      if (only !== undefined && i !== only) return '';
      var html = look.silent ? markSilent(syl, word.first + i === 0) : syl;
      return look.color ? '<span class="qz-seg qz-seg-' + (word.first + i) % 6 + '">' + html + '</span>' : html;
    }).join('');
  }

  /* ---------- one audio player for the whole track ---------- */
  // One element for everything: phones let it go on by itself after the first touch.
  var player = new Audio(), turn = 0, settle = null, objectUrl = '';
  var SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
  // What was heard once stays on this device, so the surah plays later without internet.
  var STORE = 'jamea-recitation-1', canKeep = 'caches' in window, unlocked = false;
  function url(surah, ayah) { return AUDIO + reciter() + '/' + pad(surah) + pad(ayah) + '.mp3'; }
  // One word of the ayah; w counts from 0, the files from 1. The words have one reciter only.
  function wordUrl(surah, ayah, w) { return WBW + pad(surah) + '_' + pad(ayah) + '_' + pad(w + 1) + '.mp3'; }
  function saved(address) { return canKeep ? caches.open(STORE).then(function (c) { return c.match(address); }).catch(function () {}) : Promise.resolve(); }
  // Resolves true when the ayah is on the device.
  function keep(address) {
    if (!canKeep) return Promise.resolve(false);
    return saved(address).then(function (hit) {
      if (hit) return true;
      return fetch(address).then(function (r) {
        if (!r.ok) return false;
        return caches.open(STORE).then(function (c) { return c.put(address, r); }).then(function () { return true; });
      });
    }).catch(function () { return false; });
  }
  function finish(ok) { var f = settle; settle = null; if (f) f(ok); }
  function releaseUrl() { if (objectUrl) URL.revokeObjectURL(objectUrl); objectUrl = ''; }
  function stop() { turn++; player.pause(); finish(false); releaseUrl(); }
  // Must run inside the touch itself, before anything is waited for.
  function unlock() { if (unlocked) return; unlocked = true; player.src = SILENCE; player.play().catch(function () {}); }
  function play(surah, ayah, onFail) { return playFile(url(surah, ayah), onFail); }
  // Plays one ayah or one word; resolves true when it ends, false when stopped or not reachable.
  // own: a recording in memory, never looked for or kept on the device.
  function playFile(address, onFail, own) {
    player.pause(); finish(false);
    return new Promise(function (done) {
      settle = done;
      (own ? Promise.resolve() : saved(address)).then(function (hit) { return hit && hit.blob(); }).then(function (blob) {
        if (settle !== done) return;                 // stopped, or another ayah was chosen
        // problem: the player's error event, or why play() was refused
        function lost(problem) { if (settle !== done) return; if (onFail && problem.name !== 'AbortError') onFail(); finish(false); }
        releaseUrl();
        player.src = blob ? (objectUrl = URL.createObjectURL(blob)) : address;
        player.onended = function () { if (settle === done) finish(true); if (!blob && !own) keep(address); };
        player.onerror = lost;
        player.play().catch(lost);
      });
    });
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  // A small «listen» button outside the studio; the listener at the end of this file plays it.
  function reciteButton(surah, ayah, label) { return '<button type="button" class="jw-soft" data-recite="' + surah + ',' + ayah + '">🔊 ' + label + '</button>'; }

  /* ---------- the key words of a surah, found in its own text ---------- */
  // MEAN is in everyday spelling and the mushaf has its own (ٱلصِّرَٰطَ / الصِّرَاطَ): the marks go, and every kind of plain alef becomes ا.
  function skeleton(s) { return s.replace(/\u0649?\u0670|[\u0622\u0671]/g, 'ا').replace(/[^\u0621-\u063a\u0641-\u064a]/g, ''); }
  // [{ ar, en: the meaning, spots: [{ ay, w }] }] in the order of MEAN; a word may come with و ف ب ل ك joined to it.
  // The «أحد» that ends al-Ikhlas means «anyone», not the One, so it is not a place of that word.
  function keyWords(surah) {
    return MEAN[surah][2].map(function (pair) {
      var key = skeleton(pair[0]), spots = [];
      Q.text[surah].forEach(function (text, i) {
        wordsOf(text).forEach(function (word, w) {
          var found = skeleton(word.syls.join('')), at = found.length - key.length;
          if (at < 0 || found.slice(at) !== key || !/^[وفبلك]?$/.test(found.slice(0, at)) || (surah === 112 && i === 3 && key === 'أحد')) return;
          spots.push({ ay: i + 1, w: w });
        });
      });
      return { ar: pair[1], en: pair[2] || pair[1], spots: spots };
    });
  }
  function ayahsOf(from, to) { return Array.from({ length: to - from + 1 }, function (_, i) { return from + i; }); }
  // Long surahs are learned in parts: [[from, to], …]
  function partsOf(surah) {
    var total = Q.text[surah].length, parts = Math.ceil(total / 11), size = Math.ceil(total / parts);
    return Array.from({ length: parts }, function (_, p) { return [p * size + 1, Math.min(total, (p + 1) * size)]; });
  }

  /* ---------- «record and hear yourself»: kept in memory only, gone when the station changes ---------- */
  var CAN_RECORD = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && typeof MediaRecorder !== 'undefined'), RECORD_MS = 20000;
  // Draws its buttons in bar; the studio's own listener presses them. onDenied: no microphone.
  function voiceRecorder(bar, onDenied) {
    var state = 'idle', take = 0, recorder = null, stream = null, timer = 0, recUrl = '';   // state: idle, asking, recording
    function draw() {
      var focused = bar.contains(document.activeElement);
      bar.innerHTML = state === 'recording' ? button('qzs-rec is-recording', 'recStop', '⏹ ' + t('أوقف التسجيل', 'Stop recording'))
        : (recUrl ? button('qzs-rec', 'recPlay', '▶ ' + t('اسمع صوتي', 'Hear myself')) : '') + button('qzs-rec', 'recStart', '🎙️ ' + (recUrl ? t('سجّل من جديد', 'Record again') : t('سجّل صوتك', 'Record me')));
      if (focused) bar.firstChild.focus({ preventScroll: true });
    }
    function forget() { if (recUrl) URL.revokeObjectURL(recUrl); recUrl = ''; }
    function letGo(input) { input.getTracks().forEach(function (track) { track.stop(); }); }
    // Ends the recording and lets the microphone go at once.
    function close() {
      clearTimeout(timer);
      if (recorder && recorder.state !== 'inactive') recorder.stop();
      if (stream) letGo(stream);
      recorder = stream = null; state = 'idle';
    }
    function begin(input) {
      var mine = take, chunks = [], r;
      stream = input;
      r = recorder = new MediaRecorder(input);
      r.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      r.onstop = function () {
        if (mine !== take) return;               // thrown away, or a newer recording began
        close();
        if (chunks.length) recUrl = URL.createObjectURL(new Blob(chunks, { type: r.mimeType || 'audio/webm' }));
        draw();
      };
      r.start();
      forget(); state = 'recording'; draw();
      timer = setTimeout(stopRecording, RECORD_MS);
    }
    function start() {
      if (state !== 'idle') return;
      var mine = ++take;
      state = 'asking';
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (input) {
        if (mine === take) begin(input);
        else letGo(input);                       // the child has moved on
      }).catch(function () {
        if (mine !== take) return;
        take++; close(); draw(); onDenied();
      });
    }
    // Keeps what was recorded.
    function stopRecording() {
      if (state === 'asking') take++;
      if (state !== 'idle') close();
    }
    function drop() { take++; close(); forget(); draw(); }
    return { start: start, stop: stopRecording, drop: drop, busy: function () { return state !== 'idle'; }, url: function () { return recUrl; } };
  }

  /* ---------- «save offline»: the ayahs of a lesson, with the reciter chosen now ---------- */
  // btn is missing where the browser cannot keep files. ayahs: [[surah, ayah], …]
  function offlineKeeper(btn, ayahs, onFail) {
    function addresses() { return ayahs.map(function (a) { return url(a[0], a[1]); }); }
    function label() {
      if (!btn) return;
      var mine = reciter();
      Promise.all(addresses().map(saved)).then(function (hits) {
        if (mine !== reciter() || btn.dataset.busy) return;
        btn.disabled = hits.every(Boolean);
        btn.textContent = btn.disabled ? '✓ ' + t('محفوظة: تعمل بدون إنترنت', 'Saved: plays without internet') : '⬇ ' + t('حفظ بدون إنترنت', 'Save offline');
      });
    }
    async function save() {
      var list = addresses(), ok = true;
      btn.dataset.busy = '1'; btn.disabled = true;
      for (var i = 0; i < list.length && ok; i++) {
        btn.textContent = t('أحفظ… ', 'Saving… ') + countOf(i + 1, list.length);
        ok = await keep(list[i]);
      }
      delete btn.dataset.busy; btn.disabled = false;
      if (!ok) onFail();
      label();
    }
    return { label: label, save: save };
  }

  /* ---------- the studio: two modes, one bar of settings, ten stations ---------- */
  function count(n) { return t(num(n), String(n)); }
  function countOf(a, b) { return t(num(a) + ' من ' + num(b), a + ' of ' + b); }
  function uiText(text) { return '<span ' + t('lang="ar" dir="rtl"', 'lang="en" dir="ltr"') + '>' + text + '</span>'; }
  function meaningText(key) { return t(key.ar, key.en); }
  function meaningHtml(key) { return uiText(meaningText(key)); }
  // data-qs names what a button does. learn-core.js listens to data-next, data-see, data-hear…, so none of those is used here.
  function button(cls, act, label, attrs) { return '<button type="button" class="' + cls + '" data-qs="' + act + '"' + (attrs ? ' ' + attrs : '') + '>' + label + '</button>'; }
  // The end of a game, under whatever the panel still shows.
  function showWin(st, station, text) {
    st.markDone(station);
    st.panel.insertAdjacentHTML('beforeend', '<div class="qzs-win" role="status"><span aria-hidden="true">' + L.iconHtml('🎉', 64) + '</span><b>' + text + '</b>' + button('jw-go', 'again', t('العب مرة أخرى', 'Play again')) + '</div>');
    st.panel.querySelector('.qzs-win .jw-go').focus();
  }
  function wordHtml(st, spot) { return '<b class="qz" lang="ar">' + st.ink(spot.ay, spot.w) + '</b>'; }

  var MODES = {
    read: { icon: '📖', ar: 'تعلّم القراءة', en: 'Reading & Decoding', stations: ['decode', 'listen', 'bubbles', 'train', 'hide'] },
    mean: { icon: '💡', ar: 'الفهم والمعاني', en: 'Understanding & Meanings', stations: ['story', 'treasure', 'match', 'memory', 'hunt'] }
  };
  // draw(st) fills st.panel and returns what the station's own buttons do: { name: function (button) }.
  // voice: the child may record a recitation here.
  var STATIONS = {
    decode: { icon: '🧩', ar: 'كلمة كلمة', en: 'Word by word', draw: decodeStation, voice: true },
    listen: { icon: '🎧', ar: 'المصحف والاستماع', en: 'Mushaf & listen', draw: listenStation, voice: true },
    bubbles: { icon: '🫧', ar: 'فقاعات الكلمات', en: 'Word bubbles', draw: bubblesStation },
    train: { icon: '🚂', ar: 'قطار الآية', en: 'Ayah train', draw: trainStation, voice: true },
    hide: { icon: '🙈', ar: 'أخفِ وسمّع', en: 'Hide & recite', draw: hideStation, voice: true },
    story: { icon: '🌟', ar: 'الفكرة الكبيرة', en: 'Big idea', draw: storyStation },
    treasure: { icon: '💎', ar: 'كنوز الكلمات', en: 'Word treasures', draw: treasureStation },
    match: { icon: '🔗', ar: 'صِل الكلمة بمعناها', en: 'Match', draw: matchStation },
    memory: { icon: '🃏', ar: 'لعبة الذاكرة', en: 'Memory cards', draw: memoryStation },
    hunt: { icon: '🔎', ar: 'ابحث في السورة', en: 'Find the word', draw: huntStation }
  };

  function studio(surah, from, to) {
    return function (host, api) {
      var head = surah !== 1 && from === 1, words = {}, timers = [], mode, acts, repeats = 1, pause = true;
      var look = { color: stored(COLOR_KEY) === '1', silent: stored(SILENT_KEY) === '1' }, size = savedScale();
      // What a station may use. `at` is the ayah the child is on.
      var st = {
        surah: surah, from: from, to: to, at: from, head: head, keys: keyWords(surah), panel: null,
        words: ayahWords, ink: ink, ayahHtml: ayahHtml, later: later, fit: fit, focus: focusOn, markDone: markDone,
        run: run, play: playOne, playAll: playAll, playWord: playWord, hearWord: hearWord, halt: halt
      };

      function ayahWords(ay) { return words[ay] || (words[ay] = wordsOf(ay ? Q.text[surah][ay - 1] : Q.basmala)); }
      // Every painted word remembers where it came from, so a changed setting repaints it in place.
      // how: 'color' always shows the syllables in colour; a number is that syllable alone; '' follows the settings. Ayah 0 is the basmala.
      function paint(ay, w, how) {
        if (how === '') return paintWord(ayahWords(ay)[w], look);
        return paintWord(ayahWords(ay)[w], { color: true, silent: look.silent }, how === 'color' ? undefined : +how);
      }
      function ink(ay, w, how) {
        if (how === undefined) how = '';
        return '<span class="qzs-ink" data-ink="' + [ay, w, how] + '">' + paint(ay, w, how) + '</span>';
      }
      function repaint() {
        root.classList.toggle('qzs-fade-silent', look.silent);
        root.querySelectorAll('.qzs-ink').forEach(function (el) { el.innerHTML = paint.apply(null, el.dataset.ink.split(',')); });
      }
      // The words of an ayah; wrap(html, w) may put a button around a word.
      function ayahHtml(ay, wrap) {
        return ayahWords(ay).map(function (word, w) { var html = ink(ay, w); return word.lead + (wrap ? wrap(html, w) : html) + word.tail; }).join(' ');
      }

      function settingsHtml() {
        function check(name, on, ar, en) { return '<label><input type="checkbox" data-set="' + name + '"' + (on ? ' checked' : '') + '> ' + t(ar, en) + '</label>'; }
        return '<details class="qzs-settings"' + (window.innerWidth > 760 ? ' open' : '') + '><summary>⚙️ ' + t('الإعدادات', 'Settings') + '</summary><div>' +
          '<label>' + t('القارئ', 'Reciter') + ' <select data-set="reciter">' + RECITERS.map(function (r) { return '<option value="' + r[0] + '"' + (r[0] === reciter() ? ' selected' : '') + '>' + t(r[1], r[2]) + '</option>'; }).join('') + '</select></label>' +
          '<label>' + t('كرّر الآية', 'Repeat') + ' <select data-set="repeat">' + [1, 3, 5].map(function (n) { return '<option value="' + n + '">' + count(n) + '</option>'; }).join('') + '</select></label>' +
          check('pause', pause, 'سكتة لأردّد بعده', 'Pause for me to repeat') +
          check('color', look.color, 'تلوين المقاطع', 'Color syllables') +
          check('silent', look.silent, 'تخفيف الساكن/الوصل', 'Fade silent letters') +
          '<span class="qz-zoom" role="group" dir="ltr" aria-label="' + t('حجم خط الآيات', 'Verse text size') + '">' +
            button('', 'zoom', 'A−', 'data-by="-1" aria-label="' + t('تصغير خط الآيات', 'Make the verses smaller') + '"') +
            button('', 'zoom', 'A+', 'data-by="1" aria-label="' + t('تكبير خط الآيات', 'Make the verses larger') + '"') + '</span>' +
          (canKeep ? button('qzs-keep', 'keep', '') : '') + '</div></details>';
      }

      host.innerHTML = '<div class="qzs"><div class="qzs-mode-bar" role="group" aria-label="' + t('طريقة الدرس', 'Lesson mode') + '">' +
          Object.keys(MODES).map(function (m) { return button('qzs-mode-btn', 'mode', '<span aria-hidden="true">' + MODES[m].icon + '</span> ' + t(MODES[m].ar, MODES[m].en), 'data-mode="' + m + '"'); }).join('') + '</div>' +
        settingsHtml() + '<div class="qzs-subtabs" role="group" aria-label="' + t('المحطات', 'Stations') + '"></div>' +
        '<div class="qzs-now"><p class="jw-small" role="status"></p><div class="qz-reps" hidden></div>' + button('qzs-stop', 'stop', '■ ' + t('أوقف', 'Stop'), 'hidden') + '<div class="qzs-rec-bar" hidden></div></div>' +
        '<div class="qzs-panel"></div></div>';
      var root = host.firstChild, tabs = root.querySelector('.qzs-subtabs'), msg = root.querySelector('.qzs-now p'), reps = root.querySelector('.qz-reps'), stopBtn = root.querySelector('.qzs-stop'), recBar = root.querySelector('.qzs-rec-bar');
      st.panel = root.querySelector('.qzs-panel');

      /* moving about */
      function press(list, name, value) { list.forEach(function (b) { var on = b.dataset[name] === value; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); }); }
      function openMode(name) {
        mode = name; root.dataset.mode = name;
        press(root.querySelectorAll('.qzs-mode-btn'), 'mode', name);
        tabs.innerHTML = MODES[name].stations.map(function (s) { return button('qzs-tab', 'station', '<span aria-hidden="true">' + STATIONS[s].icon + '</span> ' + t(STATIONS[s].ar, STATIONS[s].en), 'data-station="' + s + '"'); }).join('') + '<span class="qzs-progress"></span>';
        showDone();
        openStation(MODES[name].stations[0]);
      }
      function openStation(name) {
        halt(); voice.drop(); clearTimers();
        recBar.hidden = !CAN_RECORD || !STATIONS[name].voice;
        press(tabs.querySelectorAll('.qzs-tab'), 'station', name);
        acts = STATIONS[name].draw(st);
      }
      function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
      function clearTimers() { timers.forEach(clearTimeout); timers = []; }
      // The keyboard stays on the button that leads on, and the page does not jump.
      function focusOn(selector) { st.panel.querySelector(selector).focus({ preventScroll: true }); }
      // The giant word stays on one line: a long one is drawn smaller.
      function fit() {
        st.panel.querySelectorAll('.qzs-fit').forEach(function (el) {
          el.style.fontSize = '';
          if (el.scrollWidth > el.clientWidth) el.style.fontSize = Math.floor(parseFloat(getComputedStyle(el).fontSize) * el.clientWidth / el.scrollWidth * 0.97) + 'px';
        });
      }
      function zoomBy(steps) {
        size = clampScale(size + steps * ZOOM.step);
        root.style.setProperty('--qz-scale', size);
        root.querySelector('[data-by="-1"]').disabled = size <= ZOOM.min;
        root.querySelector('[data-by="1"]').disabled = size >= ZOOM.max;
        if (steps) store(ZOOM.key, size);
        fit();
      }

      /* the recitation */
      function light(ay) { root.querySelectorAll('.qz-ayah').forEach(function (el) { el.classList.toggle('is-on', +el.dataset.ay === ay); }); }
      function fail() { msg.textContent = t('لم نصل إلى التلاوة. تأكد من الإنترنت ثم حاول مرة ثانية.', 'The recitation could not be reached. Check the internet and try again.'); }
      // Which repetition of the ayah is playing: ● ● ○ 2 of 3. Hidden when nothing repeats.
      var playing = 0;
      function showReps(k) {
        playing = k;
        reps.hidden = !k || repeats < 2 || k > repeats;
        reps.innerHTML = reps.hidden ? '' : '<span aria-hidden="true">' + Array.from({ length: repeats }, function (_, i) { return '<i' + (i < k ? ' class="is-on"' : '') + '></i>'; }).join('') + '</span><b>' + countOf(k, repeats) + '</b>';
      }
      function rest() { light(0); showReps(0); stopBtn.hidden = true; }
      function halt() { stop(); rest(); msg.textContent = ''; }
      // Recites the ayahs of the list; once: without the repeats. Resolves true when it reached the end.
      async function run(list, once) {
        voice.stop(); halt(); unlock();
        var mine = turn, ok = true;
        stopBtn.hidden = false;
        if (list.length > 1 && head) ok = await play(1, 1, fail);
        for (var i = 0; i < list.length && ok && mine === turn; i++) {
          for (var k = 0; k < (once ? 1 : repeats) && ok && mine === turn; k++) {
            light(list[i]); if (!once) showReps(k + 1);
            ok = await play(surah, list[i], fail);
            if (ok && pause && !once && mine === turn) await wait(Math.min(12000, (player.duration || 3) * 1000));
          }
        }
        if (mine !== turn) return false;
        rest();
        return ok;
      }
      function playAll() { return run(ayahsOf(from, to)); }
      // The ayah of the button, or the one the child is on.
      function playOne(b) {
        var ay = +b.dataset.ay || st.at;
        if (ay >= from && ay <= to) st.at = ay;
        return run([ay]);
      }
      // One word, played by the lesson itself: it keeps quiet while the child is recording.
      function playWord(ay, w, onFail) {
        if (voice.busy()) return Promise.resolve(false);
        halt(); unlock();
        return playFile(wordUrl(surah, ay, w), onFail);
      }
      // One word, asked for by the child.
      function hearWord(ay, w) { voice.stop(); return playWord(ay, w, fail); }

      /* the child's own voice */
      var voice = voiceRecorder(recBar, function () {
        msg.textContent = t('لم نصل إلى الميكروفون. اسمح باستخدامه من المتصفح، ثم حاول مرة ثانية.', 'The microphone could not be reached. Allow it in the browser, then try again.');
      });
      async function hearSelf() {
        halt();
        var mine = turn;
        stopBtn.hidden = false;
        await playFile(voice.url(), null, true);
        if (mine === turn) rest();
      }

      /* the stations that were finished */
      var part = surah + '-' + from, finished = savedDone(part);
      function showDone() {
        var list = MODES[mode].stations, n = list.filter(function (s) { return finished[s]; }).length;
        tabs.querySelectorAll('.qzs-tab').forEach(function (tab) {
          if (!finished[tab.dataset.station] || tab.classList.contains('is-done')) return;
          tab.classList.add('is-done');
          tab.insertAdjacentHTML('beforeend', '<span class="qzs-check" role="img" aria-label="' + t('تمت', 'Done') + '">✓</span>');
        });
        tabs.querySelector('.qzs-progress').textContent = '⭐ ' + t(num(n) + ' / ' + num(list.length) + ' محطات', n + ' / ' + list.length + ' stations');
      }
      function markDone(name) {
        if (finished[name]) return;
        finished[name] = 1;
        saveDone(part, finished);
        showDone();
      }

      var offline = offlineKeeper(root.querySelector('.qzs-keep'), (head ? [[1, 1]] : []).concat(ayahsOf(from, to).map(function (ay) { return [surah, ay]; })), fail);

      /* one listener for the whole studio */
      var shared = {
        mode: function (b) { if (b.dataset.mode === mode) return; store(MODE_KEY, b.dataset.mode); openMode(b.dataset.mode); },
        station: function (b) { openStation(b.dataset.station); },
        zoom: function (b) { zoomBy(+b.dataset.by); },
        keep: offline.save,
        stop: halt,
        all: playAll,
        play: playOne,
        recStart: function () { halt(); voice.start(); },
        recStop: voice.stop,
        recPlay: hearSelf
      };
      var changes = {
        reciter: function (el) { store(PREF, el.value); halt(); offline.label(); },
        repeat: function (el) { repeats = +el.value; showReps(playing); },
        pause: function (el) { pause = el.checked; },
        color: function (el) { look.color = el.checked; store(COLOR_KEY, look.color ? '1' : '0'); repaint(); },
        silent: function (el) { look.silent = el.checked; store(SILENT_KEY, look.silent ? '1' : '0'); repaint(); }
      };
      root.onclick = function (e) {
        var b = e.target.closest('[data-qs]');
        if (!b) return;
        unlock();                                  // a word may be heard a moment after this touch
        (acts[b.dataset.qs] || shared[b.dataset.qs])(b);
      };
      root.onchange = function (e) { if (e.target.dataset.set) changes[e.target.dataset.set](e.target); };
      root.onkeydown = function (e) {
        if ((e.key === 'Enter' || e.key === ' ') && e.target.getAttribute('role') === 'button') { e.preventDefault(); e.target.click(); }
      };
      window.addEventListener('resize', fit);
      document.fonts.ready.then(fit);
      api.onLeave(function () { stop(); voice.drop(); clearTimers(); window.removeEventListener('resize', fit); });

      root.classList.toggle('qzs-fade-silent', look.silent);
      openMode(stored(MODE_KEY) === 'mean' ? 'mean' : 'read'); zoomBy(0); offline.label();
    };
  }

  function pageHtml(from, to, draw) {
    return '<div class="qz-page" dir="rtl" lang="ar">' + ayahsOf(from, to).map(draw).join(' ') + '</div>';
  }
  function basmalaHtml(st) { return st.head ? '<p class="qz qz-basmala" lang="ar" dir="rtl">' + st.ayahHtml(0) + '</p>' : ''; }
  // The number of an ayah as a button that recites it.
  function markButton(ay) { return button('qzs-mark', 'play', mark(ay), 'data-ay="' + ay + '" aria-label="' + t('اسمع الآية ', 'Listen to ayah ') + count(ay) + '"'); }

  // Which ayah the child is on, with the ways to move and to listen. In Arabic «back» points to the right.
  function navHtml(st, more) {
    return '<div class="qzs-nav">' +
      button('qzs-arrow', 'prevAyah', t('▶', '◀'), 'aria-label="' + t('الآية السابقة', 'Previous ayah') + '"' + (st.at === st.from ? ' disabled' : '')) +
      '<b>' + t('الآية ', 'Ayah ') + countOf(st.at, Q.text[st.surah].length) + '</b>' +
      button('qzs-arrow', 'nextAyah', t('◀', '▶'), 'aria-label="' + t('الآية التالية', 'Next ayah') + '"' + (st.at === st.to ? ' disabled' : '')) +
      button('jw-soft', 'play', '🔊 ' + t('اسمع الآية', 'Listen to the ayah')) + (more || '') + '</div>';
  }

  /* reading: one word at a time, syllable by syllable */
  function decodeStation(st) {
    var at = 0, joined = false, done = {};          // done: 'ayah,word' that was read
    function openWord(w) { at = w; joined = false; draw(); }
    function openAyah(ay) { st.at = ay; openWord(0); }
    function draw() {
      var words = st.words(st.at), word = words[at], lastWord = at === words.length - 1, lastAyah = st.at === st.to;
      var onward = !lastWord ? ['step', t('الكلمة التالية', 'Next word')] : !lastAyah ? ['nextAyah', t('الآية التالية', 'Next ayah')] : ['all', '▶ ' + t('اسمع ما قرأت', 'Hear what you read')];
      var hearIt = button('jw-soft', 'hearWord', '🔊 ' + t('اسمع الكلمة', 'Hear this word'));
      st.panel.innerHTML = '<div class="qzs-decode">' + navHtml(st, hearIt) +
        '<div class="qzs-wstrip" dir="rtl" lang="ar" role="group" aria-label="' + t('كلمات الآية', 'The words of the ayah') + '">' + words.map(function (_, w) {
          return button('qzs-wpill' + (w === at ? ' is-now' : '') + (done[[st.at, w]] ? ' is-done' : ''), 'word', st.ink(st.at, w), 'data-w="' + w + '"' + (w === at ? ' aria-current="step"' : ''));
        }).join('') + '</div>' +
        (joined
          ? '<div class="qzs-conn-box"><p class="qzs-fit" lang="ar" dir="rtl">' + st.ink(st.at, at, 'color') + '</p></div>' +
            (lastWord && lastAyah ? '<p class="qzs-good" role="status">' + t('أحسنت! وصلت إلى آخر كلمة.', 'Well done! You reached the last word.') + '</p>' : '')
          : '<p class="jw-small">' + t('المس كل مقطع واقرأه بصوتك.', 'Touch each syllable and read it aloud.') + '</p>' +
            '<div class="qzs-syl-row" dir="rtl" lang="ar">' + word.syls.map(function (_, i) { return button('qzs-syl-card', 'syl', st.ink(st.at, at, i), 'data-c="' + (word.first + i) % 6 + '" aria-pressed="false"'); }).join('') + '</div>') +
        '<div class="qzs-actions">' + (joined
          ? button('jw-soft', 'split', '🧩 ' + t('المقاطع مرة ثانية', 'Syllables again')) + hearIt + button('jw-go', onward[0], onward[1])
          : button('jw-soft', 'join', '🔗 ' + t('اجمع الكلمة', 'Blend word'))) + '</div></div>';
      st.fit();
    }
    function join() {
      joined = true; done[[st.at, at]] = true; L.tone('ok'); draw(); st.focus('.jw-go');
      st.playWord(st.at, at);
      if (st.at === st.to && at === st.words(st.at).length - 1) st.markDone('decode');
    }
    draw();
    return {
      prevAyah: function () { openAyah(st.at - 1); st.focus('.qzs-arrow:enabled'); },
      nextAyah: function () { openAyah(st.at + 1); st.focus('.qzs-syl-card'); },
      word: function (b) { openWord(+b.dataset.w); st.focus('.is-now'); },
      step: function () { openWord(at + 1); st.focus('.qzs-syl-card'); },
      split: function () { openWord(at); st.focus('.qzs-syl-card'); },
      hearWord: function () { st.hearWord(st.at, at); },
      join: join,
      syl: function (card) {
        card.classList.add('is-done'); card.setAttribute('aria-pressed', 'true'); L.tone('tap');
        // a moment to see the last ✓, unless the child has already moved on
        if (!st.panel.querySelector('.qzs-syl-card:not(.is-done)')) st.later(function () { if (card.isConnected) join(); }, 500);
      }
    };
  }

  /* reading: the whole page */
  function listenStation(st) {
    var whole = st.from === 1 && st.to === Q.text[st.surah].length;
    st.panel.innerHTML = '<div class="qzs-actions">' + button('jw-go', 'all', '▶ ' + (whole ? t('السورة كاملة', 'Whole surah') : t('هذا الجزء كاملًا', 'This whole part'))) +
        button('jw-soft', 'play', '▶ ' + t('اسمع الآية', 'Listen to the ayah')) + '</div>' +
      '<p class="jw-small">' + t('المس أي آية لتسمعها.', 'Touch any ayah to hear it.') + '</p>' + basmalaHtml(st) +
      pageHtml(st.from, st.to, function (ay) { return '<span class="qz-ayah" role="button" tabindex="0" data-qs="play" data-ay="' + ay + '">' + st.ayahHtml(ay) + ' ' + mark(ay) + '</span>'; });
    function finished(heard) { if (heard) st.markDone('listen'); }
    return {
      all: function () { st.playAll().then(finished); },
      play: function (b) { st.play(b).then(finished); }
    };
  }

  /* reading: hear a word of this part, then find it among the bubbles */
  function bubblesStation(st) {
    var pool = [], order, at, over;
    ayahsOf(st.from, st.to).forEach(function (ay) {
      st.words(ay).forEach(function (word, w) {
        var text = bare(word.syls.join(''));
        if (!pool.some(function (x) { return x.text === text; })) pool.push({ ay: ay, w: w, text: text });
      });
    });
    function start() { order = shuffle(pool).slice(0, 5); at = 0; draw(); }
    function draw() {
      if (at === order.length) {
        st.panel.innerHTML = '';
        showWin(st, 'bubbles', t('أحسنت! سمعت الكلمات وعرفتها.', 'Well done! You heard the words and found them.'));
        return;
      }
      var target = order[at], others = shuffle(pool.filter(function (x) { return x !== target; })).slice(0, at < 2 ? 2 : 3);
      over = false;
      st.panel.innerHTML = '<p class="qzs-count">' + countOf(at + 1, order.length) + '</p>' +
        '<p class="jw-small">' + t('اسمع الكلمة، ثم المس فقاعتها.', 'Listen to the word, then touch its bubble.') + '</p>' +
        button('jw-go', 'hearWord', '🔊 ' + t('اسمع الكلمة', 'Hear the word')) + '<p class="qzs-clue" role="status" hidden></p>' +
        '<div class="qzs-bubbles" dir="rtl" lang="ar">' + shuffle([target].concat(others)).map(function (x, i) {
          return button('qzs-bub', 'pop', st.ink(x.ay, x.w), 'data-c="' + i + '" data-at="' + [x.ay, x.w] + '"');
        }).join('') + '</div>';
      if (at) st.focus('.jw-go');
      say();
    }
    // Without sound the word is shown, so the game goes on by eye.
    function say() {
      var target = order[at], clue = st.panel.querySelector('.qzs-clue');
      st.playWord(target.ay, target.w, function () {
        clue.hidden = false;
        clue.innerHTML = t('الصوت غير متاح الآن. ابحث عن هذه الكلمة: ', 'The sound is not available now. Find this word: ') + wordHtml(st, target);
      });
    }
    start();
    return {
      again: start,
      hearWord: function () { if (!over) say(); },
      pop: function (b) {
        if (over) return;
        if (b.dataset.at !== [order[at].ay, order[at].w].join()) { wobble(st, [b]); say(); return; }
        over = true;
        b.classList.add('is-pop'); L.tone('ok');
        st.later(function () { at++; draw(); }, 1100);
      }
    };
  }

  // The same word written twice in an ayah may carry two signs of tanween (or a small meem); to a child it is one word.
  function plainWord(word) {
    return word.syls.join('').replace(/\u064e\u06e2|\u08f0/g, '\u064b').replace(/\u064f\u06e2|\u08f1/g, '\u064c').replace(/\u0650\u06ed|\u08f2/g, '\u064d').replace(/[\u06e2\u06ed]/g, '');
  }

  /* reading: load the words of the ayah into the train, in order */
  var CARS = 8;                                    // a longer ayah gives its first words, then is shown whole
  function trainStation(st) {
    var words, at;
    function openAyah(ay) { st.halt(); st.at = ay; at = 0; draw(); }
    function draw() {
      var all = st.words(st.at);
      words = all.slice(0, CARS);
      st.panel.innerHTML = '<div class="qzs-decode">' + navHtml(st) +
        '<p class="jw-small">' + t('المس الكلمات بالترتيب لتركب القطار.', 'Touch the words in order to load the train.') +
          (all.length > CARS ? ' ' + t('هذه أول ' + num(CARS) + ' كلمات من الآية.', 'These are the first ' + CARS + ' words of the ayah.') : '') + '</p>' +
        '<div class="qzs-train" dir="rtl" lang="ar"><span class="qzs-engine" aria-hidden="true">' + L.iconHtml('🚂', 52) + '</span>' + words.map(function (_, i) {
          return '<span class="qzs-car' + (i ? '' : ' is-next') + '">' + count(i + 1) + '</span>';
        }).join('') + '</div>' +
        '<div class="qzs-pool" dir="rtl" lang="ar" role="group" aria-label="' + t('كلمات الآية', 'The words of the ayah') + '">' + shuffle(Object.keys(words)).map(function (w) {
          return button('qzs-tile', 'load', st.ink(st.at, w), 'data-w="' + w + '"');
        }).join('') + '</div></div>';
    }
    function arrive() {
      var ay = st.at, last = ay === st.to;
      st.markDone('train'); L.tone('ok');
      st.panel.querySelector('.qzs-train').classList.add('is-full');
      st.panel.querySelector('.qzs-pool').outerHTML =
        (st.words(ay).length > CARS ? '<p class="qz qzs-whole" lang="ar" dir="rtl">' + st.ayahHtml(ay) + ' ' + mark(ay) + '</p>' : '') +
        '<p class="qzs-good" role="status">' + t('أحسنت! وصل القطار.', 'Well done! The train has arrived.') + '</p><div class="qzs-actions">' +
          button('jw-soft', 'once', '▶ ' + t('اسمع الآية كاملة', 'Hear full ayah')) +
          (last ? button('jw-go', 'again', t('من أول آية', 'From the first ayah')) : button('jw-go', 'nextAyah', t('الآية التالية', 'Next ayah'))) + '</div>';
      st.focus('.qzs-actions .jw-go');
    }
    openAyah(st.at);
    function goTo(ay) { openAyah(ay); st.focus('.qzs-tile'); }
    return {
      prevAyah: function () { goTo(st.at - 1); },
      nextAyah: function () { goTo(st.at + 1); },
      again: function () { goTo(st.from); },
      once: function () { st.run([st.at], true); },
      load: function (tile) {
        if (plainWord(words[tile.dataset.w]) !== plainWord(words[at])) { wobble(st, [tile]); return; }
        var cars = st.panel.querySelectorAll('.qzs-car'), w = at++, ay = st.at, unheard = false;
        cars[w].classList.remove('is-next'); cars[w].classList.add('is-filled');
        cars[w].innerHTML = st.ink(ay, w);
        tile.disabled = true;
        L.tone('tap');
        var word = st.playWord(ay, w, function () { unheard = true; });
        if (at < words.length) {
          cars[at].classList.add('is-next');
          st.focus('.qzs-tile:enabled');
          return;
        }
        arrive();
        // The last word is heard, then the whole ayah, unless the child has already chosen something else.
        word.then(function (heard) { if (heard || unheard) st.run([ay], true); });
      }
    };
  }

  /* reading: hide and recite */
  function hideStation(st) {
    var level = 0, names = [t('كاملة', 'Full'), t('آخر كلمة', 'Last word'), t('أولها فقط', 'First word only'), t('مخفية', 'Hidden')], closedLabel = t('اكشف الكلمة', 'Show the word');
    function hides(w, total) { return [false, w === total - 1, w > 0, true][level]; }
    function draw() {
      st.panel.innerHTML = '<p class="jw-small">' + t('اقرأ من ذاكرتك، والمس الفراغ لتتأكد. رقم الآية يُسمعك إياها.', 'Recite from memory and touch a gap to check. The ayah number plays it.') + '</p>' +
        '<div class="qz-levels" role="group" aria-label="' + t('مقدار الإخفاء', 'How much is hidden') + '">' + names.map(function (n, i) { return button('qzs-tab' + (i === level ? ' is-on' : ''), 'level', n, 'data-l="' + i + '" aria-pressed="' + (i === level) + '"'); }).join('') + '</div>' +
        pageHtml(st.from, st.to, function (ay) {
          var total = st.words(ay).length;
          return '<span class="qz-ayah" data-ay="' + ay + '">' + st.ayahHtml(ay, function (html, w) {
            return hides(w, total) ? button('qz-hid', 'reveal', html, 'aria-label="' + closedLabel + '"') : html;
          }) + ' ' + markButton(ay) + '</span>';
        });
    }
    draw();
    return {
      level: function (b) { level = +b.dataset.l; draw(); st.focus('[data-l="' + level + '"]'); },
      reveal: function (b) {
        if (b.classList.toggle('is-open')) { b.removeAttribute('aria-label'); st.markDone('hide'); }
        else b.setAttribute('aria-label', closedLabel);
      }
    };
  }

  /* understanding: the big idea, and the key words where they stand */
  function storyStation(st) {
    var mean = MEAN[st.surah], here = {};            // here: 'ayah,word' → its key word
    st.keys.forEach(function (key) { key.spots.forEach(function (s) { here[[s.ay, s.w]] = key; }); });
    var some = st.keys.some(function (key) { return key.spots.some(function (s) { return s.ay >= st.from && s.ay <= st.to; }); });
    var ar = '<p lang="ar" dir="rtl">' + mean[0] + '</p>', en = '<p lang="en" dir="ltr">' + mean[1] + '</p>';
    st.panel.innerHTML = '<section class="qzs-story"><span class="qzs-story-icon" aria-hidden="true">' + L.iconHtml('💡', 72) + '</span><div><h2>' + t('فكرة السورة الكبيرة', 'The big idea of the surah') + '</h2>' + t(ar, en) +
        '<details><summary>' + t('In English', 'بالعربية') + '</summary>' + t(en, ar) + '</details></div></section>' +
      '<p class="jw-small">' + (some ? t('المس الآية لتسمعها، والمس الكلمة الذهبية لتعرف معناها.', 'Touch an ayah to hear it, and a golden word to see its meaning.')
        : t('المس الآية لتسمعها. الكلمات المشروحة لهذه السورة في جزء آخر منها، وتجدها في «كنوز الكلمات».', 'Touch an ayah to hear it. The explained words of this surah are in another part; see them in “Word treasures”.')) + '</p>' + basmalaHtml(st) +
      pageHtml(st.from, st.to, function (ay) {
        return '<span class="qz-ayah" data-qs="play" data-ay="' + ay + '">' + st.ayahHtml(ay, function (html, w) {
          return here[[ay, w]] ? button('qzs-kw', 'explain', html, 'data-at="' + [ay, w] + '" aria-expanded="false"') : html;
        }) + ' ' + markButton(ay) + '</span>';
      });
    return {
      // A part without a golden word is finished by hearing one of its ayahs.
      play: function (b) { st.play(b).then(function (heard) { if (heard && !some) st.markDone('story'); }); },
      explain: function (b) {
        var old = st.panel.querySelector('.qzs-callout'), wasOpen = b.classList.contains('is-open');
        if (old) old.remove();
        st.panel.querySelectorAll('.qzs-kw.is-open').forEach(function (x) { x.classList.remove('is-open'); x.setAttribute('aria-expanded', 'false'); });
        if (wasOpen) return;
        b.classList.add('is-open'); b.setAttribute('aria-expanded', 'true'); L.tone('tap');
        var at = b.dataset.at.split(',');
        b.closest('.qz-ayah').insertAdjacentHTML('afterend', '<span class="qzs-callout" role="status"><b class="qz">' + st.ink(at[0], at[1]) + '</b>' + meaningHtml(here[b.dataset.at]) + '</span>');
        st.markDone('story');
      }
    };
  }

  /* understanding: the meaning waits under a veil */
  function treasureStation(st) {
    var total = st.keys.length;
    st.panel.innerHTML = '<p class="qzs-count" role="status"></p><div class="qzs-wm-grid">' + st.keys.map(function (key) {
      var spot = key.spots[0];
      return '<div class="qzs-wm-card">' + button('qzs-wm-face', 'open', wordHtml(st, spot) + '<span class="qzs-wm-mean" aria-hidden="true">' + meaningHtml(key) + '</span><small>' + t('اضغط لتكشف المعنى', 'Tap to reveal meaning') + '</small>') +
        button('jw-soft', 'play', '🔊 ' + t('اسمعها في الآية', 'Hear it in the ayah'), 'data-ay="' + spot.ay + '"') + '</div>';
    }).join('') + '</div>';
    function showCount() {
      var open = st.panel.querySelectorAll('.qzs-wm-card.is-open').length;
      st.panel.querySelector('.qzs-count').textContent = t('كشفت ' + countOf(open, total) + ' كنوز', 'You found ' + countOf(open, total) + ' treasures') + (open === total ? ' ✨ ' + t('أحسنت!', 'Well done!') : '');
      if (open === total) st.markDone('treasure');
    }
    showCount();
    return {
      open: function (b) {
        var card = b.parentNode;
        if (card.classList.contains('is-open')) return;
        card.classList.add('is-open');
        b.querySelector('.qzs-wm-mean').removeAttribute('aria-hidden');
        b.querySelector('small').textContent = '✨ ✓';
        L.tone('ok'); showCount();
      }
    };
  }

  // A miss costs nothing: a soft sound and a small shake.
  function wobble(st, list) {
    L.tone('no');
    list.forEach(function (x) { x.classList.add('is-miss'); });
    st.later(function () { list.forEach(function (x) { x.classList.remove('is-miss'); }); }, 400);
  }

  /* understanding: join each word to its meaning */
  function matchStation(st) {
    var chosen, left;
    function column(side, name, html) {
      return '<div class="qzs-col" role="group" aria-label="' + name + '">' + shuffle(Object.keys(st.keys)).map(function (i) {
        return button('qzs-pair is-' + side, 'pick', html(st.keys[i]), 'data-side="' + side + '" data-i="' + i + '" aria-pressed="false"');
      }).join('') + '</div>';
    }
    function draw() {
      chosen = null; left = st.keys.length;
      st.panel.innerHTML = '<p class="jw-small">' + t('المس كلمة، ثم المس معناها.', 'Touch a word, then touch its meaning.') + '</p><div class="qzs-match">' +
        column('word', t('الكلمات', 'Words'), function (key) { return wordHtml(st, key.spots[0]); }) +
        column('meaning', t('المعاني', 'Meanings'), meaningHtml) + '</div>';
    }
    function choose(b) {
      if (chosen) { chosen.classList.remove('is-picked'); chosen.setAttribute('aria-pressed', 'false'); }
      chosen = b;
      if (b) { b.classList.add('is-picked'); b.setAttribute('aria-pressed', 'true'); }
    }
    draw();
    return {
      again: draw,
      pick: function (b) {
        var other = chosen;
        if (!other || other.dataset.side === b.dataset.side) { choose(other === b ? null : b); L.tone('tap'); return; }
        choose(null);
        if (other.dataset.i !== b.dataset.i) { wobble(st, [other, b]); return; }
        [other, b].forEach(function (x) { x.classList.add('is-right'); x.disabled = true; });
        L.tone('ok');
        if (--left) return;
        showWin(st, 'match', t('أحسنت! عرفت معاني الكلمات كلها.', 'Well done! You matched every word.'));
      }
    };
  }

  /* understanding: every word has two cards, itself and its meaning */
  function memoryStation(st) {
    var open, left;
    function closedName(n) { return t('بطاقة مقلوبة ', 'Face-down card ') + count(n); }
    function draw() {
      var cards = [];
      st.keys.forEach(function (key, i) { cards.push({ i: i, word: true }, { i: i, word: false }); });
      open = []; left = st.keys.length;
      st.panel.innerHTML = '<p class="jw-small">' + t('اقلب بطاقتين: الكلمة ومعناها.', 'Turn over two cards: a word and its meaning.') + '</p>' +
        '<div class="qzs-mem" style="--cols:' + Math.min(3, left) + '">' + shuffle(cards).map(function (card, n) {
          var key = st.keys[card.i];
          return button('qzs-mcard', 'flip', '<span class="qzs-mcard-in"><span class="qzs-mfront" aria-hidden="true">🌙</span><span class="qzs-mback">' +
            (card.word ? wordHtml(st, key.spots[0]) : meaningHtml(key)) + '</span></span>', 'data-i="' + card.i + '" data-n="' + (n + 1) + '" aria-label="' + closedName(n + 1) + '"');
        }).join('') + '</div>';
    }
    draw();
    return {
      again: draw,
      flip: function (card) {
        if (open.length === 2 || card.classList.contains('is-open')) return;
        card.classList.add('is-open'); card.removeAttribute('aria-label');
        open.push(card);
        if (open.length === 1) { L.tone('tap'); return; }
        var pair = open;
        if (pair[0].dataset.i !== pair[1].dataset.i) {
          L.tone('no');
          st.later(function () {
            pair.forEach(function (c) { c.classList.remove('is-open'); c.setAttribute('aria-label', closedName(+c.dataset.n)); });
            open = [];
          }, 850);
          return;
        }
        var spot = st.keys[card.dataset.i].spots[0];
        pair.forEach(function (c) { c.classList.add('is-ok'); });
        open = [];
        L.tone('ok'); st.playWord(spot.ay, spot.w);
        if (--left) return;
        showWin(st, 'memory', t('أحسنت! جمعت كل كلمة ومعناها.', 'Well done! You paired every word with its meaning.'));
      }
    };
  }

  /* understanding: from the meaning back to its word in the surah */
  function huntStation(st) {
    var order, at, misses, found;
    function start() { order = shuffle(st.keys); at = 0; draw(); }
    function draw() {
      if (at === order.length) {
        st.panel.innerHTML = '';
        showWin(st, 'hunt', t('أحسنت! وجدت الكلمات كلها.', 'Well done! You found every word.'));
        return;
      }
      var key = order[at], ay = key.spots[0].ay;
      // A long surah shows only the part that holds the word.
      var part = partsOf(st.surah).find(function (p) { return ay >= p[0] && ay <= p[1]; });
      misses = 0; found = false;
      st.panel.innerHTML = '<div class="qzs-hunt"><div class="qzs-clue"><small>' + countOf(at + 1, order.length) + '</small><p>' + t('ابحث في الآيات عن الكلمة التي معناها:', 'Find the word in the surah that means:') + '</p><b>' + uiText(t('«' + key.ar + '»', '“' + key.en + '”')) + '</b></div>' +
        pageHtml(part[0], part[1], function (n) {
          return '<span class="qz-ayah" data-ay="' + n + '">' + st.ayahHtml(n, function (html, w) { return button('qzs-hw', 'guess', html, 'data-n="' + n + '" data-w="' + w + '"'); }) + ' ' + mark(n) + '</span>';
        }) + '<div class="qzs-actions"></div></div>';
    }
    function next() { at++; draw(); }
    start();
    return {
      again: start,
      onward: next,
      guess: function (b) {
        if (found) return;
        var spots = order[at].spots;
        if (!spots.some(function (s) { return s.ay === +b.dataset.n && s.w === +b.dataset.w; })) {
          wobble(st, [b]);
          if (++misses === 2) st.panel.querySelector('.qz-ayah[data-ay="' + spots[0].ay + '"]').classList.add('is-near');
          return;
        }
        found = true;
        b.classList.add('is-found'); L.tone('ok');
        st.panel.querySelector('.qzs-actions').innerHTML = button('jw-go', 'onward', at + 1 < order.length ? t('الكلمة التالية', 'Next word') : t('انتهيت', 'Finish'));
        // The ayah is heard, then the next clue comes by itself; without a recitation there is still time to look.
        st.run([+b.dataset.n], true).then(function (heard) { st.later(function () { if (b.isConnected) next(); }, heard ? 700 : 2500); });
      }
    };
  }

  /* ---------- exercises, all cut from the text itself ---------- */
  // Pairs of surahs with key words so close in meaning (البرية / العالمين, ممنون / الأبتر) that one could pass for the other.
  var NEAR = ' 1-109 1-98 1-90 1-92 1-87 113-91 113-93 113-84 111-103 110-105 108-95 107-93 106-90 102-88 102-94 101-88 101-79 99-79 99-86 98-87 97-81 96-93 96-88 94-90 94-84 92-90 92-84 92-86 91-92 91-86 90-84 88-79 87-80 85-82 ';
  function near(a, b) { return NEAR.indexOf(' ' + a + '-' + b + ' ') >= 0 || NEAR.indexOf(' ' + b + '-' + a + ' ') >= 0; }
  function exercises(surah, from, to) {
    var part = Q.text[surah].slice(from - 1, to), whole = Q.text[surah], keys = keyWords(surah);
    var others = surah === 1 ? Q.text[114].concat(Q.text[113]) : Q.text[1].slice(1).concat(Q.text[surah === 114 ? 113 : 114]);
    function hear(n) { return reciteButton(surah, n, t('اسمع', 'Listen')); }
    function nextAyah() {
      var spots = [];
      for (var i = 0; i < part.length - 1; i++) if (whole.filter(function (a) { return a === part[i]; }).length === 1) spots.push(i);
      if (!spots.length) return null;
      var at = pick(spots), ans = part[at + 1], wrong = [];
      shuffle(part).concat(shuffle(others)).forEach(function (a) { if (a !== ans && a !== part[at] && wrong.length < 2 && wrong.indexOf(a) < 0) wrong.push(a); });
      return { type: 'choose', wide: true, ask: t('ما الآية التي بعدها؟', 'Which ayah comes next?'), show: qz(part[at] + ' ' + mark(from + at)) + hear(from + at), options: [ans].concat(wrong), answer: ans, label: qz,
        answerText: qz(ans), ok: function (v) { return whole[whole.indexOf(part[at]) + 1] === v; }, hint: t('اقرأ الآية بصوتك وأكمل من ذاكرتك.', 'Read it aloud and carry on from memory.') };
    }
    function missingWord() {
      var spots = [];
      part.forEach(function (a, i) { if (a.split(' ').length > 2) spots.push(i); });
      if (!spots.length) return null;
      var at = pick(spots), words = part[at].split(' '), w = pick(words.map(function (_, i) { return i; }).filter(function (i) { return i && bare(words[i]); })), ans = words[w], wrong = [];   // a pause sign (ۖ) is never the missing word
      shuffle(whole.join(' ').split(' ')).concat(shuffle(others.join(' ').split(' '))).forEach(function (x) {
        if (wrong.length < 3 && bare(x) !== bare(ans) && bare(x).length > 1 && !wrong.some(function (y) { return bare(y) === bare(x); })) wrong.push(x);
      });
      return { type: 'choose', ask: t('ما الكلمة الناقصة؟', 'Which word is missing?'), show: qz(words.map(function (x, i) { return i === w ? '<span class="qz-gapword"></span>' : x; }).join(' ') + ' ' + mark(from + at)), sig: at + ',' + w,
        options: [ans].concat(wrong), answer: ans, label: qz, answerText: qz(ans), ok: function (v) { return whole[from + at - 1].split(' ')[w] === v; } };
    }
    function wordOrder() {
      var spots = [];
      part.forEach(function (a, i) { var n = a.split(' ').length; if (n > 2 && n < 9) spots.push(i); });
      if (!spots.length) return null;
      var at = pick(spots);
      return { type: 'order', quran: true, ask: t('رتّب كلمات الآية ', 'Put the words of the ayah in order ') + mark(from + at), items: part[at].split(' '), show: hear(from + at), ok: function (v) { return v.join(' ') === whole[from + at - 1]; }, explain: qz(part[at]) };
    }
    function ayahOrder() {
      if (part.length < 3) return null;
      var n = Math.min(4, part.length), at = rnd(0, part.length - n);
      return { type: 'order', quran: true, ask: t('رتّب الآيات', 'Put the ayahs in order'), items: part.slice(at, at + n), sig: at, ok: function (v) { return v.join('|') === whole.slice(from - 1 + at, from - 1 + at + n).join('|'); } };
    }
    // What a key word means; the wrong answers are meanings of words in other surahs.
    function meaning() {
      function inPart(s) { return s.ay >= from && s.ay <= to; }
      var here = keys.filter(function (k) { return k.spots.some(inPart); });
      var key = pick(here.length ? here : keys), spot = key.spots.find(inPart) || key.spots[0], word = wordsOf(whole[spot.ay - 1])[spot.w].syls.join(''), wrong = [];
      shuffle(Object.keys(MEAN)).filter(function (n) { return +n !== surah && !near(surah, n); })
        .slice(0, 2).forEach(function (n) { var p = pick(MEAN[n][2]); wrong.push(t(p[1], p[2])); });
      return { type: 'choose', wide: true, ask: t('ما معنى كلمة «' + qz(word) + '» في السورة؟', 'What does «' + qz(word) + '» mean in the surah?'), show: hear(spot.ay), sig: word,
        options: [meaningText(key)].concat(wrong), answer: meaningText(key), label: uiText, answerText: meaningHtml(key), hint: t('اسمع الآية، وتذكّر فكرة السورة.', 'Listen to the ayah and think of what the surah is about.'),
        ok: function (v) { return MEAN[surah][2].some(function (p) { return (p[1] === v || p[2] === v) && skeleton(word).slice(-skeleton(p[0]).length) === skeleton(p[0]); }); } };
    }
    var kinds = [missingWord, meaning, nextAyah, wordOrder, missingWord, ayahOrder, nextAyah], turnNo = 0;
    return function () {
      for (var k = 0; k < kinds.length; k++) { var ex = kinds[turnNo++ % kinds.length](); if (ex) return ex; }
    };
  }

  /* ---------- meanings, simplified ---------- */
  // surah: [big idea ar, big idea en, [[word, its meaning, the same meaning in English], …]]
  // The English says what the Arabic says and no more; a specialist has not reviewed it yet.
  var MEAN = {
    1: ['نحمد الله رب كل شيء، ونقول له: لا نعبد إلا أنت، ولا نطلب العون إلا منك، ثم نسأله أن يدلنا على الطريق المستقيم. نقرؤها في كل ركعة.', 'We praise Allah, Lord of everything, promise to worship Him alone, and ask Him for the straight path. We read it in every rak‘ah.', [['الْعَالَمِينَ', 'كل المخلوقات', 'All created beings'], ['الدِّينِ', 'الحساب والجزاء', 'Judgement and repayment'], ['الصِّرَاطَ', 'الطريق', 'The path']]],
    114: ['نلجأ إلى الله رب الناس ليحمينا من الشيطان الذي يهمس بالشر ثم يهرب إذا ذكرنا الله.', 'We ask Allah to protect us from the whisperer who whispers evil and slips away when we remember Allah.', [['أَعُوذُ', 'ألجأ وأحتمي', 'I seek refuge and protection'], ['الْوَسْوَاسِ', 'الذي يهمس بالشر', 'The one who whispers evil'], ['الْخَنَّاسِ', 'الذي يختفي عند ذكر الله', 'The one who hides away when Allah is remembered']]],
    113: ['نطلب من الله رب الصبح أن يحفظنا من كل شر: شر الليل، والسحر، والحسد.', 'We ask the Lord of daybreak to keep us from every harm: of the night, of magic and of envy.', [['الْفَلَقِ', 'الصبح', 'The daybreak'], ['غَاسِقٍ', 'الليل المظلم', 'The dark night'], ['حَاسِدٍ', 'من يتمنى زوال النعمة عن غيره', 'One who wishes others would lose their blessings']]],
    112: ['الله واحد، لا شريك له، يحتاج إليه كل أحد ولا يحتاج إلى أحد، وليس مثله شيء. هذه السورة تعدل ثلث القرآن.', 'Allah is One. All need Him and He needs no one; nothing is like Him. This surah equals a third of the Quran.', [['أَحَدٌ', 'واحد لا شريك له', 'One, with no partner'], ['الصَّمَدُ', 'الذي يحتاج إليه الجميع', 'The One everyone needs'], ['كُفُوًا', 'مثيلًا ونظيرًا', 'An equal or a match']]],
    111: ['أبو لهب عمّ النبي ﷺ آذاه وحارب دعوته، فلم ينفعه ماله ولا قرابته. الذي ينفع هو الإيمان والعمل.', 'Abu Lahab harmed the Prophet ﷺ and fought his message; neither wealth nor family helped him. Faith and deeds do.', [['تَبَّتْ', 'خسرت وهلكت', 'Lost and perished'], ['الْحَطَبِ', 'الخشب الذي توقد به النار', 'Wood that a fire is lit with'], ['مَسَدٍ', 'ليف شديد الفتل', 'Tightly twisted palm fibre']]],
    110: ['لما نصر الله نبيه ودخل الناس في الإسلام جماعات، أمره أن يسبّح ويستغفر. إذا نجحنا نشكر الله ولا نتكبر.', 'When Allah gave victory and people entered Islam in crowds, He told His Prophet to praise Him and ask forgiveness. When we succeed we give thanks.', [['الْفَتْحُ', 'فتح مكة', 'The conquest of Makkah'], ['أَفْوَاجًا', 'جماعات كثيرة', 'Many groups'], ['تَوَّابًا', 'كثير القبول للتوبة', 'Ever accepting of repentance']]],
    109: ['المسلم ثابت على عبادة الله وحده، لا يساوم على دينه، ولا يعبد ما يعبده غيره.', 'A Muslim stays firm in worshipping Allah alone and does not bargain over faith.', [['أَعْبُدُ', 'أطيع وأخضع لله بالمحبة', 'I obey and humble myself to Allah with love'], ['دِينِ', 'ما يدين به الإنسان ربه', 'The way a person worships and obeys their Lord']]],
    108: ['أعطى الله نبيه ﷺ خيرًا كثيرًا، ومنه نهر الكوثر في الجنة، وأمره أن يشكر بالصلاة والذبح لله.', 'Allah gave His Prophet ﷺ abundant good, including the river al-Kawthar in Paradise, and told him to give thanks in prayer and sacrifice.', [['الْكَوْثَرَ', 'الخير الكثير، ونهر في الجنة', 'Abundant good, and a river in Paradise'], ['شَانِئَكَ', 'مبغضك', 'The one who hates you'], ['الْأَبْتَرُ', 'المقطوع من كل خير', 'The one cut off from all good']]],
    107: ['من يؤمن بيوم الحساب يرحم اليتيم، ويطعم المسكين، ويحافظ على صلاته، ولا يبخل بالشيء الصغير.', 'Who believes in the Day of Judgement is kind to orphans, feeds the poor, minds the prayer and lends small things.', [['يَدُعُّ', 'يدفع بقسوة', 'Pushes away harshly'], ['سَاهُونَ', 'غافلون عنها', 'Careless about it'], ['الْمَاعُونَ', 'أدوات البيت التي يعيرها الناس', 'Household things that people lend']]],
    106: ['أنعم الله على قريش بالأمان والطعام في رحلاتهم، فعليهم أن يعبدوه ويشكروه. ونحن كذلك نشكره على نعمه.', 'Allah gave Quraysh safety and food on their journeys, so they should worship and thank Him. So should we.', [['لِإِيلَافِ', 'لاعتيادهم وأُلفتهم', 'For their being used to it and at ease'], ['رِحْلَةَ', 'سفر للتجارة', 'A journey for trade'], ['جُوعٍ', 'الحاجة إلى الطعام', 'The need for food']]],
    105: ['جاء أبرهة بجيش وفيل ليهدم الكعبة، فأرسل الله عليهم طيورًا ترميهم بالحجارة، وحفظ بيته.', 'Abrahah came with an army and an elephant to destroy the Ka‘bah. Allah sent birds with stones and protected His House.', [['كَيْدَهُمْ', 'مكرهم وتدبيرهم', 'Their plotting and planning'], ['أَبَابِيلَ', 'جماعات متتابعة', 'Groups, one after another'], ['سِجِّيلٍ', 'طين متحجر', 'Clay turned to stone']]],
    104: ['تحذير لمن يسخر من الناس ويعيبهم، ويظن أن المال يبقيه إلى الأبد.', 'A warning to those who mock others and think wealth will make them last for ever.', [['هُمَزَةٍ', 'من يعيب الناس', 'One who finds fault with people'], ['لُمَزَةٍ', 'من يسخر من الناس', 'One who mocks people'], ['أَخْلَدَهُ', 'أبقاه إلى الأبد', 'Made him last for ever']]],
    103: ['الوقت ثمين. كل إنسان في خسارة إلا من آمن وعمل صالحًا ونصح غيره بالحق والصبر.', 'Time is precious. Everyone loses except those who believe, do good, and urge one another to truth and patience.', [['الْعَصْرِ', 'الزمن', 'Time'], ['خُسْرٍ', 'نقص وضياع', 'Loss and waste'], ['تَوَاصَوْا', 'نصح بعضهم بعضًا', 'They advised one another']]],
    102: ['لا يشغلنا جمع المال والتفاخر به عن طاعة الله، فسوف نُسأل عن كل نعمة.', 'Piling up wealth should not distract us from Allah: we will be asked about every blessing.', [['أَلْهَاكُمُ', 'شغلكم', 'Distracted you'], ['التَّكَاثُرُ', 'التفاخر بالكثرة', 'Boasting about having more'], ['النَّعِيمِ', 'ما أنعم الله به', 'The blessings Allah has given']]],
    101: ['يوم القيامة توزن الأعمال: من ثقلت حسناته فهو في عيشة هنيئة.', 'On the Day of Judgement deeds are weighed: those heavy with good live in happiness.', [['الْقَارِعَةُ', 'القيامة التي تقرع القلوب', 'The Day of Judgement, which strikes hearts'], ['الْفَرَاشِ', 'حشرات تطير حول الضوء', 'Insects that fly around a light'], ['الْعِهْنِ', 'الصوف', 'Wool']]],
    100: ['يقسم الله بالخيل السريعة على أن الإنسان ينسى شكر ربه ويحب المال كثيرًا، والله يعلم ما في الصدور.', 'By the racing horses: people forget to thank their Lord and love wealth too much, while Allah knows what is in hearts.', [['الْعَادِيَاتِ', 'الخيل التي تجري', 'Horses that run'], ['لَكَنُودٌ', 'جحود للنعمة', 'Ungrateful for blessings'], ['الصُّدُورِ', 'القلوب وما تخفي', 'Hearts and what they hide']]],
    99: ['يوم القيامة تهتز الأرض وتخبر بما عمل الناس عليها. حتى الخير الصغير جدًا سنراه.', 'On that Day the earth will shake and tell what people did. Even an atom’s weight of good will be seen.', [['زُلْزِلَتِ', 'هُزّت بشدة', 'Was shaken hard'], ['أَثْقَالَهَا', 'ما في بطنها', 'What is inside it'], ['ذَرَّةٍ', 'شيء صغير جدًا', 'A very tiny thing']]],
    98: ['أرسل الله رسوله بالدليل الواضح. ومن آمن وعمل صالحًا فهو من خير الخلق، وجزاؤه الجنة.', 'Allah sent His Messenger with clear proof. Those who believe and do good are the best of creation, and Paradise is theirs.', [['الْبَيِّنَةُ', 'الدليل الواضح', 'The clear proof'], ['حُنَفَاءَ', 'مائلين إلى الحق', 'Turning towards the truth'], ['الْبَرِيَّةِ', 'الخلق', 'The creation']]],
    97: ['نزل القرآن في ليلة القدر في رمضان، وهي خير من ألف شهر، تنزل فيها الملائكة، وهي سلام حتى الفجر.', 'The Quran was sent down on the Night of Power in Ramadan, better than a thousand months: angels descend and it is peace until dawn.', [['الْقَدْرِ', 'الشرف والمنزلة', 'Honour and high rank'], ['الرُّوحُ', 'جبريل عليه السلام', 'Jibril, peace be upon him'], ['مَطْلَعِ', 'وقت الطلوع', 'The time of rising']]],
    96: ['أول ما نزل من القرآن: اقرأ. القراءة والعلم طريقنا إلى معرفة الله. ثم تحذير لمن يمنع الناس من الصلاة.', 'The first words revealed: Read! Reading and learning lead us to know Allah. Then a warning to whoever stops others from praying.', [['عَلَقٍ', 'قطعة دم جامدة', 'A clot of blood'], ['الْقَلَمِ', 'أداة الكتابة', 'The tool for writing'], ['يَطْغَىٰ', 'يتجاوز الحد', 'Goes beyond the limits']]],
    95: ['خلق الله الإنسان في أجمل صورة، ومن آمن وعمل صالحًا فله أجر لا ينقطع.', 'Allah made people in the finest form; those who believe and do good have a reward that never ends.', [['تَقْوِيمٍ', 'صورة وهيئة', 'Form and shape'], ['سِينِينَ', 'جبل سيناء', 'Mount Sinai'], ['مَمْنُونٍ', 'مقطوع', 'Cut off']]],
    94: ['شرح الله صدر نبيه ﷺ ورفع ذكره. ومع كل صعوبة يأتي اليسر.', 'Allah opened His Prophet’s heart ﷺ and raised his name. With every hardship comes ease.', [['وِزْرَكَ', 'الحمل الثقيل', 'The heavy load'], ['الْعُسْرِ', 'الشدة', 'Hardship'], ['فَرَغْتَ', 'انتهيت من شغلك', 'You have finished your work']]],
    93: ['طمأن الله نبيه ﷺ: لم يتركك ربك. ثم أوصاه باليتيم والسائل، وأن يتحدث بنعمة ربه.', 'Allah reassured His Prophet ﷺ: your Lord has not left you. Then: be kind to the orphan and the one who asks, and speak of your Lord’s favour.', [['سَجَىٰ', 'سكن وأظلم', 'Became still and dark'], ['وَدَّعَكَ', 'تركك', 'Left you'], ['تَقْهَرْ', 'تظلم وتُذل', 'Treat unjustly and humiliate']]],
    92: ['الناس طريقان: من أعطى واتقى يسّر الله له الخير، ومن بخل واستغنى لم ينفعه ماله.', 'People take two paths: Allah makes good easy for those who give and are mindful; wealth will not help the miser.', [['تَجَلَّىٰ', 'ظهر وأضاء', 'Appeared and shone'], ['لِلْيُسْرَىٰ', 'لطريق الخير السهل', 'To the easy path of good'], ['تَلَظَّىٰ', 'تتوقد وتلتهب', 'Burns and blazes']]],
    91: ['يقسم الله بالشمس والقمر والنهار والليل: أفلح من طهّر نفسه بالطاعة. وثمود كذبوا نبيهم صالحًا وعقروا الناقة فعوقبوا.', 'By sun, moon, day and night: whoever purifies the soul succeeds. Thamud denied their prophet Salih and were punished.', [['ضُحَاهَا', 'ضوءها أول النهار', 'Its light early in the day'], ['زَكَّاهَا', 'طهّرها', 'Purified it'], ['عَقَرُوهَا', 'قتلوها', 'They killed her']]],
    90: ['الحياة فيها تعب، والطريق إلى الجنة صعود: إطعام الجائع، ورعاية اليتيم، والصبر، والرحمة.', 'Life has effort, and the road up is feeding the hungry, caring for orphans, patience and mercy.', [['كَبَدٍ', 'تعب ومشقة', 'Effort and hardship'], ['الْعَقَبَةَ', 'الطريق الصعب', 'The difficult path'], ['مَسْغَبَةٍ', 'جوع شديد', 'Severe hunger']]],
    89: ['أمم قوية كعاد وثمود وفرعون طغت فأهلكها الله. والنفس المطمئنة بالإيمان ترجع إلى ربها راضية.', 'Mighty nations like ‘Ad, Thamud and Pharaoh did wrong and were destroyed. The soul at peace returns to its Lord, pleased.', [['حِجْرٍ', 'عقل', 'A sound mind'], ['التُّرَاثَ', 'الميراث', 'Inheritance'], ['الْمُطْمَئِنَّةُ', 'الساكنة بالإيمان', 'At peace through faith']]],
    88: ['يوم القيامة وجوه تعبة ووجوه سعيدة. وانظر إلى الإبل والسماء والجبال والأرض: من خلقها؟', 'On that Day some faces are weary and some are joyful. Look at the camels, sky, mountains and earth: who made them?', [['الْغَاشِيَةِ', 'القيامة التي تغطي الناس', 'The Day of Judgement, which covers people'], ['نَاعِمَةٌ', 'فرحة ومنعّمة', 'Joyful and living in comfort'], ['مُصَيْطِرٍ', 'متسلط', 'One who controls others']]],
    87: ['نسبّح الله الذي خلق كل شيء بإتقان. وقد فاز من طهّر نفسه وذكر ربه وصلى.', 'We glorify Allah, who made everything perfectly. Whoever purifies the soul, remembers the Lord and prays has won.', [['فَسَوَّىٰ', 'أتقن الخلق', 'Made the creation perfectly'], ['الْمَرْعَىٰ', 'العشب', 'Grass'], ['تُؤْثِرُونَ', 'تفضّلون', 'You prefer']]],
    86: ['يقسم الله بالسماء والنجم المضيء أن على كل نفس حافظًا، وأن الذي خلق الإنسان قادر على أن يعيده.', 'By the sky and the bright star: every soul has a guardian, and the One who created us can bring us back.', [['الثَّاقِبُ', 'المضيء بشدة', 'Shining very brightly'], ['السَّرَائِرُ', 'ما نخفيه في قلوبنا', 'What we hide in our hearts'], ['رُوَيْدًا', 'قليلًا', 'A little']]],
    85: ['قوم مؤمنون ثبتوا على إيمانهم مع الأذى، والله شاهد على كل شيء، وللمؤمنين الجنة.', 'Believers held to their faith though they were harmed. Allah witnesses everything, and Paradise is for the believers.', [['الْبُرُوجِ', 'منازل النجوم', 'The positions of the stars'], ['الْأُخْدُودِ', 'شق طويل في الأرض', 'A long trench in the ground'], ['الْوَدُودُ', 'المحب لعباده الصالحين', 'The One who loves His righteous servants']]],
    84: ['يوم تتشقق السماء يأخذ كل إنسان كتاب أعماله. من أخذه بيمينه رجع مسرورًا.', 'When the sky splits, each person receives a book of deeds. Whoever takes it in the right hand returns joyful.', [['كَادِحٌ', 'عامل بجد وتعب', 'Working with effort and toil'], ['يَسِيرًا', 'سهلًا', 'Easy'], ['الشَّفَقِ', 'حمرة السماء بعد الغروب', 'The red glow in the sky after sunset']]],
    83: ['ويل لمن يغش في الكيل والميزان. المسلم يعطي كل واحد حقه كاملًا.', 'Woe to those who cheat in measure and weight. A Muslim gives everyone their full right.', [['لِلْمُطَفِّفِينَ', 'الذين ينقصون الكيل والميزان', 'Those who give short measure and weight'], ['رَانَ', 'غطّى', 'Covered'], ['رَحِيقٍ', 'شراب صافٍ في الجنة', 'A pure drink in Paradise']]],
    82: ['يوم القيامة يتغير الكون، ومعنا ملائكة كرام يكتبون ما نعمل.', 'On that Day the universe changes. Noble angels with us write down what we do.', [['انْفَطَرَتْ', 'انشقت', 'Split apart'], ['غَرَّكَ', 'خدعك', 'Deceived you'], ['كَاتِبِينَ', 'ملائكة يكتبون الأعمال', 'Angels who write down deeds']]],
    81: ['مشاهد من يوم القيامة: تذهب إضاءة الشمس وتتساقط النجوم. والقرآن كلام الله نزل به جبريل، وهو تذكير لكل الناس.', 'Scenes of the Last Day: the sun goes dark and the stars fall. The Quran is Allah’s word, brought by Jibril, a reminder for all.', [['كُوِّرَتْ', 'لُفّت وذهب ضوؤها', 'Wrapped up, its light gone'], ['الْعِشَارُ', 'النوق الحوامل', 'Pregnant she-camels'], ['مَكِينٍ', 'صاحب منزلة عالية', 'One who has a high rank']]],
    80: ['علّمنا الله أن نهتم بمن جاء يتعلم ولو كان فقيرًا أو أعمى. وانظر إلى طعامك: كيف أخرجه الله لك من الأرض؟', 'Allah teaches us to care for whoever comes to learn, though poor or blind. And look at your food: how did Allah bring it from the earth?', [['عَبَسَ', 'قطّب وجهه', 'Frowned'], ['تَصَدَّىٰ', 'تُقبل عليه وتهتم', 'You turn to him and give him your attention'], ['قَضْبًا', 'نبات تأكله الدواب', 'A plant that animals eat']]],
    79: ['ملائكة تنفذ أمر الله، وقصة موسى مع فرعون الذي تكبر فعاقبه الله. ومن خاف ربه فالجنة مأواه.', 'Angels carry out Allah’s command; Pharaoh was proud before Musa and was punished. Whoever fears the Lord has Paradise as home.', [['الرَّاجِفَةُ', 'النفخة التي تهز الأرض', 'The blast that shakes the earth'], ['نَكَالَ', 'عقوبة وعبرة', 'A punishment and a lesson'], ['الْمَأْوَىٰ', 'المكان الذي يُرجع إليه', 'The place one returns to']]],
    78: ['يسأل الناس عن الخبر العظيم: يوم القيامة. والذي جعل الأرض والجبال والنوم والمطر قادر على أن يحيينا بعد الموت.', 'People ask about the great news, the Last Day. The One who made earth, mountains, sleep and rain can bring us back to life.', [['النَّبَإِ', 'الخبر المهم', 'The important news'], ['مِهَادًا', 'ممهدة كالفراش', 'Spread out like a bed'], ['سُبَاتًا', 'راحة لأجسامكم', 'Rest for your bodies']]]
  };

  function surahLessons(n) {
    var arName = n === 78 ? 'النبأ' : Q.names[n][0].replace(/^سُورَةُ\s*/, '').replace(/ٱ/g, 'ا').replace(/[^ء-ي ]|ـ/g, ''), en = Q.names[n][1];
    return partsOf(n).map(function (part, p, parts) {
      var from = part[0], to = part[1], tail = parts.length > 1 ? ' · ' + from + '–' + to : '';
      return {
        id: 's' + n + (parts.length > 1 ? '-' + (p + 1) : ''), ar: arName + tail, en: en + tail, surah: n, count: Math.min(6, 2 + (to - from + 1)),
        see: [{ mount: studio(n, from, to), ar: 'نتعلم القراءة، ثم نفهم المعاني. وحين تستعد: جرّب بنفسك.', en: 'Learn to read it, then understand it. When you are ready: your turn.' }],
        make: exercises(n, from, to),
        tipAr: 'اسمع الآية ثلاث مرات، ثم يرددها الطفل ثلاثًا، ثم يصلها بما قبلها. صحّح النطق بهدوء: أعد الآية أمامه بدل أن تقول «خطأ». المراجعة اليومية القصيرة أثبت من الحفظ الطويل.',
        tipEn: 'Listen three times, the child repeats three times, then joins it to the ayah before. Correct gently by reciting it again yourself. Short daily review holds better than long sessions.'
      };
    });
  }
  function range(a, b) { var out = []; for (var i = a; i >= b; i--) out = out.concat(surahLessons(i)); return out; }

  /* ---------- first tajweed ---------- */
  var T = Q.tajweed;
  function heard(row) { return reciteButton(row[1], row[2], t('اسمعها في الآية', 'Hear it in the ayah')); }
  function sayRow(rows, n) { return function () { return '<div class="qz-words">' + rows.slice(0, n || 3).map(function (r) { return '<div><b class="qz">' + r[0] + '</b>' + heard(r) + '</div>'; }).join('') + '</div>'; }; }
  // Which of these words has the rule?
  function findWord(yes, no, ask, askEn, hint, hintEn) {
    return function () {
      var a = pick(T[yes]), wrong = shuffle(T[no]).slice(0, 3).map(function (r) { return r[0]; });
      return { type: 'choose', ask: t(ask, askEn), options: [a[0]].concat(wrong), answer: a[0], label: qz, answerText: qz(a[0]), hint: t(hint, hintEn), explain: heard(a),
        ok: function (v) { return T[yes].some(function (r) { return r[0] === v; }); } };
    };
  }
  // Which rule does this phrase have?
  function nameRule(map) {
    var keys = Object.keys(map);
    return function () {
      var k = pick(keys), row = pick(T[k]), names = keys.map(function (x) { return t(map[x][0], map[x][1]); });
      return { type: 'choose', keep: true, ask: t('ما الحكم هنا؟', 'Which rule is this?'), show: qz(row[0]) + heard(row), options: names, answer: t(map[k][0], map[k][1]), hint: t(map[k][2], map[k][3]),
        ok: function (v) { return keys.some(function (x) { return t(map[x][0], map[x][1]) === v && T[x].some(function (r) { return r[0] === row[0]; }); }); } };
    };
  }
  var NOON = {
    izhar: ['إظهار', 'Clear', 'بعد النون حرف من الحلق: ء ه ع ح غ خ.', 'A throat letter follows: ء ه ع ح غ خ.'],
    idgham: ['إدغام', 'Merge', 'بعد النون حرف من «يرملون».', 'A letter of يرملون follows.'],
    iqlab: ['إقلاب', 'Turn to m', 'بعد النون حرف الباء، فتصير ميمًا.', 'A ب follows, so n turns to m.'],
    ikhfa: ['إخفاء', 'Hide', 'حرف من بقية الحروف: نخفي النون مع الغنة.', 'Any other letter follows: hide the n in the nose.']
  };
  var TIP = ['التجويد يؤخذ بالسماع أولًا. اسمعا المثال معًا وقلّداه، ثم اذكر اسم الحكم في النهاية. ومن الأفضل أن يصحح التلاوة معلّم متقن.', 'Tajweed is learned by ear first: listen, copy, and only then name the rule. A qualified teacher should check the recitation.'];
  function taj(id, ar, en, see, make, count) { return { id: id, ar: ar, en: en, see: see, make: make, count: count || 6, tipAr: TIP[0], tipEn: TIP[1] }; }

  var tajweed = [
    taj('t1', 'اللام الشمسية والقمرية', 'Sun and moon lam', [
      { html: sayRow(T.moon), ar: 'اللام القمرية: ننطق اللام واضحة، وعليها سكون.', en: 'Moon lam: the l is heard clearly.' },
      { html: sayRow(T.sun), ar: 'اللام الشمسية: لا ننطق اللام، ونشدد الحرف الذي بعدها.', en: 'Sun lam: the l is silent and the next letter is doubled.' }],
      nameRule({ sun: ['شمسية', 'Sun', 'هل الحرف بعد اللام عليه شدة؟', 'Is the letter after the lam doubled?'], moon: ['قمرية', 'Moon', 'هل على اللام سكون؟', 'Is there a sukoon on the lam?'] })),
    taj('t2', 'الغنة', 'Ghunnah', [{ html: sayRow(T.ghunna), ar: 'النون المشددة والميم المشددة: نطيل الصوت من الأنف بمقدار حركتين.', en: 'Doubled n and m: hold the sound in the nose for two counts.' }],
      findWord('ghunna', 'noghunna', 'أي كلمة فيها غنة؟', 'Which word has ghunnah?', 'ابحث عن نّ أو مّ.', 'Look for a doubled ن or م.')),
    taj('t3', 'القلقلة', 'Qalqalah', [{ html: sayRow(T.qalqala), ar: 'حروف «قطب جد» إذا سكنت اهتز صوتها اهتزازًا خفيفًا.', en: 'The letters ق ط ب ج د bounce lightly when they carry a sukoon.' }],
      findWord('qalqala', 'noqalqala', 'أي كلمة فيها قلقلة؟', 'Which word has qalqalah?', 'ابحث عن ق ط ب ج د وعليها سكون.', 'Look for ق ط ب ج د with a sukoon.')),
    taj('t4', 'النون الساكنة: إظهار أم إخفاء؟', 'Still n: clear or hidden?', [
      { html: sayRow(T.izhar), ar: 'الإظهار: إذا جاء بعد النون أو التنوين حرف من الحلق نطقناها واضحة.', en: 'Clear: before a throat letter the n is heard plainly.' },
      { html: sayRow(T.ikhfa), ar: 'الإخفاء: نخفي النون ونبقي الغنة في الأنف.', en: 'Hidden: the n fades and the nasal sound stays.' }],
      nameRule({ izhar: NOON.izhar, ikhfa: NOON.ikhfa })),
    taj('t5', 'الإدغام والإقلاب', 'Merge and turn', [
      { html: sayRow(T.idgham), ar: 'الإدغام: تدخل النون في الحرف الذي بعدها، وحروفه في كلمة «يرملون».', en: 'Merge: the n enters the next letter, one of يرملون.' },
      { html: sayRow(T.iqlab), ar: 'الإقلاب: إذا جاءت الباء صارت النون ميمًا مع غنة.', en: 'Turn: before ب the n becomes m, with ghunnah.' }],
      nameRule({ idgham: NOON.idgham, iqlab: NOON.iqlab })),
    taj('t6', 'أحكام النون كلها', 'All four n rules', [{ html: sayRow([T.izhar[0], T.idgham[0], T.iqlab[0], T.ikhfa[0]], 4), ar: 'انظر إلى الحرف الذي بعد النون أو التنوين: هو الذي يقرر.', en: 'Look at the letter after the n: it decides.' }], nameRule(NOON), 8)
  ];

  // The small «listen» buttons inside questions. Not data-hear: learn-core.js reads that aloud with the browser's English voice.
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-recite]');
    if (!b) return;
    var p = b.dataset.recite.split(',');
    stop(); unlock();
    play(+p[0], +p[1], function () { b.textContent = t('التلاوة تحتاج إلى إنترنت', 'Recitation needs internet'); });
  });

  L.add({
    id: 'quran', ar: 'القرآن الكريم', en: 'The Holy Quran', leave: stop,
    leadAr: 'نسمع، ونفهم، ونحفظ، ثم نراجع. الفاتحة وجزء عمّ كاملًا.', leadEn: 'Listen, understand, memorise, review: al-Fatiha and all of Juz ‘Amma.',
    noteAr: 'هذه الدروس تعين على الحفظ، ولا تغني عن معلّم يسمع التلاوة ويصححها.', noteEn: 'These lessons help with memorising; they do not replace a teacher who listens and corrects.',
    units: [
      { icon: '🌙', ar: 'الفاتحة وقصار السور', en: 'Al-Fatiha and the shortest surahs', subAr: 'من الناس إلى الفيل', subEn: 'An-Nas to Al-Fil', lessons: surahLessons(1).concat(range(114, 105)) },
      { icon: '⭐', ar: 'من الهمزة إلى الشرح', en: 'Al-Humazah to Ash-Sharh', subAr: 'إحدى عشرة سورة', subEn: 'Eleven surahs', lessons: range(104, 94) },
      { icon: '☀️', ar: 'من الضحى إلى الأعلى', en: 'Ad-Duha to Al-A‘la', subAr: 'السور الأطول مقسّمة إلى أجزاء', subEn: 'Longer surahs in parts', lessons: range(93, 87) },
      { icon: '🏔️', ar: 'من الطارق إلى النبأ', en: 'At-Tariq to An-Naba', subAr: 'إتمام جزء عمّ', subEn: 'Completing Juz ‘Amma', lessons: range(86, 78) },
      { icon: '🎧', ar: 'تجويد مبسّط', en: 'First tajweed', subAr: 'بأمثلة من جزء عمّ', subEn: 'With examples from Juz ‘Amma', lessons: tajweed }
    ]
  });
  window.JameaQuran = { meanings: MEAN };
})();
