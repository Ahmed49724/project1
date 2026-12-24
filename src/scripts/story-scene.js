/* The living background: every section is a place in the story, and the whole page is inside it.
   story.css paints it. Pictures: public/worlds/*-bg.webp (docs/art-prompts.md).
   On a map the scene moves; in a lesson or a game it stays still and pale, so the child looks at the work. */
(function () {
  'use strict';
  var SCENES = { home: 'home-bg', ar: 'ar-bg', math: 'ma-bg', quran: 'qu-bg', islamic: 'is-bg', en: 'en-bg' };
  var MOTES = 12;
  var BALLOON = '<svg class="story-balloon" viewBox="0 0 80 120"><path d="M40 4C17 4 4 20 4 40c0 21 19 34 27 46h18c8-12 27-25 27-46C76 20 63 4 40 4z" fill="#ef7d57"/><path d="M40 4C29 4 23 20 23 40c0 21 7 34 12 46h10c5-12 12-25 12-46C57 20 51 4 40 4z" fill="#ffd27a"/><path d="M32 88l3 12M48 88l-3 12" stroke="#8a5a34" stroke-width="2"/><rect x="31" y="99" width="18" height="14" rx="4" fill="#a9713f"/></svg>';
  var GULL = '<svg class="story-gull" viewBox="0 0 60 24"><path d="M2 14C12 2 22 4 30 14C38 4 48 2 58 14C47 9 38 11 30 20C22 11 13 9 2 14z" fill="#fff"/></svg>';

  var CLOUD = '<svg class="story-cloud" viewBox="0 0 200 90"><path d="M30 80C8 80 2 58 20 50C16 28 44 18 58 32C68 4 112 2 120 30C140 18 164 30 160 52C190 48 200 80 170 80Z" fill="#fff"/><path d="M30 80C14 80 6 68 12 58C40 72 130 74 184 62C184 72 180 80 170 80Z" fill="#f3dfd2"/></svg>';

  var stage = document.createElement('div');
  stage.id = 'story';
  stage.setAttribute('aria-hidden', 'true');
  var motes = '';
  for (var i = 0; i < MOTES; i++) {     // spread evenly, never in step with each other
    motes += '<i style="--x:' + (i * 37 % 100) + '%;--y:' + (i * 53 % 88) + '%;--s:' + (0.6 + i % 4 * 0.25) + ';--d:' + (13 + i % 5 * 3) + 's;--w:-' + (i * 2.7).toFixed(1) + 's"></i>';
  }
  stage.innerHTML = '<div class="story-pic"></div><div class="story-pic"></div>' +
    '<div class="story-life">' + CLOUD + CLOUD + BALLOON + GULL + GULL + '<div class="story-motes">' + motes + '</div></div>' +
    '<div class="story-veil"></div>';
  document.body.insertBefore(stage, document.body.firstChild);
  var pics = stage.querySelectorAll('.story-pic'), front = 0, scene = '';

  function visible(el) { return !!el && el.style.display !== 'none' && el.offsetHeight > 0; }
  function shown(id) { return visible(document.getElementById(id)); }
  // The Verb Lab is a page of its own inside a frame; its map is a map too.
  var lab = document.getElementById('verb-lab-frame');
  function labPage() { try { return lab && lab.contentDocument; } catch (e) { return null; } }
  // Which place is on the screen now, and is the child at work there?
  function place() {
    if (shown('login-overlay')) return { scene: 'home', calm: false, login: true };
    if (shown('learn-screen')) {
      var track = (document.getElementById('learn-root').dataset.track || '').replace(/^en-.*/, 'en');
      return SCENES[track] ? { scene: track, calm: !!document.getElementById('learn-card') } : { scene: 'home', calm: true };
    }
    if (shown('home-screen')) return { scene: 'ar', calm: false };
    if (shown('english-screen') || shown('english-letter-screen')) return { scene: 'en', calm: true };
    if (shown('verb-lab-screen')) return { scene: 'ar', calm: !!labPage() && !visible(labPage().getElementById('home-screen')) };
    if (['letter-screen', 'revision-screen', 'sukoon-screen', 'madd-screen', 'shadda-screen', 'tanween-screen'].some(shown)) return { scene: 'ar', calm: true };
    if (shown('dashboard-screen')) return { scene: document.getElementById('dashboard-screen').dataset.track === 'en' ? 'en' : 'home', calm: false };
    return null;                       // between two screens: keep the last place
  }

  // Vite serves the pictures at /worlds/, a plain file server at /public/worlds/.
  function load(name, done) {
    var img = new Image(), url = '/worlds/' + name + '.webp';
    img.onload = function () { done(url); };
    img.onerror = function () { if (url.indexOf('/public') !== 0) img.src = url = '/public' + url; };
    img.fetchPriority = 'high';        // before the islands: it is what the child sees first
    img.src = url;
  }
  function enter(next) {
    scene = next;
    stage.dataset.scene = next;        // its colours show at once, the picture follows
    pics[front].classList.remove('is-on');
    load(SCENES[next], function (url) {
      if (scene !== next) return;      // already somewhere else
      front = 1 - front;
      pics[front].style.backgroundImage = 'url("' + url + '")';
      pics[front].classList.add('is-on');
    });
  }
  function update() {
    var now = place();
    if (!now) return;
    document.documentElement.classList.toggle('story-calm', now.calm);
    document.documentElement.classList.toggle('story-login', !!now.login);
    // a child at work (not the teacher's own pages): care.css clears the bar
    document.documentElement.classList.toggle('care-work', now.calm && !now.login && !(shown('learn-screen') && now.scene === 'home'));
    if (now.scene !== scene) enter(now.scene);
  }

  var waiting = 0;
  function soon() { if (!waiting) waiting = requestAnimationFrame(function () { waiting = 0; update(); }); }
  var seen = new MutationObserver(function (list) {
    if (list.some(function (m) { return m.target === document.body; })) watch();   // the lessons' screen is made when first opened
    soon();
  });
  function watch() {
    document.querySelectorAll('[id$="-screen"], #login-overlay').forEach(function (el) { seen.observe(el, { attributes: true, attributeFilter: ['style', 'class', 'data-track'] }); });
    var root = document.getElementById('learn-root');
    if (root) seen.observe(root, { attributes: true, attributeFilter: ['data-track'], childList: true });
  }
  seen.observe(document.body, { childList: true });
  window.addEventListener('hashchange', soon);
  if (lab) lab.addEventListener('load', function () {
    var page = labPage(), map = page && page.getElementById('home-screen');
    if (map) seen.observe(map, { attributes: true, attributeFilter: ['style', 'class'] });
    soon();
  });
  watch();
  soon();
})();
