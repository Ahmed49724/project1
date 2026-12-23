/* ============================================================
   MATH TRACK — from counting beads to the quadratic equation
   ------------------------------------------------------------
   Ten units. Each new idea starts as a material (math-materials.js),
   becomes a picture, and only then a symbol.
   Every exercise carries ok(value): the truth worked out from the
   question, separate from how the answer was made, so a test can
   check that one and only one option is right.
   ============================================================ */
(function () {
  'use strict';
  var L = window.JameaLearn, M = window.JameaMaterials;
  var rnd = L.rnd, pick = L.pick, shuffle = L.shuffle, m = L.m, t = L.t, frac = M.frac, side = M.side;
  var ICONS = ['🍎', '⭐', '🐟', '🌼', '🚗', '🍓', '🐥', '🎈'];

  /* ---------- exercise builders ---------- */
  // Four different numbers: the answer and the likeliest slips first.
  function near(ans, slips, min) {
    var out = [ans], low = min === undefined ? 0 : min;
    (slips || []).concat([ans + 1, ans - 1, ans + 2, ans - 2, ans + 3, ans + 10]).forEach(function (v) {
      if (out.length < 4 && v >= low && Number.isInteger(v) && out.indexOf(v) < 0) out.push(v);
    });
    return out;
  }
  function choose(ask, show, answer, options, ok, more) {
    return Object.assign({ type: 'choose', ask: ask, show: show, answer: answer, options: options, ok: ok, label: function (v) { return typeof v === 'number' ? m(v) : v; } }, more);
  }
  function input(ask, show, answer, ok, more) {
    return Object.assign({ type: 'input', ask: ask, show: show, answer: answer, ok: ok }, more);
  }
  function mount(ask, fn, sig, more) { return Object.assign({ type: 'mount', ask: ask, mount: fn, sig: sig }, more); }
  function big(x) { return '<p class="jm-big">' + m(x) + '</p>'; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var r = a % b; a = b; b = r; } return a || 1; }
  function nz(a, b) { var v; do { v = rnd(a, b); } while (!v); return v; }
  function lesson(id, ar, en, see, make, tipAr, tipEn, more) {
    return Object.assign({ id: id, ar: ar, en: en, see: see, make: make, tipAr: tipAr, tipEn: tipEn }, more);
  }
  function s(html, ar, en) { return { html: html, ar: ar, en: en }; }
  function S(fn, ar, en) { return { mount: fn, ar: ar, en: en }; }
  // «ax² + bx + c» and its factors, with tidy signs
  function quad(a, b, c) {
    var out = (a === 1 ? '' : a === -1 ? '-' : a) + 'x²';
    if (b) out += (b < 0 ? ' - ' : ' + ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'x';
    if (c) out += (c < 0 ? ' - ' : ' + ') + Math.abs(c);
    return out;
  }
  function fac(p) { return p ? '(x ' + (p < 0 ? '- ' + -p : '+ ' + p) + ')' : 'x'; }
  function product(p, q) { return p === q ? fac(p) + '²' : fac(p) + fac(q); }
  function par(n) { return n < 0 ? '(' + n + ')' : String(n); }
  function roots(p, q) { return p === q ? m('x = ' + p) : m('x = ' + Math.min(p, q)) + ' ' + t('أو', 'or') + ' ' + m('x = ' + Math.max(p, q)); }

  /* ============ 1. numbers to ten ============ */
  var U1 = { icon: '🔴', ar: 'الأعداد حتى 10', en: 'Numbers to 10', subAr: 'العدّ والمقارنة وأصدقاء العشرة', subEn: 'Counting, comparing, bonds of ten', lessons: [
    lesson('n1', 'العدّ حتى 5', 'Count to 5',
      [s(function () { return M.rods([1, 2, 3, 4, 5]); }, 'هذه قضبان الأعداد. كل قضيب أطول من الذي قبله بقطعة واحدة.', 'These are the number rods. Each one is one part longer than the last.'),
        s(function () { return M.rods([3]); }, 'هذا ثلاثة: واحد، اثنان، ثلاثة.', 'This is three: one, two, three.'),
        S(M.countMount(5, '🍎', true), 'المس كل تفاحة مرة واحدة وأنت تعدّ. آخر عدد تقوله هو عدد التفاح كله.', 'Touch each apple once as you count. The last number is how many there are.')],
      function (level) {
        var n = rnd(1, 5), icon = pick(ICONS);
        if (level === 0 || Math.random() < 0.25) return mount(t('المس وعُدّ', 'Touch and count'), M.countMount(n, icon), n + icon);
        return choose(t('كم العدد؟', 'How many?'), Math.random() < 0.5 ? M.rods([n]) : M.things(n, icon), n, near(n, [], 1), function (v) { return v === n; }, { hint: t('المس كل واحدة بإصبعك مرة واحدة.', 'Touch each one with your finger, once.') });
      },
      'قدّم ثلاثة أعداد فقط في الجلسة: «هذا ثلاثة»، ثم «أعطني ثلاثة»، ثم «ما هذا؟».', 'Present only three numbers a sitting: "This is three", "Give me three", "What is this?"'),
    lesson('n2', 'العدّ حتى 10', 'Count to 10',
      [s(function () { return M.rods([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]); }, 'سُلّم الأعداد من 1 إلى 10.', 'The stair of numbers from 1 to 10.'),
        s(function () { return M.bars([6, 7, 8, 9, 10]); }, 'ولكل عدد لون من الخرز: الستة بنفسجي، والسبعة أبيض، والعشرة ذهبي.', 'Each number has its bead colour: six purple, seven white, ten gold.')],
      function () {
        var n = rnd(5, 10);
        return choose(t('كم العدد؟', 'How many?'), pick([function () { return M.rods([n]); }, function () { return M.bars([n]); }, function () { return M.things(n, pick(ICONS)); }])(), n, near(n, [], 1), function (v) { return v === n; }, { hint: t('ابدأ من 5 ثم أكمل العد.', 'Start at 5 and keep counting.') });
      }, 'علّم الطفل أن يبدأ من مجموعة يعرفها (5) ثم يكمل، بدل العد من الواحد كل مرة.', 'Teach counting on from a group the child knows (5), not from one each time.'),
    lesson('n3', 'الصفر: لا شيء', 'Zero: nothing',
      [s(function () { return M.plates(1, 3, 0); }, 'في الطبق ثلاث حبات.', 'Three on the plate.'), s(function () { return M.plates(1, 0, 0); }, 'أكلناها كلها. الطبق فارغ. عدد الحبات صفر، ونكتبه 0.', 'We ate them all. The plate is empty: zero, written 0.')],
      function () {
        var k = rnd(1, 4), n = pick([0, 0, k]);
        if (Math.random() < 0.4) return choose(t('في الطبق ', 'On the plate: ') + k + t('، أكلناها كلها. كم بقي؟', '. We ate them all. How many are left?'), M.plates(1, 0, 0), 0, [0, k, k + 1], function (v) { return v === k - k; });
        return choose(t('كم في الطبق؟', 'How many on the plate?'), M.plates(1, n, 0), n, near(n, [0]), function (v) { return v === n; });
      }, 'اجعلها لعبة: «اقفز صفر قفزات!». يضحك الطفل لأنه لا يتحرك، وقد فهم الصفر.', 'Make it a game: "Jump zero times!"', { count: 4 }),
    lesson('n4', 'أكبر أم أصغر؟', 'More or less?',
      [s(function () { return M.rods([7, 4]); }, 'ضع القضيبين جنبًا إلى جنب: 7 أطول من 4، إذن 7 أكبر.', 'Side by side: 7 is longer than 4, so 7 is greater.'), s(function () { return big('7 > 4') + big('4 < 7'); }, 'الفتحة الواسعة دائمًا ناحية العدد الأكبر.', 'The wide opening always faces the greater number.')],
      function (level) {
        var a = rnd(1, 10), b = rnd(1, 10), sign = a > b ? '>' : a < b ? '<' : '=';
        return choose(t('ما الإشارة الصحيحة؟', 'Which sign is right?'), (level === 'again' || level < 0.5 ? M.rods([a, b]) : '') + '<p class="jm-big">' + m(a + ' ⬚ ' + b) + '</p>', sign, ['>', '=', '<'],
          function (v) { return v === '>' ? a > b : v === '<' ? a < b : a === b; }, { keep: true, label: m, help: M.rods([a, b]), hint: t('الفتحة الواسعة ناحية الأكبر.', 'The wide side faces the greater one.') });
      }, 'اسأل «كيف عرفت؟» بعد كل إجابة، صحيحة كانت أو خاطئة.', 'Ask "How do you know?" after every answer, right or wrong.'),
    lesson('n5', 'فردي وزوجي', 'Odd and even',
      [s(function () { return M.pairs(6); }, 'كل خرزة معها صاحبتها: 6 عدد زوجي.', 'Every bead has a partner: 6 is even.'), s(function () { return M.pairs(7); }, 'بقيت واحدة وحدها: 7 عدد فردي.', 'One is left alone: 7 is odd.')],
      function (level) {
        var n = rnd(1, 10), E = t('زوجي', 'Even'), O = t('فردي', 'Odd');
        return choose(m(n) + ' ' + t('فردي أم زوجي؟', 'odd or even?'), level === 'again' || level < 0.5 ? M.pairs(n) : '', n % 2 ? O : E, [E, O], function (v) { return (v === E) === (n % 2 === 0); }, { keep: true, help: M.pairs(n), hint: t('ضعها اثنتين اثنتين: هل بقيت واحدة وحدها؟', 'Pair them up: is one left alone?') });
      }, 'استعمل أحذية البيت أو جواربه: كل فردة مع أختها.', 'Use shoes or socks from home: each with its partner.'),
    lesson('n6', 'أصدقاء العشرة', 'Friends of ten',
      [s(function () { return M.bars([7, 3]); }, '7 و 3 معًا يصنعان 10.', '7 and 3 make 10.'), s(function () { return M.bars([9, 1]) + M.bars([8, 2]) + M.bars([6, 4]) + M.bars([5, 5]); }, 'لكل عدد صديق يكمله إلى 10.', 'Every number has a friend that makes 10.')],
      function (level) {
        var a = rnd(1, 9);
        return choose(t('من صديق ', 'Who is the friend of ') + m(a) + t(' ليصير 10؟', ' to make 10?'), (level === 'again' || level < 0.4 ? M.bars([a]) : '') + big(a + ' + ⬚ = 10'), 10 - a, near(10 - a, [a], 0), function (v) { return a + v === 10; }, { help: M.bars([a, 10 - a]), hint: t('كم خرزة تنقص حتى نصل إلى 10؟', 'How many beads are missing to reach 10?') });
      }, 'هذا أهم درس في الوحدة: عليه يُبنى الجمع والطرح بعد العشرة. كرره دقيقة كل يوم.', 'The key lesson of the unit: adding past ten stands on it. One minute every day.')
  ] };

  /* ============ 2. the decimal system ============ */
  var U2 = { icon: '🟡', ar: 'النظام العشري', en: 'The decimal system', subAr: 'الخرز الذهبي: آحاد وعشرات ومئات وألوف', subEn: 'Golden beads: units, tens, hundreds, thousands', lessons: [
    lesson('d1', 'من 11 إلى 19', '11 to 19',
      [s(function () { return M.golden(10); }, 'عشر حبات مربوطة معًا: هذا قضيب العشرة.', 'Ten beads tied together: a ten bar.'), s(function () { return M.golden(14); }, 'عشرة وأربعة: 14. الرقم 1 على اليسار معناه عشرة واحدة.', 'Ten and four: 14. The 1 on the left means one ten.')],
      function () { var n = rnd(11, 19); return choose(t('أي عدد هذا؟', 'Which number is this?'), M.golden(n), n, near(n, [n - 10, (n % 10) * 10 + 1], 1), function (v) { return v === 10 + n % 10; }, { hint: t('هذه عشرة، ثم عُدّ الحبات المنفردة.', 'That is ten; now count the loose beads.') }); },
      'انطقها «عشرة وأربعة» قبل «أربعة عشر» حتى يسمع الطفل القيمة في الاسم.', 'Say "ten and four" before "fourteen" so the child hears the value.'),
    lesson('d2', 'العشرات والآحاد', 'Tens and units',
      [s(function () { return M.golden(43); }, '4 عشرات و 3 آحاد: 43.', '4 tens and 3 units: 43.'), s(function () { return M.golden(34); }, 'وهذا 34. الأرقام نفسها، لكن المكان غيّر القيمة.', 'And this is 34. Same digits, but the place changed the value.')],
      function (level) {
        var n = rnd(2, 9) * 10 + rnd(1, 9), sw = (n % 10) * 10 + Math.floor(n / 10);
        if (level !== 'again' && level < 0.35) return mount(t('ابنِ العدد ', 'Build ') + m(n), M.buildMount(n), n, { hint: t('كم عشرة؟ ثم كم واحدًا؟', 'How many tens? Then how many units?'), explain: M.golden(n) });
        return choose(t('أي عدد هذا؟', 'Which number is this?'), M.golden(n), n, near(n, [sw, n + 10], 1), function (v) { return v === n; }, { hint: t('العشرات أولًا من اليسار.', 'Tens come first, on the left.') });
      }, 'الخطأ الأشهر قلب الرقمين (34 و43). عد إلى الخرز كلما حدث، ولا تكتفِ بتصحيح الرقم.', 'The classic slip is swapping digits. Go back to the beads each time.'),
    lesson('d3', 'المئات', 'Hundreds',
      [s(function () { return M.golden(100); }, 'عشرة قضبان متجاورة تصنع مربع المئة.', 'Ten ten-bars side by side make the hundred square.'), s(function () { return M.golden(235); }, '2 مئات، 3 عشرات، 5 آحاد: 235.', '2 hundreds, 3 tens, 5 units: 235.'), s(function () { return M.golden(205); }, 'لا توجد عشرات، فنكتب 0 يحجز مكانها: 205.', 'No tens, so a 0 keeps their place: 205.')],
      function (level) {
        var h = rnd(1, 5), d = pick([0, rnd(1, 9)]), u = rnd(1, 9), n = h * 100 + d * 10 + u;
        if (level !== 'again' && level < 0.35) return mount(t('ابنِ العدد ', 'Build ') + m(n), M.buildMount(n), n, { hint: t('ابدأ بالمئات.', 'Start with the hundreds.'), explain: M.golden(n) });
        return choose(t('أي عدد هذا؟', 'Which number is this?'), M.golden(n), n, near(n, [h * 100 + u * 10 + d, d ? h * 10 + d : h * 10 + u, n + 100], 1), function (v) { return v === n; });
      }, 'الصفر هنا «حارس المكان». اسأل: ماذا يحدث لو حذفناه من 205؟', 'Zero is the "place keeper". Ask what happens if we drop it from 205.'),
    lesson('d4', 'الألوف', 'Thousands',
      [s(function () { return M.golden(1000); }, 'عشرة مربعات مئة فوق بعضها تصنع مكعب الألف.', 'Ten hundred-squares stacked make the thousand cube.'), s(function () { return M.golden(2341); }, 'ألفان، وثلاث مئات، وأربع عشرات، وواحد: 2341.', 'Two thousands, three hundreds, four tens, one: 2341.')],
      function () {
        var ds = [rnd(1, 9), rnd(0, 9), rnd(0, 9), rnd(1, 9)], n = +ds.join(''), i = rnd(0, 3), names = [t('الألوف', 'thousands'), t('المئات', 'hundreds'), t('العشرات', 'tens'), t('الآحاد', 'units')], val = ds[i] * Math.pow(10, 3 - i);
        if (Math.random() < 0.5) return input(t('اكتب العدد: ', 'Write the number: ') + ds.map(function (x, j) { return x ? x + ' ' + names[j] : ''; }).filter(Boolean).join(t(' و ', ', ')), '', n, function (v) { return v === ds[0] * 1000 + ds[1] * 100 + ds[2] * 10 + ds[3]; }, { hint: t('المكان الذي لم يُذكر نكتب فيه 0.', 'Write 0 in a place that is not named.') });
        return choose(t('ما قيمة رقم ', 'What is the value of the ') + names[i] + t(' في ', ' digit in ') + m(n) + t('؟', '?'), '', val, near(val, [ds[i], ds[i] * 10, ds[i] * 100, ds[i] * 1000]), function (v) { return v === Math.floor(n / Math.pow(10, 3 - i)) % 10 * Math.pow(10, 3 - i); });
      }, 'اجعل الطفل يحمل المكعب بيده إن وُجد: الألف ثقيل، والواحد خفيف. الفرق يُحَس قبل أن يُكتب.', 'If you have the cube, let the child lift it: a thousand is heavy, a unit is light.'),
    lesson('d5', 'رتّب الأعداد', 'Put in order',
      [s(function () { return M.golden(132) + M.golden(123); }, 'نقارن من أكبر مكان: المئات متساوية، فننظر إلى العشرات: 3 أكبر من 2.', 'Compare from the biggest place: hundreds are equal, so look at tens: 3 beats 2.')],
      function (level) {
        var base = level !== 'again' && level < 0.5 ? rnd(1, 8) * 10 : rnd(1, 8) * 100, set = [];
        while (set.length < 4) { var v = base + rnd(1, base < 100 ? 19 : 99); if (set.indexOf(v) < 0) set.push(v); }
        set.sort(function (a, b) { return a - b; });
        return { type: 'order', ask: t('رتّب من الأصغر إلى الأكبر', 'Smallest to greatest'), items: set.map(function (v) { return m(v); }), ok: function (v) { return v.length === 4; }, hint: t('قارن العشرات أو المئات أولًا، ثم الآحاد.', 'Compare the bigger places first.') };
      }, 'اطلب منه أن يقول أي خانة حسمت المقارنة.', 'Ask which place decided the comparison.'),
    lesson('d6', 'التقريب', 'Rounding',
      [s(function () { return M.line(40, 50, { at: 47 }); }, '47 بين 40 و 50. هو أقرب إلى 50.', '47 lies between 40 and 50. It is nearer to 50.'), s(function () { return M.line(40, 50, { at: 45 }); }, 'أما 45 ففي المنتصف تمامًا، واتفقنا أن نصعد: 50.', '45 is exactly halfway; we agree to go up: 50.')],
      function () {
        var n = rnd(11, 98); if (n % 10 === 0) n++;
        var lo = Math.floor(n / 10) * 10, ans = n - lo >= 5 ? lo + 10 : lo;
        return choose(t('قرّب إلى أقرب عشرة: ', 'Round to the nearest ten: ') + m(n), '', ans, near(ans, [lo, lo + 10, lo + 20, lo - 10]).filter(function (v) { return v % 10 === 0; }), function (v) { return v % 10 === 0 && Math.abs(v - n) <= 5 && !(v < n && n - v === 5); }, { help: M.line(lo, lo + 10, { at: n }) });
      }, 'اربطه بالحياة: «معي 47 جنيهًا، تقريبًا كم؟».', 'Tie it to life: "I have 47 pounds; about how much is that?"')
  ] };

  /* ============ 3. addition and subtraction ============ */
  function story3(plus) {
    var a = rnd(6, 40), b = rnd(3, plus ? 40 : a - 1), ans = plus ? a + b : a - b;
    var list = plus ? [
      ['في السلة ' + a + ' من التفاح، ثم وضعنا فيها ' + b + '. كم صار فيها؟', 'A basket has ' + a + ' apples. We add ' + b + '. How many now?'],
      ['قرأت مريم ' + a + ' من الصفحات أمس، و' + b + ' اليوم. كم صفحة قرأت؟', 'Maryam read ' + a + ' pages yesterday and ' + b + ' today. How many in all?'],
      ['مع عمر ' + a + ' من الجنيهات، وأعطاه جده ' + b + '. كم معه الآن؟', 'Omar has ' + a + ' pounds; his grandfather gives him ' + b + '. How much now?']
    ] : [
      ['في الحافلة ' + a + ' من الركاب، نزل منهم ' + b + '. كم بقي؟', a + ' people on a bus; ' + b + ' get off. How many are left?'],
      ['عمر سارة ' + a + ' وعمر أخيها ' + b + '. ما الفرق بينهما؟', 'Sara is ' + a + ', her brother ' + b + '. What is the difference?'],
      ['معك ' + a + ' من الجنيهات، واشتريت كتابًا بـ ' + b + '. كم بقي معك؟', 'You have ' + a + ' pounds and buy a book for ' + b + '. How much is left?']
    ];
    var q = pick(list);
    return input(t(q[0], q[1]), '', ans, function (v) { return plus ? v - b === a : v + b === a; }, { hint: t('هل يزيد العدد في القصة أم ينقص؟', 'Does the amount grow or shrink in the story?'), explain: m(a + (plus ? ' + ' : ' - ') + b + ' = ' + ans) });
  }
  var U3 = { icon: '➕', ar: 'الجمع والطرح', en: 'Add and subtract', subAr: 'من الخرز إلى الأعمدة والمسائل', subEn: 'From beads to columns and stories', lessons: [
    lesson('a1', 'الجمع حتى 10', 'Add within 10',
      [s(function () { return M.bars([4]) + M.bars([3]); }, 'أربع خرزات وثلاث خرزات.', 'Four beads and three beads.'), s(function () { return M.bars([4, 3]) + big('4 + 3 = 7'); }, 'نضمها معًا ونعدّ: سبع خرزات. الجمع معناه أن نضم.', 'Put them together and count: seven. Adding is putting together.')],
      function (level) { var a = rnd(1, 7), b = rnd(1, 10 - a); return choose(t('كم المجموع؟', 'How many altogether?'), (level === 'again' || level < 0.5 ? M.bars([a, b]) : '') + big(a + ' + ' + b), a + b, near(a + b, [Math.abs(a - b)], 1), function (v) { return v - a === b; }, { help: M.bars([a, b]) }); },
      'ابدأ من العدد الأكبر وأكمل: 7 ثم 8، 9. ولا تعد من الأول.', 'Start from the bigger number and count on.'),
    lesson('a2', 'الجمع بإكمال العشرة', 'Make ten',
      [s(function () { return M.bars([8, 5]); }, '8 + 5: الثمانية تحتاج 2 لتصير 10.', '8 + 5: eight needs 2 to become ten.'), s(function () { return M.bars([10, 3]) + big('8 + 5 = 10 + 3 = 13'); }, 'نأخذ 2 من الخمسة، فيبقى 3: عشرة وثلاثة = 13.', 'Take 2 from the five and 3 stay: ten and three, 13.')],
      function (level) { var a = rnd(6, 9), b = rnd(11 - a, 9); return input(t('أكمل العشرة ثم اجمع', 'Make ten, then add'), (level === 'again' || level < 0.4 ? M.bars([a, b]) : '') + big(a + ' + ' + b), a + b, function (v) { return v - b === a; }, { hint: m(a) + ' ' + t('يحتاج ', 'needs ') + m(10 - a) + t(' ليصير 10.', ' to make 10.'), explain: m(a + ' + ' + b + ' = 10 + ' + (a + b - 10) + ' = ' + (a + b)) }); },
      'إن عدّ الطفل على أصابعه فلا تمنعه؛ اسأله فقط: «كم ينقص حتى نصل إلى 10؟».', 'Do not forbid fingers; just ask "How many to ten?"', { count: 8 }),
    lesson('a3', 'الطرح حتى 20', 'Subtract within 20',
      [s(function () { return M.line(0, 15, { hops: [[13, 10], [10, 8]] }); }, '13 − 5: نرجع 3 فنصل إلى 10، ثم نرجع 2: نصل إلى 8.', '13 − 5: back 3 to reach 10, then back 2 more: 8.'), s(function () { return big('8 + 5 = 13') + big('13 - 5 = 8'); }, 'الطرح عكس الجمع: إن عرفت أحدهما عرفت الآخر.', 'Subtraction undoes addition: know one and you know the other.')],
      function () { var b = rnd(2, 9), ans = rnd(2, 10), a = ans + b; return input(t('كم الباقي؟', 'What is left?'), big(a + ' - ' + b), ans, function (v) { return v + b === a; }, { help: M.line(0, 20, { hops: a > 10 && ans < 10 ? [[a, 10], [10, ans]] : [[a, ans]] }), explain: m(ans + ' + ' + b + ' = ' + a) }); },
      'اطلب منه أن يتحقق بالجمع. هكذا يضبط خطأه بنفسه.', 'Have the child check by adding: control of error is in their hands.', { count: 8 }),
    lesson('a4', 'جمع عددين من رقمين', 'Two-digit adding',
      [s(function () { return M.golden(23) + M.golden(14); }, '23 و 14: الآحاد مع الآحاد، والعشرات مع العشرات.', '23 and 14: units with units, tens with tens.'), s(function () { return M.golden(37) + big('23 + 14 = 37'); }, '7 آحاد و 3 عشرات.', '7 units and 3 tens.')],
      function () { var u1 = rnd(1, 7), u2 = rnd(1, 9 - u1), a = rnd(1, 5) * 10 + u1, b = rnd(1, 4) * 10 + u2; return input(t('اجمع', 'Add'), big(a + ' + ' + b), a + b, function (v) { return v - a === b; }, { help: M.golden(a) + M.golden(b), hint: t('الآحاد أولًا، ثم العشرات.', 'Units first, then tens.') }); },
      'اكتب العددين فوق بعضهما على ورق بعد التدريب هنا.', 'After practice here, write one number under the other on paper.'),
    lesson('a5', 'الجمع مع الاستبدال', 'Adding with exchange',
      [s(function () { return M.golden(27) + M.golden(15); }, '27 و 15: في الآحاد 7 و 5 = 12.', '27 and 15: the units make 12.'), s(function () { return M.golden(42) + big('27 + 15 = 42'); }, 'نستبدل عشر حبات بقضيب عشرة، فيبقى 2: المجموع 42.', 'Exchange ten beads for a ten bar; 2 stay: 42.')],
      function (level) { var three = level !== 'again' && level > 0.6, u1 = rnd(3, 9), u2 = rnd(10 - u1, 9), a = (three ? rnd(1, 4) * 100 : 0) + rnd(1, 4) * 10 + u1, b = rnd(1, 4) * 10 + u2; return input(t('اجمع', 'Add'), big(a + ' + ' + b), a + b, function (v) { return v - b === a; }, { help: M.golden(a) + M.golden(b), hint: t('إذا بلغت الآحاد 10 فاستبدلها بعشرة وأضفها إلى العشرات.', 'When units reach 10, exchange them for a ten.'), explain: m(a + ' + ' + b + ' = ' + (a + b)) }); },
      'قل «نستبدل» ولا تقل «نحمل واحدًا»: الواحد هنا قيمته عشرة.', 'Say "exchange", not "carry the one": that one is worth ten.'),
    lesson('a6', 'الطرح مع الاستبدال', 'Subtracting with exchange',
      [s(function () { return M.golden(42); }, '42 − 15: عندنا حبتان ونحتاج أن نأخذ 5.', '42 − 15: we have 2 loose beads and must take 5.'), s(function () { return M.golden(30) + M.plates(1, 12, 0); }, 'نفك قضيب عشرة إلى حبات: صار عندنا 3 عشرات و 12 من الآحاد.', 'Break one ten into beads: 3 tens and 12 units.'), s(function () { return M.golden(27) + big('42 - 15 = 27'); }, 'الآن نأخذ 5 حبات وعشرة: يبقى 27.', 'Now take 5 beads and one ten: 27 are left.')],
      function () { var u = rnd(0, 7), v0 = rnd(u + 1, 9), ta = rnd(3, 9), tb = rnd(1, ta - 1), a = ta * 10 + u, b = tb * 10 + v0; return input(t('اطرح', 'Subtract'), big(a + ' - ' + b), a - b, function (v) { return v + b === a; }, { help: M.golden(a), hint: t('الآحاد لا تكفي؟ فك عشرة إلى آحاد.', 'Not enough units? Break a ten.'), explain: m((a - b) + ' + ' + b + ' = ' + a) }); },
      'الخطأ الشائع: يطرح الصغير من الكبير دائمًا (5 − 2 بدل 12 − 5). الخرز يكشفه.', 'Common slip: always taking the smaller digit from the bigger. The beads show it.'),
    lesson('a7', 'مسائل: جمع أم طرح؟', 'Stories: add or subtract?',
      [s(function () { return M.plates(2, 4, 0); }, 'اقرأ القصة، وتخيّلها، ثم اسأل: هل زاد العدد أم نقص؟', 'Read the story, picture it, then ask: did the amount grow or shrink?')],
      function () { return story3(Math.random() < 0.5); },
      'اطلب منه أن يحكي المسألة بكلماته أو يمثلها قبل أن يحسب.', 'Ask the child to retell or act the story before computing.')
  ] };

  /* ============ 4. multiplication ============ */
  function times(lo, hi) {
    return function (level) {
      var a = rnd(lo, hi), b = rnd(2, 10);
      return input(t('كم الناتج؟', 'What is the product?'), big(a + ' × ' + b), a * b, function (v) { return v / b === a; }, { help: M.array(Math.min(a, b), Math.max(a, b)), hint: t('ابدأ من ناتج تعرفه: ', 'Start from one you know: ') + m(a + ' × ' + (b > 5 ? 5 : b - 1) + ' = ' + a * (b > 5 ? 5 : b - 1)), explain: m(a + ' × ' + b + ' = ' + a * b), sig: level });
    };
  }
  var U4 = { icon: '✖️', ar: 'الضرب', en: 'Multiplication', subAr: 'سلاسل الخرز ومستطيل الضرب', subEn: 'Bead chains and the multiplication rectangle', lessons: [
    lesson('m1', 'مجموعات متساوية', 'Equal groups',
      [s(function () { return M.plates(3, 4, 0); }, '3 أطباق، في كل طبق 4: أربعة وأربعة وأربعة.', '3 plates with 4 on each: 4 and 4 and 4.'), s(function () { return M.bars([4, 4, 4]) + big('3 × 4 = 12'); }, 'نقول: 3 مرات 4، ونكتب 3 × 4.', 'We say 3 times 4 and write 3 × 4.')],
      function (level) {
        var g = rnd(2, 5), e = rnd(2, 6);
        if (level !== 'again' && level < 0.4) return choose(t('أي كتابة تناسب الصورة؟', 'Which matches the picture?'), M.plates(g, e, 0), m(g + ' × ' + e), [m(g + ' × ' + e), m(g + ' + ' + e), m(g + ' × ' + (e + 1)), m((g + 1) + ' × ' + e)], function (v) { return v === m(g + ' × ' + e); }, { hint: t('كم طبقًا؟ وكم في كل طبق؟', 'How many plates? How many on each?') });
        return choose(t('كم العدد كله؟', 'How many in all?'), M.plates(g, e, 0), g * e, near(g * e, [g + e, g * e + e, g * e - e]), function (v) { return v / g === e; });
      }, 'اسأل دائمًا سؤالين: كم مجموعة؟ وكم في كل مجموعة؟', 'Always ask two questions: how many groups, and how many in each?'),
    lesson('m2', 'العدّ القفزي', 'Skip counting',
      [s(function () { return M.bars([5, 5, 5, 5]); }, 'سلسلة الخمسة: 5، 10، 15، 20.', 'The chain of five: 5, 10, 15, 20.'), s(function () { return M.line(0, 20, { step: 5, hops: [[0, 5], [5, 10], [10, 15], [15, 20]] }); }, 'كل قفزة خمسة.', 'Each hop is five.')],
      function () { var k = pick([2, 3, 4, 5, 10]), from = rnd(1, 6), seq = [0, 1, 2, 3].map(function (i) { return (from + i) * k; }), h = rnd(1, 3), ans = seq[h]; return choose(t('ما العدد الناقص؟', 'What is missing?'), '<p class="jm-big">' + m(seq.map(function (v, i) { return i === h ? '⬚' : v; }).join(' , ')) + '</p>', ans, near(ans, [ans + k, ans - k]), function (v) { return v - seq[h - 1] === k; }, { hint: t('كم زاد العدد في كل قفزة؟', 'How much does it grow each hop?') }); },
      'صفّقا معًا مع كل قفزة. الإيقاع يثبّت السلسلة.', 'Clap together on each hop; rhythm fixes the chain.'),
    lesson('m3', 'المستطيل، والتبديل', 'The rectangle and swapping',
      [s(function () { return M.array(3, 5); }, '3 صفوف في كل صف 5: 15.', '3 rows of 5: 15.'), s(function () { return M.array(5, 3); }, 'ندير المستطيل: 5 صفوف في كل صف 3، والعدد نفسه 15. إذن 3 × 5 = 5 × 3.', 'Turn it: 5 rows of 3, still 15. So 3 × 5 = 5 × 3.')],
      function (level) {
        var a = rnd(2, 6), b = rnd(2, 7); if (a === b) b++;
        if (level !== 'again' && level < 0.4) return choose(m(a + ' × ' + b) + ' ' + t('يساوي', 'equals'), M.array(a, b), m(b + ' × ' + a), [m(b + ' × ' + a), m(b + ' + ' + a), m(b + ' × ' + (a + 1)), m((b + 1) + ' × ' + a)], function (v) { return v === m(b + ' × ' + a); });
        return choose(t('كم خرزة في المستطيل؟', 'How many beads?'), M.array(a, b), a * b, near(a * b, [a + b, a * b + a, a * b - b]), function (v) { return v / b === a; });
      }, 'التبديل يختصر نصف جدول الضرب. دع الطفل يكتشفه بإدارة الورقة.', 'Swapping halves the table. Let the child find it by turning the page.'),
    lesson('m4', 'جدول 2 إلى 5', 'Tables 2 to 5', [s(function () { return M.array(4, 6) + big('4 × 6 = 24'); }, 'إن نسيت 4 × 6 فابدأ من 4 × 5 = 20 وأضف 4.', 'Forgot 4 × 6? Start from 4 × 5 = 20 and add 4.')], times(2, 5), 'خمس دقائق كل يوم أنفع من ساعة كل أسبوع.', 'Five minutes a day beats an hour a week.', { count: 8 }),
    lesson('m5', 'جدول 6 إلى 9', 'Tables 6 to 9', [s(function () { return M.array(7, 8, 5) + big('7 × 8 = 35 + 21 = 56'); }, 'نقسم المستطيل: 7 × 5 ثم 7 × 3، ونجمع.', 'Split the rectangle: 7 × 5, then 7 × 3, and add.')], times(6, 9), 'لا تطلب الحفظ قبل أن يعرف الطفل كيف يستنتج الناتج إن نسيه.', 'Do not ask for memory before the child can rebuild a forgotten fact.', { count: 8 }),
    lesson('m6', 'رقمان في رقم', 'Two digits by one',
      [s(function () { return M.bigArea(20, 3, 4); }, '23 × 4: نقسم 23 إلى 20 و 3.', '23 × 4: split 23 into 20 and 3.'), s(function () { return big('20 × 4 = 80') + big('3 × 4 = 12') + big('80 + 12 = 92'); }, 'نضرب كل جزء ثم نجمع. هذه الفكرة نفسها ستفتح لنا باب الجبر.', 'Multiply each part, then add. This same idea will open algebra later.')],
      function () { var d = rnd(1, 6) * 10, u = rnd(2, 9), k = rnd(2, 6), a = d + u; return input(t('اضرب', 'Multiply'), big(a + ' × ' + k), a * k, function (v) { return v / k === a; }, { help: M.bigArea(d, u, k), hint: t('اضرب العشرات ثم الآحاد، ثم اجمع.', 'Tens first, then units, then add.'), explain: m(d * k + ' + ' + u * k + ' = ' + a * k) }); },
      'ارسم المستطيل على ورق دائمًا قبل الطريقة العمودية.', 'Draw the rectangle on paper before the column method.'),
    lesson('m7', 'المربعات', 'Squares',
      [s(function () { return M.array(3, 3) + M.array(4, 4); }, '3 صفوف في كل صف 3 تصنع مربعًا: 9. و 4 في 4: 16.', '3 rows of 3 make a square: 9. And 4 by 4: 16.'), s(function () { return big('5² = 5 × 5 = 25'); }, 'نكتبها 5² ونقرؤها: خمسة تربيع.', 'We write 5² and say "five squared".')],
      function () { var a = rnd(2, 10), up = Math.random() < 0.6; return up ? input(t('كم يساوي؟', 'What is it?'), big(a + '²'), a * a, function (v) { return v === a * a; }, { hint: t('التربيع: العدد في نفسه، وليس في 2.', 'Squared means times itself, not times 2.'), explain: m(a + ' × ' + a + ' = ' + a * a) }) : input(t('ضلع المربع كم؟ عدد خرزاته ', 'A square has this many beads; how long is its side? ') + m(a * a), a < 8 ? M.array(a, a) : '', a, function (v) { return v * v === a * a; }); },
      'الخطأ الشائع: 5² = 10. ارجع إلى صورة المربع.', 'Common slip: 5² = 10. Go back to the square.')
  ] };

  /* ============ 5. division ============ */
  var U5 = { icon: '➗', ar: 'القسمة', en: 'Division', subAr: 'التوزيع العادل والباقي', subEn: 'Fair sharing and remainders', lessons: [
    lesson('v1', 'نوزّع بالعدل', 'Fair sharing',
      [s(function () { return M.plates(3, 4, 0); }, '12 حبة على 3 أطباق: لكل طبق 4.', '12 beads on 3 plates: 4 each.'), s(function () { return big('12 ÷ 3 = 4'); }, 'القسمة هنا جواب سؤال: كم يأخذ الواحد؟', 'Division answers: how much does one get?')],
      function () { var g = rnd(2, 5), e = rnd(2, 5); return mount(t('وزّع ', 'Share ') + g * e + t(' على ', ' onto ') + g + t(' أطباق بالعدل', ' plates'), M.shareMount(g * e, g), g + 'x' + e, { explain: m(g * e + ' ÷ ' + g + ' = ' + e) }); },
      'في منتسوري الجواب هو نصيب الواحد. اسأل: «كم أخذ كل واحد؟».', 'In Montessori the answer is what ONE receives. Ask: "What did each one get?"', { count: 4 }),
    lesson('v2', 'كم مجموعة؟', 'How many groups?',
      [s(function () { return M.bars([5, 5, 5]); }, 'عندنا 15، ونأخذ 5 كل مرة: 3 مرات. 15 ÷ 5 = 3.', 'We have 15 and take 5 at a time: 3 times. 15 ÷ 5 = 3.')],
      function () { var g = rnd(2, 6), e = rnd(2, 8); return choose(t('كم مجموعة من ', 'How many groups of ') + e + t(' في ', ' in ') + g * e + t('؟', '?'), M.bars(new Array(g).fill(e)), g, near(g, [e, g * e - e], 1), function (v) { return v * e === g * e; }); },
      'للقسمة معنيان: توزيع، وتجميع. قدّم كلًا منهما وحده.', 'Division has two meanings: sharing and grouping. Present each alone.'),
    lesson('v3', 'القسمة عكس الضرب', 'Division undoes multiplication',
      [s(function () { return M.array(4, 6) + big('4 × 6 = 24') + big('24 ÷ 6 = 4') + big('24 ÷ 4 = 6'); }, 'مستطيل واحد يحكي ثلاث حقائق.', 'One rectangle tells three facts.')],
      function () { var a = rnd(2, 9), b = rnd(2, 10); return input(t('كم الناتج؟', 'What is it?'), big(a * b + ' ÷ ' + a), b, function (v) { return v * a === a * b; }, { hint: t('فكّر: ', 'Think: ') + m(a + ' × ⬚ = ' + a * b), explain: m(a + ' × ' + b + ' = ' + a * b) }); },
      'حوّل كل قسمة إلى سؤال ضرب بفراغ.', 'Turn every division into a multiplication with a gap.', { count: 8 }),
    lesson('v4', 'الباقي', 'Remainders',
      [s(function () { return M.plates(4, 3, 2); }, '14 على 4: لكل طبق 3، وبقي 2 لا يكفيان الجميع.', '14 among 4: each gets 3, and 2 are left over.'), s(function () { return big('14 = 4 × 3 + 2'); }, 'الباقي دائمًا أصغر من عدد الأطباق.', 'The remainder is always less than the number of plates.')],
      function () { var g = rnd(3, 6), e = rnd(2, 6), r = rnd(1, g - 1), n = g * e + r; return choose(m(n + ' ÷ ' + g) + t(': كم الباقي؟', ': what is left over?'), M.plates(g, e, 0), r, near(r, [e, g], 0), function (v) { return v < g && (n - v) % g === 0; }, { hint: t('أكبر عدد أقل من ', 'The biggest number up to ') + n + t(' في جدول ', ' in the table of ') + g + t('؟ والباقي ما بعده.', '; the rest is left over.'), explain: m(n + ' = ' + g + ' × ' + e + ' + ' + r) }); },
      'اسأل: هل يمكن أن يكون الباقي 5 ونحن نقسم على 4؟ لماذا؟', 'Ask: can the remainder be 5 when dividing by 4? Why not?'),
    lesson('v5', 'قسمة عدد كبير', 'Dividing bigger numbers',
      [s(function () { return M.golden(84); }, '84 ÷ 4: نوزع العشرات أولًا: 8 عشرات على 4 = عشرتان.', '84 ÷ 4: tens first: 8 tens among 4 is 2 tens.'), s(function () { return big('80 ÷ 4 = 20') + big('4 ÷ 4 = 1') + big('84 ÷ 4 = 21'); }, 'ثم الآحاد: لكل واحد 21.', 'Then the units: each gets 21.')],
      function () { var g = rnd(2, 6), e = rnd(11, 29); return input(t('اقسم', 'Divide'), big(g * e + ' ÷ ' + g), e, function (v) { return v * g === g * e; }, { hint: t('وزّع العشرات أولًا، وما بقي منها فكّه إلى آحاد.', 'Share the tens first; break what is left into units.'), explain: m(g * 10 + ' ÷ ' + g + ' = 10') + '، ' + m((g * e - g * 10) + ' ÷ ' + g + ' = ' + (e - 10)) }); },
      'القسمة وحدها تبدأ من أكبر خانة؛ اسأل الطفل لماذا.', 'Only division starts from the biggest place; ask why.'),
    lesson('v6', 'مسائل: ضرب أم قسمة؟', 'Stories: multiply or divide?',
      [s(function () { return M.plates(4, 5, 0); }, 'هل أعرف نصيب الواحد وأبحث عن الكل؟ أضرب. هل أعرف الكل وأبحث عن نصيب الواحد؟ أقسم.', 'Know the share, want the whole? Multiply. Know the whole, want the share? Divide.')],
      function () {
        var a = rnd(3, 9), b = rnd(3, 9), mul = Math.random() < 0.5, q = mul ? pick([
          ['في كل علبة ' + b + ' من الأقلام، وعندنا ' + a + ' من العلب. كم قلمًا عندنا؟', 'Each box holds ' + b + ' pens and we have ' + a + ' boxes. How many pens?'],
          ['يقرأ يوسف ' + a + ' من الصفحات كل يوم. كم صفحة يقرأ في ' + b + ' أيام؟', 'Yusuf reads ' + a + ' pages a day. How many in ' + b + ' days?']]) : pick([
          ['وزعت المعلمة ' + a * b + ' من الأقلام على ' + a + ' أطفال بالتساوي. كم أخذ كل طفل؟', 'A teacher shares ' + a * b + ' pens equally among ' + a + ' children. How many each?'],
          ['ثمن ' + a + ' دفاتر متشابهة ' + a * b + ' جنيهًا. كم ثمن الدفتر؟', a + ' equal notebooks cost ' + a * b + ' pounds. What does one cost?']]);
        return input(t(q[0], q[1]), '', mul ? a * b : b, function (v) { return mul ? v / a === b : v * a === a * b; }, { hint: t('هل السؤال عن الكل أم عن نصيب الواحد؟', 'Is the question about the whole, or one share?'), explain: m(mul ? a + ' × ' + b + ' = ' + a * b : a * b + ' ÷ ' + a + ' = ' + b) });
      }, 'اطلب منه أن يخترع مسألة لك. من يستطيع أن يؤلف فقد فهم.', 'Ask the child to invent a story for you: who can make one has understood.')
  ] };

  /* ============ 6. fractions ============ */
  function fr(a, b) { var g = gcd(a, b); return frac(a / g, b / g); }
  function uniqueFr(list) {      // options that are different numbers, not only different writing
    var seen = {}, out = [];
    list.forEach(function (p) { var k = (p[0] / p[1]).toFixed(6); if (p[0] > 0 && p[1] > 0 && !seen[k]) { seen[k] = 1; out.push(p); } });
    return out.slice(0, 4);
  }
  function frChoose(ask, show, ans, wrongs, ok, more) {
    var list = uniqueFr([ans].concat(wrongs)), key = function (p) { return fr(p[0], p[1]); };
    return choose(ask, show, key(ans), list.map(key), function (html) { return list.some(function (p) { return key(p) === html && ok(p[0], p[1]); }); }, more);
  }
  var U6 = { icon: '🍕', ar: 'الكسور', en: 'Fractions', subAr: 'دوائر الكسور ثم العشري والمئوي', subEn: 'Fraction circles, then decimals and percent', lessons: [
    lesson('f1', 'جزء من كل', 'Part of a whole',
      [s(function () { return M.pie(1, 1); }, 'هذه دائرة كاملة: واحد.', 'A whole circle: one.'), s(function () { return M.pie(1, 2) + frac(1, 2); }, 'قسمناها إلى جزأين متساويين. الجزء الواحد: نصف.', 'Two equal parts. One part is a half.'), s(function () { return M.pie(3, 4) + frac(3, 4); }, 'العدد تحت: كم جزءًا في الكل. العدد فوق: كم جزءًا أخذنا.', 'Below: how many parts in the whole. Above: how many we took.')],
      function (level) {
        var d = rnd(2, 8), n = rnd(1, d - 1);
        if (level !== 'again' && level < 0.35) return mount(t('لوّن ', 'Colour ') + frac(n, d), M.colourMount(n, d), n + '/' + d, { hint: t('العدد الأعلى يقول كم جزءًا تلوّن.', 'The top number says how many parts to colour.') });
        var f = frac(n, d);
        return choose(t('ما الكسر الملوّن؟', 'What fraction is coloured?'), M.pie(n, d), f, [f, frac(d, n), frac(n, d + 1), n * 2 !== d ? frac(d - n, d) : frac(n + 1, d + 2)].filter(function (v, i, a) { return a.indexOf(v) === i; }), function (v) { return v === frac(n, d); }, { hint: t('كم جزءًا في الدائرة كلها؟ هذا هو العدد الذي تحت.', 'How many parts in the whole circle? That is the bottom number.') });
      }, 'شدّد على كلمة «متساوية». اقسم رغيفًا قسمين غير متساويين واسأل: هل هذا نصف؟', 'Stress "equal". Break bread unevenly and ask: is this a half?'),
    lesson('f2', 'كسور متساوية', 'Equal fractions',
      [s(function () { return M.strip(1, 2, frac(1, 2)) + M.strip(2, 4, frac(2, 4)) + M.strip(4, 8, frac(4, 8)); }, 'الطول الملوّن واحد، وإن اختلف عدد الأجزاء.', 'The coloured length is the same, though the parts differ.'), s(function () { return '<p class="jm-big">' + frac(1, 2) + ' = ' + frac(1 + ' × 3', 2 + ' × 3') + ' = ' + frac(3, 6) + '</p>'; }, 'نضرب الأعلى والأسفل في العدد نفسه، فلا تتغير القيمة.', 'Multiply top and bottom by the same number and the value stays.')],
      function () { var d = rnd(2, 6), n = rnd(1, d - 1), k = rnd(2, 4); return input(t('أكمل الكسر المساوي', 'Complete the equal fraction'), '<p class="jm-big"><bdi dir="ltr">' + frac(n, d) + ' = ' + frac('⬚', d * k) + '</bdi></p>', n * k, function (v) { return v * d === n * d * k; }, { help: M.strip(n, d) + M.strip(n * k, d * k), hint: t('الأسفل ضُرب في ', 'The bottom was multiplied by ') + m(k) + t('، فماذا نفعل بالأعلى؟', '. So what about the top?') }); },
      'ضع شرائح الورق فوق بعضها حتى يراها متطابقة.', 'Lay paper strips on each other so the match is seen.'),
    lesson('f3', 'قارن بين كسرين', 'Compare fractions',
      [s(function () { return M.strip(1, 3, frac(1, 3)) + M.strip(1, 5, frac(1, 5)); }, 'كلما زاد عدد الأجزاء صغر الجزء: ثلث أكبر من خُمس.', 'More parts means smaller parts: a third is more than a fifth.')],
      function () {
        var d1 = rnd(2, 8), n1 = rnd(1, d1 - 1), d2 = rnd(2, 8), n2 = rnd(1, d2 - 1), x = n1 * d2, y = n2 * d1, sign = x > y ? '>' : x < y ? '<' : '=';
        return choose(t('ما الإشارة الصحيحة؟', 'Which sign is right?'), '<p class="jm-big"><bdi dir="ltr">' + frac(n1, d1) + ' ⬚ ' + frac(n2, d2) + '</bdi></p>', sign, ['>', '=', '<'], function (v) { var p = n1 / d1 - n2 / d2; return v === '>' ? p > 1e-9 : v === '<' ? p < -1e-9 : Math.abs(p) < 1e-9; }, { keep: true, label: m, help: M.strip(n1, d1, frac(n1, d1)) + M.strip(n2, d2, frac(n2, d2)), explain: m(x + ' ' + sign + ' ' + y) + ' ' + t('بعد توحيد الأجزاء', 'once the parts are equal') });
      }, 'الخطأ الشائع: 1/5 أكبر من 1/3 لأن 5 أكبر. البيتزا تحسمه.', 'Common slip: 1/5 > 1/3 because 5 > 3. Pizza settles it.'),
    lesson('f4', 'جمع كسور بمقام واحد', 'Add: same bottom number',
      [s(function () { return M.pie(2, 7) + M.pie(3, 7) + M.pie(5, 7); }, 'سُبعان وثلاثة أسباع: خمسة أسباع. نوع الجزء لم يتغير، فالأسفل يبقى كما هو.', 'Two sevenths and three sevenths: five sevenths. The kind of part has not changed.')],
      function () {
        var d = rnd(4, 9), plus = Math.random() < 0.6, a = rnd(1, d - 2), b = rnd(1, plus ? d - 1 - a : 1);
        if (!plus) { a = rnd(2, d - 1); b = rnd(1, a - 1); }
        var n = plus ? a + b : a - b;
        return frChoose(t('كم الناتج؟', 'What is it?'), '<p class="jm-big"><bdi dir="ltr">' + frac(a, d) + (plus ? ' + ' : ' − ') + frac(b, d) + '</bdi></p>', [n, d], [[n, 2 * d], [n + 1, d], [plus ? Math.abs(a - b) || 1 : a + b, d], [n + 2, d], [n, d + 1]], function (p, q) { return Math.abs(p / q - (a / d + (plus ? b : -b) / d)) < 1e-9; }, { help: M.pie(a, d, 110) + M.pie(b, d, 110), explain: t('نكتبه في أبسط صورة: ', 'In simplest form: ') + fr(n, d) });
      }, 'لا نجمع الأسفل: «سُبع» اسم نوع الجزء، مثل «تفاحة».', 'We never add the bottoms: "seventh" names the kind of part, like "apple".'),
    lesson('f5', 'جمع كسور مختلفة', 'Add: different bottoms',
      [s(function () { return M.pie(1, 2, 120) + M.pie(1, 3, 120); }, 'نصف وثلث: الأجزاء مختلفة، فلا يمكن عدّها معًا.', 'A half and a third: different parts, so we cannot count them together yet.'), s(function () { return M.pie(3, 6, 120) + M.pie(2, 6, 120) + M.pie(5, 6, 120); }, 'نحوّلهما إلى أسداس: 3 أسداس وسدسان = 5 أسداس.', 'Turn both into sixths: 3 sixths and 2 sixths make 5 sixths.')],
      function () { var p = pick([[2, 3], [2, 4], [2, 5], [3, 4], [3, 6], [2, 6], [4, 6], [3, 5], [4, 8]]), a = 1, b = 1, D = p[0] * p[1] / gcd(p[0], p[1]); if (p[1] > 4 && Math.random() < 0.5) b = 2; var n = a * D / p[0] + b * D / p[1]; return frChoose(t('كم الناتج؟', 'What is it?'), '<p class="jm-big"><bdi dir="ltr">' + frac(a, p[0]) + ' + ' + frac(b, p[1]) + '</bdi></p>', [n, D], [[a + b, p[0] + p[1]], [a + b, D], [n + 1, D], [n, D * 2], [n + 2, D]], function (x, y) { return Math.abs(x / y - (a / p[0] + b / p[1])) < 1e-9; }, { hint: t('حوّل الكسرين إلى مقام ', 'Turn both into parts of ') + m(D), explain: '<bdi dir="ltr">' + frac(a * D / p[0], D) + ' + ' + frac(b * D / p[1], D) + ' = ' + frac(n, D) + '</bdi>' }); },
      'المقام المشترك ليس قاعدة تُحفظ: هو بحث عن قطعة تملأ الاثنين.', 'The common denominator is not a rule to recite: it is the piece that fills both.'),
    lesson('f6', 'كسر من عدد', 'A fraction of a number',
      [s(function () { return M.plates(4, 3, 0); }, 'ربع 12: نقسم 12 إلى 4 مجموعات، ونأخذ واحدة: 3.', 'A quarter of 12: split into 4 groups and take one: 3.'), s(function () { return '<p class="jm-big"><bdi dir="ltr">' + frac(3, 4) + ' × 12 = 9</bdi></p>'; }, 'وثلاثة أرباع 12: ثلاث مجموعات: 9.', 'Three quarters of 12: three groups: 9.')],
      function () { var d = rnd(2, 6), n = rnd(1, d - 1), k = rnd(2, 6), N = d * k; return input(t('احسب ', 'Find ') + frac(n, d) + t(' من ', ' of ') + m(N), '', n * k, function (v) { return Math.abs(v - N * n / d) < 1e-9; }, { help: M.plates(d, k, 0), hint: t('اقسم على العدد الأسفل، ثم اضرب في الأعلى.', 'Divide by the bottom, then multiply by the top.'), explain: m(N + ' ÷ ' + d + ' = ' + k) + '، ' + m(k + ' × ' + n + ' = ' + n * k) }); },
      'ابدأ بأشياء حقيقية: ثلث البسكويت لأخيك.', 'Start with real things: a third of the biscuits for your brother.'),
    lesson('f7', 'الأعداد العشرية', 'Decimals',
      [s(function () { return M.strip(3, 10, frac(3, 10)); }, 'ثلاثة أعشار. نكتبها أيضًا 0.3', 'Three tenths, also written 0.3'), s(function () { return big('0.3 = 0.30') + big('0.3 > 0.25'); }, 'بعد الفاصلة: أعشار ثم أجزاء من مئة. قارن الأعشار أولًا.', 'After the point: tenths, then hundredths. Compare tenths first.')],
      function (level) {
        if (level !== 'again' && level < 0.4) { var n = rnd(1, 9); return choose(t('أي عدد عشري يساوي ', 'Which decimal equals ') + frac(n, 10) + t('؟', '?'), M.strip(n, 10), '0.' + n, ['0.' + n, '0.0' + n, n + '.0', '0.1' + n], function (v) { return parseFloat(v) * 10 === n || Math.abs(parseFloat(v) - n / 10) < 1e-9; }, { label: m }); }
        var a = rnd(11, 95), b = rnd(1, 8); if (a === b * 10) a++;
        var A = (a / 100).toFixed(2), B = '0.' + b, sign = a > b * 10 ? '>' : '<';
        return choose(t('ما الإشارة الصحيحة؟', 'Which sign is right?'), big(A + ' ⬚ ' + B), sign, ['>', '=', '<'], function (v) { var d = parseFloat(A) - parseFloat(B); return v === '>' ? d > 1e-9 : v === '<' ? d < -1e-9 : Math.abs(d) < 1e-9; }, { keep: true, label: m, hint: t('اكتب ', 'Write ') + m(B) + t(' هكذا: ', ' as ') + m(B + '0') });
      }, 'النقود أفضل مادة هنا: 0.25 جنيه هو ربع جنيه.', 'Money is the best material here.'),
    lesson('f8', 'النسبة المئوية', 'Percent',
      [s(function () { return M.array(10, 10); }, '100 خرزة. كل خرزة منها 1%.', '100 beads. Each one is 1%.'), s(function () { return big('50% = 50 ÷ 100') + M.pie(1, 2); }, '50% هي النصف، و 25% هي الربع، و 10% هي العُشر.', '50% is a half, 25% a quarter, 10% a tenth.')],
      function () { var p = pick([10, 20, 25, 50, 75]), N = rnd(1, 10) * 20; return input(t('احسب ', 'Find ') + m(p + '%') + t(' من ', ' of ') + m(N), '', N * p / 100, function (v) { return v * 100 === N * p; }, { hint: p % 25 === 0 ? t('25% هي الربع: اقسم على 4.', '25% is a quarter: divide by 4.') : t('10% هي العُشر: اقسم على 10 ثم اضرب.', '10% is a tenth: divide by 10, then multiply.'), explain: m(N + ' × ' + p + ' ÷ 100 = ' + N * p / 100) }); },
      'اربطها بالتخفيضات في المتجر، وبزكاة المال 2.5%.', 'Tie it to shop discounts and to zakat, 2.5%.')
  ] };

  /* ============ 7. integers and order of operations ============ */
  var U7 = { icon: '🌡️', ar: 'السالب وترتيب العمليات', en: 'Negatives and order', subAr: 'خط الأعداد والأسس', subEn: 'The number line and powers', lessons: [
    lesson('i1', 'أعداد تحت الصفر', 'Below zero',
      [s(function () { return M.line(-5, 5, { at: -3 }); }, 'الحرارة 3 تحت الصفر: نكتبها −3.', 'Three degrees below zero: −3.'), s(function () { return M.line(-5, 5, { at: -4 }) + big('-4 < -1'); }, 'كلما ذهبنا إلى اليسار صغر العدد: −4 أصغر من −1.', 'Further left is smaller: −4 is less than −1.')],
      function (level) {
        if (level !== 'again' && level < 0.4) { var p = rnd(-5, 5); return choose(t('أين تقف النقطة؟', 'Where is the point?'), M.line(-6, 6, { at: p, hide: p }), p, near(p, [-p, p - 1, p + 1], -9), function (v) { return v === p; }); }
        var a = rnd(-9, 5), b = rnd(-9, 5); if (a === b) b++;
        return choose(t('ما الإشارة الصحيحة؟', 'Which sign is right?'), big(a + ' ⬚ ' + b), a > b ? '>' : '<', ['>', '<'], function (v) { return v === '>' ? a > b : a < b; }, { keep: true, label: m, help: M.line(-9, 6, {}), hint: t('الأبعد إلى اليمين هو الأكبر.', 'Further right is greater.') });
      }, 'استعمل المصعد: الدور الأول تحت الأرض هو −1.', 'Use a lift: the first basement is −1.'),
    lesson('i2', 'الجمع مع السالب', 'Adding negatives',
      [s(function () { return M.line(-6, 6, { hops: [[4, -2]] }) + big('4 + (-6) = -2'); }, 'إضافة عدد سالب معناها أن نمشي إلى اليسار.', 'Adding a negative means walking left.')],
      function () { var a = rnd(-6, 8), b = nz(-8, 8); if (a >= 0 && b > 0) b = -b; return input(t('احسب', 'Work out'), big(a + ' + ' + par(b)), a + b, function (v) { return v - a === b; }, { minus: true, help: M.line(Math.min(a, a + b, 0) - 1, Math.max(a, a + b, 0) + 1, { hops: [[a, a + b]] }), hint: t('قف عند الأول، ثم امشِ: موجب إلى اليمين، سالب إلى اليسار.', 'Stand on the first; positive goes right, negative left.') }); },
      'الدَّين مثال جيد: معي 4 وعليّ 6.', 'Debt is a good picture: I have 4 and owe 6.'),
    lesson('i3', 'الطرح مع السالب', 'Subtracting negatives',
      [s(function () { return big('5 - 2 = 3') + big('5 - 1 = 4') + big('5 - 0 = 5') + big('5 - (-1) = 6'); }, 'انظر إلى النمط: كلما قلّ ما نطرحه زاد الناتج. فطرح السالب زيادة.', 'See the pattern: take away less and the result grows. Taking away a negative adds.')],
      function () { var a = rnd(-6, 6), b = nz(-7, 7); if (b > 0 && a >= b) b = -b; return input(t('احسب', 'Work out'), big(a + ' - ' + par(b)), a - b, function (v) { return v + b === a; }, { minus: true, hint: t('اطرح عددًا = أضف عكسه: ', 'Subtracting is adding the opposite: ') + m(a + ' + ' + par(-b)) }); },
      'لا تبدأ بقاعدة «سالب في سالب موجب». دع النمط يقولها.', 'Do not start with "two minuses make a plus". Let the pattern say it.'),
    lesson('i4', 'ضرب السالب وقسمته', 'Multiply and divide negatives',
      [s(function () { return big('3 × (-2) = -6') + big('2 × (-2) = -4') + big('1 × (-2) = -2') + big('0 × (-2) = 0') + big('-1 × (-2) = 2'); }, 'الناتج يزيد 2 كل مرة، فيصل إلى موجب 2. إشارتان متشابهتان: موجب. مختلفتان: سالب.', 'The result climbs by 2 and reaches +2. Same signs: positive. Different signs: negative.')],
      function () { var a = nz(-9, 9), b = nz(-9, 9); if (a > 0 && b > 0) a = -a; if (Math.random() < 0.6) return input(t('احسب', 'Work out'), big(a + ' × ' + par(b)), a * b, function (v) { return v / b === a; }, { minus: true, hint: t('احسب بلا إشارات، ثم قرر الإشارة.', 'Work it out without signs, then decide the sign.') }); return input(t('احسب', 'Work out'), big(a * b + ' ÷ ' + par(b)), a, function (v) { return v * b === a * b; }, { minus: true, hint: t('إشارتان متشابهتان: موجب. مختلفتان: سالب.', 'Same signs: positive. Different: negative.') }); },
      'اطلب منه أن يكمل النمط بنفسه قبل أن تعلن القاعدة.', 'Let the child continue the pattern before you state the rule.'),
    lesson('i5', 'ترتيب العمليات', 'Order of operations',
      [s(function () { return M.plates(1, 2, 0) + M.plates(3, 4, 0) + big('2 + 3 × 4 = 14'); }, 'طبق فيه 2، و 3 أطباق في كل منها 4. نحسب الأطباق المتساوية أولًا: 12، ثم نضيف 2.', 'One plate of 2, and 3 plates of 4. Work out the equal plates first: 12, then add 2.'), s(function () { return big('(2 + 3) × 4 = 20'); }, 'القوس يقول: احسبني أولًا. الترتيب: القوس، الأس، الضرب والقسمة، الجمع والطرح.', 'Brackets say: me first. Order: brackets, powers, × and ÷, + and −.')],
      function () { var a = rnd(2, 9), b = rnd(2, 6), c = rnd(2, 6), k = rnd(0, 3), ex = [[a + ' + ' + b + ' × ' + c, a + b * c, (a + b) * c], ['(' + a + ' + ' + b + ') × ' + c, (a + b) * c, a + b * c], [b * c + a + ' - ' + b + ' × ' + c, a, (b * c + a - b) * c], [b + '² + ' + a, b * b + a, (b + a) * (b + a)]][k]; var js = ex[0].replace(/×/g, '*').replace(/(\d+)²/g, '($1*$1)'); return choose(t('كم الناتج؟', 'What is the value?'), big(ex[0]), ex[1], near(ex[1], [ex[2]]), function (v) { return v === Function('return ' + js)(); }, { hint: t('ما الذي نحسبه أولًا؟ القوس، ثم الأس، ثم الضرب.', 'What comes first? Brackets, powers, then ×.') }); },
      'اطلب منه أن يضع خطًا تحت ما سيحسبه أولًا قبل أن يكتب أي ناتج.', 'Have the child underline what comes first before writing any result.'),
    lesson('i6', 'الأسس', 'Powers',
      [s(function () { return big('2³ = 2 × 2 × 2 = 8'); }, 'العدد الصغير فوق يقول: كم مرة نضرب العدد في نفسه.', 'The small number says how many times the number is multiplied.'), s(function () { return big('2³ × 2² = 2⁵'); }, 'ثلاث مرات ثم مرتان: خمس مرات. عند الضرب نجمع الأسس.', 'Three times, then two: five. When multiplying, add the powers.')],
      function (level) {
        var sup = '⁰¹²³⁴⁵⁶⁷⁸⁹', up = function (n) { return String(n).replace(/\d/g, function (d) { return sup[+d]; }); };
        if (level !== 'again' && level < 0.6) { var a = rnd(2, 5), n = rnd(2, a === 2 ? 6 : 3), v0 = Math.pow(a, n); return input(t('كم يساوي؟', 'What is it?'), big(a + sup[n]), v0, function (v) { for (var i = 0, p = 1; i < n; i++) p *= a; return v === p; }, { hint: t('اضرب ', 'Multiply ') + m(a) + t(' في نفسه، لا في الأس.', ' by itself, not by the power.') }); }
        var b = rnd(2, 9), p = rnd(2, 5), q = rnd(2, 4), A = m(b + sup[p + q]);
        return choose(t('بسّط', 'Simplify'), big(b + sup[p] + ' × ' + b + sup[q]), A, [A, m(b + up(p * q === p + q ? p + q + 1 : p * q)), m(b * b + sup[p + q]), m(b + sup[p + q - 1])], function (v) { return v === m(b + sup[p + q]); }, { hint: t('اكتبها ضربًا طويلًا وعُدّ.', 'Write it out long and count.') });
      }, 'اطوِ ورقة: طية = طبقتان، طيتان = 4، ثلاث = 8. هذه قوى العدد 2.', 'Fold paper: one fold 2 layers, two folds 4, three 8. Powers of two.')
  ] };

  /* ============ 8. the balance: first-degree equations ============ */
  var U8 = { icon: '⚖️', ar: 'الميزان: المعادلة الأولى', en: 'The balance: first equations', subAr: 'المجهول x والكفتان المتساويتان', subEn: 'The unknown x and two equal pans', lessons: [
    lesson('e1', 'العدد المختبئ', 'The hidden number',
      [s(function () { return M.scale({ x: 1, n: 3 }, { x: 0, n: 7 }); }, 'في الصندوق عدد مختبئ. الكفتان متساويتان. كم في الصندوق؟', 'A number hides in the box. The pans are level. What is in the box?'), s(function () { return big('⬚ + 3 = 7'); }, 'علامة = معناها أن الكفتين متساويتان، وليست «اكتب الناتج».', 'The = sign means the pans are level. It does not mean "write the answer".')],
      function () { var x = rnd(1, 9), b = rnd(1, 9), k = rnd(0, 2), q = [['⬚ + ' + b + ' = ' + (x + b), function (v) { return v + b === x + b; }], [x + b + ' - ⬚ = ' + b, function (v) { return x + b - v === b; }], [x + b + ' = ⬚ + ' + b, function (v) { return x + b === v + b; }]][k]; return choose(t('ما العدد المختبئ؟', 'What is hiding?'), (k === 0 ? M.scale({ x: 1, n: b }, { x: 0, n: x + b }) : '') + big(q[0]), x, near(x, [x + b + b, b], 0), q[1], { hint: t('جرّب عددًا: هل تتساوى الكفتان؟', 'Try a number: do the pans level?') }); },
      'اكتب المعادلة مرة مقلوبة (10 = ⬚ + 4) حتى لا يظن أن = تعني «الناتج».', 'Write it backwards sometimes (10 = ⬚ + 4) so = does not become "the answer is".'),
    lesson('e2', 'نسمّيه x', 'We call it x',
      [s(function () { return big('⬚ + 3 = 7') + big('x + 3 = 7'); }, 'بدل المربع الفارغ نكتب حرفًا: x. هو اسم مؤقت لعدد لا نعرفه بعد.', 'Instead of an empty box we write a letter, x: a nickname for a number we do not know yet.'), s(function () { return big('3x = x + x + x') + big('x = 4  →  3x = 12'); }, '3x معناها 3 صناديق متشابهة. إن كان في كل صندوق 4 فالكل 12.', '3x means 3 equal boxes. With 4 in each, that is 12.')],
      function () { var a = rnd(2, 6), b = nz(-6, 9), x = rnd(2, 7), v0 = a * x + b; return choose(t('إذا كان ', 'If ') + m('x = ' + x) + t('، فكم يساوي ', ', what is ') + m(side(a, b)) + t('؟', '?'), '', v0, near(v0, [+('' + a + x) + b, a + x + b, a * (x + b)], -99), function (v) { return v - b === a * x; }, { hint: m(a + 'x') + t(' معناها ', ' means ') + m(a + ' × x'), explain: m(a + ' × ' + x + (b < 0 ? ' - ' + -b : ' + ' + b) + ' = ' + v0) }); },
      'خطأ شائع: يضع 4 مكان x في 3x فيقرؤها 34. ذكّره بالصناديق.', 'Common slip: putting 4 for x in 3x and reading 34. Remind them of the boxes.'),
    lesson('e3', 'انزع من الكفتين', 'Take from both pans',
      [s(function () { return M.scale({ x: 1, n: 3 }, { x: 0, n: 8 }); }, 'نريد x وحدها. معها 3 أثقال زائدة.', 'We want x alone, but 3 extra weights sit with it.'), s(function () { return M.scale({ x: 1, n: 0 }, { x: 0, n: 8 }, -1); }, 'لو نزعنا من كفة واحدة لمال الميزان!', 'Take from one pan only and it tips!'), s(function () { return M.scale({ x: 1, n: 0 }, { x: 0, n: 5 }) + big('x = 5'); }, 'ننزع 3 من الكفتين معًا: يبقى متزنًا، و x = 5.', 'Take 3 from both: still level, and x = 5.')],
      function (level) { var x = rnd(1, 7), b = rnd(1, 5); if (level !== 'again' && level < 0.4) return mount(t('اجعل x وحدها', 'Leave x alone'), M.balanceMount(1, b, 0, x + b), x + ',' + b, { explain: m('x = ' + x) }); var neg = Math.random() < 0.4, c = neg ? x : x + b, X = neg ? x + b : x; return input(t('ما قيمة x؟', 'What is x?'), big(neg ? 'x - ' + b + ' = ' + c : 'x + ' + b + ' = ' + c), X, function (v) { return neg ? v - b === c : v + b === c; }, { hint: neg ? t('أضف ', 'Add ') + m(b) + t(' إلى الطرفين.', ' to both sides.') : t('اطرح ', 'Take ') + m(b) + t(' من الطرفين.', ' from both sides.'), explain: t('للتأكد ضع العدد مكان x.', 'Check by putting it in for x.') }); },
      'قل «نفعل الشيء نفسه بالطرفين» ولا تقل «ننقل بإشارة مخالفة»: الأولى فهم، والثانية حيلة.', 'Say "do the same to both sides", never "move it and flip the sign": one is understanding, the other a trick.'),
    lesson('e4', 'اقسم على الصناديق', 'Share among the boxes',
      [s(function () { return M.scale({ x: 3, n: 0 }, { x: 0, n: 12 }); }, '3 صناديق متشابهة تزن 12.', '3 equal boxes weigh 12.'), s(function () { return big('3x = 12') + big('x = 12 ÷ 3 = 4'); }, 'نقسم الكفتين على 3: كل صندوق 4.', 'Share both pans by 3: each box is 4.')],
      function (level) { var a = rnd(2, 4), x = rnd(2, 5); if (level !== 'again' && level < 0.3) return mount(t('كم في الصندوق الواحد؟', 'How much is one box?'), M.balanceMount(a, 0, 0, a * x), a + ',' + x, { explain: m('x = ' + x) }); a = rnd(2, 9); x = nz(-6, 9); return input(t('ما قيمة x؟', 'What is x?'), big(a + 'x = ' + a * x), x, function (v) { return a * v === a * x; }, { minus: true, hint: t('اقسم الطرفين على ', 'Divide both sides by ') + m(a) }); },
      'اسأل: لماذا نقسم ولا نطرح 3؟ لأنها 3 صناديق، لا صندوق وثلاثة أثقال.', 'Ask why we divide instead of taking 3 away: these are 3 boxes, not a box and 3 weights.'),
    lesson('e5', 'خطوتان على الميزان', 'Two steps on the balance',
      [s(function () { return M.scale({ x: 2, n: 3 }, { x: 0, n: 11 }) + big('2x + 3 = 11'); }, 'أولًا ننزع الأثقال الزائدة.', 'First take the extra weights away.'), s(function () { return M.scale({ x: 2, n: 0 }, { x: 0, n: 8 }) + big('2x = 8'); }, 'ثم نقسم على عدد الصناديق.', 'Then share by the number of boxes.'), s(function () { return M.scale({ x: 1, n: 0 }, { x: 0, n: 4 }) + big('x = 4'); }, 'وللتأكد: 2 × 4 + 3 = 11. صحيح.', 'Check: 2 × 4 + 3 = 11. Yes.')],
      function (level) { var a = rnd(2, 3), x = rnd(1, 4), b = rnd(1, 4); if (level !== 'again' && level < 0.45) return mount(t('حلّ على الميزان', 'Solve on the balance'), M.balanceMount(a, b, 0, a * x + b), [a, b, x].join(), { hint: t('انزع الأثقال الزائدة أولًا، ثم اقسم.', 'Clear the extra weights first, then share.'), explain: m('x = ' + x) }); a = rnd(2, 7); x = nz(-5, 9); b = nz(-9, 9); return input(t('ما قيمة x؟', 'What is x?'), big(side(a, b) + ' = ' + (a * x + b)), x, function (v) { return a * v + b === a * x + b; }, { minus: true, hint: (b > 0 ? t('اطرح ', 'Take ') + m(b) : t('أضف ', 'Add ') + m(-b)) + t(' من الطرفين وإليهما بالتساوي، ثم اقسم على ', ' on both sides, then divide by ') + m(a), explain: m(a + 'x = ' + a * x) }); },
      'اطلب التحقق دائمًا: «ضع جوابك مكان x». هذا هو ضبط الخطأ في الجبر.', 'Always ask for the check: "Put your answer in for x." That is control of error in algebra.', { count: 8 }),
    lesson('e6', 'اجمع المتشابه', 'Collect like terms',
      [s(function () { return M.scale({ x: 3, n: 2 }, { x: 0, n: 0 }, 1); }, 'صناديق وأثقال: نعد الصناديق وحدها، والأثقال وحدها.', 'Boxes and weights: count boxes with boxes, weights with weights.'), s(function () { return big('2x + 3 + x + 4 = 3x + 7'); }, 'لا نجمع 3x مع 7: هذا صندوق وذاك ثقل.', 'We cannot join 3x and 7: one is a box, the other a weight.')],
      function () { var a = rnd(2, 6), b = rnd(1, 7), c = rnd(1, 5), d = nz(-6, 7), A = m(side(a + c, b + d)); var list = [A, m(a + c + b + d + 'x'), m(side(a + c, b - d)), m(side(a * c, b + d)), m(side(a + c + 1, b + d))].filter(function (v, i, r) { return r.indexOf(v) === i; }).slice(0, 4); return choose(t('بسّط', 'Simplify'), big(a + 'x + ' + b + ' + ' + (c === 1 ? '' : c) + 'x' + (d < 0 ? ' - ' + -d : ' + ' + d)), A, list, function (v) { return v === m(side(a + c, b + d)); }, { hint: t('كم صندوقًا؟ وكم ثقلًا؟', 'How many boxes? How many weights?') }); },
      'لوّن الحدود المتشابهة بلون واحد على الورق.', 'On paper, give like terms the same colour.'),
    lesson('e7', 'من القصة إلى المعادلة', 'From story to equation',
      [s(function () { return big('3x + 5 = 26'); }, '«اشتريت 3 دفاتر متشابهة وقلمًا بـ 5 جنيهات، ودفعت 26». الدفتر x: ثلاثة دفاتر 3x، والقلم 5.', '"I bought 3 equal notebooks and a 5-pound pen for 26." A notebook is x: 3x and 5 more.')],
      function () { var a = rnd(2, 6), b = rnd(2, 9), x = rnd(2, 9), T = a * x + b, q = pick([['اشترى سليم ' + a + ' دفاتر متشابهة وقلمًا ثمنه ' + b + '، ودفع ' + T + '. ما ثمن الدفتر؟', 'Salim bought ' + a + ' equal notebooks and a pen for ' + b + ', paying ' + T + '. What does a notebook cost?'], ['فكّرت في عدد، ضربته في ' + a + ' ثم أضفت ' + b + ' فصار ' + T + '. ما العدد؟', 'I think of a number, multiply by ' + a + ', add ' + b + ' and get ' + T + '. What is it?']]), A = m(side(a, b) + ' = ' + T); if (Math.random() < 0.5) return choose(t(q[0], q[1]) + '<br>' + t('أي معادلة تناسبها؟', 'Which equation fits?'), '', A, [A, m(side(b, a) + ' = ' + T), m(side(a, -b) + ' = ' + T), m(a + '(x + ' + b + ') = ' + T)].filter(function (v, i, r) { return r.indexOf(v) === i; }), function (v) { return v === m(side(a, b) + ' = ' + T); }, { wide: true }); return input(t(q[0], q[1]), '', x, function (v) { return a * v + b === T; }, { hint: m(side(a, b) + ' = ' + T) }); },
      'ابدأ دائمًا بجملة: «نفرض أن x هو…». تسمية المجهول نصف الحل.', 'Always begin with "Let x be…". Naming the unknown is half the work.')
  ] };

  /* ============ 9. harder equations ============ */
  var U9 = { icon: '🧭', ar: 'معادلات أصعب', en: 'Harder equations', subAr: 'الأقواس، المجهول في الطرفين، ومعادلتان معًا', subEn: 'Brackets, x on both sides, two equations', lessons: [
    lesson('h1', 'وزّع على القوس', 'Open the bracket',
      [s(function () { return M.bigArea('x', 3, 4); }, '4 صفوف طولها x و 3: مساحتان، 4x و 12.', '4 rows of length x and 3: two areas, 4x and 12.'), s(function () { return big('4(x + 3) = 4x + 12'); }, 'العدد خارج القوس يضرب كل ما بداخله. هي فكرة 23 × 4 نفسها.', 'The number outside multiplies everything inside: the same idea as 23 × 4.')],
      function () { var a = rnd(2, 7), b = nz(-7, 8), neg = Math.random() < 0.25, k = neg ? -a : a, w = function (p, q) { return m((p === 1 ? '' : p === -1 ? '-' : p) + 'x' + (q < 0 ? ' - ' + -q : ' + ' + q)); }, A = w(k, k * b); return choose(t('افتح القوس', 'Open the bracket'), big(k + '(x ' + (b < 0 ? '- ' + -b : '+ ' + b) + ')'), A, [A, w(k, b), w(k, -k * b), w(k, k + b || 1), w(k + 1, k * b)].filter(function (v, i, r) { return r.indexOf(v) === i; }).slice(0, 4), function (v) { return v === w(k, k * b); }, { hint: t('اضرب في الحد الأول، ثم في الثاني مع إشارته.', 'Times the first term, then the second with its sign.') }); },
      'الخطأ الأشهر: 4(x + 3) = 4x + 3. المستطيل يبيّن الجزء المنسي.', 'The classic slip: 4(x + 3) = 4x + 3. The rectangle shows the forgotten part.'),
    lesson('h2', 'معادلة فيها قوس', 'An equation with a bracket',
      [s(function () { return big('3(x + 2) = 21') + big('3x + 6 = 21') + big('3x = 15') + big('x = 5'); }, 'نفتح القوس، ثم نكمل كما تعلمنا.', 'Open the bracket, then carry on as before.'), s(function () { return big('3(x + 2) = 21') + big('x + 2 = 7') + big('x = 5'); }, 'أو نقسم على 3 من البداية. الطريقان صحيحان.', 'Or divide by 3 first. Both roads are right.')],
      function () { var a = rnd(2, 6), b = nz(-6, 7), x = nz(-5, 9); return input(t('ما قيمة x؟', 'What is x?'), big(a + '(x ' + (b < 0 ? '- ' + -b : '+ ' + b) + ') = ' + a * (x + b)), x, function (v) { return a * (v + b) === a * (x + b); }, { minus: true, hint: t('اقسم الطرفين على ', 'Divide both sides by ') + m(a) + t(' أو افتح القوس.', ' or open the bracket.'), explain: m('x ' + (b < 0 ? '- ' + -b : '+ ' + b) + ' = ' + (x + b)) }); },
      'اسأل: أي الطريقين أقصر هنا؟ ولماذا؟', 'Ask: which road is shorter here, and why?'),
    lesson('h3', 'المجهول في الطرفين', 'x on both sides',
      [s(function () { return M.scale({ x: 3, n: 1 }, { x: 1, n: 7 }) + big('3x + 1 = x + 7'); }, 'صناديق في الكفتين! ننزع صندوقًا من كل كفة.', 'Boxes on both pans! Take one box from each.'), s(function () { return M.scale({ x: 2, n: 1 }, { x: 0, n: 7 }) + big('2x + 1 = 7'); }, 'والباقي نعرفه: x = 3.', 'The rest we know: x = 3.')],
      function (level) { var c = rnd(1, 2), k = rnd(1, 2), a = c + k, x = rnd(1, 4), b = rnd(1, 3); if (level !== 'again' && level < 0.4) return mount(t('حلّ على الميزان', 'Solve on the balance'), M.balanceMount(a, b, c, k * x + b), [a, b, c, x].join(), { hint: t('انزع الصناديق المشتركة أولًا.', 'Take away the shared boxes first.'), explain: m('x = ' + x) }); c = rnd(1, 5); k = rnd(2, 5); a = c + k; x = nz(-5, 8); b = nz(-9, 9); var d = a * x + b - c * x; return input(t('ما قيمة x؟', 'What is x?'), big(side(a, b) + ' = ' + side(c, d)), x, function (v) { return a * v + b === c * v + d; }, { minus: true, hint: t('اطرح ', 'Take ') + m(side(c, 0)) + t(' من الطرفين.', ' from both sides.'), explain: m(side(k, b) + ' = ' + d) }); },
      'انزع الأصغر من الصناديق حتى لا تظهر x سالبة.', 'Take away the smaller number of boxes so x stays positive.', { count: 8 }),
    lesson('h4', 'المجهول في كسر', 'x in a fraction',
      [s(function () { return '<p class="jm-big"><bdi dir="ltr">' + frac('x', 4) + ' + 2 = 5</bdi></p>' + '<p class="jm-big"><bdi dir="ltr">' + frac('x', 4) + ' = 3</bdi></p>' + big('x = 12'); }, 'ربع العدد 3، إذن العدد 12. نضرب الطرفين في 4.', 'A quarter of it is 3, so it is 12. Multiply both sides by 4.')],
      function () { var a = rnd(2, 6), k = nz(-5, 8), b = nz(-6, 8), x = a * k; return input(t('ما قيمة x؟', 'What is x?'), '<p class="jm-big"><bdi class="jm" dir="ltr">' + frac('x', a) + (b < 0 ? ' − ' + -b : ' + ' + b) + ' = ' + String(k + b).replace('-', '−') + '</bdi></p>', x, function (v) { return v / a + b === k + b; }, { minus: true, hint: t('تخلص من العدد أولًا، ثم اضرب في ', 'Clear the number first, then multiply by ') + m(a), explain: m(k + ' × ' + a + ' = ' + x) }); },
      'الضرب يلغي القسمة كما يلغي الجمع الطرح: كل عملية لها عكس.', 'Multiplying undoes dividing, as adding undoes taking away.'),
    lesson('h5', 'المتباينات', 'Inequalities',
      [s(function () { return M.line(-2, 8, { at: 4 }) + big('x > 4'); }, 'x أكبر من 4: ليس عددًا واحدًا، بل كل ما على يمين 4.', 'x is greater than 4: not one number but everything right of 4.'), s(function () { return big('6 > 2') + big('-6 < -2'); }, 'انتبه: عند الضرب أو القسمة على سالب تنقلب الإشارة.', 'Careful: multiplying or dividing by a negative flips the sign.')],
      function () { var a = nz(-5, 6), x = nz(-6, 7), b = nz(-8, 8); if (Math.abs(a) === 1) a *= 2; var A = m('x ' + (a > 0 ? '>' : '<') + ' ' + x), B = m('x ' + (a > 0 ? '<' : '>') + ' ' + x), C = m('x ' + (a > 0 ? '>' : '<') + ' ' + -x), D = m('x ' + (a > 0 ? '<' : '>') + ' ' + -x); return choose(t('حلّ المتباينة', 'Solve'), big((a < 0 ? '-' + (-a) + 'x' : a + 'x') + (b < 0 ? ' - ' + -b : ' + ' + b) + ' > ' + (a * x + b)), A, [A, B, C, D], function (v) { var up = v.indexOf('>', v.indexOf('x ')) > 0 && /x &gt;|x >/.test(v), n = +v.replace(/<\/?bdi[^>]*>/g, '').replace('−', '-').replace(/^x [<>] /, ''); var f = function (z) { return a * z + b > a * x + b; }; for (var z = -30; z <= 30; z += 0.5) if ((up ? z > n : z < n) !== f(z)) return false; return true; }, { hint: a < 0 ? t('قسمت على سالب؟ اقلب الإشارة.', 'Dividing by a negative? Flip the sign.') : t('حلّها كالمعادلة.', 'Solve it like an equation.') }); },
      'اطلب منه أن يجرب عددًا من الحل وعددًا من خارجه.', 'Ask the child to test one number inside the answer and one outside.'),
    lesson('h6', 'المعادلة خط مستقيم', 'An equation is a line',
      [s(function () { return M.graph({ lines: [[2, 1]], points: [[0, 1], [1, 3], [2, 5]] }) + big('y = 2x + 1'); }, 'كل x لها y. نضع النقاط فتصطف على خط مستقيم.', 'Each x has its y. Mark the points and they line up.'), s(function () { return M.graph({ lines: [[2, 1], [2, -3]] }); }, 'العدد مع x هو الميل: كم نصعد مع كل خطوة. والعدد وحده: أين يقطع المحور الرأسي.', 'The number with x is the slope: how much we climb per step. The other is where it cuts the upright axis.')],
      function () { var a = pick([-2, -1, 1, 2, 3]), b = rnd(-4, 4), w = function (p, q) { return m('y = ' + (p === 1 ? '' : p === -1 ? '-' : p) + 'x' + (q ? (q < 0 ? ' - ' + -q : ' + ' + q) : '')); }, A = w(a, b); if (Math.random() < 0.4) { var x = rnd(-3, 4); return input(t('إذا كان ', 'If ') + m('x = ' + x) + t('، فكم ', ', what is ') + m('y') + t('؟', '?'), '<p class="jm-big">' + A + '</p>', a * x + b, function (v) { return v - b === a * x; }, { minus: true }); } return choose(t('ما معادلة هذا الخط؟', 'Which equation is this line?'), M.graph({ lines: [[a, b]] }), A, [A, w(-a, b), w(a, b ? -b : 3), w(a === 3 ? 2 : a + 1 || 2, b)].filter(function (v, i, r) { return r.indexOf(v) === i; }), function (v) { return v === w(a, b); }, { hint: t('أين يقطع المحور الرأسي؟ وكم يصعد مع كل خطوة إلى اليمين؟', 'Where does it cut the upright axis? How much does it climb per step right?') }); },
      'امشِ على بلاط الغرفة: خطوة يمينًا وخطوتان للأمام. هذا ميل 2.', 'Walk on floor tiles: one right, two forward. That is slope 2.'),
    lesson('h7', 'معادلتان معًا', 'Two equations together',
      [s(function () { return big('x + y = 10') + big('x - y = 4'); }, 'عددان مجموعهما 10 والفرق بينهما 4. نجمع المعادلتين: تختفي y.', 'Two numbers add to 10 and differ by 4. Add the equations: y disappears.'), s(function () { return big('2x = 14') + big('x = 7 , y = 3'); }, 'ومن المعادلة الأولى: y = 3.', 'And from the first, y = 3.'), s(function () { return M.graph({ lines: [[-1, 5], [1, -1]], points: [[3, 2]] }); }, 'على الرسم: الحل هو نقطة لقاء الخطين.', 'On the graph the answer is where the lines meet.')],
      function (level) {
        var x = nz(-4, 7), y = nz(-4, 7), a = level !== 'again' && level < 0.5 ? 1 : rnd(1, 3), b = rnd(1, 3), c = rnd(1, 3);
        if (a + c === 0) c++;
        var w = function (p, q) { return (p === 1 ? '' : p) + 'x' + (q < 0 ? ' - ' : ' + ') + (Math.abs(q) === 1 ? '' : Math.abs(q)) + 'y'; };
        var pair = function (p, q) { return m('x = ' + p + ' , y = ' + q); }, A = pair(x, y), all = [[x, y], [y, x], [x, -y], [x + 1, y - 1], [x - 1, y]], opts = [], keep = {};
        all.forEach(function (p) { var k = pair(p[0], p[1]); if (!keep[k] && opts.length < 4) { keep[k] = p; opts.push(k); } });
        return choose(t('حلّ المعادلتين', 'Solve the pair'), big(w(a, b) + ' = ' + (a * x + b * y)) + big(w(c, -b) + ' = ' + (c * x - b * y)), A, opts, function (v) { var p = keep[v]; return a * p[0] + b * p[1] === a * x + b * y && c * p[0] - b * p[1] === c * x - b * y; }, { wide: true, hint: t('اجمع المعادلتين: ماذا يحدث لـ y؟', 'Add the equations: what happens to y?'), explain: m((a + c) + 'x = ' + (a + c) * x) });
      }, 'اسأل: كيف نتأكد؟ نضع القيمتين في المعادلتين كلتيهما، لا في واحدة.', 'Ask how to be sure: put both values in both equations, not just one.')
  ] };

  /* ============ 10. from the square to the quadratic ============ */
  function facOptions(p, q) {          // factor pairs written as text, only different products
    var seen = {}, out = [];
    [[p, q], [-p, -q], [p, -q], [-p, q], [p + 1, q], [p, q + 1], [p + 2, q]].forEach(function (r) {
      if (!r[0] || !r[1]) return;
      var key = r[0] + r[1] + ',' + r[0] * r[1]; if (seen[key] || out.length === 4) return; seen[key] = 1; out.push(r);
    });
    return out;
  }
  var U10 = { icon: '🟦', ar: 'المعادلة التربيعية', en: 'The quadratic equation', subAr: 'من مربع البلاط إلى القانون العام', subEn: 'From the tile square to the formula', lessons: [
    lesson('q1', 'الجذر التربيعي', 'The square root',
      [s(function () { return M.array(6, 6) + big('6² = 36') + big('√36 = 6'); }, 'مربع فيه 36 خرزة: ضلعه 6. الجذر هو ضلع المربع.', 'A square of 36 beads has side 6. The root is the side of the square.'), s(function () { return big('x² = 36') + big('x = 6') + big('x = -6'); }, 'لكن المعادلة x² = 36 لها حلان، لأن −6 في −6 = 36 أيضًا.', 'But x² = 36 has two answers, because −6 times −6 is 36 as well.')],
      function () { var a = rnd(2, 12); if (Math.random() < 0.5) return input(t('كم يساوي؟', 'What is it?'), big('√' + a * a), a, function (v) { return v >= 0 && v * v === a * a; }, { hint: t('أي عدد نضربه في نفسه؟', 'Which number times itself?') }); var A = roots(-a, a); return choose(t('ما كل حلول المعادلة؟', 'What are all the solutions?'), big('x² = ' + a * a), A, [A, m('x = ' + a), m('x = ' + (a === 2 ? 8 : a * a / 2)), roots(-a - 1, a + 1)], function (v) { return v === roots(a, -a); }, { hint: t('السالب في نفسه يعطي موجبًا.', 'A negative times itself is positive.') }); },
      'فرّق بين السؤالين: «ما جذر 36؟» جواب واحد، و«ما x إذا x² = 36؟» جوابان.', 'Separate two questions: "the root of 36" has one answer; "x if x² = 36" has two.'),
    lesson('q2', 'مستطيل البلاط', 'The tile rectangle',
      [s(function () { return M.area(3, 2); }, 'مستطيل طوله x + 3 وعرضه x + 2: فيه مربع كبير، و 5 شرائح، و 6 بلاطات.', 'A rectangle x + 3 long and x + 2 wide: one big square, 5 strips, 6 tiles.'), s(function () { return big('(x + 3)(x + 2) = x² + 5x + 6'); }, '5 هي 3 + 2، و 6 هي 3 × 2. احفظ هذا السر: سنحتاجه.', '5 is 3 + 2, and 6 is 3 × 2. Keep this secret: we will need it.')],
      function (level) { var p = rnd(1, 5), q = rnd(1, 5); if (level === 'again' || level > 0.5) { p = nz(-6, 6); q = nz(-6, 6); } var A = m(quad(1, p + q, p * q)), o = [A, m(quad(1, p * q, p + q)), m(quad(1, 0, p * q)), m(quad(1, p + q, p + q)), m(quad(1, p + q, -p * q)), m(quad(1, -(p + q), p * q)), m(quad(1, p + q + 1, p * q))].filter(function (v, i, r) { return r.indexOf(v) === i; }).slice(0, 4); return choose(t('افتح القوسين', 'Multiply out'), (p > 0 && q > 0 ? M.area(p, q) : '') + big(product(p, q)), A, o, function (v) { return v === m(quad(1, p + q, p * q)); }, { hint: t('أربعة أجزاء: المربع، وشريحتان، والبلاط الصغير.', 'Four parts: the square, two sets of strips, the small tiles.'), explain: m(par(p) + ' + ' + par(q) + ' = ' + (p + q)) + '، ' + m(par(p) + ' × ' + par(q) + ' = ' + p * q) }); },
      'اقطع البلاط من ورق ملون ودع الطفل يركّب المستطيل بيده.', 'Cut the tiles from coloured paper and let the child build the rectangle.'),
    lesson('q3', 'التحليل: ارجع إلى الأضلاع', 'Factorise: find the sides',
      [s(function () { return M.area(4, 2, { hideSides: true }) + big('x² + 6x + 8'); }, 'نعرف المساحة ونبحث عن الضلعين: عددان مجموعهما 6 وحاصل ضربهما 8.', 'We know the area and want the sides: two numbers that add to 6 and multiply to 8.'), s(function () { return M.area(4, 2) + big('x² + 6x + 8 = (x + 4)(x + 2)'); }, '4 و 2.', '4 and 2.')],
      function (level) { var p = rnd(1, 6), q = rnd(1, 6); if (level === 'again' || level > 0.5) { p = nz(-7, 7); q = nz(-7, 7); } if (p + q === 0) q++; if (!q) q = 2; var list = facOptions(p, q), k = function (r) { return m(product(Math.max(r[0], r[1]), Math.min(r[0], r[1]))); }; return choose(t('حلّل', 'Factorise'), big(quad(1, p + q, p * q)), k([p, q]), list.map(k), function (v) { return list.some(function (r) { return k(r) === v && r[0] + r[1] === p + q && r[0] * r[1] === p * q; }); }, { wide: true, hint: t('عددان حاصل ضربهما ', 'Two numbers that multiply to ') + m(p * q) + t(' ومجموعهما ', ' and add to ') + m(p + q), explain: m(par(p) + ' × ' + par(q) + ' = ' + p * q) }); },
      'ابدأ بقائمة أزواج الضرب، ثم اختر الزوج الذي مجموعه صحيح.', 'List the multiplying pairs first, then pick the one with the right sum.', { count: 8 }),
    lesson('q4', 'حلّ التربيعية بالتحليل', 'Solve by factorising',
      [s(function () { return big('A × B = 0'); }, 'إذا كان حاصل الضرب صفرًا فأحد العددين صفر حتمًا.', 'If a product is zero, one of the two must be zero.'), s(function () { return big('x² - 5x + 6 = 0') + big('(x - 2)(x - 3) = 0'); }, 'نحلل، ثم نجعل كل قوس صفرًا.', 'Factorise, then make each bracket zero.'), s(function () { return big('x - 2 = 0  →  x = 2') + big('x - 3 = 0  →  x = 3') + M.graph({ par: [1, -5, 6], points: [[2, 0], [3, 0]] }); }, 'حلان: 2 و 3. وهما حيث يقطع المنحنى المحور الأفقي.', 'Two answers, 2 and 3: where the curve crosses the flat axis.')],
      function () { var r = nz(-6, 7), q = nz(-6, 7), A = roots(r, q), set = {}, o = []; [[r, q], [-r, -q], [r, -q], [-r, q], [r + 1, q], [r, q - 1], [r + 2, q]].forEach(function (p) { var k = roots(p[0], p[1]); if (!set[k] && o.length < 4) { set[k] = p; o.push(k); } }); return choose(t('ما حلول المعادلة؟', 'What are the solutions?'), big(quad(1, -(r + q), r * q) + ' = 0'), A, o, function (v) { var p = set[v], f = function (x) { return x * x - (r + q) * x + r * q; }; return f(p[0]) === 0 && f(p[1]) === 0 && (p[0] !== p[1] || r === q); }, { wide: true, hint: t('حلّل أولًا. وانتبه: القوس (x − 2) يعطي 2.', 'Factorise first. Mind that (x − 2) gives 2.'), explain: m(product(-r, -q) + ' = 0') }); },
      'لا تقبل القسمة على x: تضيع بها إجابة. اسأل: ماذا لو كان x صفرًا؟', 'Do not allow dividing by x: it loses an answer. Ask: what if x is zero?', { count: 8 }),
    lesson('q5', 'فرق بين مربعين', 'Difference of squares',
      [s(function () { return big('(x + 3)(x - 3) = x² - 9'); }, 'الشرائح تلغي بعضها: +3x و −3x. يبقى مربع ناقص مربع.', 'The strips cancel, +3x and −3x. A square minus a square is left.'), s(function () { return big('21 × 19 = 20² - 1 = 399'); }, 'وهي حيلة جميلة للحساب الذهني.', 'It is also a fine trick for mental arithmetic.')],
      function () { var a = rnd(2, 12); if (Math.random() < 0.25) { var b = rnd(2, 6) * 10, k = rnd(1, 3); return input(t('احسب بالحيلة', 'Use the trick'), big((b + k) + ' × ' + (b - k)), b * b - k * k, function (v) { return v === (b + k) * (b - k); }, { hint: m(b + '² - ' + k + '²') }); } var A = m('(x + ' + a + ')(x - ' + a + ')'); return choose(t('حلّل', 'Factorise'), big('x² - ' + a * a), A, [A, m('(x - ' + a + ')²'), m('(x + ' + a + ')²'), m('(x + ' + a * a + ')(x - 1)')], function (v) { return v === m('(x + ' + a + ')(x - ' + a + ')'); }, { wide: true, hint: t('ما جذر ', 'What is the root of ') + m(a * a) + t('؟', '?') }); },
      'دع الطفل يجرب الحيلة على أسرته: 31 × 29 في ثانيتين.', 'Let the child amaze the family: 31 × 29 in two seconds.'),
    lesson('q6', 'إكمال المربع', 'Completing the square',
      [s(function () { return M.area(3, 3, { hole: true }) + big('x² + 6x'); }, 'نقسم الشرائح الست على الضلعين. ينقص ركن صغير ليكتمل المربع.', 'Split the six strips onto two sides. A small corner is missing from the square.'), s(function () { return M.area(3, 3) + big('x² + 6x + 9 = (x + 3)²'); }, 'الركن 3 × 3 = 9. نصف معامل x، ثم نربعه.', 'The corner is 3 × 3 = 9: half the number with x, squared.'), s(function () { return big('x² + 6x = 16') + big('x² + 6x + 9 = 25') + big('(x + 3)² = 25') + big('x = 2') + big('x = -8'); }, 'نضيف 9 إلى الطرفين، فنحل بالجذر. هكذا حلها الخوارزمي قبل ألف ومئتي عام.', 'Add 9 to both sides and take the root. This is how al-Khwarizmi solved it twelve hundred years ago.')],
      function (level) { var h = rnd(1, 6); if (level !== 'again' && level < 0.5) return input(t('ما العدد الذي يكمل المربع؟', 'What completes the square?'), M.area(h, h, { hole: true }) + big('x² + ' + 2 * h + 'x + ⬚'), h * h, function (v) { return 4 * h * h - 4 * v === 0; }, { hint: t('نصف ', 'Half of ') + m(2 * h) + t(' ثم التربيع.', ', then squared.'), explain: m('(x + ' + h + ')²') }); var r = h + rnd(1, 5), c = r * r - h * h, A = roots(r - h, -r - h), o = [A, roots(r + h, h - r), roots(r, -r), roots(r - h, r + h), roots(r - h + 1, -r - h)].filter(function (v, i, a) { return a.indexOf(v) === i; }).slice(0, 4); return choose(t('حلّ بإكمال المربع', 'Solve by completing the square'), big('x² + ' + 2 * h + 'x = ' + c), A, o, function (v) { var ns = (v.replace(/<[^>]*>/g, '').match(/x = −?\d+/g) || []).map(function (z) { return +z.slice(4).replace('−', '-'); }); return ns.length === 2 && ns.every(function (x) { return x * x + 2 * h * x === c; }); }, { wide: true, hint: t('أضف ', 'Add ') + m(h * h) + t(' إلى الطرفين.', ' to both sides.'), explain: m('(x + ' + h + ')² = ' + r * r) }); },
      'هذا الدرس يفسر من أين جاء القانون العام. لا تتجاوزه.', 'This lesson is where the formula comes from. Do not skip it.'),
    lesson('q7', 'القانون العام والمميّز', 'The formula and the discriminant',
      [s(function () { return big('ax² + bx + c = 0') + '<p class="jm-big"><bdi class="jm" dir="ltr">x = ' + frac('−b ± √(b² − 4ac)', '2a') + '</bdi></p>'; }, 'نكمل المربع مرة واحدة لكل المعادلات، فنصل إلى القانون العام.', 'Complete the square once for every equation and you get the formula.'), s(function () { return M.graph({ par: [1, 0, -4] }) + M.graph({ par: [1, -2, 1] }) + M.graph({ par: [1, 0, 2] }); }, 'ما تحت الجذر هو المميّز: موجب حلان، صفر حل واحد، سالب لا حل بين الأعداد الحقيقية.', 'What is under the root is the discriminant: positive two answers, zero one, negative none among real numbers.')],
      function (level) {
        var a = rnd(1, 3), b = nz(-7, 7), c = nz(-6, 6), D = b * b - 4 * a * c;
        if (level !== 'again' && level < 0.35) return input(t('احسب المميّز ', 'Find the discriminant ') + m('b² - 4ac'), big(quad(a, b, c) + ' = 0'), D, function (v) { return v + 4 * a * c === b * b; }, { minus: true, hint: m('a = ' + a + ' , b = ' + b + ' , c = ' + c), explain: m(b * b + ' - ' + par(4 * a * c) + ' = ' + D) });
        if (level !== 'again' && level < 0.65) { if (Math.random() < 0.35) { b = 2 * nz(-4, 4); a = 1; c = b * b / 4; D = 0; } var two = t('حلان', 'Two'), one = t('حل واحد', 'One'), no = t('لا حل حقيقي', 'None'); return choose(t('كم حلًا حقيقيًا للمعادلة؟', 'How many real solutions?'), big(quad(a, b, c) + ' = 0'), D > 0 ? two : D ? no : one, [two, one, no], function (v) { return v === (b * b > 4 * a * c ? two : b * b === 4 * a * c ? one : no); }, { keep: true, hint: t('احسب ', 'Work out ') + m('b² - 4ac'), explain: m('b² - 4ac = ' + D) }); }
        var r = nz(-4, 5), q = nz(-4, 5), k = rnd(2, 3); // k(x − r)(x − q)·: a real use of the formula with a ≠ 1
        b = -(k * r + q); c = r * q; if (!b) { r++; r = r || 1; b = -(k * r + q); c = r * q; }
        // kx² − (kr + q)x + rq = (x − r)(kx − q): r is the whole-number answer
        if (q % k === 0) { q += 1; if (q % k === 0) q += 1; b = -(k * r + q); c = r * q; }
        var o = near(r, [-r, r + 1, r - 1, r + 2], -99);
        return choose(t('أي عدد صحيح يحل المعادلة؟', 'Which whole number solves it?'), big(quad(k, b, c) + ' = 0'), r, o.filter(function (v) { return v === r || k * v * v + b * v + c !== 0; }), function (v) { return k * v * v + b * v + c === 0; }, { hint: m('a = ' + k + ' , b = ' + b + ' , c = ' + c), explain: m('√' + (b * b - 4 * k * c) + ' = ' + Math.abs(k * r - q)) });
      }, 'اكتب a و b و c بإشاراتها في سطر وحدها قبل التعويض. أكثر الأخطاء في الإشارات.', 'Write a, b and c with their signs on a line of their own first. Most errors are signs.', { count: 8 }),
    lesson('q8', 'المنحنى يحكي', 'What the curve tells',
      [s(function () { return M.graph({ par: [1, -2, -3], points: [[-1, 0], [3, 0], [1, -4]] }) + big('y = x² - 2x - 3'); }, 'كرة تُرمى ترسم هذا الشكل: القطع المكافئ. يقطع المحور عند الحلين، ورأسه في منتصفهما.', 'A thrown ball draws this shape, the parabola. It crosses at the two answers, and its turning point is midway.'), s(function () { return M.graph({ par: [-1, 0, 4] }); }, 'إن كان العدد مع x² سالبًا انفتح إلى أسفل.', 'If the number with x² is negative, it opens downward.')],
      function (level) {
        var r = rnd(-4, 1), q = r + 2 * rnd(1, 2), mid = (r + q) / 2, up = Math.random() < 0.7 ? 1 : -1, P = [up, -up * (r + q), up * r * q];
        if (level !== 'again' && level < 0.5) { var A = roots(r, q), o = [A, roots(-r || 5, -q || -5), roots(r + 1, q + 1), roots(r - 1, q)].filter(function (v, i, a) { return a.indexOf(v) === i; }); return choose(t('من الرسم: متى ', 'From the graph: when is ') + m('y = 0') + t('؟', '?'), M.graph({ par: P, points: [[r, 0], [q, 0]] }), A, o, function (v) { return v === roots(q, r); }, { wide: true, hint: t('أين يقطع المنحنى المحور الأفقي؟', 'Where does the curve cross the flat axis?') }); }
        return choose(t('عند أي ', 'At which ') + m('x') + t(' يقع رأس المنحنى؟', ' is the turning point?'), M.graph({ par: P }), mid, near(mid, [-mid, r, q, mid + 1], -9), function (v) { return Math.abs(-P[1] / (2 * P[0]) - v) < 1e-9; }, { hint: t('في منتصف المسافة بين نقطتي التقاطع.', 'Midway between the two crossings.'), explain: m('(' + r + ' + ' + par(q) + ') ÷ 2 = ' + mid) });
      }, 'ارميا كرة وصوّراها، ثم أوقفا الصورة: هذا هو المنحنى.', 'Throw a ball, film it, and pause: there is the curve.')
  ] };

  L.add({
    id: 'math', ar: 'الرياضيات', en: 'Mathematics', digits: true,
    leadAr: 'نلمس الفكرة أولًا، ثم نرسمها، ثم نكتبها بالرموز.', leadEn: 'Touch the idea first, then draw it, then write it in symbols.',
    units: [U1, U2, U3, U4, U5, U6, U7, U8, U9, U10]
  });
})();
