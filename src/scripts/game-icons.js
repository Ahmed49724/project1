/* ============================================================
   GAME ICONS — a small animated icon next to every game title
   ------------------------------------------------------------
   Each game gets its own animated icon: Google's Noto Animated
   Emoji (Lottie, CC BY 4.0), stored locally in public/lottie/icons
   so nothing is fetched from outside on a child's device.
   An icon plays once, rests a few seconds, and only while its game
   is on screen, so it cheers the page up without pulling the
   child's eyes away from the word. Reduced-motion users get a
   still frame. Until the animation loads (or if it can't), the
   plain emoji shows with a small CSS movement.
   ============================================================ */
(function () {
  'use strict';

  // type → [emoji, accent colour, label]
  const ICONS = {
    intro:     ['💡', '#f59e0b', 'تعرّف على العلامة'],
    motors:    ['⚙️', '#f97316', 'محركات الصوت'],
    car:       ['🚗', '#ef4444', 'السيارة'],
    syllable:  ['🪄', '#8b5cf6', 'المقاطع'],
    word:      ['💬', '#0ea5e9', 'الكلمات'],
    shapes:    ['✍️', '#f59e0b', 'أشكال الحرف'],
    link:      ['🤝', '#14b8a6', 'الكلمات المتصلة'],
    wheel:     ['🎡', '#ec4899', 'العجلة'],
    memory:    ['🧠', '#6366f1', 'الذاكرة'],
    speed:     ['⚡', '#eab308', 'القراءة السريعة'],
    cups:      ['🥤', '#06b6d4', 'الأكواب'],
    missing:   ['❓', '#f43f5e', 'الناقص'],
    story:     ['📚', '#22c55e', 'القصة'],
    xo:        ['❌', '#3b82f6', 'XO'],
    quran:     ['✨', '#059669', 'القرآن الكريم'],
    ball:      ['⚽', '#16a34a', 'الكرة'],
    detective: ['🔎', '#64748b', 'المحقق'],
  };

  const REST_MS = 3200;  // pause between plays
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Vite serves public/ at the root; a plain static server serves it under /public.
  const SOURCES = key => ['/lottie/icons/' + key + '.json', '/public/lottie/icons/' + key + '.json'];

  // Emoji inside the games (levels, start and result icons) that have an animated
  // version in public/lottie/icons/emoji, named by code point.
  const EMOJI_FILES = new Set(['1f423', '1f422', '1f697', '1f680', '26a1', '1f3c6', '1f389', '1f44d', '1f4aa',
    '1f949', '1f948', '1f947', '1f9cb', '1f440', '1fae3', '1f973',
    // memory card star, football, and the letter-story pictures
    '2b50', '26bd', '1f43e', '1f40a', '2744', '1f40e', '1f6b2', '1f331', '1f438', '2708', '1f347',
    '1f426_200d_2b1b', '1f98b', '1f415', '1f34b', '1f41d', '1f381', '1f339', '1f54a', '1f31e', '1f31b']);
  // Emoji with no animated version borrow a close one.
  const EMOJI_ALIAS = { '🥤': '1f9cb', '☀️': '1f31e', '☀': '1f31e', '🌙': '1f31b' };
  const EMOJI_HOSTS = '.sr-start-icon, .sr-level-icon, .sr-result-icon, .tc-start-icon, .tc-level-icon, .tc-cup-art,' +
    ' .hunt-icon, .football-ball, .mem-star-art';
  // Play once, then only on hover/tap. The cups stay still while they shuffle,
  // so the child's eyes can follow the right one; a whole grid of memory stars
  // or the ball looping would pull the eyes away from the words.
  const CALM_HOSTS = '.sr-level-icon, .tc-level-icon, .tc-cup-art, .football-ball, .mem-star-art';
  const emojiCode = t => [...t].map(c => c.codePointAt(0)).filter(cp => cp !== 0xfe0f).map(cp => cp.toString(16)).join('_');
  const dataCache = {};

  function loadData(type) {
    if (!dataCache[type]) {
      const [first, second] = SOURCES(type);
      const get = url => fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
      dataCache[type] = get(first).catch(() => get(second));
    }
    return dataCache[type];
  }

  // Swap the emoji for its Lottie animation the first time the icon is on screen.
  function startLottie(icon) {
    if (icon._gi || typeof lottie === 'undefined') return;
    const g = icon._gi = { anim: null, timer: 0, live: true };
    loadData(icon.dataset.src || icon.dataset.type).then(data => {
      if (icon._gi !== g) return;   // the emoji was replaced while loading
      const box = document.createElement('span');
      box.className = 'gi-lottie';
      box.setAttribute('aria-hidden', 'true');
      icon.appendChild(box);
      const anim = lottie.loadAnimation({ container: box, renderer: 'svg', loop: false, autoplay: false, animationData: data });
      icon._gi.anim = anim;
      icon.classList.add('has-lottie');
      if (reduceMotion) { anim.goToAndStop(Math.floor(anim.totalFrames / 2), true); return; }
      anim.addEventListener('complete', () => {
        clearTimeout(icon._gi.timer);
        if (icon.dataset.calm) return;
        icon._gi.timer = setTimeout(() => { if (icon._gi.live) anim.goToAndPlay(0, true); }, REST_MS);
      });
      if (icon._gi.live) anim.goToAndPlay(0, true);
    }).catch(() => { /* keep the plain emoji */ });
  }

  function setLive(icon, live) {
    icon.classList.toggle('gi-live', live);
    if (live) startLottie(icon);
    const g = icon._gi;
    if (!g) return;
    g.live = live;
    if (!g.anim || reduceMotion) return;
    if (live && g.anim.isPaused) { clearTimeout(g.timer); g.anim.goToAndPlay(0, true); }
    if (!live) { clearTimeout(g.timer); g.anim.pause(); }
  }

  // Letter pages use fixed section ids; the stage pages use «<stage>-<part>».
  const LETTER_TYPES = {
    '2-motors': 'motors', '2': 'car', '3': 'syllable', '4': 'word', '5': 'shapes', '6': 'link',
    '6.5': 'wheel', '6.75': 'memory', '6.89': 'speed', '6.91': 'cups',
    '7': 'missing', '8': 'story', '9': 'xo', '10': 'quran', 'football-review': 'ball',
  };
  const STAGE_TYPES = {
    'selectors': 'intro', 'motors': 'motors', '2': 'car', '3': 'syllable', '4-cards': 'word', '4': 'link', '5': 'shapes',
    'wheel': 'wheel', 'memory': 'memory', 'speed': 'speed', 'cups': 'cups', 'missing': 'missing',
    'story': 'story', 'xo': 'xo', 'quran': 'quran', 'detective': 'detective',
    // English stage
    'blend': 'syllable', 'listen': 'word', 'cluster': 'link', 'sentence': 'shapes',
  };
  const STAGES = ['sukoon', 'madd', 'shadda', 'tanween', 'english'];

  function typeOf(section) {
    const id = section.dataset.section || '';
    if (LETTER_TYPES[id]) return LETTER_TYPES[id];
    const stage = STAGES.find(s => id.startsWith(s + '-'));
    return stage ? STAGE_TYPES[id.slice(stage.length + 1)] || null : null;
  }

  function makeIcon(type) {
    const [emoji, color, label] = ICONS[type];
    const el = document.createElement('span');
    el.className = 'gi gi-' + type;
    el.dataset.type = type;
    el.style.setProperty('--gi-color', color);
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', label);
    el.innerHTML = '<span class="gi-glyph" aria-hidden="true">' + emoji + '</span>';
    return el;
  }

  let seen = null;
  function watch(el) {
    if (!('IntersectionObserver' in window)) { setLive(el, true); return; }
    if (!seen) {
      seen = new IntersectionObserver(entries => {
        entries.forEach(e => setLive(e.target, e.isIntersecting));
      }, { rootMargin: '40px' });
    }
    seen.observe(el);
  }

  function decorate(section) {
    section.dataset.gi = '1';
    const type = typeOf(section);
    if (!type || section.querySelector('.gi')) return;
    const badge = section.querySelector('.section-badge');
    if (!badge) return;
    const icon = makeIcon(type);
    // A badge that only holds an emoji (e.g. football's ⚽) becomes the icon itself.
    if (!/\d/.test(badge.textContent) && section.closest('#letter-screen')) {
      badge.textContent = '';
      badge.classList.add('gi-host');
      badge.appendChild(icon);
    } else {
      badge.after(icon);
    }
    const heading = badge.closest('.section-heading, .section-head-row') || badge.parentElement;
    heading.addEventListener('pointerenter', () => replay(icon));
    heading.addEventListener('click', () => replay(icon));
    watch(icon);
  }

  function replay(icon) {
    const g = icon._gi;
    if (g && g.anim && !reduceMotion) { clearTimeout(g.timer); g.anim.goToAndPlay(0, true); return; }
    icon.classList.remove('gi-poke');
    void icon.offsetWidth;
    icon.classList.add('gi-poke');
  }

  // Turn an emoji box into its animation. Game code may later replace the emoji
  // (e.g. the result icon after a round): the next scan animates the new one.
  function animateEmoji(el) {
    const txt = el.textContent.trim();
    // Already ours (glyph or animation still in place): nothing to do.
    if (el.dataset.geEmoji === txt && el.querySelector('.gi-glyph, .gi-lottie')) return;
    const code = EMOJI_ALIAS[txt] || emojiCode(txt);
    const known = !!txt && EMOJI_FILES.has(code);
    if (!known && !el.dataset.geEmoji) return;
    if (el._gi && el._gi.anim) { try { el._gi.anim.destroy(); } catch (e) {} }
    el._gi = null;
    if (!known) {
      // The game put in a picture with no animation (e.g. the next letter's story
      // icon): drop our classes so the plain text shows as it is.
      el.classList.remove('has-lottie', 'ge-anim');
      delete el.dataset.src;
      delete el.dataset.geEmoji;
      return;
    }
    el.classList.remove('has-lottie');
    el.classList.add('ge-anim');
    el.dataset.src = 'emoji/' + code;
    el.dataset.geEmoji = txt;
    el.innerHTML = '<span class="gi-glyph" aria-hidden="true">' + txt + '</span>';
    if (el.matches(CALM_HOSTS)) {
      el.dataset.calm = '1';
      const host = el.closest('button, .mem-card') || el;
      if (!host.dataset.geHover) {
        host.dataset.geHover = '1';
        host.addEventListener('pointerenter', () => replay(el));
        host.addEventListener('focus', () => replay(el));
      }
    }
    watch(el);
  }

  function decorateAll() {
    document.querySelectorAll('.step-section[data-section]:not([data-gi])').forEach(decorate);
    // Memory card backs carry a Font Awesome star: give them the animated star.
    document.querySelectorAll('.mem-back > i.fa-star').forEach(i => {
      const star = document.createElement('span');
      star.className = 'mem-star-art';
      star.setAttribute('aria-hidden', 'true');
      star.textContent = '⭐';
      i.replaceWith(star);
    });
    document.querySelectorAll(EMOJI_HOSTS).forEach(animateEmoji);
  }

  // Some sections (football) are rebuilt by the games, so re-check after DOM changes.
  let pending = 0;
  function schedule() {
    if (pending) return;
    pending = setTimeout(() => { pending = 0; decorateAll(); }, 250);
  }

  decorateAll();
  new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });

  window.JameaGameIcons = { refresh: decorateAll, types: Object.keys(ICONS) };
})();
