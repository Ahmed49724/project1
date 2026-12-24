/* ============================================================
   LEARN CORE — one lesson engine for Math, Quran, Islamic Studies and the English levels
   ------------------------------------------------------------
   A track is data: units → lessons. A lesson is:

     { id, ar, en,                      title
       tipAr, tipEn,                    how the teacher presents it
       see:  [{ html|mount, ar, en }],  "watch": the idea on a material
       make: (level) => exercise,       "try": endless exercises
       count,                           how many to finish (default 6)
       custom: (host, api) => {} }      or a page of its own

   An exercise is one of:
     { type: 'choose', ask, show, options, answer }
     { type: 'input',  ask, show, answer }            number keypad
     { type: 'order',  ask, show, items }             items in the right order
     { type: 'mount',  ask, mount(host, done, wrong) }  hands-on material
   plus: ok(value) → the truth, checked from the question itself;
         hint, explain (shown after a miss), help (a material shown after a miss),
         onShow() → runs when the question appears (the English levels say the word).

   The rules every track shares:
   • a miss costs nothing: a hint and a breath to read it, a second try, then the
     explanation, and a similar question comes back before the lesson ends (two at most,
     so the end stays near);
   • a lesson left in the middle goes on from the same question (jamea_paused_<code>);
   • a lesson is mastered at 80% right on the first try (or one slip in a short lesson);
   • mastered lessons return for review after 1, 3, 7, 14 and 30 days;
   • nothing is locked: the path suggests, the teacher decides.
   Progress is kept on this device per student: jamea_learn_<track>_<code>.
   ============================================================ */
