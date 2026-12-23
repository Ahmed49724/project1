/* ============================================================
   ENGLISH LEVELS — the English track in stages, like the Arabic one
   ------------------------------------------------------------
     1 en-sounds  the sounds only
     2 en-blend   blending with a e i o u: a unit for each vowel, then three that mix them
     3 en-magic   what a magic e does to the vowel: cap → cape
     4 en-teams   two letters, one long vowel: ai ay · ee ea · ie igh · oa ow · ue ew oo
   (level 5 is the islands of english-stage.js: reading and games)
   Each level is a learn-core.js track, so mastery, review and saving work as in Math.
   A letter's own sound is never read by the computer's voice (it says its name instead):
   the child always hears a whole word that holds the sound.
   ============================================================ */
(function () {
  'use strict';
  var L = window.JameaLearn, t = L.t, pick = L.pick, shuffle = L.shuffle;
  var SOUNDS = window.jameaEnSounds;
  var VOWELS = ['a', 'e', 'i', 'o', 'u'];

  /* ---------- content ---------- */
  // The word pictures. A word without a picture is only read, never asked by picture.
  var PIC = {
    cat: '🐱', bat: '🦇', hat: '🎩', rat: '🐀', map: '🗺️', bag: '👜', van: '🚐', pan: '🍳', cap: '🧢', man: '👨', ram: '🐏', nap: '😴', tap: '🚰', can: '🥫', sad: '😢', cab: '🚕',
    bed: '🛏️', hen: '🐔', pen: '🖊️', net: '🥅', ten: '🔟', web: '🕸️', red: '🔴', leg: '🦵', jet: '✈️', wet: '💦', gem: '💎',
    pin: '📌', pig: '🐷', kid: '🧒', six: '6️⃣', zip: '🤐', lip: '👄', bin: '🗑️', sit: '🪑', win: '🏆', sip: '🥤', dig: '⛏️', kit: '🧰',
    dog: '🐶', fox: '🦊', box: '📦', pot: '🍲', hot: '🥵', ox: '🐂', mop: '🧹', job: '💼', rod: '🎣', dot: '⚫',
    sun: '☀️', bus: '🚌', cup: '☕', bug: '🐛', nut: '🥜', run: '🏃', hug: '🤗', tub: '🛁', bun: '🥯', cut: '✂️', cub: '🐻',
    cake: '🍰', snake: '🐍', plane: '✈️', grapes: '🍇', game: '🎮', whale: '🐋', tape: '📼', cape: '🦸', wave: '🌊', cane: '🦯',
    kite: '🪁', bike: '🚲', five: '5️⃣', nine: '9️⃣', pine: '🌲', smile: '😀', time: '⏰', fire: '🔥',
    rose: '🌹', bone: '🦴', nose: '👃', phone: '📱', cone: '🍦', globe: '🌍', home: '🏠', note: '🎵', code: '💻',
    cube: '🧊', tube: '🧪', tune: '🎶', dune: '🏜️', huge: '🐘', cute: '🐼',
    athlete: '🏅', compete: '🏆', delete: '🗑️', scene: '🎬',
    rain: '🌧️', snail: '🐌', train: '🚆', nail: '💅', paint: '🎨', day: '🌞', play: '🎮', pay: '💳', crayon: '🖍️', say: '💬',
    bee: '🐝', tree: '🌳', green: '🟢', feet: '👣', sheep: '🐑', sleep: '😴', queen: '👸', teeth: '🦷',
    tea: '🍵', sea: '🌊', leaf: '🍃', peach: '🍑', meat: '🥩', eat: '🍽️', beach: '🏖️',
    pie: '🥧', tie: '👔', night: '🌃', light: '💡', right: '👉', high: '⛰️', fight: '🥊',
    boat: '⛵', goat: '🐐', coat: '🧥', soap: '🧼', road: '🛣️', toast: '🍞', snow: '❄️', yellow: '🟡', rainbow: '🌈', grow: '🌱', slow: '🐢',
    blue: '🔵', clue: '🔍', 'new': '🆕', stew: '🍲', screw: '🔩', moon: '🌙', spoon: '🥄', zoo: '🦓', boot: '👢', tooth: '🦷'
  };
  // Level 1 only: three pictures for each sound. x and ng are heard at the end of the word.
  var FIRST = {
    s: [['sun', '☀️'], ['sock', '🧦'], ['snake', '🐍']], a: [['ant', '🐜'], ['apple', '🍎'], ['axe', '🪓']], t: [['tent', '⛺'], ['tiger', '🐯'], ['tooth', '🦷']],
    i: [['insect', '🐞'], ['ink', '🖋️'], ['ill', '🤒']], p: [['penguin', '🐧'], ['pig', '🐷'], ['pizza', '🍕']], n: [['nose', '👃'], ['net', '🥅'], ['nut', '🥜']],
    c: [['cat', '🐱'], ['car', '🚗'], ['cow', '🐮']], k: [['key', '🔑'], ['kite', '🪁'], ['king', '👑']], e: [['egg', '🥚'], ['elephant', '🐘'], ['envelope', '✉️']],
    h: [['hat', '🎩'], ['hand', '✋'], ['horse', '🐴']], r: [['rabbit', '🐰'], ['rocket', '🚀'], ['robot', '🤖']], m: [['moon', '🌙'], ['mouse', '🐭'], ['milk', '🥛']],
    d: [['dog', '🐶'], ['duck', '🦆'], ['door', '🚪']], g: [['goat', '🐐'], ['grapes', '🍇'], ['guitar', '🎸']], o: [['octopus', '🐙'], ['orange', '🍊'], ['ox', '🐂']],
    u: [['umbrella', '☂️'], ['up', '⬆️'], ['unhappy', '😞']], l: [['lion', '🦁'], ['lemon', '🍋'], ['leaf', '🍃']], f: [['fish', '🐟'], ['fire', '🔥'], ['frog', '🐸']],
    b: [['ball', '⚽'], ['banana', '🍌'], ['bee', '🐝']], j: [['jeans', '👖'], ['juice', '🧃'], ['jacket', '🧥']], z: [['zebra', '🦓'], ['zero', '0️⃣'], ['zip', '🤐']],
    w: [['web', '🕸️'], ['watch', '⌚'], ['wolf', '🐺']], v: [['van', '🚐'], ['violin', '🎻'], ['volcano', '🌋']], y: [['yo-yo', '🪀'], ['yellow', '🟡'], ['yarn', '🧶']],
    x: [['fox', '🦊'], ['box', '📦'], ['six', '6️⃣']], qu: [['queen', '👸'], ['question', '❓'], ['quiet', '🤫']],
    sh: [['ship', '🚢'], ['sheep', '🐑'], ['shoe', '👟']], ch: [['chick', '🐥'], ['cheese', '🧀'], ['chair', '🪑']], th: [['thumb', '👍'], ['three', '3️⃣'], ['think', '🤔']],
    ng: [['ring', '💍'], ['king', '👑'], ['sing', '🎤']]
  };
  var ENDS = ['x', 'ng'];
  // Sounds that must not stand side by side as right and wrong: they start with the same letter or sound.
  var CLASH = [['s', 'sh'], ['c', 'k', 'ch', 'qu'], ['t', 'th'], ['x', 'ng', 'f', 'b', 's', 'r', 'k']];
  function clash(a, b) { return CLASH.some(function (c, i) { return c.indexOf(a) >= 0 && c.indexOf(b) >= 0 && (i < 3 || ENDS.indexOf(a) >= 0 || ENDS.indexOf(b) >= 0); }); }

  // Level 2: words that start with letter + vowel, words that end with vowel + letter, families, words with pictures, sentences.
  var BLEND = {
    a: { front: 'bat cat dad fan gas hat jam lap map nap pan rat sad tap van wag yam zap quack chat that', back: 'cat pan map bag jam dad cab gas wax back cash',
      fam: { at: 'cat bat hat rat mat sat', an: 'pan man van can fan ran', ap: 'map cap tap nap lap', ag: 'bag tag rag wag' },
      say: [['A cat has a hat.', '🐱🎩'], ['Dad has a map.', '👨🗺️'], ['The rat ran.', '🐀💨'], ['Sam has a bag.', '👦👜']] },
    e: { front: 'bed desk fed get hen jet kept leg men net pen red set ten vet web yes zest quest chess shell them', back: 'net pen red leg gem web bell neck dress',
      fam: { et: 'net jet pet wet vet', en: 'pen hen ten men den', ed: 'bed red fed led', eg: 'leg peg beg' },
      say: [['The hen is wet.', '🐔💦'], ['Ben has a red pen.', '👦🖊️'], ['The cat is in bed.', '🐱🛏️'], ['Ten men get in the jet.', '👨✈️']] },
    i: { front: 'big dig fish gift hit jig kid lip mix nip pig rip sit tin visit win zip quiz chin ship thin', back: 'sit pin lip pig kid six him bib kick fish ring',
      fam: { it: 'sit hit kit bit fit', 'in': 'pin bin win fin tin', ip: 'lip zip sip hip tip', ig: 'pig big dig wig fig' },
      say: [['The pig can dig.', '🐷⛏️'], ['The kid hid in a bin.', '🧒🗑️'], ['Tim has six pins.', '👦📌'], ['Sit and sip.', '🪑🥤']] },
    o: { front: 'box cot dog fox got hot job log mop not pot rod sock top chop shop', back: 'pot dog mop box job rod sock',
      fam: { ot: 'pot hot dot cot got', og: 'dog log fog jog', op: 'mop top hop pop', ob: 'job rob sob' },
      say: [['The dog is on a box.', '🐶📦'], ['The fox is hot.', '🦊🥵'], ['The ox is in the fog.', '🐂🌫️'], ['Bob has a pot.', '👦🍲']] },
    u: { front: 'bug cup duck fun gum hug jug lunch mud nut pup run sun tub yum chunk shut thump', back: 'bug cup sun nut bus tub gum mud duck',
      fam: { ug: 'bug hug mug rug jug', un: 'sun run bun fun', ut: 'nut cut hut but', ub: 'tub cub rub' },
      say: [['The bug is in the sun.', '🐛☀️'], ['Gus runs to the bus.', '🏃🚌'], ['The pup is in the tub.', '🐶🛁'], ['A nut is in the cup.', '🥜☕']] }
  };
  var MIXES = [
    { v: ['a', 'e', 'i'], ar: 'خلط a و e و i', en: 'Mix a, e and i', pairs: 'pan pen pin|cap map lip|bat net sit|bag leg pig|man ten bin',
      say: [['The pig has ten hats.', '🐷🎩'], ['The hen sits in a bag.', '🐔👜'], ['Six cats sat in a van.', '🐱🚐'], ['The rat is in the bed.', '🐀🛏️']] },
    { v: ['o', 'u'], ar: 'خلط o و u', en: 'Mix o and u', pairs: 'pot nut|dog hug|hot cut|box bus|dot cup|mop bug|rod tub',
      say: [['The dog runs to the bus.', '🐶🚌'], ['The bug got on the pot.', '🐛🍲'], ['The cup is on the box.', '☕📦'], ['The fox is in the sun.', '🦊☀️']] },
    { v: VOWELS, ar: 'الخمسة معًا', en: 'All five together', pairs: 'pan pen pin|cap cup lip|bat net nut|bag bug pig|hot hat cut|can bin bun|cab cub web',
      say: [['The cat and the dog nap.', '🐱🐶'], ['A red bug is on the van.', '🐛🚐'], ['Ten men run in the sun.', '🏃☀️'], ['The pig got wet in the tub.', '🐷🛁']] }
  ];
  // Level 3: [short word, magic word] pairs, then more words.
  var MAGIC = {
    a: { pairs: [['cap', 'cape'], ['can', 'cane'], ['tap', 'tape'], ['plan', 'plane'], ['mad', 'made'], ['man', 'mane']], words: 'cake snake plane game whale wave cape tape',
      say: [['Jane made a cake.', '👧🍰'], ['The snake is in the lake.', '🐍🏞️'], ['Dave is on a plane.', '👦✈️'], ['The whale made a wave.', '🐋🌊']] },
    i: { pairs: [['kit', 'kite'], ['pin', 'pine'], ['bit', 'bite'], ['hid', 'hide'], ['rid', 'ride'], ['fin', 'fine']], words: 'kite bike five nine pine smile time',
      say: [['Mike can ride a bike.', '👦🚲'], ['The kite is mine.', '🪁✋'], ['Five pigs smile.', '5️⃣🐷'], ['It is time to dive.', '⏰🌊']] },
    o: { pairs: [['not', 'note'], ['hop', 'hope'], ['rob', 'robe'], ['rod', 'rode'], ['cod', 'code'], ['glob', 'globe']], words: 'rose bone nose cone globe home note phone',
      say: [['The dog has a bone.', '🐶🦴'], ['Mom got a rose.', '👩🌹'], ['He broke the phone.', '📱💥'], ['The fox is at home.', '🦊🏠']] },
    u: { pairs: [['cub', 'cube'], ['tub', 'tube'], ['cut', 'cute'], ['hug', 'huge'], ['us', 'use']], words: 'cube tube tune dune cute huge',
      say: [['June has a cute cat.', '👧🐱'], ['A cube is in the tube.', '🧊🧪'], ['Luke hums a tune.', '👦🎶'], ['The dune is huge.', '🏜️🐘']] },
    e: { pairs: [['pet', 'Pete'], ['them', 'theme']], words: 'athlete compete delete scene',
      say: [['Pete is an athlete.', '👦🏅'], ['Eve has these pens.', '👧🖊️'], ['Steve can compete.', '👦🏆'], ['Delete these games.', '🗑️🎮']] }
  };
  var MAGIC_ORDER = ['a', 'i', 'o', 'u', 'e'];
  var MAGIC_MIX = [['The man has a cane.', '👨🦯'], ['Pete hid the cake.', '👦🍰'], ['Kate can ride home.', '👧🚲'], ['The plane is late.', '✈️⏰']];
  // Level 4: the letter teams of each long vowel.
  var TEAMS = {
    a: { teams: { ai: 'rain snail train nail paint', ay: 'day play pay say crayon' }, ruleAr: 'ai في وسط الكلمة غالبًا، وay في آخرها.', ruleEn: 'ai is mostly in the middle of a word, and ay at the end.',
      say: [['The snail is on the train.', '🐌🚆'], ['We play in the rain.', '👧🌧️'], ['I paint all day.', '🎨🌞'], ['Gail got the mail.', '👧✉️']] },
    e: { teams: { ee: 'bee tree green feet sheep sleep queen teeth', ea: 'tea sea leaf peach meat eat beach' }, ruleAr: 'ee وea لهما الصوت نفسه، ونحفظ شكل كل كلمة بالقراءة.', ruleEn: 'ee and ea sound the same. We learn which one by reading the word often.',
      say: [['The bee is in the tree.', '🐝🌳'], ['The sheep is asleep.', '🐑😴'], ['We eat at the beach.', '🍽️🏖️'], ['The queen has green tea.', '👸🍵']] },
    i: { teams: { ie: 'pie tie lie', igh: 'night light right high fight' }, ruleAr: 'igh ثلاثة حروف وصوت واحد، والحرفان gh صامتان.', ruleEn: 'igh is three letters and one sound: the gh is silent.',
      say: [['The light is on at night.', '💡🌃'], ['Dad has a red tie.', '👨👔'], ['The pie is too high.', '🥧⬆️'], ['The cats fight.', '🐱🥊']] },
    o: { teams: { oa: 'boat goat coat soap road toast', ow: 'snow yellow rainbow grow slow' }, ruleAr: 'oa في وسط الكلمة غالبًا، وow في آخرها.', ruleEn: 'oa is mostly in the middle of a word, and ow at the end.',
      say: [['The goat is in the boat.', '🐐⛵'], ['A coat in the snow.', '🧥❄️'], ['Joan has toast.', '👧🍞'], ['The rainbow is on the road.', '🌈🛣️']] },
    u: { teams: { ue: 'blue glue clue true', ew: 'new stew screw chew', oo: 'moon spoon zoo boot tooth' }, ruleAr: 'ue وew وoo لها هنا صوت طويل واحد، والشفتان مدوّرتان.', ruleEn: 'Here ue, ew and oo make one long sound, with round lips.',
      say: [['The moon is blue.', '🌙🔵'], ['Drew has new boots.', '👦👢'], ['A spoon is in the stew.', '🥄🍲'], ['The clue is in the zoo.', '🔍🦓']] }
  };
  var TEAMS_MIX = [['The sheep is in the boat.', '🐑⛵'], ['The bee is on the blue tie.', '🐝👔'], ['The train is in the snow.', '🚆❄️'], ['The goat eats a leaf.', '🐐🍃']];

  /* ---------- helpers ---------- */
  function E(x) { return '<bdi class="en-font" dir="ltr">' + x + '</bdi>'; }
  function list(s) { return s.split(' '); }
  function say(w) { if (window.speakEn) window.speakEn(w); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function beatOf(w, v) { return w.slice(0, w.indexOf(v) + 1); }              // chat → cha
  function tailOf(w, v) { return w.slice(w.indexOf(v)); }                     // chat → at
  function some(from, n) { return shuffle(from).slice(0, n); }
  // Words with pictures, no two with the same picture as the answer or each other.
  function otherPics(w, from, n) {
    var seen = [PIC[w]];
    return shuffle(from).filter(function (x) { if (!PIC[x] || seen.indexOf(PIC[x]) >= 0) return false; seen.push(PIC[x]); return true; }).slice(0, n);
  }
  // A word in the tiles of its sounds. A magic e stands alone; a letter team is one tile.
  function tiles(w, teams) {
    var out = [], units = (teams || []).concat(['qu', 'sh', 'ch', 'th', 'ph', 'wh', 'ck', 'll', 'ss', 'ng']).sort(function (a, b) { return b.length - a.length; });
    for (var i = 0; i < w.length;) {
      var u = units.find(function (x) { return w.substr(i, x.length) === x; }) || w.charAt(i);
      out.push(u); i += u.length;
    }
    return out;
  }
  // The word with one part coloured.
  function lit(w, part, from) {
    var i = w.indexOf(part, from || 0);
    return i < 0 ? w : w.slice(0, i) + '<b class="el-v">' + part + '</b>' + w.slice(i + part.length);
  }
  function sayBtn(word, inner, cls) { return '<button type="button" class="el-say ' + (cls || '') + '" data-say="' + L.esc(word) + '" aria-label="' + t('اسمع', 'Listen') + '">' + inner + '</button>'; }
  function picBtn(word, pic) { return sayBtn(word, '<span class="el-pic">' + pic + '</span><i aria-hidden="true">🔊</i>', 'el-big'); }
  function wordBtn(word, html) { return sayBtn(word, E(html || word) + '<i aria-hidden="true">🔊</i>', 'el-word'); }
  function picLabel(p) { return '<span class="el-pic">' + p + '</span>'; }
  function equals(w) { return (PIC[w] ? PIC[w] + ' ' : '') + E(w); }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('.el-say');
    if (!b) return;
    say(b.dataset.say);
    b.classList.add('is-heard');
  });

  /* ---------- exercises every level shares ---------- */
  // o: { ask, show, answer, wrong, label, explain, hint, word: spoken when the question appears }
  function choose(o) {
    return { type: 'choose', ask: o.ask, show: o.show, answer: o.answer, options: [o.answer].concat(o.wrong), label: o.label || E, answerText: (o.label || E)(o.answer),
      explain: o.explain, hint: o.hint, sig: o.word || o.show, onShow: o.word ? function () { say(o.word); } : null };
  }
  function buildWord(w, from, teams) {
    return { type: 'order', ask: t('رتّب الأصوات لتكتب الكلمة', 'Put the sounds in order to write the word'), show: picBtn(w, PIC[w]), items: tiles(w, teams), explain: equals(w),
      hint: t('المس الصورة واسمع أول صوت.', 'Touch the picture and listen for the first sound.'), onShow: function () { say(w); } };
  }
  function wordToPic(w, from) {
    return choose({ ask: t('اقرأ الكلمة، ثم اختر صورتها', 'Read the word, then choose its picture'), show: '<div class="el-read">' + E(w) + '</div>', answer: PIC[w],
      wrong: otherPics(w, from, 3).map(function (x) { return PIC[x]; }), label: picLabel, explain: equals(w), hint: t('اقرأ الأصوات من اليسار إلى اليمين، ثم اجمعها.', 'Say the sounds from left to right, then join them.') });
  }
  function picToWord(w, from) {
    return choose({ ask: t('أي كلمة لهذه الصورة؟', 'Which word goes with the picture?'), show: picBtn(w, PIC[w]), word: w, answer: w, wrong: otherPics(w, from, 2), explain: equals(w),
      hint: t('المس الصورة واسمع الكلمة، ثم انظر إلى الصوت الأوسط.', 'Touch the picture to hear the word, then look at the middle sound.') });
  }
  function sentenceLesson(id, sentences) {
    return { id: id, ar: 'اقرأ جملة', en: 'Read a sentence', count: 6,
      tipAr: 'يقرأ الطفل الجملة بصوته أولًا، ثم يختار. الكلمات the وis وhas وI تُحفظ بالنظر.', tipEn: 'The child reads aloud first, then chooses. the, is, has and I are learned by sight.',
      see: [{ html: function () { return '<div class="el-lines">' + sentences.slice(0, 2).map(function (s) { return '<div class="el-line"><span class="el-pic">' + s[1] + '</span>' + wordBtn(s[0]) + '</div>'; }).join('') + '</div>'; },
        ar: 'اقرأ كلمة كلمة من اليسار إلى اليمين، ثم المس الجملة واسمعها.', en: 'Read word by word from left to right, then touch the sentence to hear it.' }],
      make: function () {
        var s = pick(sentences), others = sentences.filter(function (x) { return x !== s; });
        if (Math.random() < .5) return choose({ ask: t('اقرأ الجملة، ثم اختر صورتها', 'Read the sentence, then choose its picture'), show: '<div class="el-read is-line">' + E(s[0]) + '</div>', answer: s[1],
          wrong: some(others, 2).map(function (x) { return x[1]; }), label: picLabel, explain: s[1] + ' ' + E(s[0]), hint: t('اقرأ كل كلمة وحدها ثم الجملة كلها.', 'Read each word, then the whole sentence.') });
        return { type: 'order', ask: t('رتّب الكلمات لتكتب الجملة', 'Put the words in order to write the sentence'), show: picBtn(s[0], s[1]), items: s[0].split(' '), explain: E(s[0]),
          hint: t('تبدأ الجملة بحرف كبير، وتنتهي بنقطة.', 'A sentence starts with a capital letter and ends with a full stop.'), onShow: function () { say(s[0]); } };
      } };
  }
  function wordsLesson(id, words, teams, ar, en) {
    var withPic = words.filter(function (w) { return PIC[w]; });
    return { id: id, ar: ar || 'اقرأ واكتب كلمات', en: en || 'Read and write words', count: 7,
      tipAr: 'المس كل صوت بإصبعك وأنت تنطقه، ثم مرّر إصبعك تحت الكلمة كلها.', tipEn: 'Touch each sound as you say it, then slide a finger under the whole word.',
      see: [{ html: function () { return '<div class="el-grid">' + withPic.map(function (w) { return sayBtn(w, '<span class="el-pic">' + PIC[w] + '</span>' + E(w), 'el-card'); }).join('') + '</div>'; },
        ar: 'اقرأ كل كلمة، ثم المسها لتسمعها.', en: 'Read each word, then touch it to hear it.' }],
      make: function () { var w = pick(withPic); return pick([buildWord, wordToPic, picToWord])(w, withPic, teams); } };
  }

  /* ---------- level 1: the sounds ---------- */
  var SOUND_UNITS = [
    ['s a t i p n', 'جزيرة النملة', 'Ant Island', 1], ['c k e h r m d', 'جزيرة القطة', 'Cat Island', 2], ['g o u l f b', 'جزيرة الكلب', 'Dog Island', 3],
    ['j z w v y x qu', 'جزيرة القمر', 'Moon Island', 5], ['sh ch th ng', 'ميناء الثعلب', 'Fox Harbor', 6]
  ];
  function soundExercise(s, pool) {
    var ends = ENDS.indexOf(s) >= 0, word = pick(FIRST[s]);
    var others = pool.filter(function (x) { return x !== s && !clash(x, s); });
    var kind = pick(['letter', 'picture', 'capital']);
    var where = ends ? t('تنتهي', 'end') : t('تبدأ', 'start');
    if (kind === 'capital') return choose({ ask: t('أين الحرف الصغير؟', 'Where is the small one?'), show: '<div class="el-read">' + E(cap(s)) + '</div>', answer: s, wrong: some(others, 3), explain: E(cap(s) + ' ' + s) });
    if (kind === 'letter') return choose({ ask: t('بأي صوت ' + where + ' الكلمة؟', 'Which sound does the word ' + where + ' with?'), show: picBtn(word[0], word[1]), word: word[0], answer: s,
      wrong: some(others.filter(function (x) { return !ends || word[0].indexOf(x) !== 0; }), 3), explain: word[1] + ' ' + E(word[0]), hint: t('المس الصورة واسمع مرة ثانية.', 'Touch the picture and listen again.') });
    others = others.filter(function (x) { return ENDS.indexOf(x) < 0; });
    return choose({ ask: t('أي كلمة ' + where + ' بهذا الصوت؟', 'Which word ' + where + 's with this sound?'), show: sayBtn(FIRST[s][0][0], E(s) + '<i aria-hidden="true">🔊</i>', 'el-word'), answer: word[1],
      wrong: some(others, 2).map(function (x) { return pick(FIRST[x])[1]; }), label: picLabel, explain: word[1] + ' ' + E(word[0]), hint: t('قل اسم كل صورة بصوت عالٍ.', 'Say the name of each picture aloud.') });
  }
  var before = [];
  var soundUnits = SOUND_UNITS.map(function (u, n) {
    var sounds = list(u[0]), earlier = before.slice();
    before = before.concat(sounds);
    var lessons = sounds.map(function (s) {
      var ends = ENDS.indexOf(s) >= 0, near = sounds.concat(earlier);
      return { id: 's-' + s, ar: 'الصوت ' + s, en: 'The sound ' + s, count: 5, tipAr: SOUNDS[s][2], tipEn: SOUNDS[s][3],
        see: [
          { html: function () { return sayBtn(FIRST[s][0][0], '<span class="el-letter">' + E(cap(s) + ' ' + s) + '</span><span class="el-pic">' + FIRST[s][0][1] + '</span><i aria-hidden="true">🔊</i>', 'el-hero'); }, ar: SOUNDS[s][2], en: SOUNDS[s][3] },
          { html: function () { return '<div class="el-grid">' + FIRST[s].map(function (w) { return sayBtn(w[0], '<span class="el-pic">' + w[1] + '</span>' + E(ends ? lit(w[0], s) : lit(w[0], s, 0)), 'el-card'); }).join('') + '</div>'; },
            ar: (ends ? 'نسمع هذا الصوت في آخر الكلمة.' : 'كل هذه الكلمات تبدأ بالصوت نفسه.') + ' المسها واسمعها، ثم قلها.', en: (ends ? 'We hear this sound at the end of the word.' : 'All these words start with the same sound.') + ' Touch, listen, then say them.' }
        ],
        make: function (level) { var known = sounds.slice(0, sounds.indexOf(s) + 1).concat(earlier); return soundExercise(level === 'again' || Math.random() < .7 ? s : pick(known), near); } };
    });
    lessons.push({ id: 's-all-' + (n + 1), ar: 'العب بأصوات الجزيرة كلها', en: 'Play with all the island’s sounds', count: 8, make: function () { return soundExercise(pick(sounds), sounds.concat(earlier)); } });
    return { ar: u[1], en: u[2], subAr: '<bdi dir="ltr">' + u[0] + '</bdi>', subEn: u[0], icon: '👂', img: 'adventure/island-' + u[3] + '.png', lessons: lessons };
  });
  L.add({ id: 'en-sounds', ar: 'المستوى الأول: الأصوات', en: 'Level 1: The sounds', leadAr: 'صوت كل حرف وشكله، من غير قراءة كلمات.', leadEn: 'The sound and the shape of each letter, before any reading.', units: soundUnits,
    world: { hiAr: 'أهلًا بك في جزر الأصوات!', hiEn: 'Welcome to the sound islands!' } });

  /* ---------- level 2: blending ---------- */
  function slide(a, b, word) { return sayBtn(word, '<span class="el-slide" dir="ltr"><b>' + a + '</b><b class="el-v">' + b + '</b></span><i aria-hidden="true">🔊</i>', 'el-word'); }
  function beatGrid(words, v, part) {
    return '<div class="el-grid is-beats">' + words.map(function (w) { return sayBtn(w, '<strong>' + E(lit(part(w, v), v)) + '</strong><small>' + E(w) + '</small>', 'el-beat'); }).join('') + '</div>';
  }
  function vowelUnit(v, i) {
    var d = BLEND[v], front = list(d.front), back = list(d.back), fams = Object.keys(d.fam), next = VOWELS[(i + 1) % 5];
    var famWords = fams.reduce(function (o, f) { return o.concat(list(d.fam[f])); }, []);
    var pics = Object.keys(PIC).filter(function (w) { return w.length === 3 && w.charAt(1) === v && !VOWELS.some(function (x) { return x !== v && w.indexOf(x) >= 0; }) && !/[wy]$/.test(w); });
    function beats(words, part) { return words.map(function (w) { return part(w, v); }); }
    function joinLesson(id, ar, en, words, part, isFront) {
      var all = beats(words, part);
      return { id: id, ar: ar, en: en, count: 7,
        tipAr: 'قل الصوتين منفصلين، ثم قرّبهما حتى يلتصقا. لا تضف حركة بعد الحرف الساكن.', tipEn: 'Say the two sounds apart, then closer until they join. Do not add a vowel after the consonant.',
        see: [
          { html: function () { var w = words[0], b = part(w, v), c = b.replace(v, ''); return isFront ? slide(c, v, w) : slide(v, c, w); }, ar: 'قرّب الصوتين حتى يصيرا صوتًا واحدًا. المس لتسمع كلمة فيها هذا المقطع.', en: 'Bring the two sounds together until they join. Touch to hear a word with this part.' },
          { html: function () { return beatGrid(words, v, part); }, ar: 'الحرف ' + E(v) + ' مع بقية الحروف. اقرأ المقطع، ثم المسه واسمع كلمته.', en: 'The letter ' + E(v) + ' with the other letters. Read the part, then touch it to hear its word.' }
        ],
        make: function () {
          var w = pick(words), b = part(w, v), c = b.replace(v, ''), wrong = some(all.filter(function (x) { return x !== b; }), 2);
          var swapped = b.replace(v, next);
          if (Math.random() < .5) return choose({ ask: t('اجمع الصوتين: ماذا تقرأ؟', 'Join the two sounds. What does it say?'), show: '<div class="el-read">' + E(isFront ? c + ' + ' + lit(v, v) : lit(v, v) + ' + ' + c) + '</div>', answer: b, wrong: [wrong[0], swapped, c.length === 1 ? (isFront ? v + c : c + v) : wrong[1]],
            explain: E(b) + ' ← ' + equals(w), hint: t('ابدأ من اليسار.', 'Start from the left.') });
          return choose({ ask: isFront ? t('أي كلمة تبدأ بهذا المقطع؟', 'Which word starts with this part?') : t('أي كلمة تنتهي بهذا المقطع؟', 'Which word ends with this part?'), show: '<div class="el-read">' + E(lit(b, v)) + '</div>', answer: w,
            wrong: some(words.filter(function (x) { return part(x, v) !== b; }), 2), explain: equals(w), hint: isFront ? t('انظر إلى أول الكلمة.', 'Look at the start of the word.') : t('انظر إلى آخر الكلمة.', 'Look at the end of the word.') });
        } };
    }
    return { ar: 'الدمج مع ' + v, en: 'Blending with ' + v, subAr: '<bdi dir="ltr">' + fams.map(function (f) { return '-' + f; }).join(' ') + '</bdi>', subEn: fams.map(function (f) { return '-' + f; }).join(' '), icon: '🪄', img: 'eb-' + (i + 1), lessons: [
      joinLesson('b-' + v + '-1', 'حرف ثم ' + v, 'A letter, then ' + v, front, beatOf, true),
      joinLesson('b-' + v + '-2', v + ' ثم حرف', v + ', then a letter', back, tailOf, false),
      { id: 'b-' + v + '-3', ar: 'عائلات الكلمات مع ' + v, en: 'Word families with ' + v, count: 7,
        tipAr: 'ثبّت آخر الكلمة وغيّر الحرف الأول فقط: يقرأ الطفل كلمات كثيرة بمقطع واحد.', tipEn: 'Keep the ending and change only the first letter: one part opens many words.',
        see: fams.map(function (f) { return { html: function () { return '<div class="el-grid">' + list(d.fam[f]).map(function (w) { return sayBtn(w, E(lit(w, f, 1)) + (PIC[w] ? '<span class="el-pic is-small">' + PIC[w] + '</span>' : ''), 'el-card'); }).join('') + '</div>'; },
          ar: 'عائلة ' + E('-' + f) + ': يتغير الحرف الأول فقط.', en: 'The ' + E('-' + f) + ' family: only the first letter changes.' }; }),
        make: function () {
          var f = pick(fams), words = list(d.fam[f]), w = pick(words), from = pick(words.filter(function (x) { return x !== w; }));
          var out = famWords.filter(function (x) { return words.indexOf(x) < 0; });
          if (Math.random() < .5) return choose({ ask: t('أي كلمة ليست من العائلة؟', 'Which word is not in the family?'), show: '<div class="el-read">' + E('-' + lit(f, f)) + '</div>', answer: pick(out), wrong: some(words, 3), explain: t('الباقي ينتهي بـ ', 'The others end with ') + E(f), hint: t('انظر إلى آخر كل كلمة.', 'Look at the end of each word.') });
          return choose({ ask: t('غيّر الحرف الأول إلى ', 'Change the first letter to ') + E(w.charAt(0)), show: '<div class="el-read">' + E('<b class="el-v">' + from.charAt(0) + '</b>' + from.slice(1)) + '</div>', answer: w,
            wrong: some(words.filter(function (x) { return x !== w && x !== from; }), 1).concat(some(out.filter(function (x) { return x !== w; }), 1)).concat(from), explain: E(from + ' → ' + w), hint: t('آخر الكلمة لا يتغير.', 'The ending stays the same.') });
        } },
      wordsLesson('b-' + v + '-4', pics),
      sentenceLesson('b-' + v + '-5', d.say)
    ] };
  }
  function mixUnit(m, i) {
    var sets = m.pairs.split('|').map(list), words = sets.reduce(function (o, s) { return o.concat(s); }, []).filter(function (w, k, a) { return a.indexOf(w) === k; });
    function vowelOf(w) { return VOWELS.find(function (v) { return w.indexOf(v) >= 0; }); }
    return { ar: m.ar, en: m.en, subAr: 'نسمع الفرق بين الأصوات', subEn: 'Hear the difference', icon: '🌉', img: 'eb-' + (i + 6), lessons: [
      { id: 'b-mix' + (i + 1) + '-1', ar: 'أي صوت ناقص؟', en: 'Which vowel is missing?', count: 8,
        tipAr: 'المس الصورة ليسمع الطفل الكلمة، واطلب منه أن يطيل الصوت الأوسط.', tipEn: 'Touch the picture so the child hears the word, and ask for a long, slow middle sound.',
        see: [{ html: function () { return '<div class="el-grid">' + m.v.map(function (v) { return sayBtn(SOUNDS[v][0], '<span class="el-letter">' + E(v) + '</span><span class="el-pic is-small">' + SOUNDS[v][1] + '</span>', 'el-card'); }).join('') + '</div>'; }, ar: 'تذكّر صوت كل حرف، ثم اسمعه داخل الكلمة.', en: 'Remember each sound, then hear it inside a word.' }],
        make: function () {
          var w = pick(words), v = vowelOf(w);
          return choose({ ask: t('أي حرف ناقص؟', 'Which letter is missing?'), show: picBtn(w, PIC[w]) + '<div class="el-read">' + E(w.replace(v, '<b class="el-gap">?</b>')) + '</div>', word: w, answer: v, wrong: m.v.filter(function (x) { return x !== v; }), explain: equals(w), hint: t('المس الصورة واسمع الصوت الأوسط.', 'Touch the picture and listen for the middle sound.') });
        } },
      { id: 'b-mix' + (i + 1) + '-2', ar: 'كلمات متشابهة', en: 'Words that look alike', count: 8, tipAr: 'الفرق في حرف واحد: دع الطفل يقرأ الكلمتين بصوت عالٍ.', tipEn: 'One letter makes the difference: let the child read both words aloud.',
        see: [{ html: function () { return '<div class="el-grid">' + sets[0].map(function (w) { return sayBtn(w, '<span class="el-pic">' + PIC[w] + '</span>' + E(lit(w, vowelOf(w))), 'el-card'); }).join('') + '</div>'; }, ar: 'حرف واحد يغيّر الكلمة كلها.', en: 'One letter changes the whole word.' }],
        make: function () {
          var set = pick(sets), w = pick(set), rest = set.filter(function (x) { return x !== w; });
          if (Math.random() < .5) return choose({ ask: t('أي كلمة لهذه الصورة؟', 'Which word goes with the picture?'), show: picBtn(w, PIC[w]), word: w, answer: w, wrong: rest, explain: equals(w) });
          return choose({ ask: t('اقرأ الكلمة، ثم اختر صورتها', 'Read the word, then choose its picture'), show: '<div class="el-read">' + E(w) + '</div>', answer: PIC[w], wrong: rest.map(function (x) { return PIC[x]; }), label: picLabel, explain: equals(w) });
        } },
      sentenceLesson('b-mix' + (i + 1) + '-3', m.say)
    ] };
  }
  L.add({ id: 'en-blend', ar: 'المستوى الثاني: الدمج', en: 'Level 2: Blending', leadAr: 'ندمج الأصوات مع a و e و i و o و u حتى نقرأ كلمة.', leadEn: 'We join sounds with a, e, i, o and u until we read a word.', units: VOWELS.map(vowelUnit).concat(MIXES.map(mixUnit)),
    world: { hiAr: 'أهلًا بك في جزر الدمج!', hiEn: 'Welcome to the blending islands!' } });

  /* ---------- level 3: magic e ---------- */
  function magic(w) { var i = w.length - 3; return w.slice(0, i) + '<b class="el-v">' + w.charAt(i) + '</b>' + w.slice(i + 1, -1) + '<b class="el-e">e</b>'; }
  function shortOrLong(short, long, v) {
    var w = Math.random() < .5 ? short : long;
    return choose({ ask: t('ماذا يقول الحرف ', 'What does the letter ') + E(v) + t(' هنا؟', ' say here?'), show: wordBtn(w), answer: w === long ? 'long' : 'short', wrong: [w === long ? 'short' : 'long'],
      label: function (x) { return x === 'long' ? t('اسمه: ', 'its name: ') + E(v.toUpperCase()) : t('صوته القصير: ', 'its short sound: ') + E(SOUNDS[v][0]) + ' ' + SOUNDS[v][1]; },
      explain: w === long ? t('حرف e في آخر الكلمة صامت، ويجعل الحرف قبله يقول اسمه.', 'The e at the end is silent, and makes the vowel say its name.') : t('لا يوجد e في آخر الكلمة، فبقي الصوت قصيرًا.', 'There is no e at the end, so the sound stays short.'),
      hint: t('هل ترى حرف e في آخر الكلمة؟', 'Can you see an e at the end of the word?') });
  }
  function addE(pair, all) {
    var wrong = [pair[0]].concat(some(all.filter(function (p) { return p !== pair; }), 1).map(function (p) { return p[1]; }));
    return choose({ ask: t('أضف الماجيك e: ماذا صارت الكلمة؟', 'Add the magic e. What is the word now?'), show: '<div class="el-read">' + E(pair[0] + ' + <b class="el-e">e</b>') + '</div>', answer: pair[1], wrong: wrong, explain: E(pair[0] + ' → ' + pair[1]), hint: t('نضع e في آخر الكلمة ولا نغيّر شيئًا آخر.', 'Put e at the end and change nothing else.') });
  }
  function pairPic(pairs) {
    var both = pairs.filter(function (p) { return PIC[p[0]] && PIC[p[1]] && PIC[p[0]] !== PIC[p[1]]; });
    if (!both.length) return null;
    var p = pick(both), w = pick(p);
    return choose({ ask: t('اقرأ الكلمة، ثم اختر صورتها', 'Read the word, then choose its picture'), show: '<div class="el-read">' + E(w) + '</div>', answer: PIC[w], wrong: [PIC[p[0] === w ? p[1] : p[0]]], label: picLabel, explain: equals(w), hint: t('هل في آخر الكلمة e؟', 'Is there an e at the end?') });
  }
  function magicExercise(pairs, vowelOf) {
    var p = pick(pairs), r = Math.random();
    return (r < .34 && pairPic(pairs)) || (r < .67 ? addE(p, pairs) : shortOrLong(p[0], p[1], vowelOf(p[0])));
  }
  var ALL_PAIRS = MAGIC_ORDER.reduce(function (o, v) { return o.concat(MAGIC[v].pairs); }, []);
  function shortVowel(w) { return VOWELS.find(function (v) { return w.indexOf(v) >= 0; }); }
  var magicUnits = MAGIC_ORDER.map(function (v, i) {
    var d = MAGIC[v], words = list(d.words);
    return { ar: 'الماجيك e مع ' + v, en: 'Magic e with ' + v, subAr: E(d.pairs[0].join(' → ')), subEn: E(d.pairs[0].join(' → ')), icon: '✨', img: 'em-' + (i + 1), lessons: [
      { id: 'm-' + v + '-1', ar: 'سر الماجيك e مع ' + v, en: 'The secret of magic e with ' + v, count: 7,
        tipAr: 'غطِّ حرف e بإصبعك ليقرأ الطفل الكلمة القصيرة، ثم اكشفه ليقرأها من جديد.' + (v === 'u' ? ' يُنطق u هنا «يو» في cube، و«أو» طويلة في tube.' : v === 'e' ? ' هذا الشكل قليل في الكلمات القصيرة.' : ''),
        tipEn: 'Cover the e with a finger and let the child read the short word, then uncover it and read again.' + (v === 'u' ? ' u says “you” in cube and a long “oo” in tube.' : v === 'e' ? ' This pattern is rare in short words.' : ''),
        see: [{ html: function () { return wordBtn(d.pairs[0][0], lit(d.pairs[0][0], v)); }, ar: 'هنا يقول الحرف ' + E(v) + ' صوته القصير. المس واسمع.', en: 'Here ' + E(v) + ' says its short sound. Touch and listen.' },
          { html: function () { return wordBtn(d.pairs[0][1], magic(d.pairs[0][1])); }, ar: 'جاء الماجيك e وبقي صامتًا، فصار الحرف ' + E(v) + ' يقول اسمه: ' + E(v.toUpperCase()) + '.', en: 'Magic e came and stayed silent, so ' + E(v) + ' says its name: ' + E(v.toUpperCase()) + '.' },
          { html: function () { return '<div class="el-lines">' + d.pairs.map(function (p) { return '<div class="el-line" dir="ltr">' + wordBtn(p[0]) + '<span aria-hidden="true">✨</span>' + wordBtn(p[1], magic(p[1])) + '</div>'; }).join('') + '</div>'; }, ar: 'اقرأ كل كلمة قبل الماجيك e وبعده.', en: 'Read each word before and after magic e.' }],
        make: function () { return magicExercise(d.pairs, function () { return v; }); } },
      wordsLesson('m-' + v + '-2', words, [], 'كلمات فيها الماجيك e', 'Words with magic e'),
      sentenceLesson('m-' + v + '-3', d.say)
    ] };
  });
  var magicWords = MAGIC_ORDER.reduce(function (o, v) { return o.concat(list(MAGIC[v].words)); }, []);
  magicUnits.push({ ar: 'قلعة الماجيك e', en: 'The magic e castle', subAr: 'بالماجيك e أو بدونه', subEn: 'With or without magic e', icon: '🏰', img: 'em-6', lessons: [
    { id: 'm-mix-1', ar: 'بالماجيك e أو بدونه؟', en: 'With or without magic e?', count: 8, make: function () { return magicExercise(ALL_PAIRS, shortVowel); } },
    wordsLesson('m-mix-2', magicWords, [], 'كلمات من كل الجزر', 'Words from every island'),
    sentenceLesson('m-mix-3', MAGIC_MIX)
  ] });
  L.add({ id: 'en-magic', ar: 'المستوى الثالث: الماجيك e', en: 'Level 3: Magic e', leadAr: 'حرف e في آخر الكلمة صامت، لكنه يغيّر صوت الحرف المتحرك قبله.', leadEn: 'An e at the end is silent, but it changes the vowel before it.', units: magicUnits,
    world: { hiAr: 'أهلًا بك في جزر السحر!', hiEn: 'Welcome to the magic islands!' } });

  /* ---------- level 4: vowel teams ---------- */
  var teamWords = {}, allTeams = [];
  VOWELS.forEach(function (v) { Object.keys(TEAMS[v].teams).forEach(function (k) { teamWords[k] = list(TEAMS[v].teams[k]); allTeams.push(k); }); });
  function vowelOfTeam(k) { return VOWELS.find(function (v) { return TEAMS[v].teams[k]; }); }
  function gapTeam(k, wrong) {
    var w = pick(teamWords[k].filter(function (x) { return PIC[x]; }));
    return choose({ ask: t('أي حرفين ناقصين؟', 'Which letters are missing?'), show: picBtn(w, PIC[w]) + '<div class="el-read">' + E(w.replace(k, '<b class="el-gap">?</b>')) + '</div>', word: w, answer: k, wrong: wrong, explain: equals(w), hint: t('المس الصورة واسمع الصوت الطويل.', 'Touch the picture and listen for the long sound.') });
  }
  // Teams of other vowels: ee or ea cannot be told apart by ear, so they never compete.
  function farTeams(k, n) {
    return some(VOWELS.filter(function (v) { return v !== vowelOfTeam(k); }), n).map(function (v) { return pick(Object.keys(TEAMS[v].teams)); });
  }
  function sameSound(k) {
    var v = vowelOfTeam(k), own = Object.keys(TEAMS[v].teams).reduce(function (o, x) { return o.concat(teamWords[x]); }, []), pair = some(own, 2);
    return choose({ ask: t('أي كلمة فيها الصوت الطويل نفسه؟', 'Which word has the same long sound?'), show: wordBtn(pair[0]), word: pair[0], answer: pair[1], wrong: farTeams(k, 2).map(function (x) { return pick(teamWords[x]); }), explain: E(pair[0] + ' · ' + pair[1]), hint: t('المس الكلمة، ثم اقرأ الاختيارات بصوت عالٍ.', 'Touch the word, then read the choices aloud.') });
  }
  var teamUnits = VOWELS.map(function (v, i) {
    var d = TEAMS[v], names = Object.keys(d.teams), all = names.reduce(function (o, k) { return o.concat(teamWords[k]); }, []);
    var lessons = names.map(function (k) {
      var words = teamWords[k], shown = words.filter(function (w) { return PIC[w]; });
      return { id: 't-' + k, ar: 'الحروف ' + k, en: 'The letters ' + k, count: 7, tipAr: d.ruleAr, tipEn: d.ruleEn,
        see: [{ html: function () { return sayBtn(shown[0], '<span class="el-letter">' + E(k) + '</span><span class="el-pic">' + PIC[shown[0]] + '</span><i aria-hidden="true">🔊</i>', 'el-hero'); }, ar: 'حروف تمشي معًا وتقول صوتًا واحدًا: اسم الحرف ' + E(v.toUpperCase()) + '.', en: 'Letters that walk together and make one sound: the long ' + E(v.toUpperCase()) + '.' },
          { html: function () { return '<div class="el-grid">' + shown.map(function (w) { return sayBtn(w, '<span class="el-pic">' + PIC[w] + '</span>' + E(lit(w, k)), 'el-card'); }).join('') + '</div>'; }, ar: d.ruleAr, en: d.ruleEn }],
        make: function () { var w = pick(shown); return pick([function () { return gapTeam(k, farTeams(k, 3)); }, function () { return buildWord(w, null, [k]); }, function () { return wordToPic(w, shown.concat(all)); }, function () { return sameSound(k); }])(); } };
    });
    lessons.push(wordsLesson('t-' + v + '-words', all, names, 'كلمات فيها ' + names.join(' و '), 'Words with ' + names.join(' and ')), sentenceLesson('t-' + v + '-read', d.say));
    return { ar: 'صوت ' + v.toUpperCase() + ' الطويل', en: 'The long ' + v.toUpperCase(), subAr: '<bdi dir="ltr">' + names.join(' · ') + '</bdi>', subEn: names.join(' · '), icon: '🤝', img: 'et-' + (i + 1), lessons: lessons };
  });
  teamUnits.push({ ar: 'ميناء كل الأصوات', en: 'Harbour of all the sounds', subAr: 'كل الحروف التي تمشي معًا', subEn: 'Every letter team', icon: '⚓', img: 'et-6', lessons: [
    { id: 't-mix-1', ar: 'أي حرفين معًا؟', en: 'Which team?', count: 8, make: function () { var k = pick(allTeams); return Math.random() < .6 ? gapTeam(k, farTeams(k, 3)) : sameSound(k); } },
    sentenceLesson('t-mix-2', TEAMS_MIX)
  ] });
  L.add({ id: 'en-teams', ar: 'المستوى الرابع: الدجرافز', en: 'Level 4: Digraphs', leadAr: 'حرفان أو أكثر معًا بصوت واحد طويل من أصوات a و e و i و o و u.', leadEn: 'Two or more letters that make one long a, e, i, o or u.', units: teamUnits,
    world: { hiAr: 'أهلًا بك في جزر الأصدقاء!', hiEn: 'Welcome to the friends’ islands!' } });

  window.JameaEnglishLevels = [
    { id: 'en-sounds', img: 'en-1', ar: 'الأصوات', en: 'Sounds' }, { id: 'en-blend', img: 'en-2', ar: 'الدمج', en: 'Blending' },
    { id: 'en-magic', img: 'en-3', ar: 'الماجيك e', en: 'Magic e' }, { id: 'en-teams', img: 'en-4', ar: 'الدجرافز', en: 'Digraphs' }
  ];
})();
