/* ============================================================
   ENGLISH TRACK — letter sounds in 7 groups (synthetic phonics)
   ------------------------------------------------------------
   Groups follow the Jolly Phonics order the teachers use in class:
   s a t i p n → c k e h r m d → … Each group page uses only the
   sounds learned so far, so every word is decodable.
   The same Jamea games (wheel, memory, speed reading, tricky cups,
   XO, word hunt, read card) run on the group's words through the
   level key 'english'. The extra games come from Arabic–English
   contrastive analysis, and each appears when its sounds arrive:
     • reading left to right and blending sounds   → Blend it
     • vowels are letters, not marks                → Missing sound
     • /p/ and /v/ do not exist in Arabic          → Listen & choose
     • no consonant clusters at a syllable start   → Fix the extra vowel
     • no "is/am/are" in Arabic nominal sentences,
       adjective after the noun («قطة كبيرة»)       → Build the sentence
   Child voice: nothing is recorded here. Words are spoken from
   pre-made clips (public/audio/en) or the browser's voice.
   ============================================================ */
(function () {
  'use strict';

  // sound → [key word, picture, Arabic bridge (contrastive note)]
  const SOUNDS = {
    s: ['sun', '☀️', 'زي «س» بالظبط.'],
    a: ['ant', '🐜', 'قريب من الفتحة، بس افتح بقك أوسع: cat «كات».'],
    t: ['tent', '⛺', 'زي «ت» مع نفَس خفيف طالع.'],
    i: ['insect', '🐞', 'كسرة قصيرة، مش «إي» الطويلة: ship مش sheep.'],
    p: ['pig', '🐷', 'مش موجود في العربي! اقفل شفايفك وطلّع نفَس قوي: pin مش bin.'],
    n: ['nest', '🪺', 'زي «ن».'],
    c: ['cat', '🐱', 'زي «ك».'],
    k: ['kite', '🪁', 'زي «ك» برضه: c و k نفس الصوت.'],
    e: ['egg', '🥚', 'مش موجود عندنا بالظبط: بين الفتحة والكسرة، زي «إ» في «إيه».'],
    h: ['hat', '🎩', 'زي «هـ» خفيفة.'],
    r: ['rabbit', '🐰', 'مش «ر» المكررة: اللسان مايخبطش في سقف البق.'],
    m: ['mouse', '🐭', 'زي «م».'],
    d: ['dog', '🐶', 'زي «د».'],
    g: ['goat', '🐐', 'زي الجيم المصري في «جمل»، مش الجيم العربي.'],
    o: ['octopus', '🐙', 'مش موجود عندنا: بق مدوّر ومفتوح، قريب من «أو» القصيرة.'],
    u: ['umbrella', '☂️', 'مش الضمة! أقرب لفتحة قصيرة: cup «كَب».'],
    l: ['lion', '🦁', 'زي «ل».'],
    f: ['fish', '🐟', 'زي «ف».'],
    b: ['ball', '⚽', 'زي «ب». قارنه بـ p: في p بيطلع نفَس.'],
    ai: ['rain', '🌧️', 'حرفين وصوت واحد: زي «اي» في «ايه».'],
    j: ['jam', '🍯', 'زي الجيم العربي «جـ».'],
    oa: ['boat', '⛵', 'حرفين وصوت واحد: «أو» طويلة.'],
    ie: ['pie', '🥧', 'حرفين وصوت واحد: «آي».'],
    ee: ['bee', '🐝', 'حرفين وصوت واحد: «ي» طويلة: sheep مش ship.'],
    or: ['corn', '🌽', 'حرفين وصوت واحد: «أو» طويلة.'],
    z: ['zebra', '🦓', 'زي «ز».'],
    w: ['web', '🕸️', 'زي «و».'],
    ng: ['ring', '💍', 'صوت «ن» من ورا، من غير «ج» في الآخر: king مش «كينج».'],
    v: ['van', '🚐', 'مش موجود في العربي! سنانك فوق شفتك وطلّع صوت: van مش fan.'],
    oo: ['moon', '🌙', 'طويلة في moon وقصيرة في book.'],
    y: ['yo-yo', '🪀', 'زي «ي».'],
    x: ['fox', '🦊', 'صوتين مع بعض: «كس».'],
    ch: ['chick', '🐥', '«تش»: مش موجود عندنا كحرف واحد.'],
    sh: ['ship', '🚢', 'زي «ش».'],
    th: ['thumb', '👍', '«ث» في thumb، و«ذ» في this. اللسان بين السنان.'],
    qu: ['queen', '👸', 'حرفين: «كو».'],
    ou: ['cloud', '☁️', 'حرفين وصوت واحد: «آو».'],
    oi: ['coin', '🪙', 'حرفين وصوت واحد: «أوي».'],
    ue: ['blue', '🔵', 'حرفين وصوت واحد: «و» طويلة.'],
    er: ['letter', '✉️', 'صوت قصير خفيف زي آخر letter.'],
    ar: ['car', '🚗', 'حرفين وصوت واحد: «آر» طويلة.'],
  };

  // Each group: new sounds, decodable words [word, picture], a decodable story
  // that holds every sound of the group (the story hunt looks for one sound).
  const GROUPS = [
    { sounds: ['s', 'a', 't', 'i', 'p', 'n'],
      words: [['ant', '🐜'], ['pan', '🍳'], ['pin', '📌'], ['tap', '🚰'], ['tin', '🥫'], ['nap', '😴'], ['sit', '🪑'], ['sip', '🥤'], ['pat', '👋'], ['pit', '🕳️']],
      story: 'Pip sat. Pip naps in a tin pan. Nat taps a pan. Pip sips.' },
    { sounds: ['c', 'k', 'e', 'h', 'r', 'm', 'd'],
      words: [['cat', '🐱'], ['hen', '🐔'], ['red', '🔴'], ['map', '🗺️'], ['pen', '🖊️'], ['ten', '🔟'], ['net', '🥅'], ['hat', '🎩'], ['kid', '🧒'], ['ram', '🐏']],
      story: 'Ten red hens sit in a pen. Kim has a cat. It naps in a red hat. Dad pats it.' },
    { sounds: ['g', 'o', 'u', 'l', 'f', 'b'],
      words: [['dog', '🐶'], ['bug', '🐛'], ['bat', '🦇'], ['sun', '☀️'], ['cup', '☕'], ['fan', '🪭'], ['log', '🪵'], ['bus', '🚌'], ['pot', '🍲'], ['leg', '🦵']],
      story: 'Gus is a big dog. A fat bug sat on a log. Gus ran, but it hid in a cup.' },
    { sounds: ['ai', 'j', 'oa', 'ie', 'ee', 'or'],
      words: [['rain', '🌧️'], ['snail', '🐌'], ['jam', '🍯'], ['jet', '✈️'], ['boat', '⛵'], ['goat', '🐐'], ['pie', '🥧'], ['bee', '🐝'], ['tree', '🌳'], ['corn', '🌽']],
      story: 'A goat in a red coat sat on a boat. Rain fell, and it got damp. A bee had a jam pie and corn.' },
    { sounds: ['z', 'w', 'ng', 'v', 'oo'],
      words: [['zip', '🤐'], ['web', '🕸️'], ['king', '👑'], ['ring', '💍'], ['van', '🚐'], ['moon', '🌙'], ['book', '📖'], ['foot', '🦶'], ['wing', '🪽'], ['zoo', '🦒']],
      story: 'A king sang in his van. Zoom! His van went up and up, past a pink moon. Look, a wing!' },
    { sounds: ['y', 'x', 'ch', 'sh', 'th'],
      words: [['fox', '🦊'], ['box', '📦'], ['six', '6️⃣'], ['ship', '🚢'], ['fish', '🐟'], ['shop', '🏪'], ['chick', '🐥'], ['chop', '🪓'], ['bath', '🛁'], ['yes', '✅']],
      story: 'A fox in a box sat on a ship. Six fish went past. Chop, chop! Then the fox had a bath. Yes!' },
    { sounds: ['qu', 'ou', 'oi', 'ue', 'er', 'ar'],
      words: [['queen', '👸'], ['cloud', '☁️'], ['mouth', '👄'], ['coin', '🪙'], ['oil', '🛢️'], ['car', '🚗'], ['star', '⭐'], ['farm', '🚜'], ['shark', '🦈'], ['letter', '✉️']],
      story: 'The queen got in her car and went far out to a farm. Look! A coin in the soil, and a blue star in the dark.' },
  ];
  const VOWEL_SOUNDS = ['a', 'e', 'i', 'o', 'u', 'ai', 'oa', 'ie', 'ee', 'or', 'oo', 'ou', 'oi', 'ue', 'er', 'ar'];
  // Minimal pairs: each shows once both words are decodable.
  const PAIRS = [['pin', 'pan'], ['tap', 'tip'], ['sit', 'sat'], ['tin', 'tan'], ['nap', 'nip'], ['pen', 'pin'], ['pet', 'pit'], ['ten', 'tin'], ['hen', 'hat'],
    ['pin', 'bin'], ['pig', 'big'], ['pat', 'bat'], ['cap', 'cab'], ['pet', 'bet'], ['cup', 'cop'], ['hat', 'hut'], ['bed', 'bad'], ['pan', 'pun'],
    ['fan', 'van'], ['fast', 'vast'], ['ship', 'sheep'], ['fit', 'feet'], ['chip', 'ship'], ['sock', 'shock']];
  // [word, picture, tiles with the extra vowel an Arabic speaker adds, index of that vowel]
  const CLUSTERS = [['spin', '🌀', ['i', 's', 'p', 'i', 'n'], 0], ['snap', '🫰', ['i', 's', 'n', 'a', 'p'], 0], ['step', '🪜', ['i', 's', 't', 'e', 'p'], 0],
    ['drum', '🥁', ['d', 'i', 'r', 'u', 'm'], 1], ['stop', '🛑', ['i', 's', 't', 'o', 'p'], 0], ['swim', '🏊', ['i', 's', 'w', 'i', 'm'], 0],
    ['frog', '🐸', ['f', 'i', 'r', 'o', 'g'], 1], ['flag', '🚩', ['f', 'i', 'l', 'a', 'g'], 1], ['plan', '📝', ['p', 'i', 'l', 'a', 'n'], 1], ['crab', '🦀', ['c', 'i', 'r', 'a', 'b'], 1]];
  // g = first group whose sounds make the sentence readable ("the", "I" are taught as tricky words)
  const SENTENCES = [
    { g: 3, ar: 'القطة كبيرة.', en: ['The cat', 'big.'], ans: 'is', opts: ['is', 'am', 'are'] },
    { g: 6, ar: 'أنا عندي ست سنين.', en: ['I', 'six.'], ans: 'am', opts: ['is', 'am', 'are'] },
    { g: 7, ar: 'الكلاب في الشمس.', en: ['The dogs', 'in the sun.'], ans: 'are', opts: ['is', 'am', 'are'] },
    { g: 3, ar: 'الشنطة حمرا.', en: ['The bag', 'red.'], ans: 'is', opts: ['is', 'am', 'are'] },
    { g: 3, ar: 'قطة كبيرة', en: ['a', 'cat'], ans: 'big', opts: ['big', 'cat', 'a'], note: 'الصفة قبل الاسم' },
    { g: 3, ar: 'شنطة حمرا', en: ['a', 'bag'], ans: 'red', opts: ['bag', 'red', 'a'], note: 'الصفة قبل الاسم' },
    { g: 3, ar: 'حلّة سخنة', en: ['a', 'pot'], ans: 'hot', opts: ['pot', 'hot', 'a'], note: 'الصفة قبل الاسم' },
  ];
  const SENTENCE_FROM = 3;
  // Spelling pieces: two-letter sounds first, so "sh" beats "s" and "ee" beats "e".
  const DIGRAPHS = ['sh', 'ch', 'th', 'ng', 'qu', 'ck', 'll', 'ss', 'ff', 'ai', 'oa', 'ie', 'ee', 'or', 'oo', 'ou', 'oi', 'ue', 'er', 'ar'];
  // One group = 5 short stations in lesson order (new sounds → read → say → play → review).
  const STATIONS = [
    { icon: '👂', name: 'الأصوات الجديدة', secs: ['english-dna', 'english-selectors'] },
    { icon: '🧩', name: 'ركّب واقرا', secs: ['english-blend', 'english-missing'] },
    { icon: '🗣️', name: 'اسمع وانطق', secs: ['english-listen', 'english-cluster'] },
    { icon: '🎮', name: 'العب', secs: ['english-wheel', 'english-memory', 'english-cups', 'english-xo'] },
    { icon: '📖', name: 'اقرا وراجع', secs: ['english-speed', 'english-sentence', 'english-story'] },
  ];

  // The adventure: each group is an island with a guide; each station is a scene on it.
  const ISLANDS = [
    { name: 'Ant Island', ar: 'جزيرة النملة', guide: 'Pip', guideAr: 'بيب النملة' },
    { name: 'Cat Island', ar: 'جزيرة القطة', guide: 'Kit', guideAr: 'كيت القطة' },
    { name: 'Dog Island', ar: 'جزيرة الكلب', guide: 'Gus', guideAr: 'جاس الكلب' },
    { name: 'Rain Island', ar: 'جزيرة المطر', guide: 'Joan', guideAr: 'جوان العنزة' },
    { name: 'Moon Island', ar: 'جزيرة القمر', guide: 'King Zed', guideAr: 'الملك زِد' },
    { name: 'Fox Harbor', ar: 'ميناء الثعلب', guide: 'Max', guideAr: 'ماكس الثعلب' },
    { name: "Queen's Castle", ar: 'قلعة الملكة', guide: 'the Queen', guideAr: 'الملكة' },
  ];
  // One scene per station, with what the guide says there.
  const SCENES = [
    { img: 'scene-guide.jpg', ar: g => `أهلاً! أنا ${g.guideAr} 👋 دي ${g.ar}. تعالى نسمع أصواتها الجديدة.`, en: g => `Hi! I'm ${g.guide}. Let's hear the new sounds!` },
    { img: 'scene-bridge.jpg', ar: () => 'الكوبري ناقص ألواح! كل كلمة تركّبها وتقراها بتصلّح حتة منه.', en: () => 'Read the words to fix the bridge!' },
    { img: 'scene-cave.jpg', ar: () => 'ده كهف الصدى 🔊 اسمع كويس، وقول زيي بالظبط.', en: () => 'Listen well, then say it back.' },
    { img: 'scene-festival.jpg', ar: () => 'النهارده مهرجان الجزيرة 🎉 العب واجمع نجوم!', en: () => 'Play the games and win stars!' },
    { img: 'scene-scroll.jpg', ar: () => 'آخر محطة: اقرا اللفافة، وخد قطعة خريطة الكنز 🗺️', en: () => 'Read the scroll to win a map piece!' },
  ];
  // Art lives in public/adventure: Vite serves it at /adventure/, a plain file server at /public/adventure/.
  let ADV = '/adventure/';
  const artFix = `this.onerror=null;this.src=this.src.replace('/adventure/','/public/adventure/')`;
  const artImg = (name, cls, alt) => `<img class="${cls}" src="${ADV}${name}" alt="${esc(alt || '')}" loading="lazy" decoding="async" onerror="${artFix}">`;
  function setArtVars() {
    const root = document.documentElement.style;
    root.setProperty('--en-sea', `url("${ADV}sea-plain.jpg")`);
    SCENES.forEach((s, i) => root.setProperty('--en-scene-' + i, `url("${ADV}${s.img}")`));
  }
  setArtVars();
  { const probe = new Image(); probe.onerror = () => { ADV = '/public/adventure/'; setArtVars(); }; probe.src = ADV + 'sea-plain.jpg'; }

  const $ = id => document.getElementById(id);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let group = 0, sound = 's', station = 0;

  // Phonics pieces: c·a·t, sh·i·p, r·ai·n: used by the read card's puzzle too.
  function enPieces(word) {
    const w = String(word || '').toLowerCase(), out = [];
    for (let i = 0; i < w.length;) {
      const two = w.slice(i, i + 2);
      if (DIGRAPHS.includes(two)) { out.push(two); i += 2; } else { out.push(w[i]); i += 1; }
    }
    return out.filter(p => /[a-z]/.test(p));
  }
  window.jameaEnPieces = enPieces;

  // Sounds learned up to group g (0-based), plus ck and doubled letters.
  function learned(g) {
    const set = new Set(['ck', 'll', 'ss', 'ff']);
    GROUPS.slice(0, g + 1).forEach(gr => gr.sounds.forEach(s => set.add(s)));
    return set;
  }
  const decodable = (w, g) => { const k = learned(g); return enPieces(w).every(p => k.has(p)); };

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

  // A station counts as done only after the child does something in it:
  // a star from any game, a right answer, or listening to a sound.
  const tried = new Set();
  const onEnglish = () => { const s = $('english-screen'); return !!s && s.style.display !== 'none'; };
  function markTried() {
    if (!onEnglish()) return;
    const k = group + ':' + station;
    if (tried.has(k)) return;
    tried.add(k);
    renderNextBtn();
  }
  const _addStars = window.addStars;
  if (typeof _addStars === 'function') {
    window.addStars = function () { markTried(); return _addStars.apply(this, arguments); };
  }
  function canLeave() {
    const p = prog();
    return !!p.open || !!stationsDone(p, group)[station] || tried.has(group + ':' + station);
  }

  // Progress on this device, per student: { st: {group: [station done…]}, done: [groups], last, open }
  const progKey = () => 'jamea_en_progress_' + (window.studentCode || 'guest');
  function prog() { try { return JSON.parse(localStorage.getItem(progKey())) || {}; } catch (e) { return {}; } }
  function saveProg(p) { try { localStorage.setItem(progKey(), JSON.stringify(p)); } catch (e) {} }
  const stationsDone = (p, g) => (p.st && p.st[g]) || [];
  const groupDone = (p, g) => (p.done || []).includes(g);
  const unlocked = (p, g) => g === 0 || !!p.open || groupDone(p, g - 1);
  function currentGroup(p) {
    let g = p.last >= 0 && p.last < GROUPS.length ? p.last : 0;
    while (groupDone(p, g) && g < GROUPS.length - 1) g++;
    return g;
  }

  /* ---------- the English track's journey map on the dashboard ---------- */
  function renderEnglishPath() {
    const host = $('english-path-grid');
    if (!host) return;
    const p = prog(), cur = currentGroup(p);
    host.innerHTML = '<svg class="en-map-line" aria-hidden="true"></svg>' + GROUPS.map((gr, i) => {
      const done = groupDone(p, i), open = unlocked(p, i), st = stationsDone(p, i).filter(Boolean).length;
      const state = done ? 'is-done' : i === cur ? 'is-current' : open ? 'is-open' : 'is-locked';
      const isl = ISLANDS[i];
      return `<div class="en-stop ${state}" style="--x:${[0, 1, 0, -1][i % 4]}">
        <button type="button" class="en-stop-node" onclick="openEnglishGroup(${i})" aria-label="${isl.name}, group ${i + 1}: ${gr.sounds.join(' ')}${open ? '' : ' (locked)'}">
          ${artImg(`island-${i + 1}.png`, 'en-stop-island', '')}
          <span class="en-stop-num">${done ? '✓' : open ? i + 1 : '🔒'}</span>
          ${open && !done && st ? `<span class="en-stop-prog">${st}/${STATIONS.length}</span>` : ''}
          ${i === cur ? artImg('ship.png', 'en-stop-ship', '') : ''}
        </button>
        <div class="en-stop-label">
          <span class="en-stop-name">${isl.ar} <span class="en-font" dir="ltr">· ${esc(isl.name)}</span></span>
          <span class="en-stop-sounds en-font" dir="ltr">${gr.sounds.join(' ')}</span>
          ${i === cur ? '<span class="en-path-here">⛵ مركبك هنا · ابدأ</span>' : ''}
        </div>
      </div>`;
    }).join('');
    const t = $('english-teacher-open');
    if (t) t.textContent = p.open ? '🔒 ارجع اقفل المجموعات (بالترتيب)' : '🔓 افتح كل المجموعات (للمعلم)';
    drawMapLine();
  }
  // The road between the stops: drawn once the map has a size (it may render while hidden).
  function drawMapLine() {
    const host = $('english-path-grid'), svg = host && host.querySelector('.en-map-line');
    if (!svg || !host.offsetWidth) return;
    const box = host.getBoundingClientRect();
    const pts = [...host.querySelectorAll('.en-stop-node')].map(n => {
      const r = n.getBoundingClientRect();
      return [Math.round(r.left + r.width / 2 - box.left), Math.round(r.top + r.height / 2 - box.top)];
    });
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], my = Math.round((y0 + y1) / 2);
      d += ` C${x0},${my} ${x1},${my} ${x1},${y1}`;
    }
    svg.setAttribute('viewBox', `0 0 ${Math.round(box.width)} ${Math.round(box.height)}`);
    svg.innerHTML = `<path d="${d}" class="en-map-road"/><path d="${d}" class="en-map-dash"/>`;
  }
  if (window.ResizeObserver) {
    const ro = new ResizeObserver(() => drawMapLine());
    const watch = () => { const h = $('english-path-grid'); if (h) ro.observe(h); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
  }
  window.renderEnglishPath = renderEnglishPath;
  window.englishTeacherOpen = () => { const p = prog(); p.open = !p.open; saveProg(p); renderEnglishPath(); };

  /* ---------- open a group ---------- */
  function openEnglishStage() { openEnglishGroup(currentGroup(prog())); }

  function openEnglishGroup(g) {
    g = Math.max(0, Math.min(GROUPS.length - 1, +g || 0));
    const p = prog();
    if (!unlocked(p, g)) {
      try { showToast('🔒 خلّص المجموعة اللي قبلها الأول · Finish the group before it'); } catch (e) {}
      return;
    }
    group = g; p.last = g; saveProg(p);
    const toast = $('toast');
    if (toast) toast.classList.remove('show'); // drop a stale "locked" message
    renderEnglishPath();
    const gr = GROUPS[group];
    const dash = $('dashboard-screen');
    if (dash) dash.style.display = 'none';
    if (typeof _navShowBack === 'function') _navShowBack(true);

    window.activeAdvancedLevel = 'english';
    const words = gr.words.map(w => w[0]);
    if (!ADVANCED_LEVELS_DB.english) ADVANCED_LEVELS_DB.english = { words: [], splitWords: [], xoWords: [] };
    setAdvancedLevelWords('english', words);

    $('english-nav-label').textContent = `English · Group ${group + 1} of ${GROUPS.length}: ${gr.sounds.join(' ')}`;
    $('english-title-text').textContent = `${ISLANDS[group].ar} · ${ISLANDS[group].name}`;
    $('english-group-prev').disabled = group === 0;
    $('english-group-next').disabled = group === GROUPS.length - 1 || !unlocked(p, group + 1);
    $('english-group-count').textContent = `${group + 1} / ${GROUPS.length}`;

    renderBlend(words);
    renderMissing(gr.words);
    englishXO.init(words.slice(0, 9));
    try { renderWheel(null, 'english'); } catch (e) { console.warn('wheel(english):', e); }
    try { initMemoryGame(null, 'english'); } catch (e) { console.warn('memory(english):', e); }
    try { speedReadRestart('english'); } catch (e) { console.warn('speed(english):', e); }
    try { trickyCupsRestart('english'); } catch (e) { console.warn('cups(english):', e); }
    newPair(true); newCluster();
    if (group + 1 >= SENTENCE_FROM) newSentence();
    pickSound(gr.sounds[0], true);
    _showScreen('english-screen');
    const d = stationsDone(p, group), first = STATIONS.findIndex((s, j) => !d[j]);
    showStation(first < 0 ? 0 : first);
  }

  /* ---------- stations: show one stop at a time ---------- */
  function showStation(i, scroll) {
    station = Math.max(0, Math.min(STATIONS.length - 1, +i || 0));
    const sentenceOn = group + 1 >= SENTENCE_FROM;
    const done = stationsDone(prog(), group);
    document.querySelectorAll('#english-screen [data-section]').forEach(sec => {
      const name = sec.dataset.section;
      const on = STATIONS[station].secs.includes(name) && (name !== 'english-sentence' || sentenceOn);
      sec.classList.toggle('en-off', !on);
    });
    let n = 0;
    document.querySelectorAll('#english-screen [data-section]:not(.en-off) .section-badge').forEach(b => { b.textContent = String(++n); });
    $('english-stations').innerHTML = STATIONS.map((s, j) =>
      `<button type="button" class="en-station${j === station ? ' is-on' : ''}${done[j] ? ' is-done' : ''}" onclick="englishStation(${j})" aria-current="${j === station ? 'step' : 'false'}">
        <span class="en-station-dot" aria-hidden="true">${done[j] && j !== station ? '✓' : s.icon}</span><span class="en-station-name">${s.name}</span>
      </button>`).join('');
    renderScene();
    renderNextBtn();
    if (scroll) window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  // The station's scene: the island's guide, the place, and what to do here.
  function renderScene() {
    const host = $('english-scene');
    if (!host) return;
    const isl = ISLANDS[group], sc = SCENES[station];
    host.style.setProperty('--scene', `var(--en-scene-${station})`);
    host.innerHTML = `
      ${artImg(`guide-${group + 1}.png`, 'en-scene-guide', isl.guideAr)}
      <div class="en-scene-bubble">
        <span class="en-scene-place">${isl.ar} · <span class="en-font" dir="ltr">${esc(isl.name)}</span></span>
        <p class="en-scene-say">${sc.ar(isl)}</p>
        <button type="button" class="en-scene-en en-font" dir="ltr" onclick="speakEn(this.textContent)">${esc(sc.en(isl))}</button>
      </div>`;
  }
  function renderNextBtn() {
    const btn = $('english-station-next');
    if (!btn) return;
    const ready = canLeave();
    const last = station === STATIONS.length - 1;
    const nx = STATIONS[station + 1];
    btn.classList.toggle('is-waiting', !ready);
    btn.setAttribute('aria-disabled', String(!ready));
    btn.innerHTML = !ready
      ? '<span>جرّب نشاط واحد الأول 👆</span><small>Try one activity first</small>'
      : last
        ? '<span>خلّصت المجموعة 🎉</span><small>Finish the group</small>'
        : `<span>المحطة الجاية: ${nx.icon} ${nx.name}</span><small>Next station · ${station + 2} / ${STATIONS.length}</small>`;
  }
  function stationNext() {
    if (!canLeave()) {
      try { showToast('👆 جرّب نشاط واحد في المحطة دي الأول · Try one activity first'); } catch (e) {}
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const p = prog();
    p.st = p.st || {};
    const d = p.st[group] = stationsDone(p, group).slice();
    const firstTime = !d[station];
    d[station] = true;
    if (station < STATIONS.length - 1) { saveProg(p); if (firstTime) stars(2); showStation(station + 1, true); return; }
    p.done = [...new Set([...(p.done || []), group])];
    saveProg(p);
    sectionComplete(`Group ${group + 1}`);
    setTimeout(englishToMap, 1600);
  }
  function englishToMap() {
    backToDashboard();
    setDashTrack('en');
  }
  window.englishStation = i => showStation(i, true);
  window.englishStationNext = stationNext;
  window.englishToMap = englishToMap;

  // Choose one sound of the group: hero, key word, bridge, and the story hunt.
  function pickSound(s, quiet) {
    const gr = GROUPS[group];
    sound = gr.sounds.includes(s) ? s : gr.sounds[0];
    const [key, pic, bridge] = SOUNDS[sound];
    $('english-sound-selector').innerHTML = gr.sounds.map(k =>
      `<button type="button" class="madd-letter-pill en-font ${k === sound ? 'active' : ''}" aria-pressed="${k === sound}" onclick="englishPickSound('${k}')">${k}</button>`).join('');
    $('ui-hero-english').textContent = sound;
    $('english-key-word').textContent = `${sound} · ${key} ${pic}`;
    $('english-bridge').textContent = bridge;
    // single letters match both cases (P in "Pip"); pairs match as written or capitalised
    const rx = sound.length === 1 ? `[${sound}${sound.toUpperCase()}]` : `(?:${sound}|${sound[0].toUpperCase()}${sound.slice(1)})`;
    renderNumberedText(gr.story, rx, 'ui-english-story-text', 'english_story');
    $('english-story-sound').textContent = sound;
    if (!quiet) { speakEn(key); markTried(); }
  }
  window.englishPickSound = s => pickSound(s, false);
  window.englishGroupStep = d => openEnglishGroup(group + d);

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

  /* ---------- 2. Missing sound: the vowel piece is gone ---------- */
  function renderMissing(list) {
    const known = [...learned(group)].filter(s => VOWEL_SOUNDS.includes(s));
    const mine = GROUPS[group].sounds;
    const cards = shuffle(list).slice(0, 4);
    $('english-missing-found').textContent = '0';
    $('english-missing-total').textContent = cards.length;
    $('ui-english-missing-grid').innerHTML = cards.map(([w, p], i) => {
      const pieces = enPieces(w);
      const vowels = pieces.map((x, j) => [x, j]).filter(([x]) => VOWEL_SOUNDS.includes(x));
      const [ans, vi] = vowels.find(([x]) => mine.includes(x)) || vowels[0];
      const shown = pieces.map((c, j) => j === vi ? '<span class="missing-gap"></span>' : c).join('');
      const opts = shuffle([ans, ...shuffle(known.filter(x => x !== ans)).slice(0, 3)]);
      return `<div class="missing-card en-missing" id="english-mcard-${i}" data-word="${esc(w)}" data-vowel="${ans}">
        <div class="en-missing-pic" aria-hidden="true">${p}</div>
        <div class="missing-word en-font" dir="ltr">${shown}</div>
        <div class="missing-opts">${opts.map(o => `<button type="button" class="missing-opt en-font" data-o="${o}">${o}</button>`).join('')}</div>
      </div>`;
    }).join('');
  }
  document.addEventListener('click', e => {
    const btn = e.target.closest('.en-missing .missing-opt');
    if (!btn) return;
    const card = btn.closest('.en-missing');
    if (card.classList.contains('solved')) return;
    if (btn.dataset.o === card.dataset.vowel) {
      card.classList.add('solved'); markTried();
      const gap = card.querySelector('.missing-gap');
      if (gap) gap.outerHTML = `<span class="missing-solved">${btn.dataset.o}</span>`;
      const found = +$('english-missing-found').textContent + 1;
      $('english-missing-found').textContent = found;
      if (found >= +$('english-missing-total').textContent) setTimeout(() => sectionComplete('Missing Sound'), 400);
      _readGateLater(card.dataset.word, 700);
    } else {
      btn.classList.add('shake'); speakEn(card.dataset.word);
      try { playTone(200, 'sawtooth', 0.2, 0.1); } catch (err) {}
      setTimeout(() => btn.classList.remove('shake'), 400);
    }
  });

  /* ---------- 3. XO on the group's words ---------- */
  const englishXO = createXOEngine('english-xoBoard', 'english-winLine');
  window.initEnglishXO = () => englishXO.init(GROUPS[group].words.map(w => w[0]).slice(0, 9));

  /* ---------- 4. Listen & choose: e/i, p/b, f/v, i/ee ---------- */
  let pairNow = null, pairAns = '', pairScore = 0;
  function pairsNow() {
    const ok = PAIRS.filter(p => p.every(w => decodable(w, group)));
    // pairs that use a sound of this group come first
    const mine = ok.filter(p => p.some(w => enPieces(w).some(x => GROUPS[group].sounds.includes(x))));
    return mine.length && Math.random() < 0.6 ? mine : ok;
  }
  function newPair(reset) {
    if (reset) { pairScore = 0; $('english-listen-score').textContent = '0'; }
    const list = pairsNow();
    pairNow = shuffle(pick(list.filter(p => p !== pairNow)) || list[0]); pairAns = pick(pairNow);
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
    const list = CLUSTERS.filter(c => decodable(c[0], group));
    cl = pick(list.filter(c => c !== cl)) || list[0];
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

  /* ---------- 6. Build the sentence (from group 3) ---------- */
  let sNow = null;
  function newSentence() {
    const list = SENTENCES.filter(s => s.g <= group + 1);
    sNow = pick(list.filter(s => s !== sNow)) || list[0];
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
  window.openEnglishGroup = openEnglishGroup;
  window.englishSpeakKey = () => { speakEn(SOUNDS[sound][0]); markTried(); };

  /* ---------- two tracks on the dashboard ---------- */
  // choose | en | ar: the chooser shows after every sign-in; "back" keeps the track.
  function setDashTrack(t) {
    const dash = $('dashboard-screen');
    if (!dash) return;
    dash.dataset.track = ['choose', 'en', 'ar'].includes(t) ? t : 'choose';
    window.scrollTo(0, 0);
    if (dash.dataset.track === 'en') {
      renderEnglishPath();
      // bring "you are here" into view on a long map
      setTimeout(() => {
        const here = document.querySelector('.en-stop.is-current');
        if (here && here.getBoundingClientRect().bottom > innerHeight) here.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }, 120);
    }
  }
  window.setDashTrack = setDashTrack;
})();
