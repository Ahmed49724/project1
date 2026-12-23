/* ============================================================
   STAGES — one clear path for المد / التنوين / السكون / الشدة
   ------------------------------------------------------------
   Every advanced stage gets the same three steps, in the same
   order, numbered 1…N with no gaps:

     ١ تعرّف   — the hero card, the letters, the new mark, the car
     ٢ اقرأ    — syllables → words → wheel → cups → speed
     ٣ تحدّى   — missing part → XO → story → Quran → detective

   The golden-rule card stands before the car it explains; the
   question words come last, among the extra games.

   The page is reorganised in place when a stage opens; the games
   themselves are not changed.
   ============================================================ */
(function () {
  'use strict';

  const STEPS = [
    { num: '١', title: 'تعرّف', sub: 'شوف العلامة الجديدة واسمع صوتها', parts: ['dna', 'selectors', 'motors', '2-motors', '2'] },
    { num: '٢', title: 'اقرأ', sub: 'من المقطع للكلمة، خطوة خطوة', parts: ['3', '4-cards', '5', '4', 'wheel', 'cups', 'speed'] },
    { num: '٣', title: 'تحدّى', sub: 'العب واقرأ لوحدك', parts: ['missing', 'xo', 'story', 'quran', 'detective', 'questions'] },
  ];

  // Arabic first; the English name stays small for teachers who use it.
  const TITLES = {
    '2': ['شغّل السيارة', 'Start the Car'],
    '3': ['وصّل المقاطع واقرأ', 'Syllables'],
    '4-cards': ['اقرأ الكلمات', 'Read the Words'],
    '4': ['اقرأ الكلمات الموصولة', 'Connected Words'],
    'wheel': ['دوّر واقرأ', 'Spin & Read'],
    'cups': ['اتبع الكلمة', 'Tricky Cups'],
    'speed': ['القراءة السريعة', 'Speed Reading'],
    'missing': ['كمّل الناقص', 'Missing Part'],
    'xo': ['اختار رقم واقرأ', 'Tic-Tac-Toe'],
    'story': ['دوّر في القصة', 'Story Hunt'],
    'quran': ['من القرآن الكريم', 'From the Quran'],
    'detective': ['المحقق', 'Detective Quest'],
    '2-motors': ['القاعدة الذهبية', 'The Golden Rule'],
    'questions': ['أدوات الاستفهام', 'Question Words'],
    'madd:2-motors': ['كيف تشغّل السيارة', 'How to Start the Car'],
    // per stage
    'madd:motors': ['اكتشف حروف المد', 'Long Vowels'],
    'tanween:motors': ['اكتشف أنواع التنوين', 'Tanween Types'],
    'sukoon:motors': ['اكتشف السكون', 'Sukoon'],
    'shadda:motors': ['اكتشف الشدة', 'Shadda'],
    'sukoon:5': ['أنماط السكون في الكلمات', 'Sukoon Patterns'],
  };

  // The order a child meets the marks: long vowels, then tanween, sukoon, shadda.
  const STAGE_ORDER = ['madd', 'tanween', 'sukoon', 'shadda'];

  function partOf(section, level) {
    return (section.dataset.section || '').replace(level + '-', '');
  }

  function retitle(section, part, level) {
    const t = TITLES[level + ':' + part] || TITLES[part];
    const heading = section.querySelector('.section-heading');
    if (!t || !heading || heading.dataset.stageTitled) return;
    const badge = heading.querySelector('.section-badge');
    if (!badge) return;
    // Replace the plain text after the badge; keep buttons (e.g. Restart) that live in the heading.
    // game-icons.js may already sit right after the badge: keep it, replace the text after it.
    const anchor = badge.nextElementSibling && badge.nextElementSibling.classList.contains('gi') ? badge.nextElementSibling : badge;
    let n = anchor.nextSibling;
    while (n && (n.nodeType === 3 || n.classList.contains('en-part') || n.classList.contains('ar-only'))) { const next = n.nextSibling; n.remove(); n = next; }
    const label = document.createElement('span');
    label.className = 'stage-title';
    label.innerHTML = t[0] + ' <small class="stage-title-en">' + t[1] + '</small>';
    anchor.after(label);
    heading.dataset.stageTitled = '1';
  }

  function organize(level) {
    const screen = document.getElementById(level + '-screen');
    const layout = screen && screen.querySelector('.letter-layout');
    if (!layout) return;

    const byPart = {};
    layout.querySelectorAll(':scope > [data-section]').forEach(s => { byPart[partOf(s, level)] = s; });

    layout.querySelectorAll(':scope > .stage-step').forEach(d => d.remove());

    let n = 0;
    STEPS.forEach(step => {
      const present = step.parts.map(p => byPart[p]).filter(Boolean);
      if (!present.length) return;
      const divider = document.createElement('div');
      divider.className = 'stage-step';
      divider.innerHTML = '<span class="stage-step-num">' + step.num + '</span>' +
        '<span class="stage-step-text"><b>' + step.title + '</b><small>' + step.sub + '</small></span>';
      layout.appendChild(divider);
      present.forEach(sec => {
        layout.appendChild(sec);
        const part = partOf(sec, level);
        if (part === 'dna') return;
        n++;
        const badge = sec.querySelector('.section-heading .section-badge');
        if (badge) badge.textContent = String(n);
        retitle(sec, part, level);
      });
    });
    // anything not in the plan (future sections) stays at the end, still reachable
    layout.querySelectorAll(':scope > [data-section]').forEach(sec => {
      const p = partOf(sec, level);
      if (!STEPS.some(s => s.parts.includes(p))) layout.appendChild(sec);
    });
    screen.dataset.stageOrganized = '1';
  }

  function wrap(name, level) {
    const original = window[name];
    if (typeof original !== 'function' || original._stageWrapped) return;
    const wrapped = function () {
      const r = original.apply(this, arguments);
      try { organize(level); } catch (e) { console.warn('stages:', e); }
      return r;
    };
    wrapped._stageWrapped = true;
    window[name] = wrapped;
  }

  // Map: الحروف → المدود → التنوين → السكون → الشدة
  function orderMap() {
    const nodes = document.querySelector('.journey-nodes');
    if (!nodes || nodes.dataset.stageOrdered) return;
    const find = key => [...nodes.children].find(n => (n.getAttribute('onclick') || '').includes("'" + key + "'"));
    const list = ['alphabet'].concat(STAGE_ORDER).map(find);
    if (list.some(n => !n)) return;
    list.forEach((node, i) => {
      nodes.appendChild(node);
      const num = node.querySelector('.j-node-num');
      if (num) num.textContent = String(i + 1);
    });
    nodes.dataset.stageOrdered = '1';
  }

  function install() {
    wrap('openSukoonLevel', 'sukoon');
    wrap('openMaddLevel', 'madd');
    wrap('openShaddaLevel', 'shadda');
    wrap('openTanweenLevel', 'tanween');
    orderMap();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install);
  else install();

  window.JameaStages = { organize, order: STAGE_ORDER, steps: STEPS };
})();
