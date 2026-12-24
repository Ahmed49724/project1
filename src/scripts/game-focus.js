/* ============================================================
   GAME FOCUS — Bulletproof Top-Bar & Per-Activity Focus Studio
   ------------------------------------------------------------
   1. Fits the active activity cleanly to the viewport without scroll.
   2. Integrates directly with #nav-focus-btn in the top bar.
   3. Unlocks all sections of the active letter so ‹ › arrows step
      through every activity smoothly without phase-gate dead ends.
   4. Displays a clean floating Focus Studio HUD (#jf-studio-hud)
      at the top of the screen while Focus Mode is active.
   ============================================================ */
(function () {
  'use strict';

  const WIDTHS = [1200, 1040, 900, 780, 660, 560, 460, 380];
  const MAX_SCALE = 2.4;
  const MIN_SCALE = 0.5;
  const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  const toAr = n => String(n).replace(/\d/g, d => AR_DIGITS[Number(d)]);
  const T = (ar, en) => (typeof currentLang !== 'undefined' && currentLang === 'en' ? en : ar);

  let observed = null; // { section, wrapper, ro, naturalH, raf }

  function teacherBar() {
    const bar = document.querySelector('.jv-panel.is-open');
    return bar ? bar.offsetHeight + 8 : 0;
  }

  function insets() {
    const small = window.innerWidth < 700;
    return {
      side: small ? 28 : 78,
      top: small ? 68 : 76,
      bottom: (small ? 14 : 24) + teacherBar(),
    };
  }

  function imp(el, prop, value) { el.style.setProperty(prop, value, 'important'); }

  function measure(wrapper, width) {
    imp(wrapper, 'width', width + 'px');
    imp(wrapper, 'max-width', 'none');
    const h = wrapper.scrollHeight || wrapper.offsetHeight || 1;
    const w = wrapper.scrollWidth || width;
    return { width, h, overflow: w > width + 2 };
  }

  function fit(section, wrapper) {
    if (!section || !wrapper) return false;
    if (section.classList.contains('det-twin-block')) return false;

    if (wrapper.querySelector('.jf-focus')) {
      wrapper.style.cssText = '';
      section.classList.remove('gf-fitted');
      return true;
    }

    const pad = insets();
    const availW = Math.max(240, window.innerWidth - pad.side * 2);
    const availH = Math.max(240, window.innerHeight - pad.top - pad.bottom);

    wrapper.style.cssText = '';
    section.classList.add('gf-fitted');
    imp(wrapper, 'position', 'absolute');
    imp(wrapper, 'left', '50%');
    imp(wrapper, 'right', 'auto');
    imp(wrapper, 'top', pad.top + 'px');
    imp(wrapper, 'transform', 'none');
    imp(wrapper, 'margin', '0');
    imp(wrapper, 'height', 'auto');
    imp(wrapper, 'box-sizing', 'border-box');

    const limit = Math.max(availW, 380);
    let best = null;
    for (const width of WIDTHS) {
      if (width > Math.max(limit * 1.6, 1200)) continue;
      const m = measure(wrapper, width);
      if (m.overflow && best) continue;
      const scale = Math.min(availW / width, availH / m.h, MAX_SCALE);
      if (!best || scale > best.scale + 0.02) best = { width, h: m.h, scale };
    }
    if (!best) return false;

    const m = measure(wrapper, best.width);
    const scale = Math.max(MIN_SCALE, Math.min(availW / best.width, availH / m.h, MAX_SCALE));
    const shownH = m.h * scale;
    const top = pad.top + Math.max(0, (availH - shownH) / 2);

    imp(wrapper, 'top', top + 'px');
    imp(wrapper, 'transform-origin', 'top center');
    imp(wrapper, 'transform', 'translateX(-50%) scale(' + scale.toFixed(3) + ')');
    section.style.overflowY = shownH > availH + 4 ? 'auto' : '';
    section.dataset.gfScale = scale.toFixed(2);

    watch(section, wrapper, m.h);
    syncFocusHud();
    return true;
  }

  function watch(section, wrapper, naturalH) {
    if (!window.ResizeObserver) return;
    if (!observed || observed.wrapper !== wrapper) {
      unwatch();
      const ro = new ResizeObserver(() => {
        if (!observed || observed.wrapper !== wrapper) return;
        if (!section.classList.contains('fs-section-active')) { unwatch(); return; }
        cancelAnimationFrame(observed.raf);
        observed.raf = requestAnimationFrame(() => {
          if (!observed) return;
          const h = wrapper.scrollHeight;
          if (Math.abs(h - observed.naturalH) > 6) fit(section, wrapper);
        });
      });
      [...wrapper.children].forEach(c => ro.observe(c));
      observed = { section, wrapper, ro, naturalH, raf: 0 };
    } else {
      observed.naturalH = naturalH;
    }
  }

  function unwatch() {
    if (observed) {
      try { observed.ro.disconnect(); } catch (e) {}
      cancelAnimationFrame(observed.raf);
    }
    observed = null;
  }

  function onExit(section) {
    if (observed && observed.section === section) unwatch();
    if (section) {
      section.classList.remove('gf-fitted');
      section.style.overflowY = '';
      delete section.dataset.gfScale;
    }
    setTimeout(syncFocusHud, 30);
  }

  function refit() {
    if (typeof window._fsRescaleCurrent === 'function') window._fsRescaleCurrent();
  }

  /* ---------- Focus Mode Top-Bar & HUD Orchestration ---------- */
  const SCREENS = '#letter-screen, #sukoon-screen, #madd-screen, #shadda-screen, #tanween-screen, #english-screen, #english-letter-screen';

  function visibleScreen() {
    return [...document.querySelectorAll(SCREENS)].find(s => {
      const style = getComputedStyle(s);
      if (style.display === 'none' || style.visibility === 'hidden') return false;
      const r = s.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    }) || null;
  }

  function unlockAllLetterPhases() {
    try {
      // eslint-disable-next-line no-undef
      if (typeof LETTER_PHASE_STATE !== 'undefined' && LETTER_PHASE_STATE) {
        // eslint-disable-next-line no-undef
        clearTimeout(LETTER_PHASE_STATE.openTimer);
        // eslint-disable-next-line no-undef
        if (LETTER_PHASE_STATE.phase < 3) {
          // eslint-disable-next-line no-undef
          LETTER_PHASE_STATE.phase = 3;
          if (typeof window._applyLetterPhaseDemo === 'function') window._applyLetterPhaseDemo();
          // eslint-disable-next-line no-undef
          else if (typeof _applyLetterPhaseDemo === 'function') _applyLetterPhaseDemo();
        }
      }
      const lottieOverlay = document.getElementById('letter-phase-lottie-overlay');
      if (lottieOverlay) lottieOverlay.classList.remove('is-visible');
    } catch (e) {}
  }

  function ensureFsReady() {
    try {
      if (typeof window._installFsButtons === 'function') window._installFsButtons();
    } catch (e) {}
  }

  function reachableSections(screen) {
    if (!screen) return [];
    return [...screen.querySelectorAll('.letter-hero[data-section], .step-section[data-section]')]
      .filter(s => {
        const sec = s.getAttribute('data-section') || '';
        if (!sec || sec === '0' || sec === '1' || sec === 'colors' || sec === 'final' || sec.endsWith('-selectors')) return false;
        if (s.classList.contains('letter-level-gate') || s.classList.contains('letter-finale-section')) return false;
        if (s.querySelector('.next-level-btn')) return false;
        const st = getComputedStyle(s);
        return st.display !== 'none' && st.visibility !== 'hidden';
      });
  }

  function sectionToOpen(screen) {
    const list = reachableSections(screen);
    if (!list.length) return null;
    const y = 96;
    return list.find(s => s.getBoundingClientRect().bottom - 44 > y) || list[0];
  }

  function requestBrowserFsSafe() {
    try {
      const root = document.documentElement;
      if (document.fullscreenElement || document.webkitFullscreenElement) return;
      const fn = root.requestFullscreen || root.webkitRequestFullscreen || root.msRequestFullscreen;
      if (fn) {
        const p = fn.call(root);
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }
    } catch (e) {}
  }

  function exitBrowserFsSafe() {
    try {
      if (document.fullscreenElement || document.webkitFullscreenElement) {
        const fn = document.exitFullscreen || document.webkitExitFullscreen;
        if (fn) {
          const p = fn.call(document);
          if (p && typeof p.catch === 'function') p.catch(() => {});
        }
      }
    } catch (e) {}
  }

  function enterSectionFocus(section) {
    if (!section) return false;
    unlockAllLetterPhases();
    ensureFsReady();

    if (typeof window._enterFullscreen === 'function') {
      window._enterFullscreen(section);
      requestBrowserFsSafe();
      syncNavFocusButton();
      syncFocusHud();
      return true;
    }
    const btn = section.querySelector(':scope > .fs-toggle-btn');
    if (btn) {
      btn.click();
      syncNavFocusButton();
      syncFocusHud();
      return true;
    }
    return false;
  }

  function startFocus() {
    const screen = visibleScreen();
    if (!screen) return false;
    unlockAllLetterPhases();
    ensureFsReady();
    const section = sectionToOpen(screen);
    return enterSectionFocus(section);
  }

  function exitActiveFocus() {
    if (window.JameaLearn && window.JameaLearn.focused()) {
      window.JameaLearn.setFocus(false);
      exitBrowserFsSafe();
      syncNavFocusButton();
      return true;
    }
    const activeSec = document.querySelector('.fs-section-active');
    if (!activeSec) return false;
    if (typeof window._exitFullscreen === 'function') {
      window._exitFullscreen(activeSec);
    } else {
      const activeBtn = activeSec.querySelector(':scope > .fs-toggle-btn');
      if (activeBtn) activeBtn.click();
    }
    exitBrowserFsSafe();
    syncNavFocusButton();
    syncFocusHud();
    return true;
  }

  function stepFocusActivity(delta) {
    const activeSec = document.querySelector('.fs-section-active');
    if (!activeSec) return;
    const screen = activeSec.closest(SCREENS) || visibleScreen();
    const list = reachableSections(screen);
    const idx = list.indexOf(activeSec);
    if (idx === -1) return;
    const target = list[idx + delta];
    if (target) enterSectionFocus(target);
  }

  function pickCurrentStudentLetter() {
    try {
      // eslint-disable-next-line no-undef
      const curKey = typeof activeLetterKey !== 'undefined' ? activeLetterKey : window.activeLetterKey;
      if (curKey) return curKey;
      // eslint-disable-next-line no-undef
      const prog = typeof playerProgress !== 'undefined' ? playerProgress : window.playerProgress;
      if (prog && Array.isArray(prog.unlocked) && prog.unlocked.length) {
        const completed = Array.isArray(prog.completed) ? prog.completed : [];
        const nextPending = prog.unlocked.find(l => !completed.includes(l));
        return nextPending || prog.unlocked[prog.unlocked.length - 1] || 'أ';
      }
    } catch (e) {}
    return 'أ';
  }

  // Focus on the lesson that is open now. False when no lesson is open.
  function focusHere() {
    if (window.JameaLearn && window.JameaLearn.startFocus()) {
      requestBrowserFsSafe();
      syncNavFocusButton();
      return true;
    }
    return startFocus();
  }

  function toggleFromNav(e) {
    if (e && e.preventDefault) e.preventDefault();
    if (e && e.stopPropagation) e.stopPropagation();

    if (document.documentElement.classList.contains('has-fs-section') || document.querySelector('.fs-section-active')) {
      exitActiveFocus();
      return;
    }
    if (window.JameaLearn && window.JameaLearn.focused()) { exitActiveFocus(); return; }

    if (focusHere()) return;

    // The Verb Lab has its own page inside a frame: it only gets the whole screen.
    const lab = document.getElementById('verb-lab-screen');
    if (lab && lab.offsetHeight) {
      if (document.fullscreenElement) exitBrowserFsSafe(); else requestBrowserFsSafe();
      return;
    }

    // From the home page: the lesson the child was in, whatever its subject.
    if (window.JameaHome && window.JameaHome.resume()) { focusHere(); return; }

    // Nothing opened before: the current letter.
    const targetLetter = pickCurrentStudentLetter();
    if (typeof window.openArabicJourney === 'function') {
      const dash = document.getElementById('dashboard-screen');
      if (dash && getComputedStyle(dash).display !== 'none') {
        window.openArabicJourney();
      }
    }
    if (typeof window.openLetter === 'function') {
      window.openLetter(targetLetter);
      unlockAllLetterPhases();
      ensureFsReady();
      startFocus();
    }
  }

  /* ---------- Floating Focus Studio Top HUD (#jf-studio-hud) ---------- */
  function ensureFocusHud() {
    let hud = document.getElementById('jf-studio-hud');
    if (hud) return hud;
    hud = document.createElement('div');
    hud.id = 'jf-studio-hud';
    hud.className = 'jf-studio-hud';
    hud.innerHTML =
      '<button type="button" class="jf-hud-step" id="jf-hud-prev">‹</button>' +
      '<span class="jf-hud-status" id="jf-hud-status"></span>' +
      '<button type="button" class="jf-hud-step" id="jf-hud-next">›</button>' +
      '<span class="jf-hud-sep" aria-hidden="true"></span>' +
      '<button type="button" class="jf-hud-exit" id="jf-hud-exit"><span class="jf-hud-long"></span>✕</button>';
    document.body.appendChild(hud);
    labelFocusHud(hud);

    hud.querySelector('#jf-hud-prev').addEventListener('click', (e) => { e.stopPropagation(); stepFocusActivity(-1); });
    hud.querySelector('#jf-hud-next').addEventListener('click', (e) => { e.stopPropagation(); stepFocusActivity(1); });
    hud.querySelector('#jf-hud-exit').addEventListener('click', (e) => { e.stopPropagation(); exitActiveFocus(); });
    return hud;
  }

  // The browser mirrors ‹ › with the direction, so the arrows follow the reading order by themselves.
  function labelFocusHud(hud) {
    const prev = hud.querySelector('#jf-hud-prev');
    const next = hud.querySelector('#jf-hud-next');
    const exit = hud.querySelector('#jf-hud-exit');
    hud.setAttribute('dir', T('rtl', 'ltr'));
    prev.title = T('النشاط السابق', 'Previous activity');
    next.title = T('النشاط التالي', 'Next activity');
    prev.setAttribute('aria-label', prev.title);
    next.setAttribute('aria-label', next.title);
    exit.setAttribute('aria-label', T('إنهاء وضع التركيز', 'Exit Focus Mode'));
    exit.querySelector('.jf-hud-long').textContent = T('إنهاء التركيز ', 'Exit Focus ');
  }

  function onLanguageChange() {
    const hud = document.getElementById('jf-studio-hud');
    if (!hud) return;                // Focus Mode was never opened: the HUD is labelled when it is built
    labelFocusHud(hud);
    syncFocusHud();
  }

  function syncFocusHud() {
    const activeSec = document.querySelector('.fs-section-active');
    const inFs = !!activeSec && document.documentElement.classList.contains('has-fs-section');
    if (!inFs) {
      const built = document.getElementById('jf-studio-hud');
      if (built) built.classList.remove('is-visible');
      return;
    }

    const hud = ensureFocusHud();
    hud.classList.add('is-visible');
    const list = reachableSections(activeSec.closest(SCREENS) || visibleScreen());
    const idx = list.indexOf(activeSec);
    hud.querySelector('#jf-hud-status').innerHTML = idx >= 0
      ? '<span class="jf-hud-long">' + T('وضع التركيز · نشاط ', 'Focus Mode · Activity ') + '</span>' +
        T(toAr(idx + 1) + ' من ' + toAr(list.length), (idx + 1) + ' of ' + list.length)
      : T('وضع التركيز', 'Focus Mode');
    hud.querySelector('#jf-hud-prev').disabled = idx <= 0;
    hud.querySelector('#jf-hud-next').disabled = idx < 0 || idx >= list.length - 1;
  }

  function syncNavFocusButton() {
    const legacy = document.getElementById('gf-start');
    if (legacy) legacy.remove();

    const navBtn = document.getElementById('nav-focus-btn');
    if (navBtn) {
      const inLesson = !!visibleScreen();
      const inFs = document.documentElement.classList.contains('has-fs-section') || document.documentElement.classList.contains('jw-focus');
      navBtn.classList.toggle('is-lesson-ready', inLesson && !inFs);
      navBtn.classList.toggle('is-focus-active', inFs);
      navBtn.setAttribute('aria-pressed', inFs ? 'true' : 'false');
    }
    syncFocusHud();
  }

  function bindTriggers() {
    const navBtn = document.getElementById('nav-focus-btn');
    if (navBtn && !navBtn.dataset.gfBound) {
      navBtn.removeAttribute('onclick');
      navBtn.addEventListener('click', toggleFromNav);
      navBtn.dataset.gfBound = '1';
    }
    const tabBtn = document.getElementById('tab-progress');
    if (tabBtn && !tabBtn.dataset.gfBound) {
      tabBtn.removeAttribute('onclick');
      tabBtn.addEventListener('click', toggleFromNav);
      tabBtn.dataset.gfBound = '1';
    }
  }

  function leaveLessonFocus() { if (window.JameaLearn && window.JameaLearn.focused()) exitActiveFocus(); }

  function install() {
    bindTriggers();
    syncNavFocusButton();
    setInterval(() => {
      bindTriggers();
      syncNavFocusButton();
    }, 500);
    window.addEventListener('hashchange', () => setTimeout(syncNavFocusButton, 180));
    document.addEventListener('jamea:lang', onLanguageChange);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') leaveLessonFocus(); });
    document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) leaveLessonFocus(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install);
  else install();

  window.JameaGameFocus = {
    fit,
    onExit,
    refit,
    start: startFocus,
    exit: exitActiveFocus,
    toggleFromNav,
    step: stepFocusActivity,
    currentLetter: pickCurrentStudentLetter
  };
})();
