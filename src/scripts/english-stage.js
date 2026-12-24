/* ============================================================
   ENGLISH TRACK — letter sounds in 7 groups (synthetic phonics)
   ------------------------------------------------------------
   Groups follow the Jolly Phonics order the teachers use in class:
   s a t i p n → c k e h r m d → … Each group page uses only the
   sounds learned so far, so every word is decodable.
   The same Jamea games (wheel, speed reading, tricky cups,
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

  // sound → [key word, picture, Arabic bridge (contrastive note), English mouth and action tip]
  const SOUNDS = {
    s: ['sun', '☀️', 'مثل «س» تمامًا.', 'Weave your hand like a snake and hiss: sss!'],
    a: ['ant', '🐜', 'قريب من الفتحة، لكن افتح فمك أكثر: cat «كات».', 'Open your mouth wide and wiggle your fingers up your arm like ants: a-a-a!'],
    t: ['tent', '⛺', 'مثل «ت» مع نفَس خفيف.', 'Tap your tongue behind your top teeth, like a ticking clock: t-t-t!'],
    i: ['insect', '🐞', 'كسرة قصيرة، وليست ياءً طويلة: ship وليس sheep.', 'Keep it short, with a tiny smile. Wiggle your fingers like an insect: i-i-i!'],
    p: ['penguin', '🐧', 'غير موجود في العربية! أطبِق شفتيك وأخرج هواءً قويًا: pin وليس bin.', 'Hold a finger like a candle and puff it out: p-p-p!'],
    n: ['net', '🥅', 'مثل «ن» تمامًا.', 'Tongue up behind your teeth. Hum through your nose like a little plane: nnn!'],
    c: ['cat', '🐱', 'مثل «ك» تمامًا.', 'Click your fingers like castanets: c-c-c!'],
    k: ['kite', '🪁', 'مثل «ك» أيضًا: الحرفان c وk لهما الصوت نفسه.', 'Same sound as c! Pull your kite string: k-k-k!'],
    e: ['egg', '🥚', 'غير موجود في العربية الفصحى: صوت قصير بين الفتحة والكسرة.', 'Pretend to crack an egg on a bowl: e-e-e!'],
    h: ['hat', '🎩', 'مثل «هـ» خفيفة.', 'Hold your hand to your mouth and feel the warm air: h-h-h!'],
    r: ['rabbit', '🐰', 'ليس مثل «ر» المكررة: لا تجعل لسانك يلمس سقف فمك.', 'Curl your tongue back without touching the top, and growl softly: rrr!'],
    m: ['mouse', '🐭', 'مثل «م» تمامًا.', 'Close your lips, rub your tummy and hum: mmm!'],
    d: ['dog', '🐶', 'مثل «د» تمامًا.', 'Beat a pretend drum, with your tongue behind your teeth: d-d-d!'],
    g: ['goat', '🐐', 'غير موجود في الفصحى: مثل الجيم المصرية في «جمل»، أو القاف الخليجية في «قال».', 'Hold your throat and feel it buzz, like water going down the drain: g-g-g!'],
    o: ['octopus', '🐙', 'غير موجود في العربية: افتح فمك ودوّره، وأخرج صوتًا قصيرًا.', 'Make your mouth round and flick a pretend light switch: o-o-o!'],
    u: ['umbrella', '☂️', 'ليس ضمة! هو أقرب إلى فتحة قصيرة: cup «كَب».', 'Relax your mouth and open a pretend umbrella: u-u-u!'],
    l: ['lion', '🦁', 'مثل «ل» تمامًا.', 'Lift the tip of your tongue behind your top teeth and sing: lll!'],
    f: ['fish', '🐟', 'مثل «ف» تمامًا.', 'Rest your top teeth on your bottom lip and let the air out slowly: fff!'],
    b: ['ball', '⚽', 'مثل «ب» تمامًا. قارنه بصوت p: مع p يخرج هواء قوي.', 'Press your lips together, then bounce a pretend ball: b-b-b!'],
    ai: ['rain', '🌧️', 'حرفان وصوت واحد: «إيه» ممدودة، مثل نطق «بيت» في العامية.', 'Two letters, one long sound: rain, snail, train.'],
    j: ['jam', '🍓', 'مثل الجيم الفصحى «ج».', 'Push your lips out and wobble like jelly: j-j-j!'],
    oa: ['boat', '⛵', 'حرفان وصوت واحد: واو ممدودة مفتوحة، مثل نطق «موز» في العامية.', 'Two letters, one long sound. Make your lips a small circle: boat, goat, coat.'],
    ie: ['pie', '🥧', 'حرفان وصوت واحد: «آي»، كما في «شاي».', 'Two letters, one long sound. Open wide, then smile: pie, tie, lie.'],
    ee: ['bee', '🐝', 'حرفان وصوت واحد: ياء طويلة كما في «فيل»، sheep وليس ship.', 'Smile a big, long smile: bee, tree, green.'],
    or: ['corn', '🌽', 'حرفان وصوت واحد: «أور»، والشفتان مدوّرتان.', 'Two letters, one sound. Push out round lips: corn, fork, horn.'],
    z: ['zebra', '🦓', 'مثل «ز» تمامًا.', 'Flap your arms and buzz like a bee: zzz!'],
    w: ['web', '🕸️', 'مثل «و» في «ولد».', 'Make a tiny kiss, then blow on your hand like the wind: w-w-w!'],
    ng: ['ring', '💍', 'حرفان وصوت واحد: نون من آخر الفم، بلا جيم في النهاية: king وليس «كينج».', 'Two letters, one sound. Lift a pretend heavy weight and hum through your nose: ng!'],
    v: ['van', '🚐', 'غير موجود في العربية! ضع أسنانك العليا على شفتك السفلى وأخرج صوتًا: van وليس fan.', 'Top teeth on your bottom lip. Drive your van and feel the buzz: vvv!'],
    oo: ['moon', '🌙', 'حرفان وصوت واحد: طويل في moon مثل واو «حوت»، وقصير في book مثل الضمة.', 'Round your lips. It is long in moon and short in book.'],
    y: ['yo-yo', '🪀', 'مثل «ي» في «يد».', 'Smile and play with a pretend yo-yo: y-y-y!'],
    x: ['fox', '🦊', 'حرف واحد فيه صوتان معًا: «كس».', 'One letter, two quick sounds, k and s. Snap a pretend photo: ks!'],
    ch: ['chick', '🐥', 'غير موجود في العربية الفصحى: «تش»، حرفان وصوت واحد.', 'Move your arms like a train: ch-ch-ch!'],
    sh: ['ship', '🚢', 'حرفان وصوت واحد: مثل «ش» تمامًا.', 'Put a finger on your lips, the baby is asleep: shhh!'],
    th: ['thumb', '👍', 'مثل «ث» في thumb، ومثل «ذ» في this. ضع طرف لسانك بين أسنانك.', 'Place the tip of your tongue gently between your teeth: th!'],
    qu: ['queen', '👸', 'حرفان معًا: «كْو»، كاف بعدها واو سريعة.', 'Two quick sounds, k and w. Quack like a duck with your hands: qu-qu-qu!'],
    ou: ['cloud', '☁️', 'حرفان وصوت واحد: «آو».', 'Open wide, then make your lips round, as if you hurt your thumb: ou!'],
    oi: ['oil', '🛢️', 'حرفان وصوت واحد: «أوي».', 'Start with round lips, end with a smile, and call to a ship: oi!'],
    ue: ['blue', '🔵', 'حرفان وصوت واحد: واو طويلة، كما في «حوت».', 'Two letters, one long sound. Push your lips forward: blue, glue, true.'],
    er: ['letter', '✉️', 'حرفان وصوت واحد خفيف في آخر الكلمة، كما في letter.', 'Relax your mouth and roll your hands like a mixer: er-er-er!'],
    ar: ['car', '🚗', 'حرفان وصوت واحد: «آر» طويلة.', 'Two letters, one sound. Open wide, as if for the doctor: car, star, farm.'],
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
      words: [['dog', '🐶'], ['bug', '🐛'], ['bat', '🦇'], ['sun', '☀️'], ['cup', '☕'], ['frog', '🐸'], ['bag', '👜'], ['bus', '🚌'], ['pot', '🍲'], ['leg', '🦵']],
      story: 'Gus is a big dog. A fat bug sat on a log. Gus ran, but it hid in a cup.' },
    { sounds: ['ai', 'j', 'oa', 'ie', 'ee', 'or'],
      words: [['rain', '🌧️'], ['snail', '🐌'], ['jam', '🍓'], ['jet', '✈️'], ['boat', '⛵'], ['goat', '🐐'], ['pie', '🥧'], ['bee', '🐝'], ['tree', '🌳'], ['corn', '🌽']],
      story: 'A goat in a red coat sat on a boat. Rain fell, and it got damp. A bee had a jam pie and corn.' },
    { sounds: ['z', 'w', 'ng', 'v', 'oo'],
      words: [['zip', '🤐'], ['web', '🕸️'], ['king', '👑'], ['ring', '💍'], ['van', '🚐'], ['moon', '🌙'], ['book', '📖'], ['foot', '🦶'], ['song', '🎵'], ['zoo', '🦒']],
      story: 'A king sang in his van. Zoom! His van went up and up, past a pink moon. Look, a wing!' },
    { sounds: ['y', 'x', 'ch', 'sh', 'th'],
      words: [['fox', '🦊'], ['box', '📦'], ['six', '6️⃣'], ['ship', '🚢'], ['fish', '🐟'], ['shop', '🏪'], ['chick', '🐥'], ['chop', '🪓'], ['bath', '🛁'], ['yes', '✅']],
      story: 'A fox in a box sat on a ship. Six fish went past. Chop, chop! Then the fox had a bath. Yes!' },
    { sounds: ['qu', 'ou', 'oi', 'ue', 'er', 'ar'],
      words: [['queen', '👸'], ['cloud', '☁️'], ['mouth', '👄'], ['point', '👉'], ['oil', '🛢️'], ['car', '🚗'], ['star', '⭐'], ['farm', '🚜'], ['shark', '🦈'], ['letter', '✉️']],
      story: 'The queen got in her car and went far out to a farm. Look! A coin in the soil, and a blue star in the dark.' },
  ];
  const VOWEL_SOUNDS = ['a', 'e', 'i', 'o', 'u', 'ai', 'oa', 'ie', 'ee', 'or', 'oo', 'ou', 'oi', 'ue', 'er', 'ar'];
  // Minimal pairs: each shows once both words are decodable.
  const PAIRS = [['pin', 'pan'], ['tap', 'tip'], ['sit', 'sat'], ['tin', 'tan'], ['nap', 'nip'], ['pen', 'pin'], ['pet', 'pit'], ['ten', 'tin'], ['men', 'man'],
    ['pin', 'bin'], ['pad', 'bad'], ['pat', 'bat'], ['cap', 'cab'], ['pet', 'bet'], ['cut', 'cot'], ['hat', 'hut'], ['bed', 'bad'], ['pan', 'pun'],
    ['fan', 'van'], ['fast', 'vast'], ['ship', 'sheep'], ['fit', 'feet'], ['chip', 'ship'], ['sock', 'shock'],
    // group 4: ai j oa ie ee or
    ['rain', 'ran'], ['pain', 'pan'], ['boat', 'bat'], ['coat', 'cot'], ['goat', 'got'], ['pie', 'pin'], ['bee', 'bed'], ['deep', 'dip'], ['corn', 'cot'], ['fork', 'fog'],
    // group 5: z w ng v oo
    ['zip', 'sip'], ['zap', 'sap'], ['wet', 'vet'], ['win', 'fin'], ['wing', 'win'], ['sing', 'sin'], ['king', 'kin'], ['van', 'pan'], ['moon', 'man'], ['food', 'foot'],
    // group 6: y x ch sh th
    ['yes', 'yet'], ['box', 'fox'], ['six', 'sit'], ['chin', 'shin'], ['chop', 'shop'], ['chat', 'cat'], ['ship', 'sip'], ['thin', 'tin'], ['thick', 'tick'], ['path', 'pat'], ['bath', 'bat'],
    // group 7: qu ou oi ue er ar
    ['quit', 'kit'], ['quick', 'kick'], ['out', 'at'], ['loud', 'lad'], ['coin', 'corn'], ['car', 'cat'], ['star', 'sat'], ['park', 'pat'], ['dark', 'duck']];
  // [word, picture, tiles with the extra vowel an Arabic speaker adds, index of that vowel]
  const CLUSTERS = [['snap', '🫰', ['i', 's', 'n', 'a', 'p'], 0], ['snip', '✂️', ['i', 's', 'n', 'i', 'p'], 0], ['spit', '💦', ['i', 's', 'p', 'i', 't'], 0],
    ['skip', '🤸', ['i', 's', 'k', 'i', 'p'], 0], ['trip', '🧳', ['t', 'i', 'r', 'i', 'p'], 1], ['drip', '💧', ['d', 'i', 'r', 'i', 'p'], 1], ['crisp', '🍟', ['c', 'i', 'r', 'i', 's', 'p'], 1], ['trap', '🪤', ['t', 'i', 'r', 'a', 'p'], 1],
    ['spin', '🌀', ['i', 's', 'p', 'i', 'n'], 0], ['clap', '👏', ['c', 'i', 'l', 'a', 'p'], 1], ['step', '👣', ['i', 's', 't', 'e', 'p'], 0],
    ['drum', '🥁', ['d', 'i', 'r', 'u', 'm'], 1], ['stop', '🛑', ['i', 's', 't', 'o', 'p'], 0], ['swim', '🏊', ['i', 's', 'w', 'i', 'm'], 0],
    ['frog', '🐸', ['f', 'i', 'r', 'o', 'g'], 1], ['flag', '🚩', ['f', 'i', 'l', 'a', 'g'], 1], ['plan', '📝', ['p', 'i', 'l', 'a', 'n'], 1], ['crab', '🦀', ['c', 'i', 'r', 'a', 'b'], 1],
    ['train', '🚆', ['t', 'i', 'r', 'ai', 'n'], 1], ['snail', '🐌', ['i', 's', 'n', 'ai', 'l'], 0], ['green', '🟢', ['g', 'i', 'r', 'ee', 'n'], 1],
    ['sleep', '😴', ['i', 's', 'l', 'ee', 'p'], 0], ['tree', '🌳', ['t', 'i', 'r', 'ee'], 1], ['spoon', '🥄', ['i', 's', 'p', 'oo', 'n'], 0],
    ['star', '⭐', ['i', 's', 't', 'ar'], 0], ['cloud', '☁️', ['c', 'i', 'l', 'ou', 'd'], 1], ['blue', '🔵', ['b', 'i', 'l', 'ue'], 1], ['glue', '🧴', ['g', 'i', 'l', 'ue'], 1]];
  // g = first group whose sounds make the sentence readable ("the", "I" are taught as tricky words)
  const SENTENCES = [
    { g: 3, ar: 'القطة كبيرة.', en: ['The cat', 'big.'], ans: 'is', opts: ['is', 'am', 'are'] },
    { g: 3, ar: 'الحقيبة حمراء.', en: ['The bag', 'red.'], ans: 'is', opts: ['is', 'am', 'are'] },
    { g: 3, ar: 'قطة كبيرة', en: ['a', 'cat'], ans: 'big', opts: ['big', 'cat', 'is'], note: 'الصفة قبل الاسم' },
    { g: 3, ar: 'حقيبة حمراء', en: ['a', 'bag'], ans: 'red', opts: ['bag', 'red', 'is'], note: 'الصفة قبل الاسم' },
    { g: 3, ar: 'قِدرٌ ساخن', en: ['a', 'pot'], ans: 'hot', opts: ['pot', 'hot', 'is'], note: 'الصفة قبل الاسم' },
    { g: 3, ar: 'أنا أشعر بالحر.', en: ['I', 'hot.'], ans: 'am', opts: ['is', 'am', 'are'] },
    { g: 3, ar: 'القطط سمينة.', en: ['The cats', 'fat.'], ans: 'are', opts: ['is', 'am', 'are'] },
    { g: 3, ar: 'الأكواب على الطاولة.', en: ['The cups', 'on the desk.'], ans: 'are', opts: ['is', 'am', 'are'] },
    { g: 3, ar: 'الكلب على التل.', en: ['The dog', 'on the hill.'], ans: 'is', opts: ['is', 'am', 'are'] },
    { g: 3, ar: 'الحشرات على جذع الشجرة.', en: ['The bugs', 'on the log.'], ans: 'are', opts: ['is', 'am', 'are'] },
    { g: 3, ar: 'ضفدع سمين', en: ['a', 'frog'], ans: 'fat', opts: ['fat', 'frog', 'is'], note: 'الصفة قبل الاسم' },
    { g: 4, ar: 'القارب أخضر.', en: ['The boat', 'green.'], ans: 'is', opts: ['is', 'am', 'are'] },
    { g: 4, ar: 'شجرة خضراء', en: ['a', 'tree'], ans: 'green', opts: ['green', 'tree', 'is'], note: 'الصفة قبل الاسم' },
    { g: 4, ar: 'العنزة في المطر.', en: ['The goat', 'in the rain.'], ans: 'is', opts: ['is', 'am', 'are'] },
    { g: 4, ar: 'الحلزونات على الشجرة.', en: ['The snails', 'on the tree.'], ans: 'are', opts: ['is', 'am', 'are'] },
    { g: 4, ar: 'أنا على القارب.', en: ['I', 'on the boat.'], ans: 'am', opts: ['is', 'am', 'are'] },
    { g: 4, ar: 'نحلة كبيرة', en: ['a', 'bee'], ans: 'big', opts: ['big', 'bee', 'is'], note: 'الصفة قبل الاسم' },
    { g: 5, ar: 'الملك في الشاحنة.', en: ['The king', 'in the van.'], ans: 'is', opts: ['is', 'am', 'are'] },
    { g: 5, ar: 'أنا في حديقة الحيوان.', en: ['I', 'at the zoo.'], ans: 'am', opts: ['is', 'am', 'are'] },
    { g: 5, ar: 'القمر كبير.', en: ['The moon', 'big.'], ans: 'is', opts: ['is', 'am', 'are'] },
    { g: 5, ar: 'الكتب على الطاولة.', en: ['The books', 'on the desk.'], ans: 'are', opts: ['is', 'am', 'are'] },
    { g: 5, ar: 'كتاب جيد', en: ['a', 'book'], ans: 'good', opts: ['good', 'book', 'is'], note: 'الصفة قبل الاسم' },
    { g: 5, ar: 'شاحنة حمراء', en: ['a', 'van'], ans: 'red', opts: ['red', 'van', 'is'], note: 'الصفة قبل الاسم' },
    { g: 6, ar: 'عمري ست سنوات.', en: ['I', 'six.'], ans: 'am', opts: ['is', 'am', 'are'] },
    { g: 6, ar: 'الأسماك في السفينة.', en: ['The fish', 'in the ship.'], ans: 'are', opts: ['am', 'are', 'a'] },
    { g: 6, ar: 'الثعلب في الصندوق.', en: ['The fox', 'in the box.'], ans: 'is', opts: ['is', 'am', 'are'] },
    { g: 6, ar: 'الكتاكيت مبللة.', en: ['The chicks', 'wet.'], ans: 'are', opts: ['is', 'am', 'are'] },
    { g: 6, ar: 'أنا في المتجر.', en: ['I', 'in the shop.'], ans: 'am', opts: ['is', 'am', 'are'] },
    { g: 6, ar: 'سفينة كبيرة', en: ['a', 'ship'], ans: 'big', opts: ['big', 'ship', 'is'], note: 'الصفة قبل الاسم' },
    { g: 7, ar: 'الكلاب في الشمس.', en: ['The dogs', 'in the sun.'], ans: 'are', opts: ['is', 'am', 'are'] },
    { g: 7, ar: 'سيارة زرقاء', en: ['a', 'car'], ans: 'blue', opts: ['blue', 'car', 'is'], note: 'الصفة قبل الاسم' },
    { g: 7, ar: 'النجوم في الظلام.', en: ['The stars', 'in the dark.'], ans: 'are', opts: ['is', 'am', 'are'] },
    { g: 7, ar: 'الملكة في السيارة.', en: ['The queen', 'in the car.'], ans: 'is', opts: ['is', 'am', 'are'] },
    { g: 7, ar: 'أسماك القرش سريعة.', en: ['The sharks', 'quick.'], ans: 'are', opts: ['is', 'am', 'are'] },
    { g: 7, ar: 'أنا في المزرعة.', en: ['I', 'at the farm.'], ans: 'am', opts: ['is', 'am', 'are'] },
    { g: 7, ar: 'سحابة داكنة', en: ['a', 'cloud'], ans: 'dark', opts: ['dark', 'cloud', 'is'], note: 'الصفة قبل الاسم' },
  ];
  const SENTENCE_FROM = 3;
  // The hunt needs enough to find: when a sound is rare in the island's story, these lines
  // join it (same rule: only sounds learned so far).
  const STORY_MORE = {
    c: 'A cat can nap in a cap.', k: 'A kid kicks. Kit skips.', h: 'A hen hid.', r: 'A red rat ran.', m: 'Mad men met a ram.', d: 'Dad had a red hen.',
    o: 'A dog got on top.', l: 'A lad let Lil hop on a log.', f: 'A fat frog had fun.', b: 'Ben bit a bun.',
    ai: 'A snail got paint on its tail. It sat on a nail.', j: 'Jed jogs and Jan jumps.', oa: 'A toad sat on the road.', ie: 'Ted cried. He tied a red tie and had pie.', ee: 'I see a deep green tree.', or: 'A fork and a horn fell in the storm.',
    z: 'Zip! Zap! Zig and Zag buzz.', w: 'A wet wig hung in the wind.', ng: 'Sing a long song.', v: 'A vet had a velvet vest.', oo: 'A spoon is in the food. Look!',
    y: 'A yak can yell. Yap, yap!', ch: 'The chick had chips and much lunch.', sh: 'A fish dish is in the shop.', th: 'This path is thin.',
    qu: 'The quick queen had a quilt. Quack!', ou: 'A loud shout! A round cloud is out.', oi: 'Boil the oil. Join us.', ue: 'The glue is blue. It is true.', er: 'Her sister got a letter at dinner.',
  };
  const storyFor = (g, s) => GROUPS[g].story + (STORY_MORE[s] ? ' ' + STORY_MORE[s] : '');
  // Spelling pieces: two-letter sounds first, so "sh" beats "s" and "ee" beats "e".
  const DIGRAPHS = ['sh', 'ch', 'th', 'ng', 'qu', 'ck', 'll', 'ss', 'ff', 'ai', 'oa', 'ie', 'ee', 'or', 'oo', 'ou', 'oi', 'ue', 'er', 'ar'];
  // One group = 5 short stations in lesson order (new sounds → read → say → play → review).
  const STATIONS = [
    { icon: '👂', name: 'الأصوات الجديدة', en: 'New sounds', secs: ['english-dna', 'english-selectors'] },
    { icon: '🪄', name: 'ركّب واقرا', en: 'Blend & read', secs: ['english-blend', 'english-missing'] },
    { icon: '💬', name: 'اسمع وانطق', en: 'Listen & say', secs: ['english-listen', 'english-cluster'] },
    { icon: '🎯', name: 'العب', en: 'Play', pick: true, secs: ['english-wheel', 'english-cups', 'english-xo'] },
    { icon: '📚', name: 'اقرا وراجع', en: 'Read & review', pick: true, secs: ['english-speed', 'english-sentence', 'english-story'] },
    // for fun: it never counts in the group's progress
    { icon: '🎲', name: 'ألعاب إضافية', en: 'Extra games', secs: ['english-extra'] },
  ];
  const CORE = STATIONS.length - 1;
  let extraGame = '';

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
    { img: 'scene-festival.jpg', ar: () => 'اختار أي لعبة تعجبك 🕹️', en: () => 'Pick any game you like!' },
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

  // the page's language: Arabic, or English when the site is switched to it
  const T = (ar, en) => (typeof currentLang !== 'undefined' && currentLang === 'en' ? en : ar);
  const $ = id => document.getElementById(id);
  // the animated picture of an emoji when there is one (lesson-journey.js), the emoji itself otherwise
  const iconHtml = (emoji, size) => (window.JameaJourney && window.JameaJourney.notoIcon ? window.JameaJourney.notoIcon(emoji, size) : emoji);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
  // a full 3×3 board: a short list repeats from its start
  const nine = a => (a.length ? Array.from({ length: 9 }, (_, i) => a[i % a.length]) : []);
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
  window.jameaEnSounds = SOUNDS;      // english-levels.js teaches with the same key words and tips

  // Sounds learned up to group g (0-based), plus ck and doubled letters.
  function learned(g) {
    const set = new Set(['ck', 'll', 'ss', 'ff']);
    GROUPS.slice(0, g + 1).forEach(gr => gr.sounds.forEach(s => set.add(s)));
    return set;
  }
  const decodable = (w, g) => { const k = learned(g); return enPieces(w).every(p => k.has(p)); };

  // A young, lively recorded voice when there is a clip; the browser's voice otherwise.
  const slug = t => String(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  // Only these words have a recorded clip; asking for others would be a failed request per word.
  const CLIPS = new Set(['apple', 'bat', 'cat', 'the-cat-is-big']);
  let clip = null, speaking = 0;
  function speakEn(text) {
    if (!text) return;
    const turn = ++speaking;                      // a newer word cancels the fallback of an older one
    try { speechSynthesis.cancel(); } catch (e) {}
    if (clip) clip.pause();
    clip = null;
    const voice = window.JameaVoice;
    if (voice && voice.has && voice.has('en:' + slug(text))) { voice.play('en:' + slug(text)); return; }
    const name = slug(text);
    if (!CLIPS.has(name)) { browserVoice(text); return; }
    const tryPlay = (bases) => {
      if (turn !== speaking) return;
      if (!bases.length) { browserVoice(text); return; }
      clip = new Audio(bases[0] + name + '.wav');
      clip.play().catch(() => tryPlay(bases.slice(1)));
    };
    tryPlay(['/audio/en/', '/public/audio/en/']);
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

  // The jigsaw card, which also says the word when its pieces snap together.
  function read(word) {
    return typeof _readGate === 'function' ? _readGate(word, undefined, { pieces: enPieces(word), puzzle: true }) : Promise.resolve(true);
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
  function saveProg(p) { try { localStorage.setItem(progKey(), JSON.stringify(p)); } catch (e) {} window.JameaSync.touch(); }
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
          ${open && !done && st ? `<span class="en-stop-prog">${Math.min(st, CORE)}/${CORE}</span>` : ''}
          ${i === cur ? artImg('ship.png', 'en-stop-ship', '') : ''}
        </button>
        <div class="en-stop-label">
          <span class="en-stop-name">${T(isl.ar + ' · ', '')}<span class="en-font" dir="ltr">${esc(isl.name)}</span></span>
          <span class="en-stop-sounds en-font" dir="ltr">${gr.sounds.join(' ')}</span>
          ${i === cur ? `<span class="en-path-here">⛵ ${T('مركبك هنا · ابدأ', 'You are here · Start')}</span>` : ''}
        </div>
      </div>`;
    }).join('');
    const t = $('english-teacher-open');
    if (t) t.textContent = p.open ? T('🔒 ارجع اقفل المجموعات (بالترتيب)', '🔒 Lock the groups again') : T('🔓 افتح كل المجموعات (للمعلم)', '🔓 Open all groups (teacher)');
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

  function renderNavLabel() {
    const gr = GROUPS[group];
    $('english-nav-label').dir = T('rtl', 'ltr');
    $('english-nav-label').textContent = T(`الإنجليزية · المجموعة ${group + 1} من ${GROUPS.length}: ${gr.sounds.join(' ')}`, `English · Group ${group + 1} of ${GROUPS.length}: ${gr.sounds.join(' ')}`);
  }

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

    renderNavLabel();
    $('english-title-text').textContent = T(ISLANDS[group].ar + ' · ', '') + ISLANDS[group].name;
    $('english-group-prev').disabled = group === 0;
    $('english-group-next').disabled = group === GROUPS.length - 1 || !unlocked(p, group + 1);
    $('english-group-count').textContent = `${group + 1} / ${GROUPS.length}`;

    renderBlend(words);
    renderMissing(gr.words);
    englishXO.init(words.slice(0, 9));
    try { renderWheel(null, 'english'); } catch (e) { console.warn('wheel(english):', e); }
    try { speedReadRestart('english'); } catch (e) { console.warn('speed(english):', e); }
    try { trickyCupsRestart('english'); } catch (e) { console.warn('cups(english):', e); }
    visit++;
    newPair(true); newCluster(true);
    if (group + 1 >= SENTENCE_FROM) newSentence(true);
    pickSound(gr.sounds[0], true);
    _showScreen('english-screen');
    const d = stationsDone(p, group), first = STATIONS.findIndex((s, j) => j < CORE && !d[j]);
    attachExtra();
    showStation(first < 0 ? 0 : first);
  }

  /* ---------- stations: show one stop at a time ---------- */
  // The returned games play with one sound of the group: the one most of its words have.
  function attachExtra() {
    if (!window.JameaExtra) return;
    const gr = GROUPS[group], all = gr.words.map(w => w[0]);
    const having = s => all.filter(w => enPieces(w).includes(s));
    const s = gr.sounds.filter(x => all.length - having(x).length > 1).sort((a, b) => having(b).length - having(a).length)[0] || gr.sounds[0];
    const known = WORD_BANK.filter(w => decodable(w, group));
    window.jameaEnGroup = { letter: s, words: [...having(s), ...known.filter(w => enPieces(w).includes(s))].slice(0, 12), others: known.filter(w => !w.includes(s)).slice(0, 40) };
    const layout = document.querySelector('#english-screen .letter-layout');
    window.JameaExtra.attach('english-screen', layout);
    if (!$('english-extra')) {
      const chips = document.createElement('div');
      chips.id = 'english-extra'; chips.className = 'lj-pick'; chips.dataset.section = 'english-extra';
      chips.onclick = e => { const b = e.target.closest('[data-x]'); if (b) { extraGame = b.dataset.x; showStation(CORE); } };
      layout.insertBefore(chips, layout.querySelector('.xg'));
    }
  }
  function showExtra() {
    const games = [...document.querySelectorAll('#english-screen .xg:not(.stage-hidden)')];
    if (!games.length) return;
    if (!games.some(g => g.dataset.section === extraGame)) extraGame = games[0].dataset.section;
    $('english-extra').innerHTML = games.map(g => {
      const on = g.dataset.section === extraGame;
      return `<button type="button" class="lj-chip${on ? ' is-on' : ''}" data-x="${g.dataset.section}" aria-pressed="${on}">${g.querySelector('.stage-title').textContent}</button>`;
    }).join('');
    games.forEach(g => g.classList.toggle('en-off', g.dataset.section !== extraGame));
    window.JameaExtra.start(extraGame);
  }
  document.addEventListener('jamea:lang', () => {
    renderEnglishPath();
    if (!onEnglish()) {
      if ($('english-letter-screen').offsetParent) { letterBridge(); doneLabel(); renderShapes(letterWords(letter, group)); }
      return;
    }
    renderNavLabel();
    $('english-title-text').textContent = T(ISLANDS[group].ar + ' · ', '') + ISLANDS[group].name;
    attachExtra(); pickSound(sound, true); showStation(station); newPair(false); newCluster(); if (group + 1 >= SENTENCE_FROM) newSentence();
  });

  // On a phone a station with several games shows one, with chips for the rest (english.css hides .en-unpicked).
  const PICK_NAMES = { 'english-wheel': ['🎡 العجلة', '🎡 Wheel'], 'english-cups': ['👀 الأكواب', '👀 Cups'], 'english-xo': ['❌ إكس أو', '❌ XO'],
    'english-speed': ['⚡ قراءة سريعة', '⚡ Speed'], 'english-sentence': ['🧱 كمّل الجملة', '🧱 Sentence'], 'english-story': ['📖 القصة', '📖 Story'] };
  const picked = {};
  function showPick() {
    let host = $('english-pick');
    if (!host) {
      host = document.createElement('div');
      host.id = 'english-pick'; host.className = 'lj-pick';
      host.onclick = e => { const b = e.target.closest('[data-p]'); if (b) { picked[station] = b.dataset.p; showPick(); } };
      const first = document.querySelector('#english-screen [data-section]');
      first.parentElement.insertBefore(host, first);
    }
    const on = STATIONS[station].pick ? [...document.querySelectorAll('#english-screen [data-section]:not(.en-off)')] : [];
    if (on.length && !on.some(s => s.dataset.section === picked[station])) picked[station] = on[0].dataset.section;
    host.hidden = on.length < 2;
    host.innerHTML = on.map(s => { const name = s.dataset.section, is = name === picked[station];
      return `<button type="button" class="lj-chip${is ? ' is-on' : ''}" data-p="${name}" aria-pressed="${is}">${T(...PICK_NAMES[name])}</button>`; }).join('');
    document.querySelectorAll('#english-screen [data-section]').forEach(s => s.classList.toggle('en-unpicked', on.includes(s) && s.dataset.section !== picked[station]));
  }

  function showStation(i, scroll) {
    station = Math.max(0, Math.min(STATIONS.length - 1, +i || 0));
    const sentenceOn = group + 1 >= SENTENCE_FROM;
    const done = stationsDone(prog(), group);
    document.querySelectorAll('#english-screen [data-section]').forEach(sec => {
      const name = sec.dataset.section;
      const on = STATIONS[station].secs.includes(name) && (name !== 'english-sentence' || sentenceOn);
      sec.classList.toggle('en-off', !on);
    });
    if (station === CORE) showExtra();
    showPick();
    let n = 0;
    document.querySelectorAll('#english-screen [data-section]:not(.en-off) .section-badge').forEach(b => { b.textContent = String(++n); });
    $('english-stations').innerHTML = STATIONS.map((s, j) =>
      `<button type="button" class="en-station${j === station ? ' is-on' : ''}${done[j] ? ' is-done' : ''}" onclick="englishStation(${j})" aria-current="${j === station ? 'step' : 'false'}">
        <span class="en-station-dot" aria-hidden="true">${done[j] && j !== station ? '✓' : iconHtml(s.icon, 26)}</span><span class="en-station-name">${T(s.name, s.en)}</span>
      </button>`).join('');
    renderScene();
    renderNextBtn();
    document.querySelector('#english-screen .en-map-back').textContent = T('🗺️ ارجع للخريطة', '🗺️ Back to the map');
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
        <span class="en-scene-place">${T(isl.ar + ' · ', '')}<span class="en-font" dir="ltr">${esc(isl.name)}</span></span>
        ${T(`<p class="en-scene-say">${sc.ar(isl)}</p>`, '')}
        <button type="button" class="en-scene-en en-font" dir="ltr" onclick="speakEn(this.textContent)">${esc(sc.en(isl))}</button>
      </div>`;
  }
  const two = (ar, en) => T(`<span>${ar}</span><small>${en}</small>`, `<span>${en}</span>`);
  function renderNextBtn() {
    const btn = $('english-station-next');
    if (!btn) return;
    const ready = station === CORE || canLeave();
    const last = station === CORE - 1;
    const nx = STATIONS[station + 1];
    btn.classList.toggle('is-waiting', !ready);
    btn.setAttribute('aria-disabled', String(!ready));
    btn.innerHTML = !ready
      ? two('جرّب نشاط واحد الأول 👆', 'Try one activity first')
      : station === CORE
        ? two('ارجع لآخر محطة 📚', 'Back to the last station')
      : last
        ? two('خلّصت المجموعة 🎉', 'Finish the group')
        : two(`المحطة الجاية: ${nx.icon} ${nx.name}`, `Next station: ${nx.en} · ${station + 2} / ${CORE}`);
  }
  function stationNext() {
    if (station === CORE) { showStation(CORE - 1, true); return; }
    if (!canLeave()) {
      try { showToast(T('👆 جرّب نشاط واحد في المحطة دي الأول', '👆 Try one activity in this station first')); } catch (e) {}
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const p = prog();
    p.st = p.st || {};
    const d = p.st[group] = stationsDone(p, group).slice();
    const firstTime = !d[station];
    d[station] = true;
    if (station < CORE - 1) { saveProg(p); if (firstTime) stars(2); showStation(station + 1, true); return; }
    p.done = [...new Set([...(p.done || []), group])];
    saveProg(p);
    sectionComplete(`Group ${group + 1}`);
    setTimeout(englishToMap, 1600);
  }
  function englishToMap() {
    backToDashboard();
    setDashTrack('en');
    // the levels are above: go down to "you are here" on the islands
    setTimeout(() => {
      const here = document.querySelector('.en-stop.is-current');
      if (here) here.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }, 120);
  }
  window.englishStation = i => showStation(i, true);
  window.englishStationNext = stationNext;
  window.englishToMap = englishToMap;

  // Choose one sound of the group: hero, key word, bridge, and the story hunt.
  function pickSound(s, quiet) {
    const gr = GROUPS[group];
    sound = gr.sounds.includes(s) ? s : gr.sounds[0];
    const [key, pic, bridge, englishTip] = SOUNDS[sound];
    const doneL = lettersDone(prog(), group);
    $('english-sound-selector').innerHTML = gr.sounds.map(k => {
      const [kw, kp] = SOUNDS[k], ok = doneL.includes(k);
      return `<button type="button" class="en-letter-card${ok ? ' is-done' : ''}" onclick="openEnglishLetter('${k}')" aria-label="Open the letter ${k}">
        <span class="en-letter-glyph en-font" dir="ltr">${k}</span>
        <span class="en-letter-key"><span aria-hidden="true">${iconHtml(kp, 28)}</span> <span class="en-font" dir="ltr">${kw}</span></span>
        <span class="en-letter-go">${ok ? T('✓ خلص', '✓ Done') : T('افتح الحرف ←', 'Open →')}</span>
      </button>`;
    }).join('');
    $('ui-hero-english').textContent = sound;
    $('english-key-word').textContent = `${sound} · ${key} ${pic}`;
    $('english-bridge').textContent = T(bridge, englishTip);
    // single letters match both cases (P in "Pip"); pairs match as written or capitalised
    const rx = sound.length === 1 ? `[${sound}${sound.toUpperCase()}]` : `(?:${sound}|${sound[0].toUpperCase()}${sound.slice(1)})`;
    renderNumberedText(storyFor(group, sound), rx, 'ui-english-story-text', 'english_story');
    $('english-story-sound').textContent = sound;
    if (!quiet) { speakEn(key); markTried(); }
  }
  window.englishPickSound = s => pickSound(s, false);
  window.englishGroupStep = d => openEnglishGroup(group + d);

  /* ---------- 1. Blend it: phonics pieces, left to right ---------- */
  function renderBlend(words) {
    $('ui-english-blend').innerHTML = words.slice(0, 9).map((w, i) => {
      const cells = enPieces(w).map((p, j) => `<div class="split-cell ${['s-red', 's-blue', 's-dark'][j % 3]}">${p}</div>`).join('');
      return `<button type="button" class="split-box en-blend" data-word="${esc(w)}" aria-label="${esc(w)}"><span class="en-blend-num">${i + 1}</span>${cells}</button>`;
    }).join('');
  }
  document.addEventListener('click', e => {
    const box = e.target.closest('#ui-english-blend .en-blend');
    if (!box || box.classList.contains('done')) return;
    const w = box.dataset.word;
    read(w).then(ok => {
      if (ok !== true) return;
      box.classList.add('done'); stars(1);
      if (!document.querySelector('#ui-english-blend .en-blend:not(.done)')) setTimeout(() => sectionComplete('Blend it'), 400);
    });
  });

  /* ---------- 2. Missing sound: the vowel piece is gone ---------- */
  function renderMissing(list) {
    const known = [...learned(group)].filter(s => VOWEL_SOUNDS.includes(s));
    const mine = GROUPS[group].sounds;
    const cards = shuffle(list).slice(0, 6);
    $('english-missing-found').textContent = '0';
    $('english-missing-total').textContent = cards.length;
    $('ui-english-missing-grid').innerHTML = cards.map(([w, p], i) => {
      const pieces = enPieces(w);
      const vowels = pieces.map((x, j) => [x, j]).filter(([x]) => VOWEL_SOUNDS.includes(x));
      const [ans, vi] = vowels.find(([x]) => mine.includes(x)) || vowels[0];
      const shown = pieces.map((c, j) => j === vi ? '<span class="missing-gap"></span>' : c).join('');
      const opts = shuffle([ans, ...shuffle(known.filter(x => x !== ans)).slice(0, 3)]);
      return `<div class="missing-card en-missing" id="english-mcard-${i}" data-word="${esc(w)}" data-vowel="${ans}">
        <div class="en-missing-pic" aria-hidden="true">${iconHtml(p, 52)}</div>
        <div class="missing-word en-font" dir="ltr">${shown}</div>
        <div class="missing-opts">${opts.map(o => `<button type="button" class="missing-opt en-font" data-o="${o}">${o}</button>`).join('')}</div>
      </div>`;
    }).join('');
  }
  document.addEventListener('click', e => {
    const btn = e.target.closest('.en-missing:not(.enl-missing) .missing-opt');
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
      _readGateLater(card.dataset.word, 700, card);
    } else {
      btn.classList.add('shake'); speakEn(card.dataset.word);
      try { playTone(200, 'sawtooth', 0.2, 0.1); } catch (err) {}
      setTimeout(() => btn.classList.remove('shake'), 400);
    }
  });

  /* ---------- 3. XO on the group's words ---------- */
  const englishXO = createXOEngine('english-xoBoard', 'english-winLine');
  window.initEnglishXO = () => englishXO.init(GROUPS[group].words.map(w => w[0]).slice(0, 9));

  /* ---------- a round: some cards, then the result and "play again" ---------- */
  const ROUND = 8;
  const boxOf = cls => document.querySelector('#english-screen .' + cls);
  function clearEnd(cls) {
    const box = boxOf(cls), old = box.querySelector('.en-over');
    if (old) old.remove();
    box.classList.remove('is-over');
  }
  function showEnd(cls, text, again) {
    clearEnd(cls);
    const box = boxOf(cls), d = document.createElement('div');
    d.className = 'xg-end en-over';
    d.innerHTML = `<span aria-hidden="true">${iconHtml('🏆', 82)}</span><b>${T('أحسنت!', 'Well done!')}</b><p>${text}</p><button type="button" class="xg-go">${T('العب مرة أخرى', 'Play again')}</button>`;
    d.querySelector('button').onclick = again;
    box.append(d); box.classList.add('is-over');
    stars(3);
    try { playVictorySound(); } catch (e) {}
  }
  // the next card comes after a pause, unless the child opened another group meanwhile
  let visit = 0;
  const later = (ms, fn) => { const mine = visit; setTimeout(() => { if (mine === visit) fn(); }, ms); };
  const firstTry = (n, of) => T(`${n} من ${of} من أول محاولة`, `${n} of ${of} on the first try`);

  /* ---------- 4. Listen & choose: e/i, p/b, f/v, i/ee ---------- */
  let pairNow = null, pairAns = '', pairScore = 0, pairAt = 0, pairClean = true;
  // Is there anything to play this word with: the teacher's recording, a clip, or an English voice?
  function canSay(w) {
    if (window.JameaVoice && JameaVoice.has('en:' + slug(w)) || CLIPS.has(slug(w))) return true;
    try { return speechSynthesis.getVoices().some(v => /^en/i.test(v.lang)); } catch (e) { return false; }
  }
  function pairHelp() {
    const say = !pairNow || canSay(pairNow[0]) && canSay(pairNow[1]);
    boxOf('en-listen-btn').hidden = !say;
    let help = $('english-listen-peek');
    if (!help) {
      help = document.createElement('div');
      help.id = 'english-listen-peek'; help.className = 'xg-row';
      boxOf('en-listen-btn').after(help);
    }
    help.hidden = say;
    help.innerHTML = say ? '' : `<button type="button" class="xg-soft">${T('للمعلم: اضغط مطولًا لترى الكلمة وقُلها', 'Teacher: hold to see the word, then say it')}</button><span class="xg-peek en-font" dir="ltr" aria-live="polite"></span>`;
    if (!say) window.JameaExtra.peek(help.firstChild, help.lastChild, () => esc(pairAns));
    $('english-listen-msg').textContent = say ? T('اضغط 🔊 واسمع، ثم اختار الكلمة', 'Tap 🔊, listen, then choose') : T('اسمع المعلم، ثم اختار الكلمة', 'Listen to your teacher, then choose');
  }
  try { speechSynthesis.addEventListener('voiceschanged', () => { if (pairNow && pairAns) pairHelp(); }); } catch (e) {}
  function pairsNow() {
    const ok = PAIRS.filter(p => p.every(w => decodable(w, group)));
    // pairs that use a sound of this group come first
    const mine = ok.filter(p => p.some(w => enPieces(w).some(x => GROUPS[group].sounds.includes(x))));
    return mine.length && Math.random() < 0.6 ? mine : ok;
  }
  function newPair(reset) {
    if (reset) { pairScore = 0; pairAt = 0; $('english-listen-score').textContent = '0'; }
    clearEnd('en-listen');
    if (pairAt >= ROUND) { showEnd('en-listen', firstTry(pairScore, ROUND), () => newPair(true)); return; }
    pairClean = true;
    const list = pairsNow();
    pairNow = shuffle(pick(list.filter(p => p !== pairNow)) || list[0]); pairAns = pick(pairNow);
    $('english-listen-pair').innerHTML = pairNow.map(w => `<button type="button" class="en-pair-btn en-font" data-w="${esc(w)}">${esc(w)}</button>`).join('');
    pairHelp();
  }
  let speakPulse = 0;
  window.englishListenPlay = () => {
    const btn = boxOf('en-listen-btn');
    clearTimeout(speakPulse);
    btn.classList.remove('is-speaking');
    void btn.offsetWidth;                         // a second tap starts the ring again
    btn.classList.add('is-speaking');
    speakPulse = setTimeout(() => btn.classList.remove('is-speaking'), 600);
    speakEn(pairAns);
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('#english-listen-pair .en-pair-btn');
    if (!b || !pairAns) return;
    if (b.dataset.w === pairAns) {
      b.classList.add('right'); pairAns = '';
      pairAt++; if (pairClean) pairScore++;
      $('english-listen-score').textContent = String(pairScore);
      $('english-listen-msg').textContent = `${T('ودن ذهب! 👂', 'Great listening! 👂')} ${pairAt}/${ROUND}`;
      stars(1); later(1300, () => newPair(false));
    } else {
      b.classList.add('wrong'); pairClean = false;
      $('english-listen-msg').textContent = T('اسمع تاني 👂', 'Listen again 👂');
      try { playTone(200, 'sawtooth', 0.2, 0.1); } catch (err) {}
    }
  });

  /* ---------- 5. Fix the extra vowel (consonant clusters) ---------- */
  let cl = null, clDeck = [], clAt = 0, clGood = 0, clClean = true;
  function newCluster(reset) {
    if (reset === true) { clDeck = shuffle(CLUSTERS.filter(c => decodable(c[0], group))).slice(0, ROUND); clAt = 0; clGood = 0; }
    clearEnd('en-cluster');
    if (clAt >= clDeck.length) { cl = null; showEnd('en-cluster', firstTry(clGood, clDeck.length), () => newCluster(true)); return; }
    cl = clDeck[clAt]; clClean = true;
    $('english-cluster-pic').innerHTML = iconHtml(cl[1], 68);
    $('english-cluster-msg').textContent = T('في صوت زيادة احنا بنزوّده بالعربي، دوس عليه', 'One sound is extra. Tap it!') + ` ${clAt + 1}/${clDeck.length}`;
    $('english-cluster-tiles').innerHTML = cl[2].map((c, i) =>
      `<button type="button" class="en-tile en-font${VOWEL_SOUNDS.includes(c) ? ' is-vowel' : ''}" data-i="${i}">${c}</button>`).join('');
  }
  document.addEventListener('click', e => {
    const t = e.target.closest('#english-cluster-tiles .en-tile');
    if (!t || !cl) return;
    if (+t.dataset.i === cl[3]) {
      t.classList.add('gone');
      const c = cl; cl = null;
      if (clClean) clGood++;
      clAt++;
      $('english-cluster-msg').textContent = `${T('كده صح:', 'Right:')} ${c[0]}`;
      const mine = visit;
      read(c[0]).then(ok => {
        if (ok === true) stars(1);
        if (mine === visit) later(500, () => newCluster());
      });
    } else {
      t.classList.add('shake'); setTimeout(() => t.classList.remove('shake'), 400); clClean = false;
      $('english-cluster-msg').textContent = T('ده من الكلمة. دوّر على الصوت اللي احنا زوّدناه', 'That one belongs. Find the sound we added');
    }
  });
  window.englishClusterNext = () => { if (cl) { clAt++; newCluster(); } else if (boxOf('en-cluster').classList.contains('is-over')) newCluster(true); };

  /* ---------- 6. Build the sentence (from group 3) ---------- */
  let sNow = null, sDeck = [], sAt = 0, sGood = 0, sClean = true;
  function newSentence(reset) {
    if (reset === true) {
      // this island's own sentences first; the ones before fill the round if it has fewer than six
      sDeck = shuffle(shuffle(SENTENCES.filter(s => s.g <= group + 1)).sort((a, b) => (b.g === group + 1) - (a.g === group + 1)).slice(0, 6)); sAt = 0; sGood = 0;
    }
    clearEnd('en-sentence');
    if (sAt >= sDeck.length) { sNow = null; showEnd('en-sentence', firstTry(sGood, sDeck.length), () => newSentence(true)); return; }
    sNow = sDeck[sAt]; sClean = true;
    const note = sNow.note ? ' · ' + T(sNow.note, 'Describing word first') : '';
    $('english-sentence-ar').innerHTML = `<span lang="ar" dir="rtl">${esc(sNow.ar)}</span><span>${esc(note)}</span>`;
    $('english-sentence-en').innerHTML = `${esc(sNow.en[0])} <span class="en-blank">&nbsp;</span> ${esc(sNow.en[1])}`;
    $('english-sentence-opts').innerHTML = shuffle(sNow.opts).map(o => `<button type="button" class="en-chip en-font" data-o="${o}">${o}</button>`).join('');
    $('english-sentence-msg').textContent = `${sAt + 1}/${sDeck.length}`;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('#english-sentence-opts .en-chip');
    if (!b || !sNow) return;
    if (b.dataset.o === sNow.ans) {
      const s = sNow;
      sNow = null;                        // solved: more taps do nothing until the next one
      b.classList.add('right'); sAt++; if (sClean) sGood++;
      $('english-sentence-en').querySelector('.en-blank').textContent = s.ans;
      $('english-sentence-msg').textContent = T('جملة كاملة!', 'Well done!');
      const full = `${s.en[0]} ${s.ans} ${s.en[1]}`;
      speakEn(full); stars(1); later(2200, () => newSentence());
    } else {
      b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 400); sClean = false;
      $('english-sentence-msg').textContent = sNow.note ? T('فكّر: في الإنجليزي الصفة بتيجي قبل الاسم', 'Think: the describing word comes first') : T('فكّر: مين؟ واحد ولا كتير؟ ولا «أنا»؟', 'Think: one, many, or I?');
    }
  });
  window.englishSentenceNext = () => { if (sNow) { sAt++; newSentence(); } else if (boxOf('en-sentence').classList.contains('is-over')) newSentence(true); };

  /* ============================================================
     LETTER PAGE: the Arabic letter games, on one English sound
     ------------------------------------------------------------
     Opened from the island's letter cards. Every word on the page
     holds the sound and uses only the sounds learned so far.
     ============================================================ */
  // Decodable words; each letter page keeps the ones that hold its sound.
  const WORD_BANK = (
    'sat sit sip sap spin snap spit pin pan pat pit tap tip tin tan nap nip ant pant pants pins naps taps tips pats sits spat at an as it in is ' +
    'cat cats cap caps can scan camp crisp kid kids kit kits kin skip skin kick hat hit hen him hip hid had hand hint red rat ran rip rim rid ram rest trip drip ' +
    'man map mat met men mad mid dim mist dad did den sad pad dip pen ten net set pet nest step end desk tent ' +
    'dog dig bug bus big bag bat bed bin bun bib cab tub rub gap leg log hug rug gum got fog hop hot pot top mop not lot rod cot on sun cup nut mud run hut fun but up ' +
    'lip lid lap let lab flag clap slip lamp fan fit fig fat fed fin frog gift lift belt bell doll hill fill puff off golf ' +
    'rain snail tail sail mail nail paint train pain jam jet jog jug jump jab jig boat goat coat road soap toad loaf foam pie tie lie cried fried tried ' +
    'bee tree feet see seed deep keep green sleep need feel corn fork horn sort torn born storm port ' +
    'zip zap zag buzz fizz zoo zest web wet win wig wag swim twin wind king ring wing sing long song bang hang swing van vans vet vets vest visit velvet ' +
    'moon book foot food cook look soon spoon hook wood boot roof yes yet yam yak yell yap yum fox box six mix fix wax ox ' +
    'chick chip chop chin chat much rich lunch bench chest ship shop fish dish shed shell rush cash wish shut bath moth path thin thick with this that then them ' +
    'queen quit quick quack quiz quilt out cloud mouth shout loud proud found round sound coin oil boil soil foil join point ' +
    'blue glue clue true due rescue value argue statue her letter sister hammer dinner better butter summer car star farm shark park dark jar arm card cart'
  ).split(' ');
  const PICS = Object.assign({}, ...GROUPS.map(gr => Object.fromEntries(gr.words)), {
    sun: '☀️', bed: '🛏️', bag: '👜', bus: '🚌', hat: '🎩', hen: '🐔', map: '🗺️', van: '🚐', fish: '🐟', ship: '🚢', box: '📦',
    frog: '🐸', flag: '🚩', lamp: '💡', drum: '🥁', tent: '⛺', bell: '🔔', hill: '⛰️', train: '🚆', nail: '💅',
    boat: '⛵', goat: '🐐', soap: '🧼', fork: '🍴', horn: '📯', storm: '⛈️', ring: '💍', sing: '🎤', swim: '🏊',
    spoon: '🥄', food: '🍲', boot: '👢', chin: '🧔', chip: '🍟', dish: '🍽️', shell: '🐚', path: '🛤️',
    quilt: '🛏️', quiz: '❓', duck: '🦆', oil: '🛢️', point: '👉', glue: '🧴', star: '⭐', jar: '🏺', arm: '💪', card: '🃏',
    six: '6️⃣', ten: '🔟', cup: '☕', dog: '🐶', cat: '🐱', bat: '🦇', jam: '🍓', jet: '✈️', web: '🕸️',
  });
  window.jameaEnPics = PICS;          // montessori-games.js shows the decodable words with the same pictures
  const SHORT_VOWELS = ['a', 'e', 'i', 'o', 'u'];
  const isVowel = s => VOWEL_SOUNDS.includes(s);
  let letter = 's';

  // Only words that hold the sound: a short list repeats its words (the games do that themselves).
  const letterWords = (s, g) => [...new Set(WORD_BANK.filter(w => enPieces(w).includes(s) && decodable(w, g)))];
  // A syllable tile must sound the way it is taught: c is /k/ only before a, o, u; an r or a c after
  // a vowel changes it; and he, go, the… are read with another vowel.
  const NOT_A_BEAT = new Set(['he', 'me', 'we', 'be', 'she', 'ye', 'the', 'go', 'no', 'so', 'do', 'to', 'lo', 'ho', 'yo', 'who', 'you', 'thou', 'war', 'wor', 'wa', 'of', 'quu', 'que', 'quo']);
  const goodBeat = x => !NOT_A_BEAT.has(x) && !/^(c[ei]|gee|gie)/.test(x) && !/^[aeiou][rc]$/.test(x);
  // Two-sound syllables with the letter: s+a, a+s (a consonant); t+a, a+t (a vowel).
  function syllablesFor(s, g) {
    const k = learned(g);
    const vowels = SHORT_VOWELS.filter(v => k.has(v));
    const noEnd = ['h', 'w', 'y', 'j', 'qu', 'v'], noStart = ['ng', 'x', 'ck'];
    let front = [], back = [];
    if (isVowel(s)) {
      const cons = [...k].filter(c => !isVowel(c) && !['ck', 'll', 'ss', 'ff', 'qu', 'ng', 'x'].includes(c));
      // beats that start a word they can read come last, so the slice keeps them
      const starts = x => WORD_BANK.some(w => w.startsWith(x) && decodable(w, g) && enPieces(w).includes(s));
      front = cons.map(c => c + s).filter(goodBeat).sort((p, q) => starts(p) - starts(q)).slice(-6);
      if (SHORT_VOWELS.includes(s)) back = cons.filter(c => !noEnd.includes(c)).map(c => s + c).filter(goodBeat).slice(-6);
    } else {
      if (!noStart.includes(s)) front = vowels.map(v => s + v).filter(goodBeat);
      if (!noEnd.includes(s)) back = vowels.map(v => v + s).filter(goodBeat);
    }
    const out = [];
    for (let i = 0; i < Math.max(front.length, back.length); i++) { if (front[i]) out.push(front[i]); if (back[i]) out.push(back[i]); }
    // few beats so far (c has only «ca» on its island): the letter with the rest of a word, c + at
    if (!isVowel(s) && out.length < 6) letterWords(s, g).filter(w => enPieces(w)[0] === s && w !== s).forEach(w => { if (out.length < 9 && !out.includes(w)) out.push(w); });
    return out.slice(0, 9);
  }
  const lettersDone = (p, g) => (p.lt && p.lt[g]) || [];

  function doneLabel() {
    const nx = GROUPS[group].sounds[GROUPS[group].sounds.indexOf(letter) + 1];
    $('enletter-done').innerHTML = nx
      ? two(`خلّصت الحرف ✓ · الحرف الجاي: <span class="en-font" dir="ltr">${nx}</span>`, `Done ✓ Next letter: ${nx}`)
      : two('خلّصت حروف الجزيرة ✓', 'Back to the island');
  }

  function letterBridge() {
    const [, , bridge, englishTip] = SOUNDS[letter];
    $('enletter-bridge').textContent = T(bridge, englishTip);
  }

  /* ---------- open a letter ---------- */
  function openEnglishLetter(s) {
    const gr = GROUPS[group];
    letter = gr.sounds.includes(s) ? s : gr.sounds[0];
    const [key, pic] = SOUNDS[letter];
    const i = gr.sounds.indexOf(letter);
    window.activeAdvancedLevel = 'enletter';
    const words = letterWords(letter, group);
    if (!ADVANCED_LEVELS_DB.enletter) ADVANCED_LEVELS_DB.enletter = { words: [], splitWords: [], xoWords: [] };
    setAdvancedLevelWords('enletter', words);

    $('enletter-nav-label').textContent = `English · ${ISLANDS[group].name} · ${letter}`;
    $('ui-hero-enletter').textContent = letter;
    $('enletter-hero-upper').textContent = letter[0].toUpperCase() + letter.slice(1);
    $('enletter-key-word').textContent = `${letter} · ${key} ${pic}`;
    letterBridge();
    $('enletter-count').textContent = `${i + 1} / ${gr.sounds.length}`;
    $('enletter-prev').disabled = i === 0;
    $('enletter-next').disabled = i === gr.sounds.length - 1;
    doneLabel();
    document.querySelector('#english-letter-screen .en-map-back').textContent = T('🏝️ ارجع للجزيرة', '🏝️ Back to the island');

    // extra-games.js plays with these: words with the sound, and readable words without it
    window.jameaEnLetter = { letter, words: words.filter(w => enPieces(w).includes(letter)), others: WORD_BANK.filter(w => decodable(w, group) && !w.includes(letter)) };

    renderMotors(); renderTwo(); renderThree(words); renderShapes(words); renderSplit(words);
    renderLetterMissing(words);
    const rx = letter.length === 1 ? `[${letter}${letter.toUpperCase()}]` : `(?:${letter}|${letter[0].toUpperCase()}${letter.slice(1)})`;
    renderNumberedText(storyFor(group, letter), rx, 'ui-enletter-story-text', 'enletter_story');
    $('enletter-story-sound').textContent = letter;
    try { renderWheel(null, 'enletter'); } catch (e) { console.warn('wheel(enletter):', e); }
    try { speedReadRestart('enletter'); } catch (e) { console.warn('speed(enletter):', e); }
    try { trickyCupsRestart('enletter'); } catch (e) { console.warn('cups(enletter):', e); }
    letterXO.init(words.slice(0, 9));
    // 3×3 as soon as the page is written, also while a board's station is still hidden
    for (const xo of [twoXO, threeXO, splitXO]) {
      try { xo.init(); } catch (e) { console.warn('tile XO(enletter):', e); }
    }

    $('english-screen').style.display = 'none';
    _showScreen('english-letter-screen');
    launchCar();
  }

  // ng and x never start a beat: their vowel comes before them (ing, ox)
  const endsOnly = () => ['ng', 'x'].includes(letter);
  /* 🔧 motors: the letter with each vowel it can take */
  function renderMotors() {
    const vowelPage = isVowel(letter);
    $('enletter-motors-lead').textContent = endsOnly()
      ? T(`الصوت ده بييجي بعد الحرف المتحرك دايماً: i + ${letter} = i${letter}`, `This sound comes after a vowel: i + ${letter} = i${letter}`)
      : vowelPage
      ? `الحرف ده صوت متحرك: كل حرف ساكن يركب قبله يعمل مقطع · Each sound before ${letter} makes a new beat`
      : `الحرف ده محتاج «محرك» صوت متحرك عشان يتنطق: ${letter} + a = ${letter}a`;
    const colors = ['s-red', 's-blue', 's-dark', 's-red', 's-blue'];
    const k = learned(group);
    const parts = vowelPage
      ? syllablesFor(letter, group).filter(x => x.endsWith(letter)).slice(0, 5).map(x => [x.slice(0, x.length - letter.length), letter])
      : endsOnly() ? SHORT_VOWELS.filter(v => k.has(v)).map(v => [v, letter])
      : SHORT_VOWELS.filter(v => k.has(v) && goodBeat(letter + v)).map(v => [letter, v]);
    $('ui-enletter-motors').innerHTML = parts.map(([a, b], j) =>
      `<button type="button" class="enl-motor ${colors[j]}" data-say="${esc(a + b)}">
        <span class="enl-motor-sum en-font">${esc(a)} <b>+</b> ${esc(b)}</span><span class="enl-motor-eq en-font">${esc(a + b)}</span><span class="enl-motor-play" aria-hidden="true">🔊</span>
      </button>`).join('');
  }
  document.addEventListener('click', e => {
    const m = e.target.closest('#ui-enletter-motors .enl-motor');
    if (m) { speakEn(m.dataset.say); m.classList.add('is-heard'); }
  });

  /* 🧩 tile XOs, the same rules as the Arabic letter page: read a tile to claim it */
  function tileXO(containerId, turnId, pieceSel, cellSel) {
    const st = { turn: 'x', claimed: [], active: false, grid: null, reading: false };
    const pieces = () => [...document.querySelectorAll(`#${containerId} ${pieceSel}`)];
    function init() {
      if (!pieces().length) return;
      const list = [..._orderTiles($(containerId), pieceSel, cellSel)];
      Object.assign(st, { turn: 'x', claimed: Array(list.length).fill(null), active: true, grid: _computeGrid(list), reading: false });
      list.forEach((p, i) => {
        p.classList.remove('xo-x', 'xo-o', 'xo-win');
        p.classList.add('xo-clickable');
        p.onclick = () => click(i);
      });
      _coverPuzzleTiles(list, cellSel);
      _updatePuzzleXoTurnUI(turnId, 'x');
    }
    function click(i) {
      if (!st.active || st.claimed[i] || st.reading) return;
      const list = pieces(), piece = list[i];
      if (_puzzleReadThenClaim(st, piece, cellSel, () => click(i),
        () => { st.turn = st.turn === 'x' ? 'o' : 'x'; _updatePuzzleXoTurnUI(turnId, st.turn); })) return;
      st.claimed[i] = st.turn;
      piece.classList.add(st.turn === 'x' ? 'xo-x' : 'xo-o');
      try { playTone(500, 'sine', 0.1, 0.1); } catch (e) {}
      const win = _checkGridXoWin(st.claimed, st.turn, st.grid);
      if (win) {
        st.active = false;
        win.forEach(j => list[j].classList.add('xo-win'));
        const ws = win.map(j => _tileText(list[j], cellSel));
        _xoResult($(containerId), st.turn, init);
        setTimeout(() => { showVictory(ws.join(' · '), `${st.turn.toUpperCase()} WINS! — فاز ${st.turn.toUpperCase()}!`); stars(5); }, 400);
        return;
      }
      if (st.claimed.every(Boolean)) { st.active = false; _xoResult($(containerId), null, init); return; }
      st.turn = st.turn === 'x' ? 'o' : 'x';
      _updatePuzzleXoTurnUI(turnId, st.turn);
    }
    return { init };
  }
  const twoXO = tileXO('ui-enletter-two', 'enletter-two-turn', '.puzzle-wrap', '.piece');
  const threeXO = tileXO('ui-enletter-three', 'enletter-three-turn', '.puzzle-wrap', '.piece');
  const splitXO = tileXO('ui-enletter-split', 'enletter-split-turn', '.split-box', '.split-cell');
  window.englishLetterTwoXO = () => twoXO.init();
  window.englishLetterThreeXO = () => threeXO.init();
  window.englishLetterSplitXO = () => splitXO.init();

  // Puzzle pieces left to right: the first has no hole, the last no nub.
  function puzzle(pieces, hl) {
    return `<div class="puzzle-wrap enl-puzzle">${pieces.map((p, j) => {
      const cls = 'piece en-font' + (j === 0 ? ' no-hole' : '') + (j === pieces.length - 1 ? ' no-nub' : '') + (hl && p === letter ? ' is-target' : '');
      return `<div class="${cls}">${esc(p)}</div>`;
    }).join('')}</div>`;
  }
  function renderTwo() {
    $('ui-enletter-two').innerHTML = nine(syllablesFor(letter, group)).map(x => {
      const at = x.indexOf(letter);
      const parts = at === 0 ? [letter, x.slice(letter.length)] : [x.slice(0, at), letter];
      return puzzle(parts, true);
    }).join('');
  }
  function renderThree(words) {
    const short = words.filter(w => enPieces(w).length === 3);
    const own = words.filter(w => enPieces(w).includes(letter));
    const list = (short.length >= 6 ? short : own.slice().sort((a, b) => enPieces(a).length - enPieces(b).length)).slice(0, 9);
    $('ui-enletter-three').innerHTML = nine(list).map(w => puzzle(enPieces(w), true)).join('');
  }
  function renderSplit(words) {
    const long = words.filter(w => enPieces(w).length >= 4);
    const list = (long.length >= 6 ? long : words.slice().sort((a, b) => enPieces(b).length - enPieces(a).length)).slice(0, 9);
    $('ui-enletter-split').innerHTML = nine(list).map(w =>
      `<div class="split-box enl-split-box">${enPieces(w).map((p, j) =>
        `<div class="split-cell ${p === letter ? 's-red' : ['s-blue', 's-dark'][j % 2]}">${esc(p)}</div>`).join('')}</div>`).join('');
  }

  /* 🔠 big and small, and where the letter sits in a word */
  function renderShapes(words) {
    const big = letter[0].toUpperCase() + letter.slice(1);
    const at = { start: null, middle: null, end: null };
    words.concat(WORD_BANK.filter(w => decodable(w, group))).forEach(w => {
      const p = enPieces(w), i = p.indexOf(letter);
      if (i < 0) return;
      const where = i === 0 ? 'start' : i === p.length - 1 ? 'end' : 'middle';
      if (!at[where]) at[where] = w;
    });
    const mark = w => enPieces(w).map(p => p === letter ? `<b>${esc(p)}</b>` : esc(p)).join('');
    const cell = (k, ar, en) => at[k]
      ? `<button type="button" class="enl-where" data-say="${esc(at[k])}"><span class="enl-where-pos">${T(ar + ' · ' + en, en)}</span><span class="enl-where-word en-font" dir="ltr">${mark(at[k])}</span><span class="enl-where-pic" aria-hidden="true">${iconHtml(PICS[at[k]] || '🔊', 44)}</span></button>`
      : `<div class="enl-where is-none"><span class="enl-where-pos">${T(ar + ' · ' + en, en)}</span><span class="enl-where-word">—</span><span class="enl-where-note">${T('مش بييجي هنا في الكلمات اللي اتعلمناها', 'Not in this spot in the words learned so far')}</span></div>`;
    $('ui-enletter-shapes').innerHTML = `
      <div class="enl-cases" dir="ltr">
        <div class="enl-case"><span class="enl-case-glyph en-font">${esc(big)}</span><span class="enl-case-name">${T('حرف كبير · Capital', 'Capital letter')}</span></div>
        <div class="enl-case"><span class="enl-case-glyph en-font">${esc(letter)}</span><span class="enl-case-name">${T('حرف صغير · small', 'Small letter')}</span></div>
      </div>
      <p class="enl-lead">${T('الكبير في أول الجملة وفي الأسماء، والصغير في باقي الكلام.', 'Capital letters start sentences and names; small letters are used everywhere else.')}</p>
      <div class="enl-wheres" dir="ltr">${cell('start', 'في الأول', 'beginning')}${cell('middle', 'في النص', 'middle')}${cell('end', 'في الآخر', 'end')}</div>`;
  }
  document.addEventListener('click', e => {
    const w = e.target.closest('#ui-enletter-shapes .enl-where[data-say]');
    if (w) speakEn(w.dataset.say);
  });

  /* ❓ missing letter: the letter is gone, pick it from the island's sounds */
  function renderLetterMissing(words) {
    // only words that hold the letter: a topped-up word would have no gap to fill
    const cards = shuffle(words.filter(w => enPieces(w).includes(letter))).slice(0, 6);
    // c and k are one sound: with both on the card the ear cannot choose
    const others = GROUPS[group].sounds.filter(x => x !== letter && x !== (letter === 'k' ? 'c' : 'k'));
    $('enletter-missing-found').textContent = '0';
    $('enletter-missing-total').textContent = cards.length;
    $('ui-enletter-missing-grid').innerHTML = cards.map(w => {
      const pieces = enPieces(w), at = pieces.indexOf(letter);
      const shown = pieces.map((c, j) => j === at ? '<span class="missing-gap"></span>' : esc(c)).join('');
      const opts = shuffle([letter, ...shuffle(others).slice(0, 3)]);
      return `<div class="missing-card en-missing enl-missing" data-word="${esc(w)}" data-ans="${esc(letter)}">
        <button type="button" class="en-missing-pic enl-hear" aria-label="Listen">${iconHtml(PICS[w] || '🔊', 52)}</button>
        <div class="missing-word en-font" dir="ltr">${shown}</div>
        <div class="missing-opts">${opts.map(o => `<button type="button" class="missing-opt en-font" data-l="${esc(o)}">${esc(o)}</button>`).join('')}</div>
      </div>`;
    }).join('');
  }
  document.addEventListener('click', e => {
    const hear = e.target.closest('.enl-missing .enl-hear');
    if (hear) { speakEn(hear.closest('.enl-missing').dataset.word); return; }
    const btn = e.target.closest('.enl-missing .missing-opt');
    if (!btn) return;
    const card = btn.closest('.enl-missing');
    if (card.classList.contains('solved')) return;
    if (btn.dataset.l === card.dataset.ans) {
      card.classList.add('solved');
      const gap = card.querySelector('.missing-gap');
      if (gap) gap.outerHTML = `<span class="missing-solved">${esc(btn.dataset.l)}</span>`;
      const found = +$('enletter-missing-found').textContent + 1;
      $('enletter-missing-found').textContent = found;
      if (found >= +$('enletter-missing-total').textContent) setTimeout(() => sectionComplete('Missing Letter'), 400);
      _readGateLater(card.dataset.word, 700, card);
    } else {
      btn.classList.add('shake'); speakEn(card.dataset.word);
      try { playTone(200, 'sawtooth', 0.2, 0.1); } catch (err) {}
      setTimeout(() => btn.classList.remove('shake'), 400);
    }
  });

  /* ❌⭕ XO on the letter's words */
  const letterXO = createXOEngine('enletter-xoBoard', 'enletter-winLine');
  window.englishLetterXO = () => letterXO.init(letterWords(letter, group).slice(0, 9));

  /* 🚗 the car: drag a vowel motor onto the letter (or a sound onto a vowel) */
  let CarScene = null;
  function carScene() {
    if (CarScene || typeof MainScene !== 'function') return CarScene;
    const font = t => { try { t.setFontFamily('"Baloo 2", Tajawal, sans-serif'); } catch (e) {} };
    CarScene = class extends MainScene {
      create() {
        const W = this.scale.width, H = this.scale.height;
        this.env = new Environment(this, W, H);
        this.mainCar = new Car(this, W * 0.28, H - 115, window.currentPhaserLetter || 's');
        font(this.mainCar.letterText);
        this.engines = [];
        const marks = window.jameaEnCarMarks || ['a'];
        const colors = [0xee5337, 0x27ae60, 0x0369a1, 0x8e44ad, 0xf39c12];
        const zoom = _carZoom(marks.length > 4 ? 1.4 : 1.55), spacing = 115 * zoom, startX = W / 2 - (spacing * (marks.length - 1)) / 2;
        marks.forEach((m, i) => this._mkEngine(startX + spacing * i, 50 * zoom, m, colors[i % colors.length]));
        this.engines.forEach(c => font(c.list[0] && c.list[0].list && c.list[0].list[1]));
        this.dropZone = this.add.zone(this.mainCar.x, this.mainCar.y, 280, 210).setRectangleDropZone(280, 210);
        this.input.on('drop', (_, obj) => this._handleDrop(obj));
        const sBtn = this.add.container(W - 52 * zoom, 50 * zoom).setScale(zoom).setSize(46, 46).setInteractive({ useHandCursor: true });
        sBtn.add([this.add.circle(0, 0, 22, 0xe74c3c), this.add.text(0, 0, '⏹', { fontSize: '20px', color: '#fff' }).setOrigin(0.5)]);
        sBtn.on('pointerdown', () => this._stopGame());
        this.playing = false;
      }
      _handleDrop(engine) {
        super._handleDrop(engine);
        const part = this.mainCar.enginePart;
        // the motor drives in front of the sound: b + ee = bee, i + ng = ing
        if (part && (isVowel(letter) || endsOnly())) this.mainCar.letterText.setText(engine.mark + letter);
        font(this.mainCar.letterText);
        if (part && part.list) font(part.list[1]);
      }
    };
    return CarScene;
  }
  function launchCar() {
    const S = carScene();
    const host = $('enletter-game-container');
    if (!S || !host || typeof _launchPhaser !== 'function') { if (host) host.innerHTML = ''; return; }
    const k = learned(group);
    window.jameaEnCarMarks = isVowel(letter)
      ? syllablesFor(letter, group).filter(x => !x.startsWith(letter)).map(x => x.slice(0, x.length - letter.length)).slice(0, 5)
      : SHORT_VOWELS.filter(v => k.has(v) && (endsOnly() || goodBeat(letter + v)));
    // a vowel page drives the sound in front: the car carries the vowel, the motors are sounds before it
    window.currentPhaserLetter = letter;
    _launchPhaser('enletter-game-container', [S], 600);
  }
  function stopCar() {
    try { if (phaserGame) { phaserGame.destroy(true); phaserGame = null; } } catch (e) {}
    const host = $('enletter-game-container');
    if (host) host.innerHTML = '';
  }

  /* ---------- leave, step, finish ---------- */
  function englishLetterBack(toStation) {
    stopCar();
    $('english-letter-screen').style.display = 'none';
    tried.add(group + ':0');
    openEnglishGroup(group);
    showStation(toStation == null ? 0 : toStation, true);
  }
  function englishLetterStep(d) {
    const s = GROUPS[group].sounds, i = s.indexOf(letter) + d;
    if (i < 0 || i >= s.length) return;
    stopCar();
    openEnglishLetter(s[i]);
  }
  function englishLetterDone() {
    const p = prog();
    p.lt = p.lt || {};
    const first = !lettersDone(p, group).includes(letter);
    p.lt[group] = [...new Set([...lettersDone(p, group), letter])];
    saveProg(p);
    if (first) stars(3);
    const s = GROUPS[group].sounds, i = s.indexOf(letter);
    if (i < s.length - 1) { try { showToast(T(`✓ ${letter} · الحرف الجاي ${s[i + 1]}`, `✓ ${letter} · Next: ${s[i + 1]}`)); } catch (e) {} englishLetterStep(1); return; }
    try { playVictorySound(); fireConfetti(); } catch (e) {}
    englishLetterBack(1);
  }
  window.openEnglishLetter = openEnglishLetter;
  window.englishLetterBack = () => englishLetterBack(0);
  window.englishLetterStep = englishLetterStep;
  window.englishLetterDone = englishLetterDone;
  // The teacher's own recording of the sound wins; the key word is the fallback.
  window.englishLetterSpeakKey = () => {
    const voice = window.JameaVoice, own = 'en:' + letter;
    if (voice && voice.has(own)) voice.play(own); else speakEn(SOUNDS[letter][0]);
  };
  window.jameaEnLetterWords = letterWords;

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
    }
  }
  window.setDashTrack = setDashTrack;
})();
