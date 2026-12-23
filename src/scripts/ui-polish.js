/* ============================================================
   JAMEA PLATFORM — LETTER STUDIO & UI ORCHESTRATION (ui-polish.js)
   1. Removes Color Mixer & post-Colors Final Panel across all 28 letters
   2. Upgrades Spinning Wheel to Numbers -> Full-Screen Jigsaw Puzzle Read
   3. Passes exact Jigsaw Puzzle units from 2-Letter & 3-Letter Syllables
   4. Orchestrates 28-Letter Map tiles, Hero counter, & Mastery Certificate
   ============================================================ */
(function () {
  'use strict';

  const reducedMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const SVG_LOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
  const SVG_STAR = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.4l2.84 5.76 6.36.92-4.6 4.48 1.09 6.33L12 16.9l-5.69 2.99 1.09-6.33-4.6-4.48 6.36-.92L12 2.4z"/></svg>';

  const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  function toArNum(n) {
    return String(n).replace(/\d/g, d => AR_DIGITS[Number(d)]);
  }

  /* Access classic-script global lexical bindings from main.js safely */
  function getLettersList() {
    // eslint-disable-next-line no-undef
    if (typeof ARABIC_LETTERS !== 'undefined' && Array.isArray(ARABIC_LETTERS)) return ARABIC_LETTERS;
    return Array.isArray(window.ARABIC_LETTERS) ? window.ARABIC_LETTERS : [];
  }
  function getProgress() {
    // eslint-disable-next-line no-undef
    if (typeof playerProgress !== 'undefined' && playerProgress) return playerProgress;
    return window.playerProgress || null;
  }
  function getActiveLetter() {
    // eslint-disable-next-line no-undef
    if (typeof activeLetterKey !== 'undefined') return activeLetterKey;
    return window.activeLetterKey || '';
  }
  function getLetterNameEn(key) {
    // eslint-disable-next-line no-undef
    if (typeof LETTER_NAMES_EN !== 'undefined' && LETTER_NAMES_EN) return LETTER_NAMES_EN[key] || '';
    return '';
  }

  /* ── 1. Remove Color Mixer & Following Final Panel Everywhere ─ */
  function purgeRemovedLetterGames() {
    document.querySelectorAll('#letter-screen [data-section="colors"], #letter-final-panel, #letter-screen .whatsapp-final-section').forEach((el) => {
      el.remove();
    });
  }

  /* ── 2. Numbered Spinning Wheel -> Full-Screen Jigsaw Puzzle ─ */
  function installNumberedWheelAndPuzzleHooks() {
    // Suppress post-colors final panel generator completely
    window._patchAlefFinalPage = function () {
      purgeRemovedLetterGames();
    };

    // Upgrade _readGate to forward extra options (pieces, wheelNumber, puzzle)
    window._readGate = function (word, team, extra) {
      if (!window.JameaReadCard || !word) return Promise.resolve(true);
      return window.JameaReadCard.open(Object.assign({ word, team }, extra || {}));
    };

    // Upgrade _puzzleReadThenClaim so 2-letter & 3-letter syllable tiles send their exact puzzle pieces
    window._puzzleReadThenClaim = function (state, piece, cellSelector, claim, passTurn) {
      if (!piece || !piece.classList.contains('jr-covered')) return false;
      if (state.reading) return true;
      state.reading = true;
      const rawParts = cellSelector
        ? Array.from(piece.querySelectorAll(cellSelector))
            .map(x => (x.textContent || '').replace(/ـ/g, '').trim())
            .filter(Boolean)
        : [];
      const fullWord = typeof window._tileText === 'function'
        ? window._tileText(piece, cellSelector)
        : rawParts.join('');
      window._readGate(fullWord, state.turn, { pieces: rawParts, puzzle: true }).then(ok => {
        state.reading = false;
        if (ok === true) {
          if (typeof window._uncoverTile === 'function') window._uncoverTile(piece);
          claim();
        } else if (ok === false) {
          passTurn();
        }
      });
      return true;
    };

    // Upgrade renderWheel: segments show clear numbers (1..N) instead of words!
    window.renderWheel = function (words, levelKey) {
      const svgId = levelKey ? (levelKey + '-wheel-svg') : 'wheel-svg';
      let svg = document.getElementById(svgId);
      if (!svg && levelKey) svg = document.getElementById('wheel-svg');
      const resultId = levelKey ? (levelKey + '-wheel-result') : 'wheel-result';
      const resultEl = document.getElementById(resultId) || document.getElementById('wheel-result');
      if (!svg) return;

      if (!words) {
        const advKey = levelKey || window.activeAdvancedLevel;
        let source = null;
        // eslint-disable-next-line no-undef
        const advDB = typeof ADVANCED_LEVELS_DB !== 'undefined' ? ADVANCED_LEVELS_DB : window.ADVANCED_LEVELS_DB;
        // eslint-disable-next-line no-undef
        const lDB = typeof lettersDB !== 'undefined' ? lettersDB : window.lettersDB;
        const curKey = getActiveLetter();

        if (advKey && advDB && advDB[advKey]) {
          source = advDB[advKey].words;
        } else if (lDB && curKey && lDB[curKey]) {
          const data = lDB[curKey];
          source = (data.splitWords && data.splitWords.length) ? data.splitWords : (data.xoWords || []);
        }
        if (!source || !source.length) return;
        const unique = [...new Set(source)].slice(0, 9);
        while (unique.length < 6 && source.length) {
          unique.push(source[unique.length % source.length]);
        }
        words = unique;
      }

      // Write back into main.js shared lexical bindings
      try {
        // eslint-disable-next-line no-undef
        _wheelWords = words;
        // eslint-disable-next-line no-undef
        _wheelAngle = 0;
      } catch (e) {}
      window._jameaWheelWords = words;
      window._jameaWheelAngle = 0;
      window._activeWheelSvgId = svgId;
      window._activeWheelResultId = resultId;
      window._activeWheelBtnId = levelKey ? (levelKey + '-wheel-spin-btn') : 'wheel-spin-btn';

      const n = words.length;
      const cx = 200, cy = 200, r = 195;
      const colors = ['#047857', '#0284c7', '#d97706', '#0d9488', '#e11d48', '#059669', '#2563eb', '#b45309', '#0f766e'];

      let paths = '', labels = '';
      const sliceAngle = (2 * Math.PI) / n;

      for (let i = 0; i < n; i++) {
        const startAngle = i * sliceAngle - Math.PI / 2;
        const endAngle = (i + 1) * sliceAngle - Math.PI / 2;
        const x1 = cx + r * Math.cos(startAngle);
        const y1 = cy + r * Math.sin(startAngle);
        const x2 = cx + r * Math.cos(endAngle);
        const y2 = cy + r * Math.sin(endAngle);
        const largeArc = sliceAngle > Math.PI ? 1 : 0;
        const color = colors[i % colors.length];
        paths += '<path data-idx="' + i + '" d="M ' + cx + ' ' + cy + ' L ' + x1 + ' ' + y1 + ' A ' + r + ' ' + r + ' 0 ' + largeArc + ' 1 ' + x2 + ' ' + y2 + ' Z" fill="' + color + '" stroke="#ffffff" stroke-width="3.5"/>';

        const midAngle = startAngle + sliceAngle / 2;
        const lx = cx + (r * 0.63) * Math.cos(midAngle);
        const ly = cy + (r * 0.63) * Math.sin(midAngle);
        const rotateDeg = (midAngle * 180 / Math.PI) + 90;
        const numLabel = String(i + 1);
        labels += '<text data-idx="' + i + '" data-num="' + numLabel + '" x="' + lx + '" y="' + ly + '" fill="#ffffff" font-family="Tajawal, sans-serif" font-size="40" font-weight="900" text-anchor="middle" dominant-baseline="central" transform="rotate(' + rotateDeg + ', ' + lx + ', ' + ly + ')" style="text-shadow: 0 3px 8px rgba(0,0,0,0.35);">' + numLabel + '</text>';
      }

      svg.innerHTML = paths + labels;
      svg.style.transform = 'rotate(0deg)';
      window._jameaWheelRun = (window._jameaWheelRun || 0) + 1;
      window._jameaWheelBusy = false;
      window._jameaWheelDone = new Set(); // numbers read correctly this round

      if (resultEl) {
        resultEl.className = 'wheel-result empty';
        resultEl.textContent = 'دوّر العجلة لاختيار رقم!';
      }
      const btn = document.getElementById(window._activeWheelBtnId) || document.getElementById('wheel-spin-btn');
      if (btn) btn.disabled = false;
    };

    function markWheelSlice(svg, idx) {
      if (!svg) return;
      const path = svg.querySelector('path[data-idx="' + idx + '"]');
      const label = svg.querySelector('text[data-idx="' + idx + '"]');
      if (path) { path.dataset.fill = path.getAttribute('fill'); path.setAttribute('fill', '#dfeee6'); }
      if (label) { label.textContent = '✓'; label.setAttribute('fill', '#047857'); }
    }
    function resetWheelMarks(svg) {
      if (!svg) return;
      svg.querySelectorAll('path[data-fill]').forEach(p => { p.setAttribute('fill', p.dataset.fill); delete p.dataset.fill; });
      svg.querySelectorAll('text[data-idx]').forEach(t => { t.textContent = t.getAttribute('data-num'); t.setAttribute('fill', '#ffffff'); });
    }

    // Upgrade spinWheel: lands on a number -> opens word full-screen as Jigsaw Puzzle Pieces!
    window.spinWheel = function () {
      let words = window._jameaWheelWords || [];
      try {
        // eslint-disable-next-line no-undef
        if ((!words || !words.length) && typeof _wheelWords !== 'undefined') words = _wheelWords;
      } catch (e) {}
      if (window._jameaWheelBusy || !words || !words.length) return;
      window._jameaWheelBusy = true;
      const run = window._jameaWheelRun;
      const here = () => run === window._jameaWheelRun && svg && svg.getBoundingClientRect().width > 0;

      const svgId = window._activeWheelSvgId || 'wheel-svg';
      const resultId = window._activeWheelResultId || 'wheel-result';
      const btnId = window._activeWheelBtnId || 'wheel-spin-btn';
      const svg = document.getElementById(svgId) || document.getElementById('wheel-svg');
      const resultEl = document.getElementById(resultId) || document.getElementById('wheel-result');
      const btn = document.getElementById(btnId) || document.getElementById('wheel-spin-btn');

      if (btn) btn.disabled = true;
      if (resultEl) {
        resultEl.className = 'wheel-result empty';
        resultEl.textContent = 'جاري الدوران...';
      }

      const totalDuration = 4100;
      let t = 0;
      let tickInterval = 45;
      const maxInterval = 280;
      while (t < totalDuration) {
        const progressT = t / totalDuration;
        const eased = Math.pow(progressT, 2.5);
        tickInterval = 45 + eased * (maxInterval - 45);
        const thisT = t;
        setTimeout(() => {
          if (!here()) return;
          try {
            const freqBase = 1400 - (thisT / totalDuration) * 800;
            if (typeof window.playToneEnhanced === 'function') {
              window.playToneEnhanced(freqBase, 'square', 0.04, 0.14);
              setTimeout(() => window.playToneEnhanced(freqBase * 0.6, 'triangle', 0.03, 0.10), 8);
            }
          } catch (e) {}
        }, t);
        t += tickInterval;
      }

      const n = words.length;
      // A number read correctly is skipped, so the child meets every word once per round.
      let done = window._jameaWheelDone || (window._jameaWheelDone = new Set());
      if (done.size >= n) { resetWheelMarks(svg); done = window._jameaWheelDone = new Set(); }
      const remaining = [];
      for (let i = 0; i < n; i++) if (!done.has(i)) remaining.push(i);
      const winnerIdx = remaining[Math.floor(Math.random() * remaining.length)];
      const sliceAngle = 360 / n;
      const middleOfWin = winnerIdx * sliceAngle + sliceAngle / 2;
      const targetRot = -middleOfWin;
      const fullSpins = 360 * (5 + Math.floor(Math.random() * 3));
      const curAngle = window._jameaWheelAngle || 0;
      const finalRot = curAngle + fullSpins + (targetRot - (curAngle % 360));

      window._jameaWheelAngle = finalRot;
      try {
        // eslint-disable-next-line no-undef
        _wheelAngle = finalRot;
      } catch (e) {}
      if (svg) svg.style.transform = 'rotate(' + finalRot + 'deg)';

      setTimeout(() => {
        if (run !== window._jameaWheelRun) return;   // another wheel was drawn meanwhile
        window._jameaWheelBusy = false;
        if (!here()) { if (btn) btn.disabled = false; if (resultEl) { resultEl.className = 'wheel-result empty'; resultEl.textContent = 'دوّر العجلة لاختيار رقم!'; } return; }
        const winningWord = words[winnerIdx];
        const chosenNum = winnerIdx + 1;
        if (resultEl) {
          resultEl.className = 'wheel-result reveal';
          resultEl.textContent = 'رقم ' + chosenNum;
        }
        if (btn) btn.disabled = false;
        try {
          if (typeof window.playToneEnhanced === 'function') {
            window.playToneEnhanced(880, 'sine', 0.2, 0.12);
            setTimeout(() => window.playToneEnhanced(1320, 'sine', 0.25, 0.10), 110);
          }
        } catch (e) {}

        // Open full-screen Jigsaw Puzzle Read Card for the chosen number!
        setTimeout(() => {
          if (!here()) return;
          window._readGate(winningWord, null, { wheelNumber: chosenNum, puzzle: true }).then((ok) => {
            if (ok !== true) return;
            done.add(winnerIdx);
            markWheelSlice(svg, winnerIdx);
            if (resultEl) {
              // A sentence, not a word: smaller type, so the box stays narrow (focus mode
              // scales the whole game to its widest part).
              resultEl.className = 'wheel-result is-note';
              resultEl.textContent = done.size >= n
                ? 'برافو! قريت كل كلمات العجلة 🎉 دوّر تاني لجولة جديدة'
                : '✓ أحسنت! باقي ' + (n - done.size) + ' أرقام';
            }
          });
        }, 320);
      }, 4350);
    };
  }

  /* ── 3. Desktop Cursor Spotlight on Track Cards ───────────── */
  function initSpotlights() {
    if (!finePointer || reducedMotion) return;
    document.querySelectorAll('.dash-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
        card.style.setProperty('--my', (e.clientY - rect.top) + 'px');
      }, { passive: true });
    });
  }

  /* ── 4. Star Counter Reward Pop ───────────────────────────── */
  function initStarCelebration() {
    if (reducedMotion) return;
    const countEl = document.getElementById('nav-stars-count');
    const chipEl = countEl && countEl.closest('.nav-chip-stars');
    if (!countEl || !chipEl) return;

    let lastVal = parseInt(countEl.textContent || '0', 10) || 0;
    new MutationObserver(() => {
      const nextVal = parseInt(countEl.textContent || '0', 10) || 0;
      if (nextVal > lastVal) {
        chipEl.classList.remove('star-pop');
        void chipEl.offsetWidth;
        chipEl.classList.add('star-pop');
      }
      lastVal = nextVal;
    }).observe(countEl, { childList: true, characterData: true, subtree: true });
  }

  /* ── 5. Enhance All 28 Alphabet Tiles & Mastery Counter ───── */
  let _enhancingGrid = false;
  function enhanceAlphabetGrid() {
    if (_enhancingGrid) return;
    const grid = document.getElementById('alphabetGrid');
    if (!grid) return;
    _enhancingGrid = true;

    try {
      const cards = [...grid.querySelectorAll('.letter-stage-card')];
      let nextTargetMarked = false;

      cards.forEach((card, idx) => {
        if (!card.querySelector('.letter-tile-idx')) {
          const badge = document.createElement('span');
          badge.className = 'letter-tile-idx';
          badge.textContent = String(idx + 1).padStart(2, '0');
          card.appendChild(badge);
        }

        const isUnlocked = card.classList.contains('unlocked');
        const isCompleted = card.classList.contains('completed');
        card.classList.remove('is-next-target');
        if (isUnlocked && !isCompleted && !nextTargetMarked) {
          card.classList.add('is-next-target');
          nextTargetMarked = true;
        }
      });

      grid.querySelectorAll('.lock-icon').forEach((icon) => {
        if (!icon.querySelector('svg')) icon.innerHTML = SVG_LOCK;
      });
      grid.querySelectorAll('.lock-cost').forEach((cost) => {
        if (!cost.querySelector('svg')) {
          const raw = (cost.textContent || '').replace(/⭐/g, '').trim();
          if (raw && raw !== 'R') {
            cost.innerHTML = SVG_STAR + '<span>' + raw + '</span>';
          }
        }
      });

      syncMasteryCounter();
    } finally {
      _enhancingGrid = false;
    }
  }

  function syncMasteryCounter() {
    const el = document.getElementById('home-letters-counter');
    if (!el) return;
    const letters = getLettersList();
    const total = letters.length || 28;
    const prog = getProgress();
    const completed = (prog && Array.isArray(prog.completed))
      ? prog.completed.filter(k => !letters.length || letters.includes(k)).length
      : 0;
    el.textContent = toArNum(completed) + ' / ' + toArNum(total) + ' حرفاً مكتملاً';
  }

  function observeAlphabetGrid() {
    const grid = document.getElementById('alphabetGrid');
    if (!grid) return;
    enhanceAlphabetGrid();
    new MutationObserver(() => enhanceAlphabetGrid()).observe(grid, { childList: true });
  }

  /* ── 6. Letter Screen Dynamic Studio Enhancements ─────────── */
  function pulseMedallion(letterEl) {
    if (reducedMotion || !letterEl) return;
    const stage = letterEl.closest('.hero-medallion-stage');
    if (!stage) return;
    stage.classList.remove('is-pulsing');
    void stage.offsetWidth;
    stage.classList.add('is-pulsing');
  }

  function enhanceMotorsDOM(letterKey) {
    const box = document.getElementById('ui-motor-section');
    if (!box) return;
    const marks = ['َ', 'ِ', 'ُ'];
    const base = letterKey || 'أ';
    [...box.querySelectorAll('.motor-item')].forEach((item, i) => {
      const label = item.querySelector('.motor-label');
      if (label) {
        [...label.childNodes].forEach((n) => {
          if (n.nodeType === 3 && n.textContent.includes('🔒')) {
            const span = document.createElement('span');
            span.style.display = 'inline-grid';
            span.style.width = '18px';
            span.style.height = '18px';
            span.innerHTML = SVG_LOCK;
            label.replaceChild(span, n);
          }
        });
        if (!label.querySelector('.motor-glyph-chip') && marks[i]) {
          const chip = document.createElement('span');
          chip.className = 'motor-glyph-chip';
          chip.textContent = base + marks[i];
          label.appendChild(chip);
        }
      }
    });
  }

  function enhanceShapesDOM() {
    const container = document.getElementById('ui-shapes-container');
    if (!container) return;
    const row = container.children[1];
    if (!row || row.classList.contains('shape-anatomy-grid')) return;

    const arPos = ['أول الكلمة', 'وسط الكلمة', 'آخر الكلمة', 'منفصل'];
    const enPos = ['Beginning', 'Middle', 'End', 'Isolated'];
    row.className = 'shape-anatomy-grid';
    row.removeAttribute('style');

    [...row.children].forEach((card, i) => {
      card.className = 'shape-anatomy-card';
      const glyphEl = card.children[1];
      const posEl = card.children[2];
      if (glyphEl) {
        glyphEl.className = 'shape-anatomy-glyph';
        glyphEl.removeAttribute('style');
      }
      if (posEl) {
        posEl.removeAttribute('style');
        posEl.innerHTML =
          '<span class="shape-pos-ar">' + (arPos[i] || '') + '</span>' +
          '<span class="shape-pos-en">' + (enPos[i] || '') + '</span>';
      }
    });
  }

  function syncLetterChrome(key) {
    const letters = getLettersList();
    const total = letters.length || 28;
    const idx = Math.max(0, letters.indexOf(key));
    const numAr = toArNum(idx + 1);
    const totAr = toArNum(total);
    const enName = getLetterNameEn(key);

    // Ensure #ui-hero-letter explicitly shows full Hamza on Alif ('أ')
    const heroLetterEl = document.getElementById('ui-hero-letter');
    if (heroLetterEl && key === 'أ') {
      heroLetterEl.textContent = 'أ';
    }

    const heroCounter = document.getElementById('hero-letter-counter');
    if (heroCounter) {
      heroCounter.textContent = 'الحرف ' + numAr + ' من ' + totAr + (enName ? ' · ' + enName : '');
    }

    const prog = getProgress();
    const unlocked = (prog && Array.isArray(prog.unlocked)) ? prog.unlocked : letters;
    const prevKey = idx > 0 ? letters[idx - 1] : null;
    const nextKey = idx < total - 1 ? letters[idx + 1] : null;

    const prevBtn = document.getElementById('hero-prev-letter');
    const nextBtn = document.getElementById('hero-next-letter');
    if (prevBtn) prevBtn.disabled = !(prevKey && unlocked.includes(prevKey));
    if (nextBtn) nextBtn.disabled = !(nextKey && unlocked.includes(nextKey));

    const navPill = document.getElementById('nav-letter-pill');
    const navPillText = document.getElementById('nav-letter-pill-text');
    if (navPill && navPillText) {
      navPill.hidden = false;
      navPillText.textContent = 'حرف «' + key + '» · ' + numAr + ' / ' + totAr;
    }

    const eyebrow = document.getElementById('finale-eyebrow-text');
    const heading = document.getElementById('finale-heading-text');
    const sub = document.getElementById('finale-sub-text');
    const ctaLabel = document.getElementById('next-letter-cta-label');

    if (idx === total - 1) {
      if (eyebrow) eyebrow.textContent = 'المحطة الختامية · ' + totAr + ' من ' + totAr;
      if (heading) heading.textContent = 'أنت على بُعد خطوة من إتمام حروف العربية كلها';
      if (sub) sub.textContent = 'اضغط لإتمام حرف «' + key + '» واستلام شهادة إتقان الحروف العربية الـ ٢٨.';
      if (ctaLabel) ctaLabel.textContent = 'إتمام الحروف الـ ٢٨ واستلام الشهادة';
    } else {
      if (eyebrow) eyebrow.textContent = 'المحطة ' + numAr + ' من ' + totAr;
      if (heading) heading.textContent = 'أحسنت إتمام تدريبات حرف «' + key + '»';
      if (sub) sub.textContent = nextKey
        ? 'سجّل إنجازك وانتقل مباشرة إلى المحطة التالية: حرف «' + nextKey + '».'
        : 'سجّل إنجازك وتابع تقدمك في خريطة الحروف.';
      if (ctaLabel) ctaLabel.textContent = nextKey
        ? 'إتمام «' + key + '» والانتقال إلى «' + nextKey + '»'
        : 'إتمام الحرف والمتابعة';
    }
  }

  function stepLetter(delta) {
    const letters = getLettersList();
    const cur = getActiveLetter();
    const idx = letters.indexOf(cur);
    if (idx < 0) return;
    const target = letters[idx + delta];
    if (!target) return;
    const prog = getProgress();
    const unlocked = (prog && Array.isArray(prog.unlocked)) ? prog.unlocked : [];
    if (unlocked.includes(target) && typeof window.openLetter === 'function') {
      window.openLetter(target);
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  }

  /* ── 7. 28-Letter Grand Mastery Certificate Modal ─────────── */
  function showMasteryCertificate() {
    if (document.getElementById('jamea-cert-overlay')) return;
    const student = (document.getElementById('nav-student-name') || {}).textContent || 'بطل جامع';
    const stars = (document.getElementById('nav-stars-count') || {}).textContent || '0';

    const overlay = document.createElement('div');
    overlay.id = 'jamea-cert-overlay';
    overlay.className = 'jamea-cert-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.innerHTML =
      '<div class="jamea-cert-shell">' +
        '<div class="jamea-cert-card">' +
          '<div class="jamea-cert-emblem" aria-hidden="true">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
              '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/>' +
              '<path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/>' +
              '<path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/>' +
              '<path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>' +
            '</svg>' +
          '</div>' +
          '<span class="jamea-cert-eyebrow">وسام الإتقان الذهبي · ٢٨ / ٢٨</span>' +
          '<h2 class="jamea-cert-title">مبارك إتمام حروف العربية!</h2>' +
          '<p class="jamea-cert-desc">أتمّ <strong>' + student + '</strong> جميع حروف اللغة العربية الثمانية والعشرين بنجاح برصيد <strong>' + stars + '</strong> نجمة، وهو الآن جاهز للانطلاق إلى مراحل المدود والتنوين والسكون والشدة.</p>' +
          '<div class="jamea-cert-actions">' +
            '<button type="button" class="btn-island-cta" id="jamea-cert-continue">' +
              '<span class="cta-label">العودة لخريطة المراحل</span>' +
              '<span class="cta-orb" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="m11 6-6 6 6 6"/></svg></span>' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.body.appendChild(overlay);
    try { if (typeof window.fireConfetti === 'function') window.fireConfetti(); } catch (e) {}

    const close = () => overlay.remove();
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
    overlay.querySelector('#jamea-cert-continue').addEventListener('click', close);
  }

  /* ── 8. Function Hooks ────────────────────────────────────── */
  function installHooks() {
    installNumberedWheelAndPuzzleHooks();
    purgeRemovedLetterGames();

    if (typeof window.openLetter === 'function' && !window.openLetter._studioWrapped) {
      const origOpen = window.openLetter;
      const wrappedOpen = function (key) {
        const res = origOpen.apply(this, arguments);
        try {
          purgeRemovedLetterGames();
          syncLetterChrome(key);
          enhanceMotorsDOM(key);
          enhanceShapesDOM();
          // Re-render wheel as numbered wheel immediately
          if (typeof window.renderWheel === 'function') window.renderWheel();
          setTimeout(purgeRemovedLetterGames, 80);
        } catch (e) { console.warn('ui-polish openLetter:', e); }
        return res;
      };
      wrappedOpen._studioWrapped = true;
      window.openLetter = wrappedOpen;
    }

    if (typeof window._showScreen === 'function' && !window._showScreen._studioWrapped) {
      const origShow = window._showScreen;
      const wrappedShow = function (screenId) {
        const res = origShow.apply(this, arguments);
        const navPill = document.getElementById('nav-letter-pill');
        if (navPill && screenId !== 'letter-screen') {
          navPill.hidden = true;
        }
        if (screenId === 'home-screen') {
          syncMasteryCounter();
          enhanceAlphabetGrid();
        }
        return res;
      };
      wrappedShow._studioWrapped = true;
      window._showScreen = wrappedShow;
    }

    if (typeof window.goNextLetter === 'function' && !window.goNextLetter._studioWrapped) {
      const origNext = window.goNextLetter;
      const wrappedNext = function () {
        const letters = getLettersList();
        const cur = getActiveLetter();
        const isFinal = letters.length > 0 &&
          letters.indexOf(cur) === letters.length - 1;
        const res = origNext.apply(this, arguments);
        if (isFinal) {
          setTimeout(showMasteryCertificate, 320);
        }
        return res;
      };
      wrappedNext._studioWrapped = true;
      window.goNextLetter = wrappedNext;
    }
  }

  function initStaggerReveals() {
    if (reducedMotion || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.1 });

    [document.querySelectorAll('.dash-card'), document.querySelectorAll('.j-node')].forEach((group) => {
      group.forEach((el, idx) => {
        el.classList.add('jamea-reveal');
        el.style.transitionDelay = Math.min(idx * 55, 260) + 'ms';
        io.observe(el);
      });
    });
  }

  function boot() {
    purgeRemovedLetterGames();
    initSpotlights();
    initStarCelebration();
    observeAlphabetGrid();
    installHooks();
    initStaggerReveals();
    setTimeout(() => {
      installHooks();
      purgeRemovedLetterGames();
      enhanceAlphabetGrid();
    }, 450);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  window.JameaLetterStudio = {
    pulseMedallion,
    stepLetter,
    showMasteryCertificate,
    refresh: enhanceAlphabetGrid,
  };
})();
