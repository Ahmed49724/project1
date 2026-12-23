/* ════════════════════════════════════════════════════════════
   bilingual-labels.js
   Game labels are written «عربي · English». The English half is wrapped in
   <span class="en-part"> so CSS can hide it on phones in the Arabic interface
   (focus-mode.css); on desktop, and in the English interface, both halves show.
   Texts set later by the games (status lines, results) are wrapped as they change.
   ════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const SEP = ' · ';
  const HAS_ARABIC = /[\u0600-\u06FF]/;
  // The English half: Latin letters, digits, spaces and plain punctuation only.
  const LATIN_ONLY = /^[A-Za-z0-9\s!?.,:;'’()&\/\-–—]+$/;
  const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'NOSCRIPT', 'OPTION', 'TITLE', 'svg']);

  function split(text) {
    const at = text.lastIndexOf(SEP);
    if (at < 0) return null;
    const ar = text.slice(0, at);
    const en = text.slice(at + SEP.length);
    if (!HAS_ARABIC.test(ar) || !/[A-Za-z]/.test(en) || !LATIN_ONLY.test(en)) return null;
    return { ar, en };
  }

  function wrapNode(node) {
    const parent = node.parentNode;
    if (!parent || SKIP.has(parent.nodeName) || parent.closest('.en-part')) return;
    const parts = split(node.nodeValue);
    if (!parts) return;
    const span = document.createElement('span');
    span.className = 'en-part';
    span.textContent = SEP + parts.en;
    node.nodeValue = parts.ar;
    parent.insertBefore(span, node.nextSibling);
    // Arabic comes first, so the line reads right-to-left even on the English (LTR) site.
    parent.classList.add('bi-label');
    // «🔥 أطول سلسلة · Best Streak: 0» — the colon lived in the English half; give the
    // Arabic half its own, shown only when the English is hidden.
    if (/:\s*$/.test(parts.en) && !/:\s*$/.test(parts.ar)) {
      const colon = document.createElement('span');
      colon.className = 'ar-only';
      colon.textContent = ': ';
      parent.insertBefore(colon, span.nextSibling);
    }
  }

  function scan(root) {
    if (!root) return;
    if (root.nodeType === 3) { wrapNode(root); return; }
    if (root.nodeType !== 1 || SKIP.has(root.nodeName)) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: n => (n.nodeValue.includes(SEP) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP),
    });
    const found = [];
    while (walker.nextNode()) found.push(walker.currentNode);
    found.forEach(wrapNode);
  }

  function start() {
    scan(document.body);
    new MutationObserver(records => {
      records.forEach(r => {
        if (r.type === 'characterData') scan(r.target);
        else r.addedNodes.forEach(scan);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
