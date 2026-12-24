/* ============================================================
   CARE — how this child learns best
   ------------------------------------------------------------
   One place for what keeps a child calm and in the work:
   • settings per student (the teacher's page draws them, panel()):
       calm     no decorative motion, no celebration, no sound effects
       effects  the clicks and chimes (the voice that reads words is never muted)
       timed    a clock in the games; off by default, the timed challenge stays a choice
       short    four questions in a lesson instead of the usual number
       move     a minute of movement after this many lessons, 0 = never
   • the movement minute (moveButton, openMove)
   • when attention drops: first-try answers by the minute of the sitting (answered, insight).
     It is a hint for the teacher about these answers, not a test of the child.
   • the teacher's tools on a lesson page: hidden while the child works, one button shows them.
   Everything stays on this device. Loaded before main.js, which asks quiet() before each tone.
   ============================================================ */
(function () {
  'use strict';
  var DEFAULTS = { calm: false, effects: true, timed: false, short: false, move: 2 };
  var TOOLS_KEY = 'jamea_teacher_tools';
  var SITTING_GAP = 20 * 60000;                    // a longer pause than this starts a new sitting
  var BINS = 5, BIN_MINUTES = 5, ENOUGH = 8;       // 0–5, 5–10, 10–15, 15–20, 20+ minutes
  var root = document.documentElement;

  function t(ar, en) { return typeof currentLang !== 'undefined' && currentLang === 'en' ? en : ar; }
  function key(name) { return 'jamea_' + name + '_' + (window.studentCode || 'guest'); }
  function read(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  /* ---------- settings ---------- */
  function get() { return Object.assign({}, DEFAULTS, read(key('care'))); }
  function set(name, value) {
    var s = get();
    s[name] = value;
    write(key('care'), s);
    apply();
  }
  function quiet() { var s = get(); return s.calm || !s.effects; }
  function apply() {
    var calm = get().calm, frame = document.getElementById('verb-lab-frame');
    root.classList.toggle('care-calm', calm);
    try { frame.contentDocument.documentElement.classList.toggle('care-calm', calm); } catch (e) { /* Verb Lab is not open */ }
    document.querySelectorAll('[data-care-calm]').forEach(function (b) { b.setAttribute('aria-pressed', calm); });
  }
  function toggleCalm() {
    var on = !get().calm;
    set('calm', on);
    if (typeof showToast === 'function') showToast(on ? t('الوضع الهادئ يعمل: بلا حركة ولا مؤثرات', 'Calm mode is on: no motion, no effects') : t('توقف الوضع الهادئ', 'Calm mode is off'), 2200);
  }

  /* ---------- the teacher's tools on a lesson page ---------- */
  function showTools(on) {
    root.classList.toggle('care-tools', on);
    try { localStorage.setItem(TOOLS_KEY, on ? '1' : '0'); } catch (e) {}
    document.querySelectorAll('[data-care-tools]').forEach(function (b) { b.setAttribute('aria-pressed', on); });
  }
  function toolsName() { return t('أدوات المعلم', 'Teacher tools'); }
  function toolsButton() {
    var name = toolsName();
    return '<button type="button" class="care-tools-btn" data-care-tools aria-pressed="' + root.classList.contains('care-tools') + '" aria-label="' + name + '" title="' + name + '">📋</button>';
  }

  /* ---------- the movement minute ---------- */
  var MOVES = [['🦘', 'اقفز في مكانك مثل الكنغر', 'Jump on the spot like a kangaroo'], ['🙆', 'مدّ يديك إلى السقف، ثم المس أصابع قدميك', 'Reach for the ceiling, then touch your toes'],
    ['🦩', 'قف على رجل واحدة، ثم بدّل', 'Stand on one leg, then the other'], ['🐻', 'امشِ مثل الدب حول الغرفة', 'Walk like a bear around the room'],
    ['🚲', 'اركب دراجة خيالية', 'Ride a pretend bike'], ['🌬️', 'خذ نفسًا عميقًا وأخرجه ببطء، ثلاث مرات', 'Three slow, deep breaths']];
  var MOVE_SECONDS = 60, clock = 0;
  function lessons(n) {                            // finished since the last movement minute, in this sitting
    var v = 0;
    try { v = +sessionStorage.getItem('jamea_moves') || 0; if (n !== undefined) sessionStorage.setItem('jamea_moves', v = n); } catch (e) {}
    return v;
  }
  function worked(part) { lessons(lessons() + part); }
  function moveDue() { var every = get().move; return every > 0 && lessons() >= every; }
  function moveName() { return t('دقيقة حركة', 'Move for a minute'); }
  function moveButton() {
    return moveDue() ? '<button type="button" class="care-move-btn" data-care-move>🤸 ' + moveName() + '</button>' : '';
  }
  var relabelMove = null;                          // set while the movement minute is open
  function openMove() {
    var back = document.activeElement, first = Math.floor(Math.random() * MOVES.length), left = MOVE_SECONDS;
    var box = document.createElement('div');
    box.className = 'care-move';
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    box.innerHTML = '<div><span class="care-move-pic" aria-hidden="true"></span><p></p><i class="care-move-bar"><b></b></i><button type="button" class="jw-go"></button></div>';
    relabelMove = function () {
      box.dir = t('rtl', 'ltr');
      box.setAttribute('aria-label', moveName());
      box.querySelector('button').textContent = t('تحرّكت! نكمل', 'Done! Back to work');
      draw();
    };
    function draw() {
      var move = MOVES[(first + Math.floor((MOVE_SECONDS - left) / (MOVE_SECONDS / 3))) % MOVES.length];
      if (left === 0) move = ['💚', t('أحسنت! جسمك صحا', 'Well done! Your body is awake')];
      box.querySelector('.care-move-pic').textContent = move[0];
      box.querySelector('p').textContent = left === 0 ? move[1] : t(move[1], move[2]);
      box.querySelector('b').style.width = left / MOVE_SECONDS * 100 + '%';
    }
    function close() {
      clearInterval(clock); box.remove(); lessons(0); relabelMove = null;
      document.removeEventListener('keydown', onKey, true);
      document.querySelectorAll('[data-care-move]').forEach(function (b) { b.remove(); });
      var next = back && back.isConnected ? back : document.querySelector('#learn-card .jw-go');
      if (next) next.focus({ preventScroll: true });
    }
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
      else if (e.key === 'Tab') { e.preventDefault(); box.querySelector('button').focus(); }
    }
    document.body.appendChild(box);
    document.addEventListener('keydown', onKey, true);
    box.querySelector('button').onclick = close;
    box.querySelector('button').focus();
    clearInterval(clock);
    clock = setInterval(function () { left--; draw(); if (left <= 0) clearInterval(clock); }, 1000);
    relabelMove();
  }

  /* ---------- when attention drops ---------- */
  function answered(firstTry) {
    var log = read(key('focus')), now = Date.now();
    if (!log.bins) log = { bins: [] };
    if (!log.start || now - log.last > SITTING_GAP) log.start = now;
    log.last = now;
    var i = Math.min(BINS - 1, Math.floor((now - log.start) / 60000 / BIN_MINUTES));
    var bin = log.bins[i] || [0, 0];
    log.bins[i] = [bin[0] + 1, bin[1] + (firstTry ? 1 : 0)];
    write(key('focus'), log);
  }
  function insight() {
    var bins = read(key('focus')).bins || [], out = { rows: [], drop: 0, enough: false };
    for (var i = 0; i < BINS; i++) {
      var b = bins[i] || [0, 0];
      out.rows.push({ from: i * BIN_MINUTES, to: i < BINS - 1 ? (i + 1) * BIN_MINUTES : 0, n: b[0], pct: b[0] ? Math.round(b[1] / b[0] * 100) : 0 });
    }
    var first = out.rows[0], later = out.rows.slice(1).filter(function (r) { return r.n >= ENOUGH; });
    out.enough = first.n >= ENOUGH && later.length > 0;
    var drop = out.enough && later.find(function (r) { return first.pct - r.pct >= 15; });
    if (drop) out.drop = drop.from;
    return out;
  }

  /* ---------- the panel on the teacher's page ---------- */
  function group(name, label, choices) {
    var now = get()[name];
    return '<div class="care-row"><b>' + label + '</b><span role="group" aria-label="' + label + '">' + choices.map(function (c) {
      return '<button type="button" class="lj-chip' + (c[0] === now ? ' is-on' : '') + '" aria-pressed="' + (c[0] === now) + '" data-care="' + name + '" data-value=\'' + JSON.stringify(c[0]) + '\'>' + c[1] + '</button>';
    }).join('') + '</span></div>';
  }
  function panel() {
    var on = t('نعم', 'On'), off = t('لا', 'Off'), view = insight(), ltr = function (x) { return '<bdi dir="ltr">' + x + '</bdi>'; };
    return '<section class="wh-sec" id="care-panel"><h2>' + t('كيف يتعلم هذا الطفل أفضل؟', 'How does this child learn best?') + '</h2>' +
      group('calm', t('وضع هادئ: بلا حركة ولا احتفالات ولا مؤثرات', 'Calm: no motion, celebrations or effects'), [[true, on], [false, off]]) +
      group('effects', t('المؤثرات الصوتية (نطق الكلمات يبقى دائمًا)', 'Sound effects (words are always read)'), [[true, on], [false, off]]) +
      group('short', t('طول الدرس', 'Lesson length'), [[false, t('عادي', 'Usual')], [true, t('قصير: 4 أسئلة', 'Short: 4 questions')]]) +
      group('timed', t('الوقت في الألعاب', 'A clock in the games'), [[false, t('بلا وقت', 'No clock')], [true, t('بوقت', 'Clock')]]) +
      group('move', t('دقيقة حركة بعد', 'Movement minute after'), [[1, t('درس', '1 lesson')], [2, t('درسين', '2 lessons')], [3, t('3 دروس', '3 lessons')], [0, t('لا', 'Never')]]) +
      '<h3>' + t('متى يقل تركيزه؟', 'When does attention drop?') + '</h3><p class="jw-small">' +
      (!view.enough ? t('تظهر النتيجة بعد جلستين أو ثلاث أطول من خمس دقائق.', 'This fills in after two or three sittings longer than five minutes.')
        : view.drop ? t('إجاباته الصحيحة من أول مرة تقل بعد الدقيقة ', 'First-try answers drop after minute ') + ltr(view.drop) + t('. جرّب أن تتوقف أو تتحرك معه قبلها.', '. Try stopping, or moving together, before then.')
          : t('إجاباته ثابتة طوال الجلسة. لا حاجة إلى تقصيرها الآن.', 'Answers stay steady through the sitting. No need to shorten it now.')) + '</p>' +
      '<div class="care-bins">' + view.rows.filter(function (r) { return r.n; }).map(function (r) {
        return '<div><span>' + t('الدقيقة ', 'Minutes ') + ltr(r.to ? r.from + '–' + r.to : r.from + '+') + '</span><span class="wh-bar"><i style="width:' + r.pct + '%"></i></span><span class="wh-count">' + ltr(r.pct + '%') + ' · ' + t('من ' + r.n + ' سؤالًا', 'of ' + r.n + ' questions') + '</span></div>';
      }).join('') + '</div><p class="jw-small">' + t('النسبة: ما أجابه صحيحًا من أول مرة. هي مؤشر من إجاباته هنا، وليست تشخيصًا.', 'The share answered right on the first try. It is a hint from these answers, not a diagnosis.') + '</p></section>';
  }
  // A click inside the panel. Returns true when it changed a setting.
  function choose(button) {
    if (!button.dataset.care) return false;
    set(button.dataset.care, JSON.parse(button.dataset.value));
    return true;
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-care-calm], [data-care-tools], [data-care-move]');
    if (!b) return;
    if ('careCalm' in b.dataset) toggleCalm();
    else if ('careMove' in b.dataset) openMove();
    else {
      showTools(!root.classList.contains('care-tools'));
      if (root.classList.contains('care-tools')) document.querySelectorAll('.lj-tip, .jw-tip').forEach(function (d) { d.open = true; });
    }
  });
  // A running practice is not drawn again when the language changes, so its buttons are renamed here.
  document.addEventListener('jamea:lang', function () {
    document.querySelectorAll('[data-care-tools]').forEach(function (b) { b.title = toolsName(); b.setAttribute('aria-label', b.title); });
    document.querySelectorAll('[data-care-move]').forEach(function (b) { b.textContent = '🤸 ' + moveName(); });
    if (relabelMove) relabelMove();
  });
  try { root.classList.toggle('care-tools', localStorage.getItem(TOOLS_KEY) === '1'); } catch (e) {}

  window.JameaCare = {
    get: get, set: set, quiet: quiet, apply: apply, toggleCalm: toggleCalm, toolsButton: toolsButton,
    worked: worked, moveDue: moveDue, moveButton: moveButton, openMove: openMove,
    answered: answered, insight: insight, panel: panel, choose: choose
  };
})();