(function () {
  'use strict';

  var SCREEN = 'learn-screen';
  var DAY = 86400000;
  var REVIEW_DAYS = [1, 3, 7, 14, 30];
  var DIGITS_KEY = 'jamea_learn_digits';
  var MASTERY = 0.8;
  var MAX_REPEATS = 2;             // questions added after misses
  var SHORT_LESSON = 4;            // questions, when the teacher chose short lessons
  var PASS_STARS = 5;              // on top of one star for each question
  var PAUSED_DAYS = 3;
  var care = window.JameaCare;

  var tracks = {};
  var view = null;                 // { track, lesson, step } — what the screen shows

  /* ---------- small helpers ---------- */
  function lang() { return typeof currentLang !== 'undefined' && currentLang === 'en' ? 'en' : 'ar'; }
  function t(ar, en) { return lang() === 'en' && en ? en : ar; }
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = rnd(0, i), x = a[i]; a[i] = a[j]; a[j] = x; }
    return a;
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  // The shared animated picture of an emoji (lesson-journey.js), or the emoji itself.
  function iconHtml(emoji, size) {
    return window.JameaJourney && window.JameaJourney.notoIcon ? window.JameaJourney.notoIcon(emoji, size) : emoji;
  }
  function arabicDigits() { try { return localStorage.getItem(DIGITS_KEY) === 'ar'; } catch (e) { return false; } }
  // Digits in the shape the family uses (123 or ١٢٣); only text between tags is touched.
  function digits(html) {
    if (!arabicDigits()) return String(html);
    return String(html).replace(/(<[^>]*>)|(\d)/g, function (m, tag, d) { return tag || '٠١٢٣٤٥٦٧٨٩'[+d]; });
  }
  // An expression: always left to right, never broken by the Arabic around it.
  function m(x) { return '<bdi class="jm" dir="ltr">' + String(x).replace(/-/g, '−') + '</bdi>'; }
  // Expressions inside a sentence («x + 3», «−4») keep their own left-to-right order.
  function prose(text) {
    return String(text).replace(/<bdi[\s\S]*?<\/bdi>|<[^>]*>|[−\-(√]*[\dxy][\dxy²³.%()√]*(?:\s*[+−\-×÷=]\s*[−\-(√]*[\dxy][\dxy²³.%()√]*)*/g, function (x) {
      return x.charAt(0) === '<' || !/[+−\-×÷=²³√%]/.test(x) ? x : m(x);
    });
  }
  function tone(kind) {
    if (typeof playTone !== 'function') return;
    try {
      if (kind === 'ok') { playTone(660, 'sine', 0.12, 0.08); setTimeout(function () { playTone(880, 'sine', 0.18, 0.08); }, 110); }
      else if (kind === 'tap') playTone(520, 'sine', 0.06, 0.04);
      else playTone(300, 'sine', 0.16, 0.05);
    } catch (e) {}
  }

  /* ---------- progress ---------- */
  function keyOf(track) { return 'jamea_learn_' + track + '_' + (window.studentCode || 'guest'); }
  function load(track) {
    try { return Object.assign({ lessons: {} }, JSON.parse(localStorage.getItem(keyOf(track)) || '{}')); }
    catch (e) { return { lessons: {} }; }
  }
  function save(track, data) { try { localStorage.setItem(keyOf(track), JSON.stringify(data)); } catch (e) {} }

  function record(track, lessonId, score, now) {
    var data = load(track), old = data.lessons[lessonId] || {}, at = now || Date.now();
    var passed = score >= MASTERY;
    var box = passed ? Math.min(REVIEW_DAYS.length, (old.box || 0) + 1) : Math.min(old.box || 0, 1);
    data.lessons[lessonId] = {
      best: Math.max(old.best || 0, score), last: score, tries: (old.tries || 0) + 1,
      mastered: !!old.mastered || passed, box: box, at: at,
      due: box ? at + REVIEW_DAYS[box - 1] * DAY : 0
    };
    data.recent = lessonId;
    save(track, data);
    window.JameaSync.touch();
    return data.lessons[lessonId];
  }
  function dueLessons(track, now) {
    var data = load(track), at = now || Date.now();
    return allLessons(track).filter(function (l) {
      var p = data.lessons[l.id];
      return l.make && p && p.mastered && p.due && p.due <= at;
    });
  }
  function allLessons(track) {
    return tracks[track].units.reduce(function (out, u) { return out.concat(u.lessons); }, []);
  }
  function findLesson(track, id) { return allLessons(track).find(function (l) { return l.id === id; }); }
  function nextLesson(track) {
    var data = load(track);
    return allLessons(track).find(function (l) { return !(data.lessons[l.id] || {}).mastered; });
  }
  function summary(track) {
    var data = load(track), list = allLessons(track);
    var done = list.filter(function (l) { return (data.lessons[l.id] || {}).mastered; }).length;
    return { done: done, total: list.length, due: dueLessons(track).length };
  }

  /* ---------- the screen ---------- */
  function screen() {
    var el = document.getElementById(SCREEN);
    if (el) return el;
    el = document.createElement('div');
    el.id = SCREEN;
    el.style.cssText = 'display:none;opacity:0;transition:opacity .3s;min-height:100vh;';
    el.innerHTML = '<main class="jw" id="learn-root"></main>';
    document.getElementById('dashboard-screen').after(el);
    if (typeof ALL_SCREENS !== 'undefined' && ALL_SCREENS.indexOf(SCREEN) < 0) ALL_SCREENS.push(SCREEN);
    return el;
  }
  function root() { screen(); return document.getElementById('learn-root'); }
  function drawCrumbs() {
    if (typeof _navSetBreadcrumb !== 'function') return;
    var tr = tracks[view.track], lesson = view.lesson && findLesson(view.track, view.lesson);
    var crumbs = [t('جامع', 'Jamea'), t(tr.ar, tr.en).split(': ').pop()];      // «المستوى الثاني: الدمج» → «الدمج»
    if (lesson) crumbs.push(t(lesson.ar, lesson.en));
    _navSetBreadcrumb(crumbs.map(esc));
  }
  function show() {
    screen();
    document.getElementById('dashboard-screen').style.display = 'none';
    window.activeAdvancedLevel = null;
    _showScreen(SCREEN);
    if (typeof _navShowBack === 'function') _navShowBack(true);
    drawCrumbs();
  }
  function route(hash) { if (window.location.hash !== hash && typeof _pushRoute === 'function') _pushRoute(hash); }

  /* ---------- track page: the path ---------- */
  function openTrack(id) {
    var tr = tracks[id];
    if (!tr) return;
    leave();
    setFocus(false);
    view = { track: id };
    route('#' + id);
    show();
    drawTrack();
  }

  function ring(done, total) {
    var r = 26, len = 2 * Math.PI * r, part = total ? done / total : 0;
    return '<svg class="jw-ring" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="' + r + '"/>' +
      '<circle class="is-fill" cx="32" cy="32" r="' + r + '" stroke-dasharray="' + (len * part).toFixed(1) + ' ' + len.toFixed(1) + '"/></svg>';
  }

  function unitDone(u, data) { return u.lessons.filter(function (l) { return (data.lessons[l.id] || {}).mastered; }).length; }

  /* ---------- the adventure: a guide who speaks, and the stages as a trail ---------- */
  // world-home.js draws the Arabic trail with the same pieces.
  function guideHtml(file, cls, lines) {
    return window.JameaExtra.bagImg(file, 'jw-adv-guide ' + cls) + '<div class="jw-adv-bubble">' + lines + '</div>';
  }
  // s: { attr, img: the island's picture, name, state: 'done' | 'current' | 'locked' | '', n: stage number, if it has one }
  function stageNode(s) {
    var says = { done: t('مكتملة', 'done'), current: t('أنت هنا', 'you are here'), locked: t('مقفلة', 'locked') }[s.state];
    var badge = { done: '✓', locked: '🔒' }[s.state];
    return '<button type="button" class="jw-stage-node' + (s.state ? ' is-' + s.state : '') + '" ' + s.attr + (s.state === 'current' ? ' aria-current="step"' : '') +
      ' aria-label="' + esc((s.n ? t('المرحلة ', 'Stage ') + s.n + ': ' : '') + s.name + (says ? ' (' + says + ')' : '')) + '">' +
      worldImg(s.img, 'jw-stage-img') + (badge ? '<i class="jw-stage-badge">' + badge + '</i>' : '') +
      '<span class="jw-stage-name">' + (s.n ? '<small>' + s.n + '</small>' : '') + s.name + '</span></button>';
  }
  // Every section has a world: one island per stage (docs/art-prompts.md); story-scene.js paints the scene behind the page.
  // public/worlds: Vite serves it at /worlds/, a plain file server at /public/worlds/.
  function worldImg(name, cls) {
    var file = name.indexOf('/') > 0 ? name : 'worlds/' + name + '.webp';      // or a file of its own: adventure/island-1.png
    return '<img class="' + cls + '" src="/' + file + '" alt="" decoding="async" draggable="false" onerror="this.onerror=null;this.src=\'/public/' + file + '\'">';
  }
  var WORLDS = {
    math: { art: 'ma', guide: 'math-guide.png', hiAr: 'أهلًا بالمستكشف!', hiEn: 'Welcome, explorer!' },
    quran: { art: 'qu', hiAr: 'أهلًا بك في طريق النور!', hiEn: 'Welcome to the path of light!' },
    islamic: { art: 'is', hiAr: 'أهلًا بك في حي الخير!', hiEn: 'Welcome to the kind neighbourhood!' }
  };
  // A track may bring its own world (english-levels.js); its units then name their pictures.
  function worldOf(id) { return tracks[id].world || WORLDS[id]; }
  function islandOf(id, i) { return tracks[id].units[i].img || worldOf(id).art + '-' + (i + 1); }
  function trackWorld(id, tr, data, sum) {
    var w = worldOf(id), now = tr.units.findIndex(function (u) { return unitDone(u, data) < u.lessons.length; }), unit = tr.units[now];
    var lines = '<p><b>' + (unit ? t(w.hiAr + ' نحن الآن في المرحلة ' + (now + 1) + ': ' + unit.ar, w.hiEn + ' Stage ' + (now + 1) + ': ' + unit.en)
        : t('أحسنت! أتقنت المراحل كلها 🎉', 'Well done! You mastered every stage 🎉')) + '</b></p>' +
      '<p><bdi dir="ltr">' + sum.done + ' / ' + sum.total + '</bdi> ' + t('درس متقن', 'mastered') + '</p>';
    return '<section class="jw-world jw-world-' + id + '"><div class="jw-adv-hero">' + (w.guide ? guideHtml(w.guide, '', lines) : '<div class="jw-adv-bubble is-alone">' + lines + '</div>') + '</div>' +
      '<nav class="jw-adv-path" aria-label="' + t('مراحل ' + tr.ar, tr.en + ' stages') + '">' + tr.units.map(function (u, i) {
        return stageNode({ attr: 'data-stage="' + i + '"', img: islandOf(id, i), n: i + 1, name: t(u.ar, u.en).split(':')[0],
          state: unitDone(u, data) === u.lessons.length ? 'done' : i === now ? 'current' : '' });
      }).join('') + '</nav></section>';
  }
  function glideTo(el) {
    var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
  }
  // On a phone the trail is wider than the screen: bring the child's stage to its middle.
  function centreStage(path) {
    var here = path && path.querySelector('.is-current');
    if (!here) return;
    var a = here.getBoundingClientRect(), b = path.getBoundingClientRect();
    path.scrollLeft += a.left + a.width / 2 - b.left - b.width / 2;
  }
  function openStage(i) {
    view.unit = tracks[view.track].units[i];      // stays open if the page is drawn again
    var target;
    root().querySelectorAll('.jw-unit').forEach(function (d) {
      d.open = +d.dataset.unit === i;
      if (d.open) target = d;
    });
    target.querySelector('summary').focus({ preventScroll: true });
    glideTo(target);
  }

  function drawTrack() {
    if (tracks[view.track].page) { root().dataset.track = view.track; tracks[view.track].page(root()); return; }
    var id = view.track, tr = tracks[id], data = load(id), sum = summary(id), next = nextLesson(id);
    var openUnit = view.unit || (next && tr.units.find(function (u) { return u.lessons.indexOf(next) >= 0; })) || tr.units[0];
    var host = root();
    host.dataset.track = id;
    host.innerHTML = digits(
      '<header class="jw-head"><div><h1>' + t(tr.ar, tr.en) + '</h1><p>' + t(tr.leadAr, tr.leadEn) + '</p></div>' +
        '<div class="jw-score">' + ring(sum.done, sum.total) + '<span><bdi dir="ltr"><b>' + sum.done + '</b> / ' + sum.total + '</bdi><small>' + t('درس متقن', 'mastered') + '</small></span></div></header>' +
      '<div class="jw-actions">' +
        (next ? '<button type="button" class="jw-go" data-lesson="' + next.id + '"><small>' + t(sum.done ? 'أكمل من هنا' : 'ابدأ من هنا', sum.done ? 'Continue' : 'Start here') + '</small><span>' + t(next.ar, next.en) + '</span></button>'
          : '<p class="jw-alldone">🎉 ' + t('أتقنت كل دروس المسار', 'Every lesson mastered') + '</p>') +
        (sum.due ? '<button type="button" class="jw-soft" data-review>🔁 ' + t('مراجعة اليوم', 'Today’s review') + ' · ' + sum.due + '</button>' : '') +
        (tr.digits ? '<button type="button" class="jw-soft" data-digits>' + (arabicDigits() ? '123' : '١٢٣') + '</button>' : '') +
      '</div>') +
      (tr.noteAr ? '<p class="jw-note">' + t(tr.noteAr, tr.noteEn) + '</p>' : '') +
      (worldOf(id) ? digits(trackWorld(id, tr, data, sum)) : '') +
      '<div class="jw-units">' + tr.units.map(function (u, i) {
        var done = unitDone(u, data);
        return digits('<details class="jw-unit" data-unit="' + i + '"' + (u === openUnit ? ' open' : '') + '><summary>' +
          '<span class="jw-unit-icon" aria-hidden="true">' + (worldOf(id) ? worldImg(islandOf(id, i), 'jw-unit-img') : iconHtml(u.icon, 42)) + '</span>' +
          '<span class="jw-unit-name"><b>' + t(u.ar, u.en) + '</b><small>' + t(u.subAr, u.subEn) + '</small></span>' +
          '<span class="jw-unit-count' + (done === u.lessons.length ? ' is-full' : '') + '">' + (done === u.lessons.length ? '✓' : '<bdi dir="ltr">' + done + ' / ' + u.lessons.length + '</bdi>') + '</span></summary>' +
          '<div class="jw-lessons">' + u.lessons.map(function (l, j) {
            var p = data.lessons[l.id] || {};
            var state = p.mastered ? ' is-done' : l === next ? ' is-next' : p.tries ? ' is-tried' : '';
            return '<button type="button" class="jw-lesson' + state + '" data-lesson="' + l.id + '"><span class="jw-lesson-n">' + (p.mastered ? '✓' : j + 1) + '</span><span>' + t(l.ar, l.en) + '</span></button>';
          }).join('') + '</div></details>');
      }).join('') + '</div>';
    centreStage(host.querySelector('.jw-adv-path'));
  }

  /* ---------- lesson page ---------- */
  var session = null;             // the running practice: { list, i, right, ... }

  /* ---------- a lesson left in the middle ---------- */
  function pausedKey() { return 'jamea_paused_' + (window.studentCode || 'guest'); }
  function pausedAll() {
    var all = {}, out = {};
    try { all = JSON.parse(localStorage.getItem(pausedKey())) || {}; } catch (e) {}
    Object.keys(all).forEach(function (k) { if (Date.now() - all[k].at < PAUSED_DAYS * DAY) out[k] = all[k]; });
    return out;
  }
  function keepPlace(trackId, lessonId, value) {
    var all = pausedAll();
    if (value) all[trackId + '/' + lessonId] = value; else delete all[trackId + '/' + lessonId];
    try { localStorage.setItem(pausedKey(), JSON.stringify(all)); } catch (e) {}
  }
  function rememberPlace() {
    if (!session || session.review || !session.i) return;
    keepPlace(view.track, session.lesson.id, { at: Date.now(), i: session.i, right: session.right, planned: session.planned, stars: session.stars, levels: session.list.map(function (s) { return s.level; }) });
  }
  // The latest lesson left in the middle: { track, lesson, at } or null.
  function paused() {
    var all = pausedAll(), k = Object.keys(all).sort(function (a, b) { return all[b].at - all[a].at; })[0];
    if (!k) return null;
    var cut = k.indexOf('/'), track = k.slice(0, cut), lesson = tracks[track] && findLesson(track, k.slice(cut + 1));
    return lesson ? { track: track, lesson: lesson, at: all[k].at } : null;
  }
  function drawResume(lesson, place) {
    lessonFrame(t(lesson.ar, lesson.en), lesson, '<div class="jw-end"><h2>' + t('نكمل من حيث توقفت؟', 'Go on from where you stopped?') + '</h2>' +
      '<p>' + digits(t('وصلت إلى السؤال ' + (place.i + 1) + ' من ' + place.levels.length, 'You reached question ' + (place.i + 1) + ' of ' + place.levels.length)) + '</p>' +
      '<div class="jw-foot"><button type="button" class="jw-go" data-resume>' + t('نكمل', 'Go on') + '</button><button type="button" class="jw-soft" data-restart>' + t('من الأول', 'From the start') + '</button></div></div>');
  }
  function resumePlace() {
    var lesson = findLesson(view.track, view.lesson), place = pausedAll()[view.track + '/' + view.lesson];
    if (!place) { startLesson(lesson); return; }
    session = { lesson: lesson, review: null, list: place.levels.map(function (level) { return { lesson: lesson, level: level }; }), i: place.i, right: place.right, planned: place.planned, stars: place.stars || [], seen: {} };
    drawExercise();
  }

  function startLesson(lesson) {
    if (lesson.custom) drawCustom(lesson);
    else if (lesson.see && lesson.see.length) drawSee(lesson);
    else startPractice(lesson);
  }
  function openLesson(trackId, lessonId) {
    var tr = tracks[trackId], lesson = tr && findLesson(trackId, lessonId);
    if (!lesson) { if (tr) openTrack(trackId); return; }
    leave();
    view = { track: trackId, lesson: lessonId, step: 0 };
    route('#' + trackId + '/' + lessonId);
    show();
    var place = pausedAll()[trackId + '/' + lessonId];
    if (place && lesson.make) drawResume(lesson, place); else startLesson(lesson);
  }

  function clean() { if (view && view.cleanup) { try { view.cleanup(); } catch (e) {} view.cleanup = null; } }
  // tipOf: the lesson whose teacher tip is shown, or null for a page without one.
  function lessonFrame(title, tipOf, body) {
    clean();
    if (tracks[view.track].leave) tracks[view.track].leave();
    view.keys = null;
    var host = root();
    host.dataset.track = view.track;
    host.innerHTML = '<div class="jw-top"><button type="button" class="jw-back" data-track-home>' + t('كل الدروس', 'All lessons') + '</button><h1>' + title + '</h1>' + care.toolsButton() +
        '<button type="button" class="jw-unfocus" data-unfocus aria-label="' + t('إنهاء وضع التركيز', 'Exit Focus Mode') + '">✕</button></div>' +
      (tipOf && t(tipOf.tipAr, tipOf.tipEn) ? '<details class="jw-tip"><summary>' + t('ركن المعلم: كيف تقدّم هذا الدرس', 'Teacher: how to present this') + '</summary><p></p></details>' : '') +
      '<section class="jw-card" id="learn-card">' + body + '</section>';
    var tip = host.querySelector('.jw-tip p');
    if (tip) writeTip(tip, tipOf);
    window.scrollTo(0, 0);
    return document.getElementById('learn-card');
  }
  // Without lesson-journey.js the tip still shows, only without its language button.
  function writeTip(p, lesson) {
    var format = function (text) { return digits(prose(text)); };
    if (window.JameaJourney && window.JameaJourney.fillTip) window.JameaJourney.fillTip(p, lesson.tipAr, lesson.tipEn, format);
    else p.innerHTML = format(t(lesson.tipAr, lesson.tipEn));
  }

  function drawCustom(lesson) {
    var card = lessonFrame(t(lesson.ar, lesson.en), lesson, '');
    lesson.custom(card, {
      finish: function (score) { finish(lesson, score); },
      onLeave: function (fn) { view.cleanup = fn; }
    });
  }

  function drawSee(lesson) {
    var steps = lesson.see, i = view.step, s = steps[i];
    var card = lessonFrame(t(lesson.ar, lesson.en), lesson,
      '<div class="jw-phase">' + t('شاهد', 'Watch') + '<span class="jw-pips">' + steps.map(function (_, j) { return '<i' + (j <= i ? ' class="is-on"' : '') + '></i>'; }).join('') + '</span></div>' +
      '<div class="jw-stage" id="learn-stage">' + digits(typeof s.html === 'function' ? s.html() : s.html || '') + '</div>' +
      '<p class="jw-say">' + digits(prose(t(s.ar, s.en))) + hearButton(t(s.ar, s.en)) + '</p>' +
      '<div class="jw-foot is-stuck">' + (i ? '<button type="button" class="jw-soft" data-see="' + (i - 1) + '">' + t('السابق', 'Back') + '</button>' : '') +
        '<button type="button" class="jw-go" ' + (i < steps.length - 1 ? 'data-see="' + (i + 1) + '">' + t('التالي', 'Next') : 'data-practice>' + t('جرّب بنفسك', 'Your turn')) + '</button></div>');
    if (s.mount) s.mount(card.querySelector('#learn-stage'), { onLeave: function (fn) { view.cleanup = fn; } });
  }

  function startPractice(lesson, review) {
    var count = lesson.count || 6, list = [];
    if (care.get().short && !review) count = Math.min(count, SHORT_LESSON);
    for (var i = 0; i < count; i++) list.push({ lesson: review ? review[i % review.length] : lesson, level: i / count });
    session = { lesson: lesson, review: review || null, list: list, i: 0, right: 0, planned: count, stars: [], seen: {} };
    drawExercise();
  }

  // A fresh exercise: not the same question twice in one sitting when the lesson has others.
  function makeExercise(slot) {
    var ex, sig;
    for (var k = 0; k < 12; k++) {
      ex = slot.lesson.make(slot.level);
      sig = slot.lesson.id + '|' + ex.ask + '|' + (typeof ex.answer === 'object' ? JSON.stringify(ex.answer) : ex.answer) + '|' + (ex.items || '') + '|' + (ex.sig || '');
      if (!session.seen[sig]) break;
    }
    session.seen[sig] = true;
    return ex;
  }

  function drawExercise() {
    var slot = session.list[session.i], ex = makeExercise(slot), misses = 0, over = false, mine = session;
    var lesson = session.lesson;
    var card = lessonFrame(t(lesson.ar, lesson.en), null,
      '<div class="jw-phase">' + t(session.review ? 'راجع' : 'جرّب', session.review ? 'Review' : 'Try') +
        '<span class="jw-pips">' + session.list.map(function (_, j) { return mine.stars[j] ? '<i class="is-star">⭐</i>' : '<i class="' + (j < mine.i ? 'is-on' : j === mine.i ? 'is-now' : '') + (j >= mine.planned ? ' is-extra' : '') + '"></i>'; }).join('') + '</span></div>' +
      '<h2 class="jw-ask">' + digits(prose(ex.ask)) + hearButton(ex.ask) + '</h2>' +
      (ex.show ? '<div class="jw-stage">' + digits(ex.show) + '</div>' : '') +
      '<div class="jw-answer" id="learn-answer"></div>' +
      '<div class="jw-msg" id="learn-msg" role="status" aria-live="polite"></div>');
    var box = card.querySelector('#learn-answer'), msg = card.querySelector('#learn-msg');

    function done() {
      if (over || session !== mine) return;
      over = true;
      box.inert = false;
      tone('ok');
      if (!misses && slot.level !== 'again') mine.right++;
      care.answered(!misses);
      mine.stars[mine.i] = 1;                    // one small star, at once
      var pip = card.querySelectorAll('.jw-pips i')[mine.i];
      if (pip) { pip.className = 'is-star'; pip.textContent = '⭐'; }
      if (typeof addStars === 'function') addStars(1, true);
      msg.className = 'jw-msg is-ok';
      msg.innerHTML = '<p>' + digits((misses ? t('أحسنت، وصلت إليها.', 'Good, you got there.') : t('صحيح!', 'Right!')) + (ex.explain ? ' ' + prose(ex.explain) : '')) + '</p>' + nextBtn();
      focusNext();
    }
    function wrong() {
      if (over || session !== mine) return;
      misses++;
      tone('no');
      if (misses === 1) {
        // One more question of the same kind, later in this sitting.
        if (slot.level !== 'again' && mine.list.length < mine.planned + MAX_REPEATS) mine.list.push({ lesson: slot.lesson, level: 'again' });
        msg.className = 'jw-msg is-hint';
        msg.innerHTML = '<p>' + digits(ex.hint && prose(ex.hint) || t('انظر مرة ثانية على مهلك.', 'Look again, take your time.')) + '</p>' + (ex.help ? '<div class="jw-stage is-help">' + digits(ex.help) + '</div>' : '');
        breathe();
        return;
      }
      over = true;
      care.answered(false);
      msg.className = 'jw-msg is-hint';
      msg.innerHTML = '<p>' + digits((ex.type === 'mount' || ex.type === 'order' ? '' : t('الإجابة: ', 'The answer: ') + '<b>' + (ex.answerText || (ex.type === 'input' ? m(ex.answer) : ex.answer)) + '</b>. ') + prose(ex.explain || '')) + '</p>' + nextBtn();
      if (ex.type === 'choose') box.querySelectorAll('.jw-opt').forEach(function (b) { if (b._value === ex.answer) b.classList.add('is-right'); b.disabled = true; });
      var go = msg.querySelector('[data-next]');  // time to read the answer
      go.disabled = true;
      setTimeout(function () { go.disabled = false; if (go.isConnected) focusNext(); }, window.JameaLearn.breath);
      msg.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    // The answers wait a moment, so the hint is read before the next guess.
    function breathe() {
      box.inert = true; box.classList.add('is-wait');
      msg.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      setTimeout(function () { box.inert = false; box.classList.remove('is-wait'); }, window.JameaLearn.breath);
    }
    function nextBtn() { return '<button type="button" class="jw-go" data-next>' + t('التالي', 'Next') + '</button>'; }
    function focusNext() {
      var b = msg.querySelector('[data-next]');
      if (b) { b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
    }

    var kinds = { choose: choose, input: input, order: order, mount: function (h, e, d, w) { e.mount(h, d, w); } };
    kinds[ex.type](box, ex, done, wrong);
    if (ex.onShow) ex.onShow();
  }

  function choose(host, ex, done, wrong) {
    host.classList.add('jw-opts');
    if (ex.wide) host.classList.add('is-wide');
    (ex.keep ? ex.options : shuffle(ex.options)).forEach(function (value) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'jw-opt'; b._value = value;
      b.innerHTML = digits(ex.label ? ex.label(value) : value);
      b.onclick = function () {
        if (host.inert) return;
        if (value === ex.answer) { b.classList.add('is-right'); host.querySelectorAll('.jw-opt').forEach(function (x) { x.disabled = true; }); done(); }
        else { b.classList.add('is-wrong'); b.disabled = true; wrong(); }
      };
      host.appendChild(b);
    });
  }

  function input(host, ex, done, wrong) {
    var text = '', allowMinus = ex.minus || ex.answer < 0, allowDot = ex.dot || !Number.isInteger(ex.answer);
    var keys = ['7', '8', '9', '4', '5', '6', '1', '2', '3', allowMinus ? '−' : allowDot ? '.' : '', '0', '⌫'];
    host.innerHTML = '<div class="jw-pad" dir="ltr"><output class="jw-screen" aria-label="' + t('إجابتك', 'Your answer') + '">?</output><div class="jw-keys">' +
      keys.map(function (k) { return k ? '<button type="button" data-k="' + k + '"' + (k === '⌫' ? ' aria-label="' + t('امسح', 'Delete') + '"' : '') + '>' + digits(k) + '</button>' : '<span></span>'; }).join('') +
      '</div><button type="button" class="jw-go" data-k="ok">' + t('تأكيد', 'Check') + '</button></div>';
    var out = host.querySelector('.jw-screen'), closed = false;
    function press(k) {
      if (closed || host.inert) return;
      if (k === 'ok') {
        if (!/\d/.test(text)) return;
        if (Math.abs(parseFloat(text.replace('−', '-')) - ex.answer) < 1e-9) { closed = true; out.classList.add('is-right'); done(); }
        else {
          out.classList.add('is-wrong'); wrong(); text = '';
          if (host.parentNode.querySelector('#learn-msg [data-next]')) { closed = true; return; }
          setTimeout(function () { if (!text && !closed) { out.classList.remove('is-wrong'); out.textContent = '?'; } }, 700);
        }
        return;
      }
      out.classList.remove('is-wrong');
      if (k === '⌫') text = text.slice(0, -1);
      else if (k === '−') text = text.charAt(0) === '−' ? text.slice(1) : '−' + text;
      else if (k === '.') { if (text.indexOf('.') < 0) text += text ? '.' : '0.'; }
      else if (text.length < 8) text += k;
      out.innerHTML = digits(text) || '?';
      tone('tap');
    }
    host.onclick = function (e) { var b = e.target.closest('[data-k]'); if (b) press(b.dataset.k); };
    view.keys = function (e) {
      var k = e.key;
      if (k === 'Enter' && !closed) { e.preventDefault(); press('ok'); }
      else if (k === 'Backspace') press('⌫');
      else if (k === '-' && allowMinus) press('−');
      else if (/^[0-9]$/.test(k) || (k === '.' && allowDot)) press(k);
    };
  }

  // Tap the pieces in order. A wrong piece shakes; the line built so far stays.
  function order(host, ex, done, wrong) {
    var at = 0, missesHere = 0;
    host.innerHTML = '<div class="jw-line' + (ex.quran ? ' is-quran' : '') + '" aria-live="polite"></div><div class="jw-pieces' + (ex.quran ? ' is-quran' : '') + '"></div>';
    var line = host.firstChild, pool = host.lastChild;
    shuffle(ex.items.map(function (_, i) { return i; })).forEach(function (i) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'jw-piece'; b.innerHTML = digits(ex.items[i]);
      b.onclick = function () {
        if (b.disabled || host.inert) return;
        if (ex.items[i] === ex.items[at]) {
          b.disabled = true; b.classList.add('is-used'); at++; missesHere = 0; tone('tap');
          var s = document.createElement('span'); s.innerHTML = b.innerHTML; line.appendChild(s); line.append(' ');
          pool.querySelectorAll('.is-tip').forEach(function (x) { x.classList.remove('is-tip'); });
          if (at === ex.items.length) done();
        } else {
          b.classList.remove('is-shake'); void b.offsetWidth; b.classList.add('is-shake');
          missesHere++;
          if (missesHere === 1 && !host.dataset.missed) { host.dataset.missed = '1'; wrong(); } else tone('no');
          if (missesHere >= 2) {        // stuck: show the next piece
            var want = [].find.call(pool.children, function (x) { return !x.disabled && x.innerHTML === digits(ex.items[at]); });
            if (want) want.classList.add('is-tip');
          }
        }
      };
      pool.appendChild(b);
    });
  }

  function next() {
    if (!session) return;
    session.i++;
    if (session.i < session.list.length) { rememberPlace(); drawExercise(); }
    else finish(session.lesson, sitting());
  }

  // One slip in a short lesson is still mastery.
  function sitting() {
    var n = session.planned, right = session.right;
    return n >= 4 && right === n - 1 ? Math.max(MASTERY, right / n) : right / n;
  }

  function finish(lesson, score) {
    var review = session && session.review, trackId = view.track;
    session = null; view.keys = null;
    if (review) review.forEach(function (l) { record(trackId, l.id, score); });
    else record(trackId, lesson.id, score);
    var passed = score >= MASTERY;
    if (!review) keepPlace(trackId, lesson.id, null);
    if (passed && typeof addStars === 'function') {
      addStars(PASS_STARS, true);
      showToast(t('أتقنت الدرس! +', 'Lesson mastered! +') + PASS_STARS + ' ⭐');
    }
    if (passed) try { fireConfetti(); } catch (e) {}
    care.worked(1);
    var kind = review ? 'review' : 'lesson';
    document.dispatchEvent(new CustomEvent('jamea:worked', { detail: { kind: kind, track: trackId, id: lesson.id } }));
    var mission = window.JameaMission && window.JameaMission.after(kind, trackId, lesson.id);
    var list = allLessons(trackId), after = !review && list[list.indexOf(lesson) + 1];
    lessonFrame(t(lesson.ar, lesson.en), null,
      '<div class="jw-end"><div class="jw-end-icon" aria-hidden="true">' + iconHtml(passed ? '🌟' : '🌱', 84) + '</div><h2>' +
        (passed ? t('أتقنت الدرس', 'Lesson mastered') : t('أكملت الدرس إلى آخره', 'You worked to the very end')) + '</h2><p>' +
        digits(passed ? t('سنراجعه معك قريبًا حتى يثبت.', 'It will come back for a short review so it stays.')
          : t('أعجبني أنك جرّبت ولم تتوقف. نشاهده مرة ثانية، ثم نجرّب.', 'I like how you kept trying. Let’s watch it again, then have another go.')) + '</p>' +
        // A review mixes several lessons, so it has no single «I can» to name.
        (passed && !review ? '<div class="jw-ican">⭐ ' + t('أنا أستطيع الآن: ', 'I can now: ') + '<b>' + digits(t(lesson.ar, lesson.en)) + '</b></div>' : '') +
        '<div class="jw-foot">' + care.moveButton() +
        (passed && mission ? '<button type="button" class="jw-go" data-mission="' + mission.i + '"><small>' + t('مهمتي التالية', 'My next step') + '</small><span>' + mission.label + '</span></button>'
          : passed && after ? '<button type="button" class="jw-go" data-lesson="' + after.id + '"><small>' + t('الدرس التالي', 'Next lesson') + '</small><span>' + t(after.ar, after.en) + '</span></button>' : '') +
        (passed ? '' : '<button type="button" class="jw-go" data-lesson="' + (review ? review[0].id : lesson.id) + '">' + t('أعد الدرس', 'Again') + '</button>') +
        '<button type="button" class="jw-soft" data-track-home>' + t('كل الدروس', 'All lessons') + '</button></div></div>');
  }

  /* ---------- the question, heard ---------- */
  // Arabic is heard only in the teacher's voice, recorded here once per sentence («🎙️», teacher tools).
  // In the English interface the sentence is read by the same voice as the English words.
  function askKey(text) {
    var plain = String(text).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(), h = 5381;
    for (var i = 0; i < plain.length; i++) h = (h * 33 ^ plain.charCodeAt(i)) >>> 0;
    return { key: 'ask:' + h.toString(36), plain: plain };
  }
  function hearButton(text) {
    var a = askKey(text), voice = window.JameaVoice, has = voice && voice.has(a.key), plain = esc(a.plain);
    return (has || lang() === 'en' ? '<button type="button" class="jw-hear" data-hear="' + plain + '" aria-label="' + t('اسمع', 'Listen') + '">🔊</button>' : '') +
      (voice ? '<button type="button" class="jw-recask" data-recask="' + plain + '" aria-label="' + t('سجّل هذه الجملة بصوتك', 'Record this sentence') + '" title="' + t('سجّل هذه الجملة بصوتك', 'Record this sentence') + '">🎙️</button>' : '');
  }
  function hear(text) {
    var a = askKey(text);
    if (window.JameaVoice.has(a.key)) window.JameaVoice.play(a.key);
    else if (lang() === 'en') window.speakEn(text.replace(/«?\s*[\u0600-\u06ff\u08a0-\u08ff][\u0600-\u06ff\u08a0-\u08ff\s]*»?/g, ' … '));   // a synthetic voice never reads Arabic
  }
  function recordAsk(button) {
    var V = window.JameaVoice, text = button.dataset.recask, a = askKey(text);
    if (V.recording()) { V.stop(); return; }
    document.addEventListener('jamea:voice', function done(e) {
      if (!e.detail || !(e.detail.saved || e.detail.kind === 'warn')) return;
      document.removeEventListener('jamea:voice', done);
      if (e.detail.kind === 'warn') showToast(e.detail.text, 3500);
      if (!button.isConnected) return;
      button.classList.remove('is-recording'); button.textContent = '🎙️';
      if (e.detail.saved !== a.key) return;
      var old = button.parentNode.querySelector('.jw-hear');
      if (old) old.remove();
      button.insertAdjacentHTML('beforebegin', hearButton(text).split('</button>')[0] + '</button>');
      hear(text);
    });
    button.classList.add('is-recording'); button.textContent = '■';
    V.record(a.key, a.plain, 12000);
  }

  /* ---------- focus mode: the lesson alone on the screen (game-focus.js calls it) ---------- */
  function focused() { return document.documentElement.classList.contains('jw-focus'); }
  function setFocus(on) { document.documentElement.classList.toggle('jw-focus', on); }
  // False when there is no lesson here to focus on.
  function startFocus() {
    if (!view || screen().style.display === 'none' || !tracks[view.track].units.length) return false;
    if (!document.getElementById('learn-card')) openLesson(view.track, (nextLesson(view.track) || allLessons(view.track)[0]).id);
    setFocus(true);
    return true;
  }

  function startReview(trackId) {
    var due = shuffle(dueLessons(trackId)).slice(0, 6);
    if (!due.length) return;
    leave();
    view = { track: trackId, lesson: null };
    startPractice({ id: 'review', ar: 'مراجعة اليوم', en: 'Today’s review', count: Math.max(6, due.length), make: null }, due);
  }

  function leave() {
    clean();
    if (view) { view.keys = null; if (tracks[view.track].leave) tracks[view.track].leave(); }
    session = null;
  }

  /* ---------- events ---------- */
  function onClick(e) {
    var b = e.target.closest('#' + SCREEN + ' button');
    if (!b || !view) return;
    var d = b.dataset;
    if ('unfocus' in d) window.JameaGameFocus.exit();
    else if ('hear' in d) hear(d.hear);
    else if ('recask' in d) recordAsk(b);
    else if ('resume' in d) resumePlace();
    else if ('restart' in d) { keepPlace(view.track, view.lesson, null); startLesson(findLesson(view.track, view.lesson)); }
    else if (d.lesson) openLesson(view.track, d.lesson);
    else if ('stage' in d) openStage(+d.stage);
    else if ('trackHome' in d) openTrack(view.track);
    else if ('review' in d) startReview(view.track);
    else if ('digits' in d) { try { localStorage.setItem(DIGITS_KEY, arabicDigits() ? 'en' : 'ar'); } catch (err) {} drawTrack(); }
    else if ('see' in d) { view.step = +d.see; drawSee(findLesson(view.track, view.lesson)); }
    else if ('practice' in d) startPractice(findLesson(view.track, view.lesson));
    else if ('next' in d) next();
  }
  function onHash() {
    var parts = decodeURIComponent(window.location.hash.slice(1)).split('/');
    if (!tracks[parts[0]]) { leave(); setFocus(false); return; }
    if (!window.studentCode) return;
    var same = view && screen().style.display !== 'none' && view.track === parts[0] && (view.lesson || '') === (parts[1] || '');
    if (same) return;
    if (parts[1]) openLesson(parts[0], parts[1]); else openTrack(parts[0]);
  }
  function redraw() {
    if (!view || !document.getElementById(SCREEN) || screen().style.display === 'none') return;
    drawCrumbs();
    if (session) return;             // a running practice keeps its question
    if (view.lesson) openLesson(view.track, view.lesson); else drawTrack();
  }

  document.addEventListener('click', onClick);
  document.addEventListener('keydown', function (e) {
    if (view && view.keys && !e.ctrlKey && !e.metaKey && !e.altKey && screen().style.display !== 'none' && !/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) view.keys(e);
  });
  window.addEventListener('hashchange', onHash);
  document.addEventListener('jamea:lang', redraw);

  window.JameaLearn = {
    add: function (track) { tracks[track.id] = track; },
    openTrack: openTrack, openLesson: openLesson, startReview: startReview,
    summary: summary, load: load, record: record, dueLessons: dueLessons, nextLesson: nextLesson,
    tracks: tracks, lessons: allLessons,
    t: t, rnd: rnd, pick: pick, shuffle: shuffle, m: m, digits: digits, esc: esc, iconHtml: iconHtml, tone: tone,
    paused: paused, startFocus: startFocus, setFocus: setFocus, focused: focused,
    breath: 1500,                  // ms the answers wait after a miss
    guideHtml: guideHtml, worldImg: worldImg, stageNode: stageNode, glideTo: glideTo,
    _view: function () { return view; }, _session: function () { return session; }
  };
})();
