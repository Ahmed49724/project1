/* ============================================================
   PROGRESS SYNC — one student, several devices
   ------------------------------------------------------------
   The progress of every track is kept on the device. This file
   gathers it for the cloud copy (main.js sends it) and merges two
   copies without losing anything: what was mastered on either
   device stays mastered, and the newer attempt sets the review date.
   The same merge is used when a progress file is opened.
   ============================================================ */
(function () {
  'use strict';
  var TRACKS = ['math', 'quran', 'islamic', 'en-sounds', 'en-blend', 'en-magic', 'en-teams'];
  var LEARN = /^jamea_learn_(math|quran|islamic|en-sounds|en-blend|en-magic|en-teams)_/, ENGLISH = /^jamea_en_progress_/, ARABIC = /^jami3_/;
  var timer = null;

  function read(key) { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch (e) { return {}; } }
  function write(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {} }
  function object(v) { return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
  function union(a, b) {
    return (Array.isArray(a) ? a : []).concat(Array.isArray(b) ? b : []).filter(function (x, i, all) { return all.indexOf(x) === i; });
  }

  function mergeLearn(a, b) {
    a = object(a); b = object(b);
    var la = object(a.lessons), lb = object(b.lessons), out = {}, recent = null;
    union(Object.keys(la), Object.keys(lb)).forEach(function (id) {
      var x = la[id], y = lb[id];
      if (!x || !y) { out[id] = x || y; }
      else {
        var newer = (y.at || 0) > (x.at || 0) ? y : x;
        out[id] = Object.assign({}, newer, {
          best: Math.max(x.best || 0, y.best || 0), tries: Math.max(x.tries || 0, y.tries || 0), mastered: !!(x.mastered || y.mastered)
        });
      }
      if (!recent || (out[id].at || 0) > (out[recent].at || 0)) recent = id;
    });
    var merged = { lessons: out };
    if (recent) merged.recent = recent;
    return merged;
  }
  function mergeEnglish(a, b) {
    a = object(a); b = object(b);
    var sa = object(a.st), sb = object(b.st), st = {};
    union(Object.keys(sa), Object.keys(sb)).forEach(function (g) { st[g] = union(sa[g], sb[g]); });
    return Object.assign({}, b, a, { st: st, done: union(a.done, b.done), open: !!(a.open || b.open), last: Math.max(a.last || 0, b.last || 0) });
  }
  function mergeStars(a, b) {        // the Arabic letters, and Verb Lab inside them
    a = object(a); b = object(b);
    var out = Object.assign({}, b, a, { stars: Math.max(+a.stars || 0, +b.stars || 0) });
    ['unlocked', 'completed', 'achievements'].forEach(function (k) { if (a[k] || b[k]) out[k] = union(a[k], b[k]); });
    if (a.verbLab || b.verbLab) out.verbLab = mergeStars(a.verbLab, b.verbLab);
    return out;
  }

  function collect(code) {
    var out = { english: read('jamea_en_progress_' + code) };
    TRACKS.forEach(function (t) { out[t] = read('jamea_learn_' + t + '_' + code); });
    return out;
  }
  function apply(code, copy) {
    copy = object(copy);
    TRACKS.forEach(function (t) {
      if (!copy[t]) return;
      var key = 'jamea_learn_' + t + '_' + code;
      write(key, mergeLearn(read(key), copy[t]));
    });
    if (copy.english) write('jamea_en_progress_' + code, mergeEnglish(read('jamea_en_progress_' + code), copy.english));
  }

  // One entry of a progress file: progress is merged, anything else takes the file's value.
  function mergeEntry(key, text) {
    var merge = LEARN.test(key) ? mergeLearn : ENGLISH.test(key) ? mergeEnglish : ARABIC.test(key) ? mergeStars : null;
    if (!merge || localStorage.getItem(key) === null) return text;
    try { return JSON.stringify(merge(read(key), JSON.parse(text))); } catch (e) { return localStorage.getItem(key); }
  }

  // A lesson was finished: send it soon, a few seconds after the last change.
  function push() {
    if (typeof saveProgressOnline !== 'function' || !window.studentCode) return;
    saveProgressOnline().catch(function () { /* stays on the device; sent with the next change or when the network is back */ });
  }
  function touch() { clearTimeout(timer); timer = setTimeout(push, 2500); }
  window.addEventListener('online', touch);

  window.JameaSync = { collect: collect, apply: apply, mergeEntry: mergeEntry, mergeStars: mergeStars, touch: touch };
})();
