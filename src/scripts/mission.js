/* ============================================================
   TODAY'S MISSION — three small steps the child can see and finish
   ------------------------------------------------------------
   The home page shows them with pictures; each one is ticked when it
   is done, and the third is always a game. The steps come from what
   the child has already used: what is due for review, the lesson or
   letter in progress, the next lesson. They stay the same all day.
   Kept per student: jamea_mission_<code> = { day, steps, won }.
   A finished lesson, review, reading station or game is announced by
   the 'jamea:worked' event (learn-core.js, lesson-journey.js).
   ============================================================ */
(function () {
  'use strict';
  var L = window.JameaLearn, t = L.t;
  var TRACKS = ['math', 'quran', 'islamic', 'en-sounds', 'en-blend', 'en-magic', 'en-teams'];
  var PICTURES = { math: 'ma-1', quran: 'qu-1', islamic: 'is-1', 'en-sounds': 'en-1', 'en-blend': 'en-2', 'en-magic': 'en-3', 'en-teams': 'en-4', letter: 'ar-1' };
  var PRIZE = 5, LETTER_READ_STATION = 3, LETTER_GAMES_STATION = 5;

  function code() { return window.studentCode || 'guest'; }
  function read(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } }
  function save(m) { try { localStorage.setItem('jamea_mission_' + code(), JSON.stringify(m)); } catch (e) {} }
  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }

  function lastAt(track) {
    var data = L.load(track).lessons;
    return Object.keys(data).reduce(function (max, id) { return Math.max(max, data[id].at || 0); }, 0);
  }
  function makeSteps() {
    var visit = read('jamea_last_visit_' + code()) || {};
    var used = TRACKS.filter(lastAt).sort(function (a, b) { return lastAt(b) - lastAt(a); });
    var arabic = visit.kind === 'letter' || playerProgress.completed.length > 0 || !used.length;
    var letter = visit.kind === 'letter' ? visit.id : window.JameaGameFocus.currentLetter();
    var list = [], due = used.find(function (id) { return L.dueLessons(id).length; }), half = L.paused();
    function lesson(track, l) {
      if (l && !list.some(function (s) { return s.kind === 'lesson' && s.track === track; })) list.push({ kind: 'lesson', track: track, id: l.id });
    }
    if (due) list.push({ kind: 'review', track: due });
    if (half) lesson(half.track, half.lesson);
    if (arabic) list.push({ kind: 'letter', id: letter });
    used.forEach(function (id) { lesson(id, L.nextLesson(id)); });
    if (list.length < 2) lesson('math', L.nextLesson('math'));
    return list.slice(0, 2).concat({ kind: 'game', id: letter });
  }
  function current() {
    var m = read('jamea_mission_' + code());
    if (!m || m.day !== today() || !Array.isArray(m.steps)) { m = { day: today(), steps: makeSteps(), won: false }; save(m); }
    return m;
  }
  function lessonOf(s) { return L.lessons(s.track).find(function (l) { return l.id === s.id; }); }
  function label(s) {
    if (s.kind === 'game') return t('لعبة تختارها', 'A game you choose');
    if (s.kind === 'letter') return t('حرف ' + s.id, 'Letter ' + s.id);
    if (s.kind === 'review') return t('راجع ', 'Review ') + t(L.tracks[s.track].ar, L.tracks[s.track].en).split(': ').pop();
    var l = lessonOf(s);
    return l ? t(l.ar, l.en) : t(L.tracks[s.track].ar, L.tracks[s.track].en);
  }
  function picture(s) {
    return s.kind === 'game' ? '<span class="ms-pic" aria-hidden="true">🎲</span>' : L.worldImg(PICTURES[s.track || 'letter'], 'ms-pic');
  }

  function open(i) {
    var s = current().steps[i];
    if (!s) return;
    if (s.kind === 'review' && L.dueLessons(s.track).length) { L.openTrack(s.track); L.startReview(s.track); }
    else if (s.kind === 'review') L.openTrack(s.track);
    else if (s.kind === 'lesson') L.openLesson(s.track, s.id);
    else {
      if (typeof _navShowBack === 'function') _navShowBack(true);
      window.openLetter(s.id);
      if (s.kind === 'game') setTimeout(function () { window.JameaJourney.go('letter-screen', LETTER_GAMES_STATION, true); }, 60);   // after the page builds its stations
    }
  }

  function matches(s, d) {
    if (s.kind === 'game') return d.kind === 'game';
    if (s.kind === 'letter') return d.kind === 'station' && d.screen === 'letter-screen' && d.at >= LETTER_READ_STATION;
    return s.kind === d.kind && s.track === d.track && (s.kind === 'review' || s.id === d.id);
  }
  document.addEventListener('jamea:worked', function (e) {
    if (!window.studentCode) return;
    var m = current(), step = m.steps.find(function (s) { return !s.done && matches(s, e.detail); });
    if (!step) return;
    step.done = true;
    if (!m.won && m.steps.every(function (s) { return s.done; })) {
      m.won = true;
      addStars(PRIZE, true);
      showToast(t('أنهيت مهمة اليوم! +' + PRIZE + ' ⭐', 'Today’s mission is done! +' + PRIZE + ' ⭐'), 3000);
    }
    save(m);
  });

  // The step to offer when a lesson of the mission ends: { i, label } or null.
  function after(kind, track, id) {
    var m = current();
    if (!m.steps.some(function (s) { return s.done && matches(s, { kind: kind, track: track, id: id }); })) return null;
    var i = m.steps.findIndex(function (s) { return !s.done; });
    return i < 0 ? null : { i: i, label: label(m.steps[i]) };
  }

  function html() {
    var m = current(), next = m.steps.findIndex(function (s) { return !s.done; });
    return '<section class="ms-card" aria-label="' + t('مهمة اليوم', 'Today’s mission') + '"><h2>' + (next < 0 ? t('أنهيت مهمة اليوم! 🌟', 'Today’s mission is done! 🌟') : t('مهمة اليوم', 'Today’s mission')) + '</h2><ol>' +
      m.steps.map(function (s, i) {
        return '<li><button type="button" class="ms-step' + (s.done ? ' is-done' : i === next ? ' is-next' : '') + '" data-mission="' + i + '">' + picture(s) +
          '<span class="ms-name">' + label(s) + '</span><span class="ms-mark">' + (s.done ? '✓<span class="ms-sr">' + t('تمت', 'done') + '</span>' : i + 1) + '</span></button></li>';
      }).join('') + '</ol></section>';
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-mission]');
    if (b) open(+b.dataset.mission);
  });
  window.JameaMission = { html: html, open: open, after: after, current: current };
})();
