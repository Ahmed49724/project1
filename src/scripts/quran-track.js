/* ============================================================
   QURAN TRACK — al-Fatiha, the whole of Juz 'Amma, and first tajweed
   ------------------------------------------------------------
   Each surah: listen and repeat → its meaning → hide and recite → try.
   The text comes only from quran-data.js (copied from the reference,
   never typed here). The recitation comes from everyayah.com and
   what was heard is kept on the device;
   nothing synthetic ever reads the Quran.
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
  var AUDIO = 'https://everyayah.com/data/';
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
    var saved; try { saved = localStorage.getItem(PREF); } catch (e) {}
    return RECITERS.some(function (r) { return r[0] === saved; }) ? saved : RECITERS[0][0];
  }

  /* ---------- the size of the verses, kept on this device ---------- */
  var ZOOM = { key: 'jamea_qz_scale', min: 0.85, max: 1.45, step: 0.15 };
  function clampScale(n) { return Math.round(Math.min(ZOOM.max, Math.max(ZOOM.min, n)) * 100) / 100; }
  // Nothing saved, or a damaged value, means the normal size.
  function savedScale() {
    var saved; try { saved = parseFloat(localStorage.getItem(ZOOM.key)); } catch (e) {}
    return isFinite(saved) && saved > 0 ? clampScale(saved) : 1;
  }
  function pageOpen() { return '<div class="qz-page" dir="rtl" lang="ar" style="--qz-scale:' + savedScale() + '">'; }
  function zoomHtml() {
    return '<span class="qz-zoom" role="group" dir="ltr" aria-label="' + t('حجم خط الآيات', 'Verse text size') + '">' +
      '<button type="button" data-zoom="-1" aria-label="' + t('تصغير خط الآيات', 'Make the verses smaller') + '">A−</button>' +
      '<button type="button" data-zoom="1" aria-label="' + t('تكبير خط الآيات', 'Make the verses larger') + '">A+</button></span>';
  }
  // Shows a size on the page, and closes the button that can go no further.
  function setScale(host, value) {
    host.querySelector('.qz-page').style.setProperty('--qz-scale', value);
    host.querySelector('[data-zoom="-1"]').disabled = value <= ZOOM.min;
    host.querySelector('[data-zoom="1"]').disabled = value >= ZOOM.max;
  }
  // One page's zoom. The size is held here too, so it works when storage is blocked; zoomBy(0) only shows it.
  function zoomer(host) {
    var size = savedScale();
    return function zoomBy(steps) {
      size = clampScale(size + steps * ZOOM.step);
      setScale(host, size);
      if (steps) try { localStorage.setItem(ZOOM.key, size); } catch (e) {}
    };
  }

  /* ---------- syllables in two colours: display only, the text itself is never changed ---------- */
  var COLOR_KEY = 'jamea_qz_color';
  function savedColor() { try { return localStorage.getItem(COLOR_KEY) === '1'; } catch (e) { return false; } }
  // A letter with every mark written on it; the two are never separated.
  var LETTER = /[\s\S][\u064b-\u065f\u0670\u06d6-\u06ed\u08f0-\u08f2]*/g;
  var HARAKA = /[\u064b-\u0650\u08f0-\u08f2]/;          // tanween, fatha, damma, kasra
  var ENDS_IN_LAM = /\u0644[\u064b-\u065f\u0670\u06d6-\u06ed\u08f0-\u08f2]*$/, ALEF = /^[\u0622\u0623\u0625\u0627\u0671]/;
  // A letter with a haraka starts a syllable; sukoon, madd and silent letters stay with the one before.
  // Lam and the alef after it are drawn as one shape (لأ), so they always share a colour.
  function colorSyllables(ayahText) {
    var n = 0;
    return ayahText.split(' ').map(function (word) {
      var segs = [];
      (word.match(LETTER) || []).forEach(function (letter) {
        var last = segs.length - 1, lamAlef = last >= 0 && ENDS_IN_LAM.test(segs[last]) && ALEF.test(letter);
        if (last < 0 || (HARAKA.test(letter) && !lamAlef)) segs.push(letter);
        else segs[last] += letter;
      });
      return segs.map(function (s) { return '<span class="qz-seg qz-seg-' + (n++ % 2) + '">' + s + '</span>'; }).join('');
    }).join(' ');
  }

  /* ---------- one audio player for the whole track ---------- */
  // One element for everything: phones let it go on by itself after the first touch.
  var player = new Audio(), turn = 0, settle = null, objectUrl = '';
  var SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
  // What was heard once stays on this device, so the surah plays later without internet.
  var STORE = 'jamea-recitation-1', canKeep = 'caches' in window, unlocked = false;
  function url(surah, ayah) { return AUDIO + reciter() + '/' + pad(surah) + pad(ayah) + '.mp3'; }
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
  function stop() { turn++; player.pause(); finish(false); }
  // Must run inside the touch itself, before anything is waited for.
  function unlock() { if (unlocked) return; unlocked = true; player.src = SILENCE; player.play().catch(function () {}); }
  // Plays one ayah; resolves true when it ends, false when stopped or not reachable.
  function play(surah, ayah, onFail) {
    var address = url(surah, ayah);
    player.pause(); finish(false);
    return new Promise(function (done) {
      settle = done;
      saved(address).then(function (hit) { return hit && hit.blob(); }).then(function (blob) {
        if (settle !== done) return;                 // stopped, or another ayah was chosen
        if (objectUrl) { URL.revokeObjectURL(objectUrl); objectUrl = ''; }
        player.src = blob ? (objectUrl = URL.createObjectURL(blob)) : address;
        player.onended = function () { if (settle === done) finish(true); if (!blob) keep(address); };
        player.onerror = function () { if (settle !== done) return; if (onFail) onFail(); finish(false); };
        player.play().catch(function (e) { if (settle !== done) return; if (e && e.name !== 'AbortError' && onFail) onFail(); finish(false); });
      });
    });
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  /* ---------- step 1: listen and repeat ---------- */
  function reader(surah, from, to) {
    return function (host, api) {
      var ayahs = Q.text[surah], head = surah !== 1 && from === 1, colored = savedColor();
      function ayahHtml(n) { var text = ayahs[n - 1]; return (colored ? colorSyllables(text) : text) + ' ' + mark(n); }
      host.innerHTML = '<div class="qz-tools"><button type="button" class="jw-go" data-all>' + t('اسمع الكل', 'Listen to all') + '</button>' +
        '<label>' + t('كرّر الآية', 'Repeat') + ' <select data-rep><option value="1">1</option><option value="3">3</option><option value="5">5</option></select></label>' +
        '<label class="qz-gap"><input type="checkbox" data-gap checked> ' + t('سكتة لأردّد بعده', 'Pause for me to repeat') + '</label>' +
        '<label><input type="checkbox" data-color' + (colored ? ' checked' : '') + '> ' + t('تلوين المقاطع', 'Color syllables') + '</label>' +
        '<label>' + t('القارئ', 'Reciter') + ' <select data-rec>' + RECITERS.map(function (r) { return '<option value="' + r[0] + '"' + (r[0] === reciter() ? ' selected' : '') + '>' + t(r[1], r[2]) + '</option>'; }).join('') + '</select></label>' + zoomHtml() + '</div>' +
        (head ? '<p class="qz qz-basmala">' + Q.basmala + '</p>' : '') +
        pageOpen() + ayahs.slice(from - 1, to).map(function (a, i) { return '<button type="button" class="qz-ayah" data-a="' + (from + i) + '">' + ayahHtml(from + i) + '</button>'; }).join(' ') + '</div>' +
        '<div class="qz-reps" hidden></div>' +
        '<p class="jw-small" data-msg role="status">' + t('المس أي آية لتسمعها.', 'Touch any ayah to hear it.') + '</p>' + (canKeep ? '<button type="button" class="jw-soft" data-keep></button>' : '');
      var all = host.querySelector('[data-all]'), rep = host.querySelector('[data-rep]'), gap = host.querySelector('[data-gap]'), msg = host.querySelector('[data-msg]');
      function light(n) { host.querySelectorAll('.qz-ayah').forEach(function (b) { b.classList.toggle('is-on', +b.dataset.a === n); }); }
      function fail() { msg.textContent = t('لم نصل إلى التلاوة. تأكد من الإنترنت ثم حاول مرة ثانية.', 'The recitation could not be reached. Check the internet and try again.'); }
      // Which repetition of the ayah is playing: ● ● ○ 2 / 3. Hidden when nothing repeats.
      var reps = host.querySelector('.qz-reps'), playing = 0;
      function showReps(k) {
        var total = +rep.value;
        playing = k;
        reps.hidden = !k || total < 2 || k > total;
        reps.innerHTML = reps.hidden ? '' : '<span aria-hidden="true">' + Array.from({ length: total }, function (_, i) { return '<i' + (i < k ? ' class="is-on"' : '') + '></i>'; }).join('') + '</span><bdi dir="ltr">' + L.digits(k + ' / ' + total) + '</bdi>';
      }
      rep.onchange = function () { showReps(playing); };
      function end() { light(0); showReps(0); all.textContent = t('اسمع الكل', 'Listen to all'); delete all.dataset.busy; }
      // «Keep on this device»: every ayah of this lesson, with the reciter chosen now
      var keepBtn = host.querySelector('[data-keep]'), needed = Array.from({ length: to - from + 1 }, function (_, i) { return [surah, from + i]; });
      if (head) needed.unshift([1, 1]);
      function keepLabel() {
        if (!keepBtn) return;
        var mine = reciter();
        Promise.all(needed.map(function (a) { return saved(url(a[0], a[1])); })).then(function (hits) {
          if (mine !== reciter() || keepBtn.dataset.busy) return;
          keepBtn.disabled = hits.every(Boolean);
          keepBtn.textContent = keepBtn.disabled ? '✓ ' + t('محفوظة: تعمل بدون إنترنت', 'Saved: plays without internet') : '⬇ ' + t('احفظها لتعمل بدون إنترنت', 'Save to play without internet');
        });
      }
      async function keepAll() {
        var list = needed.map(function (a) { return url(a[0], a[1]); }), ok = true;
        keepBtn.dataset.busy = '1'; keepBtn.disabled = true;
        for (var i = 0; i < list.length && ok; i++) {
          keepBtn.textContent = t('أحفظ… ', 'Saving… ') + (i + 1) + ' / ' + list.length;
          ok = await keep(list[i]);
        }
        delete keepBtn.dataset.busy; keepBtn.disabled = false;
        if (!ok) fail();
        keepLabel();
      }
      keepLabel();
      async function run(list) {
        stop(); unlock();
        var mine = turn;
        showReps(0);
        all.dataset.busy = '1'; all.textContent = t('أوقف', 'Stop');
        if (list.length > 1 && head && !(await play(1, 1, fail))) { if (mine === turn) end(); return; }
        for (var i = 0; i < list.length && mine === turn; i++) {
          for (var k = 0; k < +rep.value && mine === turn; k++) {
            light(list[i]); showReps(k + 1);
            if (!(await play(surah, list[i], fail))) { if (mine === turn) end(); return; }
            if (gap.checked && mine === turn) await wait(Math.min(12000, (player.duration || 3) * 1000));
          }
        }
        if (mine === turn) end();
      }
      var zoomBy = zoomer(host);
      zoomBy(0);
      host.querySelector('[data-color]').onchange = function (e) {
        colored = e.target.checked;
        try { localStorage.setItem(COLOR_KEY, colored ? '1' : '0'); } catch (err) {}
        host.querySelectorAll('.qz-ayah').forEach(function (b) { b.innerHTML = ayahHtml(+b.dataset.a); });
      };
      host.onclick = function (e) {
        var a = e.target.closest('.qz-ayah'), zoom = e.target.closest('[data-zoom]');
        if (zoom) zoomBy(+zoom.dataset.zoom);
        else if (e.target.closest('[data-keep]')) keepAll();
        else if (a) run([+a.dataset.a]);
        else if (e.target.closest('[data-all]')) {
          if (all.dataset.busy) { stop(); end(); }
          else run(Array.from({ length: to - from + 1 }, function (_, i) { return from + i; }));
        }
      };
      host.querySelector('[data-rec]').onchange = function (e) { try { localStorage.setItem(PREF, e.target.value); } catch (err) {} stop(); end(); keepLabel(); };
      api.onLeave(stop);
    };
  }

  /* ---------- step 3: hide and recite ---------- */
  function memorise(surah, from, to) {
    return function (host, api) {
      var level = 0, names = [t('النص كاملًا', 'Full text'), t('أخفِ القليل', 'Hide a few'), t('أخفِ الكثير', 'Hide many'), t('من الذاكرة', 'From memory')], zoomBy = zoomer(host);
      function draw() {
        host.innerHTML = '<div class="qz-tools"><div class="qz-levels" role="group">' + names.map(function (n, i) { return '<button type="button" class="lj-chip' + (i === level ? ' is-on' : '') + '" data-l="' + i + '" aria-pressed="' + (i === level) + '">' + n + '</button>'; }).join('') + '</div>' + zoomHtml() + '</div>' +
          pageOpen() + Q.text[surah].slice(from - 1, to).map(function (a, i) {
            return '<span class="qz-ayah-text">' + a.split(' ').map(function (w, j) {
              var hide = level === 3 ? j > 0 : level === 2 ? (i + j) % 2 : level === 1 ? (i + j) % 4 === 2 : false;
              return hide ? '<button type="button" class="qz-hid" aria-label="' + t('اكشف الكلمة', 'Show the word') + '"><span>' + w + '</span></button>' : w;
            }).join(' ') + ' ' + mark(from + i) + '</span>';
          }).join(' ') + '</div>';
        zoomBy(0);
      }
      draw();
      host.onclick = function (e) {
        var l = e.target.closest('[data-l]'), h = e.target.closest('.qz-hid'), zoom = e.target.closest('[data-zoom]');
        if (zoom) zoomBy(+zoom.dataset.zoom);
        else if (l) { level = +l.dataset.l; draw(); }
        else if (h) h.classList.toggle('is-open');
      };
      api.onLeave(stop);
    };
  }

  /* ---------- exercises, all cut from the text itself ---------- */
  function exercises(surah, from, to) {
    var part = Q.text[surah].slice(from - 1, to), whole = Q.text[surah], name = Q.names[surah][0];
    var others = surah === 1 ? Q.text[114].concat(Q.text[113]) : Q.text[1].slice(1).concat(Q.text[surah === 114 ? 113 : 114]);
    function hear(n) { return '<button type="button" class="jw-soft" data-hear="' + surah + ',' + n + '">🔊 ' + t('اسمع', 'Listen') + '</button>'; }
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
      var at = pick(spots), words = part[at].split(' '), w = rnd(1, words.length - 1), ans = words[w], wrong = [];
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
    var kinds = [missingWord, nextAyah, wordOrder, missingWord, ayahOrder, nextAyah], turnNo = 0;
    return function () {
      for (var k = 0; k < kinds.length; k++) { var ex = kinds[turnNo++ % kinds.length](); if (ex) return ex; }
    };
  }

  /* ---------- meanings, simplified ---------- */
  var MEAN = {
    1: ['نحمد الله رب كل شيء، ونقول له: لا نعبد إلا أنت، ولا نطلب العون إلا منك، ثم نسأله أن يدلنا على الطريق المستقيم. نقرؤها في كل ركعة.', 'We praise Allah, Lord of everything, promise to worship Him alone, and ask Him for the straight path. We read it in every rak‘ah.', [['الْعَالَمِينَ', 'كل المخلوقات'], ['الدِّينِ', 'الحساب والجزاء'], ['الصِّرَاطَ', 'الطريق']]],
    114: ['نلجأ إلى الله رب الناس ليحمينا من الشيطان الذي يهمس بالشر ثم يهرب إذا ذكرنا الله.', 'We ask Allah to protect us from the whisperer who whispers evil and slips away when we remember Allah.', [['أَعُوذُ', 'ألجأ وأحتمي'], ['الْوَسْوَاسِ', 'الذي يهمس بالشر'], ['الْخَنَّاسِ', 'الذي يختفي عند ذكر الله']]],
    113: ['نطلب من الله رب الصبح أن يحفظنا من كل شر: شر الليل، والسحر، والحسد.', 'We ask the Lord of daybreak to keep us from every harm: of the night, of magic and of envy.', [['الْفَلَقِ', 'الصبح'], ['غَاسِقٍ', 'الليل المظلم'], ['حَاسِدٍ', 'من يتمنى زوال النعمة عن غيره']]],
    112: ['الله واحد، لا شريك له، يحتاج إليه كل أحد ولا يحتاج إلى أحد، وليس مثله شيء. هذه السورة تعدل ثلث القرآن.', 'Allah is One. All need Him and He needs no one; nothing is like Him. This surah equals a third of the Quran.', [['أَحَدٌ', 'واحد لا شريك له'], ['الصَّمَدُ', 'الذي يحتاج إليه الجميع'], ['كُفُوًا', 'مثيلًا ونظيرًا']]],
    111: ['أبو لهب عمّ النبي ﷺ آذاه وحارب دعوته، فلم ينفعه ماله ولا قرابته. الذي ينفع هو الإيمان والعمل.', 'Abu Lahab harmed the Prophet ﷺ and fought his message; neither wealth nor family helped him. Faith and deeds do.', [['تَبَّتْ', 'خسرت وهلكت'], ['الْحَطَبِ', 'الخشب الذي توقد به النار'], ['مَسَدٍ', 'ليف شديد الفتل']]],
    110: ['لما نصر الله نبيه ودخل الناس في الإسلام جماعات، أمره أن يسبّح ويستغفر. إذا نجحنا نشكر الله ولا نتكبر.', 'When Allah gave victory and people entered Islam in crowds, He told His Prophet to praise Him and ask forgiveness. When we succeed we give thanks.', [['الْفَتْحُ', 'فتح مكة'], ['أَفْوَاجًا', 'جماعات كثيرة'], ['تَوَّابًا', 'كثير القبول للتوبة']]],
    109: ['المسلم ثابت على عبادة الله وحده، لا يساوم على دينه، ولا يعبد ما يعبده غيره.', 'A Muslim stays firm in worshipping Allah alone and does not bargain over faith.', [['أَعْبُدُ', 'أطيع وأخضع لله بالمحبة'], ['دِينِ', 'ما يدين به الإنسان ربه']]],
    108: ['أعطى الله نبيه ﷺ خيرًا كثيرًا، ومنه نهر الكوثر في الجنة، وأمره أن يشكر بالصلاة والذبح لله.', 'Allah gave His Prophet ﷺ abundant good, including the river al-Kawthar in Paradise, and told him to give thanks in prayer and sacrifice.', [['الْكَوْثَرَ', 'الخير الكثير، ونهر في الجنة'], ['شَانِئَكَ', 'مبغضك'], ['الْأَبْتَرُ', 'المقطوع من كل خير']]],
    107: ['من يؤمن بيوم الحساب يرحم اليتيم، ويطعم المسكين، ويحافظ على صلاته، ولا يبخل بالشيء الصغير.', 'Who believes in the Day of Judgement is kind to orphans, feeds the poor, minds the prayer and lends small things.', [['يَدُعُّ', 'يدفع بقسوة'], ['سَاهُونَ', 'غافلون عنها'], ['الْمَاعُونَ', 'أدوات البيت التي يعيرها الناس']]],
    106: ['أنعم الله على قريش بالأمان والطعام في رحلاتهم، فعليهم أن يعبدوه ويشكروه. ونحن كذلك نشكره على نعمه.', 'Allah gave Quraysh safety and food on their journeys, so they should worship and thank Him. So should we.', [['لِإِيلَافِ', 'لاعتيادهم وأُلفتهم'], ['رِحْلَةَ', 'سفر للتجارة'], ['جُوعٍ', 'الحاجة إلى الطعام']]],
    105: ['جاء أبرهة بجيش وفيل ليهدم الكعبة، فأرسل الله عليهم طيورًا ترميهم بالحجارة، وحفظ بيته.', 'Abrahah came with an army and an elephant to destroy the Ka‘bah. Allah sent birds with stones and protected His House.', [['كَيْدَهُمْ', 'مكرهم وتدبيرهم'], ['أَبَابِيلَ', 'جماعات متتابعة'], ['سِجِّيلٍ', 'طين متحجر']]],
    104: ['تحذير لمن يسخر من الناس ويعيبهم، ويظن أن المال يبقيه إلى الأبد.', 'A warning to those who mock others and think wealth will make them last for ever.', [['هُمَزَةٍ', 'من يعيب الناس'], ['لُمَزَةٍ', 'من يسخر من الناس'], ['أَخْلَدَهُ', 'أبقاه إلى الأبد']]],
    103: ['الوقت ثمين. كل إنسان في خسارة إلا من آمن وعمل صالحًا ونصح غيره بالحق والصبر.', 'Time is precious. Everyone loses except those who believe, do good, and urge one another to truth and patience.', [['الْعَصْرِ', 'الزمن'], ['خُسْرٍ', 'نقص وضياع'], ['تَوَاصَوْا', 'نصح بعضهم بعضًا']]],
    102: ['لا يشغلنا جمع المال والتفاخر به عن طاعة الله، فسوف نُسأل عن كل نعمة.', 'Piling up wealth should not distract us from Allah: we will be asked about every blessing.', [['أَلْهَاكُمُ', 'شغلكم'], ['التَّكَاثُرُ', 'التفاخر بالكثرة'], ['النَّعِيمِ', 'ما أنعم الله به']]],
    101: ['يوم القيامة توزن الأعمال: من ثقلت حسناته فهو في عيشة هنيئة.', 'On the Day of Judgement deeds are weighed: those heavy with good live in happiness.', [['الْقَارِعَةُ', 'القيامة التي تقرع القلوب'], ['الْفَرَاشِ', 'حشرات تطير حول الضوء'], ['الْعِهْنِ', 'الصوف']]],
    100: ['يقسم الله بالخيل السريعة على أن الإنسان ينسى شكر ربه ويحب المال كثيرًا، والله يعلم ما في الصدور.', 'By the racing horses: people forget to thank their Lord and love wealth too much, while Allah knows what is in hearts.', [['الْعَادِيَاتِ', 'الخيل التي تجري'], ['لَكَنُودٌ', 'جحود للنعمة'], ['الصُّدُورِ', 'القلوب وما تخفي']]],
    99: ['يوم القيامة تهتز الأرض وتخبر بما عمل الناس عليها. حتى الخير الصغير جدًا سنراه.', 'On that Day the earth will shake and tell what people did. Even an atom’s weight of good will be seen.', [['زُلْزِلَتِ', 'هُزّت بشدة'], ['أَثْقَالَهَا', 'ما في بطنها'], ['ذَرَّةٍ', 'شيء صغير جدًا']]],
    98: ['أرسل الله رسوله بالدليل الواضح. ومن آمن وعمل صالحًا فهو من خير الخلق، وجزاؤه الجنة.', 'Allah sent His Messenger with clear proof. Those who believe and do good are the best of creation, and Paradise is theirs.', [['الْبَيِّنَةُ', 'الدليل الواضح'], ['حُنَفَاءَ', 'مائلين إلى الحق'], ['الْبَرِيَّةِ', 'الخلق']]],
    97: ['نزل القرآن في ليلة القدر في رمضان، وهي خير من ألف شهر، تنزل فيها الملائكة، وهي سلام حتى الفجر.', 'The Quran was sent down on the Night of Power in Ramadan, better than a thousand months: angels descend and it is peace until dawn.', [['الْقَدْرِ', 'الشرف والمنزلة'], ['الرُّوحُ', 'جبريل عليه السلام'], ['مَطْلَعِ', 'وقت الطلوع']]],
    96: ['أول ما نزل من القرآن: اقرأ. القراءة والعلم طريقنا إلى معرفة الله. ثم تحذير لمن يمنع الناس من الصلاة.', 'The first words revealed: Read! Reading and learning lead us to know Allah. Then a warning to whoever stops others from praying.', [['عَلَقٍ', 'قطعة دم جامدة'], ['الْقَلَمِ', 'أداة الكتابة'], ['يَطْغَىٰ', 'يتجاوز الحد']]],
    95: ['خلق الله الإنسان في أجمل صورة، ومن آمن وعمل صالحًا فله أجر لا ينقطع.', 'Allah made people in the finest form; those who believe and do good have a reward that never ends.', [['تَقْوِيمٍ', 'صورة وهيئة'], ['سِينِينَ', 'جبل سيناء'], ['مَمْنُونٍ', 'مقطوع']]],
    94: ['شرح الله صدر نبيه ﷺ ورفع ذكره. ومع كل صعوبة يأتي اليسر.', 'Allah opened His Prophet’s heart ﷺ and raised his name. With every hardship comes ease.', [['وِزْرَكَ', 'الحمل الثقيل'], ['الْعُسْرِ', 'الشدة'], ['فَرَغْتَ', 'انتهيت من شغلك']]],
    93: ['طمأن الله نبيه ﷺ: لم يتركك ربك. ثم أوصاه باليتيم والسائل، وأن يتحدث بنعمة ربه.', 'Allah reassured His Prophet ﷺ: your Lord has not left you. Then: be kind to the orphan and the one who asks, and speak of your Lord’s favour.', [['سَجَىٰ', 'سكن وأظلم'], ['وَدَّعَكَ', 'تركك'], ['تَقْهَرْ', 'تظلم وتُذل']]],
    92: ['الناس طريقان: من أعطى واتقى يسّر الله له الخير، ومن بخل واستغنى لم ينفعه ماله.', 'People take two paths: Allah makes good easy for those who give and are mindful; wealth will not help the miser.', [['تَجَلَّىٰ', 'ظهر وأضاء'], ['لِلْيُسْرَىٰ', 'لطريق الخير السهل'], ['تَلَظَّىٰ', 'تتوقد وتلتهب']]],
    91: ['يقسم الله بالشمس والقمر والنهار والليل: أفلح من طهّر نفسه بالطاعة. وثمود كذبوا نبيهم صالحًا وعقروا الناقة فعوقبوا.', 'By sun, moon, day and night: whoever purifies the soul succeeds. Thamud denied their prophet Salih and were punished.', [['ضُحَاهَا', 'ضوءها أول النهار'], ['زَكَّاهَا', 'طهّرها'], ['عَقَرُوهَا', 'قتلوها']]],
    90: ['الحياة فيها تعب، والطريق إلى الجنة صعود: إطعام الجائع، ورعاية اليتيم، والصبر، والرحمة.', 'Life has effort, and the road up is feeding the hungry, caring for orphans, patience and mercy.', [['كَبَدٍ', 'تعب ومشقة'], ['الْعَقَبَةَ', 'الطريق الصعب'], ['مَسْغَبَةٍ', 'جوع شديد']]],
    89: ['أمم قوية كعاد وثمود وفرعون طغت فأهلكها الله. والنفس المطمئنة بالإيمان ترجع إلى ربها راضية.', 'Mighty nations like ‘Ad, Thamud and Pharaoh did wrong and were destroyed. The soul at peace returns to its Lord, pleased.', [['حِجْرٍ', 'عقل'], ['التُّرَاثَ', 'الميراث'], ['الْمُطْمَئِنَّةُ', 'الساكنة بالإيمان']]],
    88: ['يوم القيامة وجوه تعبة ووجوه سعيدة. وانظر إلى الإبل والسماء والجبال والأرض: من خلقها؟', 'On that Day some faces are weary and some are joyful. Look at the camels, sky, mountains and earth: who made them?', [['الْغَاشِيَةِ', 'القيامة التي تغطي الناس'], ['نَاعِمَةٌ', 'فرحة ومنعّمة'], ['مُصَيْطِرٍ', 'متسلط']]],
    87: ['نسبّح الله الذي خلق كل شيء بإتقان. وقد فاز من طهّر نفسه وذكر ربه وصلى.', 'We glorify Allah, who made everything perfectly. Whoever purifies the soul, remembers the Lord and prays has won.', [['فَسَوَّىٰ', 'أتقن الخلق'], ['الْمَرْعَىٰ', 'العشب'], ['تُؤْثِرُونَ', 'تفضّلون']]],
    86: ['يقسم الله بالسماء والنجم المضيء أن على كل نفس حافظًا، وأن الذي خلق الإنسان قادر على أن يعيده.', 'By the sky and the bright star: every soul has a guardian, and the One who created us can bring us back.', [['الثَّاقِبُ', 'المضيء بشدة'], ['السَّرَائِرُ', 'ما نخفيه في قلوبنا'], ['رُوَيْدًا', 'قليلًا']]],
    85: ['قوم مؤمنون ثبتوا على إيمانهم مع الأذى، والله شاهد على كل شيء، وللمؤمنين الجنة.', 'Believers held to their faith though they were harmed. Allah witnesses everything, and Paradise is for the believers.', [['الْبُرُوجِ', 'منازل النجوم'], ['الْأُخْدُودِ', 'شق طويل في الأرض'], ['الْوَدُودُ', 'المحب لعباده الصالحين']]],
    84: ['يوم تتشقق السماء يأخذ كل إنسان كتاب أعماله. من أخذه بيمينه رجع مسرورًا.', 'When the sky splits, each person receives a book of deeds. Whoever takes it in the right hand returns joyful.', [['كَادِحٌ', 'عامل بجد وتعب'], ['يَسِيرًا', 'سهلًا'], ['الشَّفَقِ', 'حمرة السماء بعد الغروب']]],
    83: ['ويل لمن يغش في الكيل والميزان. المسلم يعطي كل واحد حقه كاملًا.', 'Woe to those who cheat in measure and weight. A Muslim gives everyone their full right.', [['لِلْمُطَفِّفِينَ', 'الذين ينقصون الكيل والميزان'], ['رَانَ', 'غطّى'], ['رَحِيقٍ', 'شراب صافٍ في الجنة']]],
    82: ['يوم القيامة يتغير الكون، ومعنا ملائكة كرام يكتبون ما نعمل.', 'On that Day the universe changes. Noble angels with us write down what we do.', [['انْفَطَرَتْ', 'انشقت'], ['غَرَّكَ', 'خدعك'], ['كَاتِبِينَ', 'ملائكة يكتبون الأعمال']]],
    81: ['مشاهد من يوم القيامة: تذهب إضاءة الشمس وتتساقط النجوم. والقرآن كلام الله نزل به جبريل، وهو تذكير لكل الناس.', 'Scenes of the Last Day: the sun goes dark and the stars fall. The Quran is Allah’s word, brought by Jibril, a reminder for all.', [['كُوِّرَتْ', 'لُفّت وذهب ضوؤها'], ['الْعِشَارُ', 'النوق الحوامل'], ['مَكِينٍ', 'صاحب منزلة عالية']]],
    80: ['علّمنا الله أن نهتم بمن جاء يتعلم ولو كان فقيرًا أو أعمى. وانظر إلى طعامك: كيف أخرجه الله لك من الأرض؟', 'Allah teaches us to care for whoever comes to learn, though poor or blind. And look at your food: how did Allah bring it from the earth?', [['عَبَسَ', 'قطّب وجهه'], ['تَصَدَّىٰ', 'تُقبل عليه وتهتم'], ['قَضْبًا', 'نبات تأكله الدواب']]],
    79: ['ملائكة تنفذ أمر الله، وقصة موسى مع فرعون الذي تكبر فعاقبه الله. ومن خاف ربه فالجنة مأواه.', 'Angels carry out Allah’s command; Pharaoh was proud before Musa and was punished. Whoever fears the Lord has Paradise as home.', [['الرَّاجِفَةُ', 'النفخة التي تهز الأرض'], ['نَكَالَ', 'عقوبة وعبرة'], ['الْمَأْوَىٰ', 'المكان الذي يُرجع إليه']]],
    78: ['يسأل الناس عن الخبر العظيم: يوم القيامة. والذي جعل الأرض والجبال والنوم والمطر قادر على أن يحيينا بعد الموت.', 'People ask about the great news, the Last Day. The One who made earth, mountains, sleep and rain can bring us back to life.', [['النَّبَإِ', 'الخبر المهم'], ['مِهَادًا', 'ممهدة كالفراش'], ['سُبَاتًا', 'راحة لأجسامكم']]]
  };

  function surahLessons(n) {
    var ayahs = Q.text[n], parts = Math.ceil(ayahs.length / 11), size = Math.ceil(ayahs.length / parts), out = [];
    var arName = n === 78 ? 'النبأ' : Q.names[n][0].replace(/^سُورَةُ\s*/, '').replace(/ٱ/g, 'ا').replace(/[^ء-ي ]|ـ/g, ''), en = Q.names[n][1];
    for (var p = 0; p < parts; p++) (function (from, to) {
      var tail = parts > 1 ? ' · ' + from + '–' + to : '', mean = MEAN[n];
      out.push({
        id: 's' + n + (parts > 1 ? '-' + (p + 1) : ''), ar: arName + tail, en: en + tail, surah: n, count: Math.min(6, 2 + (to - from + 1)),
        see: [
          { mount: reader(n, from, to), ar: 'اسمع، ثم ردّد بصوتك.', en: 'Listen, then repeat aloud.' },
          { html: function () { return '<div class="qz-words">' + mean[2].map(function (w) { return '<div><b class="qz">' + w[0] + '</b><span>' + w[1] + '</span></div>'; }).join('') + '</div>'; }, ar: mean[0], en: mean[1] },
          { mount: memorise(n, from, to), ar: 'اقرأ، ثم أخفِ الكلمات شيئًا فشيئًا. المس الفراغ لتتأكد.', en: 'Read, then hide the words little by little. Touch a gap to check.' }
        ],
        make: exercises(n, from, to),
        tipAr: 'اسمع الآية ثلاث مرات، ثم يرددها الطفل ثلاثًا، ثم يصلها بما قبلها. صحّح النطق بهدوء: أعد الآية أمامه بدل أن تقول «خطأ». المراجعة اليومية القصيرة أثبت من الحفظ الطويل.',
        tipEn: 'Listen three times, the child repeats three times, then joins it to the ayah before. Correct gently by reciting it again yourself. Short daily review holds better than long sessions.'
      });
    })(p * size + 1, Math.min(ayahs.length, (p + 1) * size));
    return out;
  }
  function range(a, b) { var out = []; for (var i = a; i >= b; i--) out = out.concat(surahLessons(i)); return out; }

  /* ---------- first tajweed ---------- */
  var T = Q.tajweed;
  function heard(row) { return '<button type="button" class="jw-soft" data-hear="' + row[1] + ',' + row[2] + '">🔊 ' + t('اسمعها في الآية', 'Hear it in the ayah') + '</button>'; }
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
    taj('t6', 'أحكام النون كلها', 'All four n rules', [{ html: function () { return sayRow([T.izhar[0], T.idgham[0], T.iqlab[0], T.ikhfa[0]], 4)(); }, ar: 'انظر إلى الحرف الذي بعد النون أو التنوين: هو الذي يقرر.', en: 'Look at the letter after the n: it decides.' }], nameRule(NOON), 8)
  ];

  // The small «listen» buttons inside questions.
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-hear]');
    if (!b) return;
    var p = b.dataset.hear.split(',');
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
  window.JameaQuran = { meanings: MEAN, stop: stop };
})();
