/* ============================================================
   VOICE STUDIO (#voice) — the teacher records a whole set in one go
   ------------------------------------------------------------
   One item at a time, large, with what to say; record, hear it back,
   go on. The recordings are the ones teacher-voice.js plays in the
   letter pages and games. They stay on this device; a file moves
   them to another one.
   ============================================================ */
(function () {
  'use strict';
  var L = window.JameaLearn, V = window.JameaVoice, t = L.t;
  var LETTERS = window.JAMEA_ARABIC.letters, NAMES = Object.keys(LETTERS);
  var HARAKAT = [['\u064e', 'الفتحة', 'fatha'], ['\u0650', 'الكسرة', 'kasra'], ['\u064f', 'الضمة', 'damma']];
  var STAGES = {
    madd: { ar: 'المد', en: 'Long vowels', words: function () { return ['بَابُ', 'تَاجُ', 'دَارُ', 'نَارُ', 'عَامُ', 'قَالَ', 'تُوتُ', 'حُوتُ', 'نُورُ', 'سُورُ', 'دُودُ', 'عُودُ', 'تِينُ', 'فِيلُ', 'طِينُ', 'دِينُ', 'رِيحُ', 'عِيدُ']; } },
    tanween: { ar: 'التنوين', en: 'Tanween', words: function () { return TANWEEN_DATA.syllables.reduce(function (o, s) { return o.concat(s.words); }, []); } },
    sukoon: { ar: 'السكون', en: 'Sukoon', words: function () { return SUKOON_DATA.wordBank; } },
    shadda: { ar: 'الشدة', en: 'Shadda', words: function () { return SHADDA_DATA.words; } }
  };
  var stage = 'madd';
  var set = 'sounds', at = 0, note = null, host = null, letter = NAMES[1];

  // «هـ» carries its haraka on the letter itself: هَـ
  function withHaraka(name, h) { return name.charAt(0) + h + (name.length > 1 ? 'ـ' : ''); }
  function items() {
    if (set === 'words') {
      return LETTERS[letter].words.filter(function (w, i, all) { return all.indexOf(w) === i; }).map(function (w) { return { key: w, show: w, say: t('اقرأ الكلمة بهدوء ووضوح.', 'Read the word slowly and clearly.') }; });
    }
    if (set === 'harakat') {
      return NAMES.reduce(function (out, n) {
        return out.concat(HARAKAT.map(function (h) { return { key: withHaraka(n, h[0]), show: withHaraka(n, h[0]), say: t('الحرف مع ' + h[1], 'The letter with ' + h[2]) }; }));
      }, []);
    }
    if (set === 'marks') {
      // what the cards and words of the four mark stages say
      var S = STAGES[stage], stageWords = S.words();
      return ADVANCED_MOTORS_DATA[stage].map(function (m) { return { key: m.say, show: m.mark, say: m.name.split('—').pop().trim() }; })
        .concat(stageWords.filter(function (w, i) { return stageWords.indexOf(w) === i; }).map(function (w) { return { key: w, show: w, say: t('اقرأ الكلمة بهدوء ووضوح.', 'Read the word slowly and clearly.') }; }));
    }
    return NAMES.map(function (n) { return { key: 'sound:' + n, show: n, say: LETTERS[n].soundHint, also: n }; });
  }
  function done(list) { return list.filter(function (x) { return V.has(x.key); }).length; }
  function firstMissing(list, from) {
    for (var i = 0; i < list.length; i++) { var k = (from + i) % list.length; if (!V.has(list[k].key)) return k; }
    return -1;
  }

  var SETS = [['sounds', 'أصوات الحروف', 'Letter sounds'], ['harakat', 'الحروف بالحركات', 'With harakat'], ['words', 'كلمات الحرف', 'Words of a letter'], ['marks', 'المد والتنوين والسكون والشدة', 'Long vowels, tanween, sukoon, shadda']];
  function draw() {
    if (!host || host.dataset.track !== 'voice') return;
    var list = items(), x = list[at] || list[0], saved = V.has(x.key), busy = V.recording(), n = done(list);
    host.innerHTML = '<header class="jw-head"><div><h1>' + t('سجّل صوتك', 'Record your voice') + '</h1><p>' + t('صوتك هو النموذج الذي يسمعه الطفل. سجّل في مكان هادئ، والميكروفون قريب من فمك.', 'Your voice is the model the child hears. Record in a quiet place, close to the microphone.') + '</p></div></header>' +
      '<div class="vs-sets" role="group">' + SETS.map(function (s) { return '<button type="button" class="lj-chip' + (s[0] === set ? ' is-on' : '') + '" data-set="' + s[0] + '" aria-pressed="' + (s[0] === set) + '">' + t(s[1], s[2]) + '</button>'; }).join('') +
        (set === 'words' ? '<select data-letter aria-label="' + t('الحرف', 'Letter') + '">' + NAMES.map(function (l) { return '<option' + (l === letter ? ' selected' : '') + '>' + l + '</option>'; }).join('') + '</select>' : '') +
        (set === 'marks' ? '<select data-stage aria-label="' + t('المرحلة', 'Stage') + '">' + Object.keys(STAGES).map(function (k) { return '<option value="' + k + '"' + (k === stage ? ' selected' : '') + '>' + t(STAGES[k].ar, STAGES[k].en) + '</option>'; }).join('') + '</select>' : '') + '</div>' +
      '<section class="wh-sec vs-card"><div class="vs-count"><span class="wh-bar"><i style="width:' + Math.round(n / list.length * 100) + '%"></i></span><bdi dir="ltr">' + n + ' / ' + list.length + '</bdi></div>' +
        '<div class="vs-show' + (saved ? ' is-saved' : '') + '" lang="ar">' + x.show + '</div><p class="vs-say">' + x.say + '</p>' +
        '<p class="vs-note' + (note && note.kind === 'warn' ? ' is-warn' : '') + '" role="status">' + (busy ? t('أسمعك الآن…', 'Listening…') : note ? note.text : saved ? t('مسجّل. اسمعه، أو سجّله من جديد.', 'Recorded. Listen, or record it again.') : '') + '</p>' +
        '<div class="vs-row"><button type="button" class="jw-soft" data-move="-1">' + t('السابق', 'Back') + '</button>' +
          '<button type="button" class="jw-go vs-rec' + (busy ? ' is-recording' : '') + '" data-rec>' + (busy ? '■ ' + t('انتهيت', 'Done') : '● ' + (saved ? t('سجّل من جديد', 'Record again') : t('سجّل', 'Record'))) + '</button>' +
          '<button type="button" class="jw-soft" data-hearme' + (saved && !busy ? '' : ' disabled') + '>▶ ' + t('اسمع', 'Listen') + '</button>' +
          '<button type="button" class="jw-soft" data-move="1">' + t('التالي', 'Next') + '</button></div></section>' +
      '<div class="vs-grid">' + list.map(function (i, k) { return '<button type="button" lang="ar" data-at="' + k + '" class="' + (V.has(i.key) ? 'is-saved' : '') + (k === at ? ' is-on' : '') + '">' + i.show + '</button>'; }).join('') + '</div>' +
      '<section class="wh-sec"><h2>' + t('انقل التسجيلات', 'Move the recordings') + '</h2><p class="jw-small">' + t('التسجيلات محفوظة على هذا الجهاز فقط. احفظها في ملف، ثم افتح الملف على الجهاز الآخر.', 'Recordings live on this device only. Save them to a file, then open the file on the other device.') + '</p>' +
        '<div class="vs-row"><button type="button" class="jw-soft" data-save' + (V.count() ? '' : ' disabled') + '>' + t('احفظ في ملف', 'Save to a file') + ' · ' + V.count() + '</button><button type="button" class="jw-soft" data-open-file>' + t('افتح ملفًا', 'Open a file') + '</button><input type="file" accept=".json,application/json" hidden></div></section>';
  }
  function go(k) { var n = items().length; at = (k + n) % n; note = null; draw(); }

  function onClick(e) {
    if (host.dataset.track !== 'voice') return;
    var b = e.target.closest('button');
    if (!b) return;
    var d = b.dataset, x = items()[at];
    if ('rec' in d) { note = null; if (V.recording()) V.stop(); else V.record(x.key, x.show); return; }
    if ('hearme' in d) { V.play(x.key); return; }
    if (V.recording()) V.stop();
    if (d.set) { set = d.set; go(Math.max(0, firstMissing(items(), 0))); }
    else if (d.move) go(at + +d.move);
    else if (d.at) { go(+d.at); host.querySelector('.vs-card').scrollIntoView({ block: 'center' }); }
    else if ('save' in d) V.exportFile();
    else if ('openFile' in d) host.querySelector('input[type=file]').click();
  }
  function onChange(e) {
    if (host.dataset.track !== 'voice') return;
    if (e.target.matches('[data-letter]')) { letter = e.target.value; go(Math.max(0, firstMissing(items(), 0))); }
    else if (e.target.matches('[data-stage]')) { stage = e.target.value; go(Math.max(0, firstMissing(items(), 0))); }
    else if (e.target.type === 'file' && e.target.files[0]) {
      V.importFile(e.target.files[0]).then(function (n) { note = { text: t('أُضيف ' + n + ' تسجيلًا.', n + ' recordings added.') }; draw(); },
        function () { note = { text: t('هذا ليس ملف تسجيلات من جامع.', 'This is not a Jamea recordings file.'), kind: 'warn' }; draw(); });
    }
  }
  // teacher-voice.js reports: started, saved, removed, or why it could not record.
  document.addEventListener('jamea:voice', function (e) {
    if (!host || host.dataset.track !== 'voice') return;
    note = e.detail && e.detail.kind === 'warn' ? { text: e.detail.text, kind: 'warn' } : null;
    if (e.detail && e.detail.saved) {
      var list = items(), x = list[at];
      if (x.key === e.detail.saved) { V.play(x.key); note = { text: t('تم. اسمع نفسك، ثم «التالي».', 'Saved. Hear yourself, then “Next”.') }; }
    }
    draw();
  });

  L.add({
    id: 'voice', ar: 'سجّل صوتك', en: 'Record your voice', units: [],
    page: function (el) {
      if (host !== el) { host = el; el.addEventListener('click', onClick); el.addEventListener('change', onChange); }
      V.ready().then(function () { var m = firstMissing(items(), at); at = Math.max(0, m); note = null; draw(); });
    },
    leave: function () { if (V.recording()) V.stop(); }
  });
})();
