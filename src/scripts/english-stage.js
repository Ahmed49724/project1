/* ============================================================
   ENGLISH STAGE — short vowels (CVC) for Arabic-speaking children
   ------------------------------------------------------------
   The same Jamea games (wheel, memory, speed reading, tricky cups,
   XO, word hunt, read card) run on English words through the level
   key 'english'. The extra games come from Arabic–English contrastive
   analysis: what an Arabic speaker is likely to find hard:
     • reading left to right and blending sounds   → Blend it
     • skipping vowel letters ("vowel blindness")  → Missing vowel
     • /p/ and /v/ do not exist in Arabic          → Listen & choose
     • no consonant clusters at a syllable start   → Fix the extra vowel
     • no "is/am/are" in Arabic nominal sentences,
       adjective after the noun («قطة كبيرة»)       → Build the sentence
   Child voice: nothing is recorded here. Words are spoken from
   pre-made clips (public/audio/en) or the browser's voice.
   ============================================================ */
(function () {
  'use strict';

  // vowel → key word, Arabic bridge, decodable words [word, picture], word family, story
  const VOWELS = {
    a: { key: 'apple', pic: '🍎', bridge: 'قريب من الفتحة، بس افتح بقك أوسع شوية: cat «كات».',
         words: [['cat','🐱'],['hat','🎩'],['bat','🦇'],['map','🗺️'],['van','🚐'],['cap','🧢'],['pan','🍳'],['bag','👜'],['jam','🍯'],['rat','🐀']],
         story: 'Sam the cat sat on a mat. A fat rat ran past Sam. Sam ran and the rat hid in a bag.' },
    e: { key: 'egg', pic: '🥚', bridge: 'مش موجود عندنا بالظبط: بين الفتحة والكسرة، زي «إ» في «إيه».',
         words: [['bed','🛏️'],['hen','🐔'],['pen','🖊️'],['net','🥅'],['ten','🔟'],['web','🕸️'],['leg','🦵'],['red','🔴'],['jet','✈️'],['wet','💧']],
         story: 'Ben has a red pen. Ten hens get wet. Ben fed ten hens and went to bed.' },
    i: { key: 'insect', pic: '🐜', bridge: 'زي الكسرة القصيرة، مش «إي» الطويلة: ship مش sheep.',
         words: [['pig','🐷'],['pin','📌'],['bin','🗑️'],['six','6️⃣'],['lip','👄'],['kid','🧒'],['zip','🤐'],['wig','💇'],['fin','🦈'],['hit','🥊']],
         story: 'Tim is a big pig. Tim did a jig in the mud. Tim hid in a pit with his kid.' },
    o: { key: 'octopus', pic: '🐙', bridge: 'مش موجود عندنا: بق مدوّر ومفتوح، قريب من «أو» القصيرة.',
         words: [['dog','🐶'],['pot','🍲'],['box','📦'],['fox','🦊'],['hot','🔥'],['top','🔝'],['mop','🧹'],['rod','🎣'],['cot','🛏️'],['hop','🐇']],
         story: 'Tom the dog got a box. A fox hops on top. Tom and the fox jog on a log.' },
    u: { key: 'umbrella', pic: '☂️', bridge: 'مش الضمة! أقرب لفتحة قصيرة من ورا الحلق: cup «كَب».',
         words: [['cup','☕'],['sun','☀️'],['bus','🚌'],['bug','🐛'],['nut','🥜'],['mug','🍺'],['hut','🏠'],['run','🏃'],['gum','🍬'],['tub','🛁']],
         story: 'Gus the pup has a red bus. A bug sat in the sun. Gus and the bug run up the hut.' },
  };
  const PAIRS = [['pin','bin'],['pig','big'],['pat','bat'],['cap','cab'],['pet','bet'],['fan','van'],['fine','vine'],['fast','vast'],['ship','sheep'],['bed','bad'],['cup','cop'],['hat','hut']];
  // [word, picture, tiles with the extra vowel an Arabic speaker adds, index of that vowel]
  const CLUSTERS = [['stop','🛑',['i','s','t','o','p'],0],['snap','🫰',['i','s','n','a','p'],0],['spin','🌀',['i','s','p','i','n'],0],['swim','🏊',['i','s','w','i','m'],0],
    ['frog','🐸',['f','i','r','o','g'],1],['flag','🚩',['f','i','l','a','g'],1],['plan','📝',['p','i','l','a','n'],1],['crab','🦀',['c','i','r','a','b'],1],['drum','🥁',['d','i','r','u','m'],1]];
  const SENTENCES = [
    { ar: 'القطة كبيرة.', en: ['The cat', 'big.'], ans: 'is', opts: ['is', 'am', 'are'] },
    { ar: 'أنا عندي ست سنين.', en: ['I', 'six.'], ans: 'am', opts: ['is', 'am', 'are'] },
    { ar: 'الكلاب في الشمس.', en: ['The dogs', 'in the sun.'], ans: 'are', opts: ['is', 'am', 'are'] },
    { ar: 'الشنطة حمرا.', en: ['The bag', 'red.'], ans: 'is', opts: ['is', 'am', 'are'] },
    { ar: 'قطة كبيرة', en: ['a', 'cat'], ans: 'big', opts: ['big', 'cat', 'a'], note: 'الصفة قبل الاسم' },
    { ar: 'شنطة حمرا', en: ['a', 'bag'], ans: 'red', opts: ['bag', 'red', 'a'], note: 'الصفة قبل الاسم' },
  ];
  const DIGRAPHS = ['sh', 'ch', 'th', 'ck', 'll', 'ss', 'ff', 'ng'];

  const $ = id => document.getElementById(id);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let vowel = 'a';

  // Phonics pieces: c·a·t, sh·o·p — used by the read card's puzzle too.
  function enPieces(word) {
    const w = String(word || '').toLowerCase(), out = [];
    for (let i = 0; i < w.length;) {
      const two = w.slice(i, i + 2);
      if (DIGRAPHS.includes(two)) { out.push(two); i += 2; } else { out.push(w[i]); i += 1; }
    }
    return out.filter(p => /[a-z]/.test(p));
  }
  window.jameaEnPieces = enPieces;

  // A young, lively recorded voice when there is a clip; the browser's voice otherwise.
  const slug = t => String(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  let clip = null;
  function speakEn(text) {
    if (!text) return;
    try { speechSynthesis.cancel(); } catch (e) {}
    if (clip) clip.pause();
    const name = slug(text) + '.wav';
    clip = new Audio('/audio/en/' + name);
    clip.play().catch(() => {
      clip = new Audio('/public/audio/en/' + name);
      clip.play().catch(() => browserVoice(text));
    });
  }
  function browserVoice(text) {
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US'; u.rate = 0.9; u.pitch = 1.25;
      const vs = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang));
      u.voice = vs.find(v => /natural|neural|jenny|aria|ana|samantha|google us/i.test(v.name)) || vs[0] || null;
      speechSynthesis.speak(u);
    } catch (e) {}
  }
  window.speakEn = speakEn;

  function read(word, extra) {
    return typeof _readGate === 'function' ? _readGate(word, undefined, extra) : Promise.resolve(true);
  }
  function stars(n) { try { addStars(n); } catch (e) {} }

  /* ---------- open the stage ---------- */
  function openEnglishStage() {
    const dash = $('dashboard-screen');
    if (dash) dash.style.display = 'none';
    if (typeof _navShowBack === 'function') _navShowBack(true);
    openEnglishLevel(vowel);
  }

  function openEnglishLevel(v) {
    vowel = VOWELS[v] ? v : 'a';
    const d = VOWELS[vowel];
    window.activeAdvancedLevel = 'english';
    const words = d.words.map(w => w[0]);
    if (!ADVANCED_LEVELS_DB.english) ADVANCED_LEVELS_DB.english = { words: [], splitWords: [], xoWords: [] };
    setAdvancedLevelWords('english', words);

    $('english-vowel-selector').innerHTML = Object.keys(VOWELS).map(k =>
      `<button type="button" class="madd-letter-pill en-font ${k === vowel ? 'active' : ''}" aria-pressed="${k === vowel}" onclick="openEnglishLevel('${k}')">${k}</button>`).join('');
    $('english-title-text').textContent = `Short ${vowel} — الحرف المتحرك القصير ${vowel}`;
    $('ui-hero-english').textContent = vowel;
    $('english-key-word').textContent = `${vowel} · ${d.key} ${d.pic}`;
    $('english-bridge').textContent = d.bridge;

    renderBlend(words);
    renderMissing(d.words);
    englishXO.init(words.slice(0, 9));
    renderNumberedText(d.story, vowel, 'ui-english-story-text', 'english_story');
    try { renderWheel(null, 'english'); } catch (e) { console.warn('wheel(english):', e); }
    try { initMemoryGame(null, 'english'); } catch (e) { console.warn('memory(english):', e); }
    try { speedReadRestart('english'); } catch (e) { console.warn('speed(english):', e); }
    try { trickyCupsRestart('english'); } catch (e) { console.warn('cups(english):', e); }
    newPair(true); newCluster(); newSentence();
    _showScreen('english-screen');
  }

  /* ---------- 1. Blend it: phonics pieces, left to right ---------- */
  function renderBlend(words) {
    $('ui-english-blend').innerHTML = words.slice(0, 8).map((w, i) => {
      const cells = enPieces(w).map((p, j) => `<div class="split-cell ${['s-red', 's-blue', 's-dark'][j % 3]}">${p}</div>`).join('');
      return `<button type="button" class="split-box en-blend" data-word="${esc(w)}" aria-label="${esc(w)}"><span class="en-blend-num">${i + 1}</span>${cells}</button>`;
    }).join('');
  }
  document.addEventListener('click', e => {
    const box = e.target.closest('#ui-english-blend .en-blend');
    if (!box || box.classList.contains('done')) return;
    const w = box.dataset.word;
    read(w, { pieces: enPieces(w) }).then(ok => {
      if (ok !== true) return;
      box.classList.add('done'); speakEn(w); stars(1);
      if (!document.querySelector('#ui-english-blend .en-blend:not(.done)')) setTimeout(() => sectionComplete('Blend it'), 400);
    });
  });

  /* ---------- 2. Missing vowel ---------- */
  function renderMissing(list) {
    const cards = shuffle(list).slice(0, 4);
    $('english-missing-found').textContent = '0';
    $('english-missing-total').textContent = cards.length;
    $('ui-english-missing-grid').innerHTML = cards.map(([w, p], i) => {
      const vi = [...w].findIndex(c => 'aeiou'.includes(c));
      const shown = [...w].map((c, j) => j === vi ? '<span class="missing-gap"></span>' : c).join('');
      return `<div class="missing-card en-missing" id="english-mcard-${i}" data-word="${esc(w)}" data-vowel="${w[vi]}">
        <div class="en-missing-pic" aria-hidden="true">${p}</div>
        <div class="missing-word en-font" dir="ltr">${shown}</div>
        <div class="missing-opts">${'aeiou'.split('').map(o => `<button type="button" class="missing-opt en-font" data-o="${o}">${o}</button>`).join('')}</div>
      </div>`;
    }).join('');
  }
  document.addEventListener('click', e => {
    const btn = e.target.closest('.en-missing .missing-opt');
    if (!btn) return;
    const card = btn.closest('.en-missing');
    if (card.classList.contains('solved')) return;
    if (btn.dataset.o === card.dataset.vowel) {
      card.classList.add('solved');
      const gap = card.querySelector('.missing-gap');
      if (gap) gap.outerHTML = `<span class="missing-solved">${btn.dataset.o}</span>`;
      const found = +$('english-missing-found').textContent + 1;
      $('english-missing-found').textContent = found;
      if (found >= +$('english-missing-total').textContent) setTimeout(() => sectionComplete('Missing Vowel'), 400);
      _readGateLater(card.dataset.word, 700);
    } else {
      btn.classList.add('shake'); speakEn(card.dataset.word);
      try { playTone(200, 'sawtooth', 0.2, 0.1); } catch (err) {}
      setTimeout(() => btn.classList.remove('shake'), 400);
    }
  });

  /* ---------- 3. XO on English words ---------- */
  const englishXO = createXOEngine('english-xoBoard', 'english-winLine');
  window.initEnglishXO = () => englishXO.init(VOWELS[vowel].words.map(w => w[0]).slice(0, 9));

  /* ---------- 4. Listen & choose: p/b, f/v, vowels ---------- */
  let pairNow = null, pairAns = '', pairScore = 0;
  function newPair(reset) {
    if (reset) { pairScore = 0; $('english-listen-score').textContent = '0'; }
    pairNow = shuffle(pick(PAIRS)); pairAns = pick(pairNow);
    $('english-listen-pair').innerHTML = pairNow.map(w => `<button type="button" class="en-pair-btn en-font" data-w="${esc(w)}">${esc(w)}</button>`).join('');
    $('english-listen-msg').textContent = 'اضغط 🔊 واسمع، أو المعلم يقول الكلمة بصوته · Listen';
  }
  window.englishListenPlay = () => speakEn(pairAns);
  document.addEventListener('click', e => {
    const b = e.target.closest('#english-listen-pair .en-pair-btn');
    if (!b || !pairAns) return;
    if (b.dataset.w === pairAns) {
      b.classList.add('right'); pairAns = '';
      pairScore++; $('english-listen-score').textContent = String(pairScore);
      $('english-listen-msg').textContent = 'ودن ذهب! 👂 · Great listening!';
      stars(1); setTimeout(() => newPair(false), 1300);
    } else {
      b.classList.add('wrong');
      $('english-listen-msg').textContent = 'اسمع تاني 🔊 · Listen again';
      try { playTone(200, 'sawtooth', 0.2, 0.1); } catch (err) {}
    }
  });

  /* ---------- 5. Fix the extra vowel (consonant clusters) ---------- */
  let cl = null;
  function newCluster() {
    cl = pick(CLUSTERS.filter(c => c !== cl));
    $('english-cluster-pic').textContent = cl[1];
    $('english-cluster-msg').textContent = 'في صوت زيادة احنا بنزوّده بالعربي، دوس عليه · Tap the extra sound';
    $('english-cluster-tiles').innerHTML = cl[2].map((c, i) =>
      `<button type="button" class="en-tile en-font${'aeiou'.includes(c) ? ' is-vowel' : ''}" data-i="${i}">${c}</button>`).join('');
  }
  document.addEventListener('click', e => {
    const t = e.target.closest('#english-cluster-tiles .en-tile');
    if (!t || !cl) return;
    if (+t.dataset.i === cl[3]) {
      t.classList.add('gone');
      const c = cl; cl = null;
      $('english-cluster-msg').textContent = `كده صح: ${c[0]}`;
      read(c[0], { pieces: enPieces(c[0]) }).then(ok => {
        if (ok === true) { speakEn(c[0]); stars(1); }
        cl = c; setTimeout(newCluster, 500);
      });
    } else {
      t.classList.add('shake'); setTimeout(() => t.classList.remove('shake'), 400);
      $('english-cluster-msg').textContent = 'ده من الكلمة. دوّر على الصوت اللي احنا زوّدناه';
    }
  });
  window.englishClusterNext = newCluster;

  /* ---------- 6. Build the sentence ---------- */
  let sNow = null;
  function newSentence() {
    sNow = pick(SENTENCES.filter(s => s !== sNow));
    $('english-sentence-ar').textContent = sNow.ar + (sNow.note ? ' · ' + sNow.note : '');
    $('english-sentence-en').innerHTML = `${esc(sNow.en[0])} <span class="en-blank">&nbsp;</span> ${esc(sNow.en[1])}`;
    $('english-sentence-opts').innerHTML = shuffle(sNow.opts).map(o => `<button type="button" class="en-chip en-font" data-o="${o}">${o}</button>`).join('');
    $('english-sentence-msg').textContent = '';
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('#english-sentence-opts .en-chip');
    if (!b || !sNow) return;
    if (b.dataset.o === sNow.ans) {
      $('english-sentence-en').querySelector('.en-blank').textContent = sNow.ans;
      $('english-sentence-msg').textContent = 'جملة كاملة! · Well done!';
      const full = `${sNow.en[0]} ${sNow.ans} ${sNow.en[1]}`;
      speakEn(full); stars(1); setTimeout(newSentence, 2200);
    } else {
      b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 400);
      $('english-sentence-msg').textContent = sNow.note ? 'فكّر: في الإنجليزي الصفة بتيجي قبل الاسم' : 'فكّر: مين؟ واحد ولا كتير؟ ولا «أنا»؟';
    }
  });
  window.englishSentenceNext = newSentence;

  window.openEnglishStage = openEnglishStage;
  window.openEnglishLevel = openEnglishLevel;
  window.englishSpeakKey = () => speakEn(VOWELS[vowel].key);
})();
