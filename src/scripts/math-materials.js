/* ============================================================
   MATH MATERIALS — Montessori materials drawn as SVG
   ------------------------------------------------------------
   Every function returns an SVG/HTML string (or mounts a hands-on
   version), so a lesson can show the same idea as a thing, then as a
   picture, then as symbols. Colours follow the Montessori bead bars:
   1 red, 2 green, 3 pink, 4 yellow, 5 light blue, 6 purple, 7 white,
   8 brown, 9 dark blue, 10 gold.
   ============================================================ */
(function () {
  'use strict';
  var L = window.JameaLearn, m = L.m, t = L.t;

  var BEAD = ['', '#e2463a', '#2f9e5a', '#f29ab8', '#f2c230', '#74bfe8', '#8b5fbf', '#f4f4ee', '#8a5a34', '#2b4ea0', '#d99a1c'];

  function svg(w, h, body, cls, label) {
    return '<svg class="mm ' + (cls || '') + '" viewBox="0 0 ' + w + ' ' + h + '" style="max-width:' + w * 1.25 + 'px" role="img" aria-label="' + (label || '') + '">' + body + '</svg>';
  }
  function dot(x, y, r, color) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + color + '" stroke="rgba(0,0,0,.28)" stroke-width="1"/><circle cx="' + (x - r * 0.3) + '" cy="' + (y - r * 0.35) + '" r="' + r * 0.26 + '" fill="rgba(255,255,255,.65)"/>';
  }
  function text(x, y, s, size, extra) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + (size || 16) + '" ' + (extra || '') + '>' + String(s).replace(/-/g, '−') + '</text>';
  }

  // Number rods: length is the number; the segments alternate red and blue.
  function rods(list) {
    var u = 34, h = 26, gap = 12, max = Math.max.apply(null, list), body = '';
    list.forEach(function (n, r) {
      for (var i = 0; i < n; i++) body += '<rect x="' + (4 + i * u) + '" y="' + (4 + r * (h + gap)) + '" width="' + u + '" height="' + h + '" fill="' + (i % 2 ? '#2f6fc4' : '#d9402f') + '" stroke="#fff" stroke-width="1.5"/>';
    });
    return svg(max * u + 8, list.length * (h + gap), body, 'mm-rods');
  }
  // Coloured bead bars, one under the other.
  function bars(list) {
    var r = 11, body = '', max = Math.max.apply(null, list.concat(1));
    list.forEach(function (n, row) {
      if (n > 1) body += '<line x1="' + (r + 4) + '" y1="' + (r + 4 + row * 32) + '" x2="' + (n * 24 - r + 6) + '" y2="' + (r + 4 + row * 32) + '" stroke="#b08a3a" stroke-width="2"/>';
      for (var i = 0; i < n; i++) body += dot(r + 4 + i * 24, r + 4 + row * 32, r, BEAD[Math.min(n, 10)]);
    });
    return svg(max * 24 + 6, list.length * 32, body, 'mm-bars');
  }
  // Loose counters in pairs: an odd number leaves one without a friend.
  function pairs(n) {
    var body = '';
    for (var i = 0; i < n; i++) {
      var alone = n % 2 && i === n - 1;
      body += dot(20 + Math.floor(i / 2) * 38, alone ? 38 : 20 + (i % 2) * 36, 14, alone ? '#e2463a' : '#2f9e5a');
    }
    return svg(Math.ceil(n / 2) * 38 + 4, 76, body, 'mm-pairs');
  }
  // Scattered things to count, on a loose grid so they never overlap.
  function things(n, icon) {
    var cols = n > 6 ? 5 : 3, out = '';
    for (var i = 0; i < n; i++) out += '<span style="transform:translateY(' + ((i * 7) % 3 - 1) * 5 + 'px)">' + icon + '</span>';
    return '<div class="mm-things" style="--cols:' + Math.min(cols, n) + '">' + out + '</div>';
  }

  // Golden beads: units, ten bars, hundred squares, thousand cubes.
  function golden(n) {
    var th = Math.floor(n / 1000), h = Math.floor(n / 100) % 10, d = Math.floor(n / 10) % 10, u = n % 10, x = 6, body = '', g = BEAD[10];
    var i, a, b;
    for (i = 0; i < th; i++) {
      a = x + (i % 3) * 12; b = 8 + Math.floor(i / 3) * 0 + i * 9;
      body += '<g><path d="M' + a + ' ' + (b + 14) + 'l14 -12h52v52l-14 12z" fill="#b97f10"/><rect x="' + a + '" y="' + (b + 14) + '" width="52" height="52" rx="3" fill="' + g + '" stroke="#8a5d08"/>' + text(a + 26, b + 47, '1000', 15, 'fill="#3a2600" font-weight="700"') + '</g>';
    }
    if (th) x += 105;
    for (i = 0; i < h; i++) {
      a = x + (i % 3) * 58; b = 6 + Math.floor(i / 3) * 58;
      body += '<rect x="' + a + '" y="' + b + '" width="52" height="52" rx="3" fill="' + g + '" stroke="#8a5d08"/>';
      for (var k = 1; k < 10; k++) body += '<path d="M' + (a + k * 5.2) + ' ' + b + 'v52M' + a + ' ' + (b + k * 5.2) + 'h52" stroke="#8a5d08" stroke-width=".6"/>';
    }
    if (h) x += Math.min(h, 3) * 58 + 10;
    for (i = 0; i < d; i++) for (var j = 0; j < 10; j++) body += dot(x + 6 + i * 16, 12 + j * 11, 5.5, g);
    if (d) x += d * 16 + 12;
    for (i = 0; i < u; i++) body += dot(x + 8 + Math.floor(i / 5) * 20, 14 + (i % 5) * 20, 7.5, g);
    if (u) x += Math.ceil(u / 5) * 20;
    return svg(Math.max(x + 8, 40), Math.max(124, 6 + Math.ceil(h / 3) * 58, th ? 90 + th * 9 : 0), body, 'mm-golden', n);
  }

  // Rectangle of beads: rows × columns.
  function array(rows, cols, split) {
    var s = Math.min(24, 300 / cols), body = '';
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
      var shift = split && c >= split ? 12 : 0;
      body += dot(s / 2 + 2 + c * s + shift, s / 2 + 2 + r * s, s * 0.4, split && c >= split ? '#f2c230' : BEAD[Math.min(cols, 10)] === '#f4f4ee' ? '#e8e4d2' : BEAD[Math.min(cols, 10)]);
    }
    return svg(cols * s + 4 + (split ? 12 : 0), rows * s + 4, body, 'mm-array');
  }
  function plates(groups, each, left) {
    var out = '';
    for (var g = 0; g < groups; g++) out += '<span class="mm-plate">' + new Array(each + 1).join('<i></i>') + '</span>';
    return '<div class="mm-plates">' + out + (left ? '<span class="mm-left">' + new Array(left + 1).join('<i></i>') + '</span>' : '') + '</div>';
  }

  function pie(n, d, size) {
    var R = 60, body = '';
    if (d === 1) body = '<circle cx="66" cy="66" r="60" class="' + (n ? 'is-on' : '') + '"/>';
    else for (var i = 0; i < d; i++) {
      var a = (i / d) * 2 * Math.PI - Math.PI / 2, b = ((i + 1) / d) * 2 * Math.PI - Math.PI / 2;
      body += '<path data-i="' + i + '" class="' + (i < n ? 'is-on' : '') + '" d="M66 66L' + (66 + R * Math.cos(a)).toFixed(2) + ' ' + (66 + R * Math.sin(a)).toFixed(2) + 'A60 60 0 ' + (d < 2 ? 1 : 0) + ' 1 ' + (66 + R * Math.cos(b)).toFixed(2) + ' ' + (66 + R * Math.sin(b)).toFixed(2) + 'Z"/>';
    }
    return '<svg class="mm mm-frac" viewBox="0 0 132 132" style="max-width:' + (size || 150) + 'px">' + body + '</svg>';
  }
  function strip(n, d, label) {
    var w = 300 / d, body = '';
    for (var i = 0; i < d; i++) body += '<rect x="' + (2 + i * w) + '" y="2" width="' + w + '" height="34" class="' + (i < n ? 'is-on' : '') + '"/>';
    return '<div class="mm-striprow">' + (label || '') + '<svg class="mm mm-frac" viewBox="0 0 304 38" style="max-width:380px">' + body + '</svg></div>';
  }
  function frac(a, b) { return '<span class="jfr"><b>' + a + '</b><b>' + b + '</b></span>'; }

  // Number line; hops are [from, to].
  function line(min, max, opt) {
    opt = opt || {};
    var W = 520, u = (W - 40) / (max - min), y = 62, X = function (v) { return 20 + (v - min) * u; };
    var body = '<line x1="8" y1="' + y + '" x2="' + (W - 8) + '" y2="' + y + '" class="ln"/>';
    for (var v = min; v <= max; v += opt.step || 1) body += '<line x1="' + X(v) + '" y1="' + (y - 7) + '" x2="' + X(v) + '" y2="' + (y + 7) + '" class="ln"/>' + (opt.hide === v ? text(X(v), y + 28, '?', 18, 'class="q"') : text(X(v), y + 28, v, 15, v === 0 ? 'font-weight="800"' : ''));
    (opt.hops || []).forEach(function (h, i) {
      var a = X(h[0]), b = X(h[1]), top = y - 34 - (i % 2) * 6;
      body += '<path d="M' + a + ' ' + (y - 8) + 'Q' + (a + b) / 2 + ' ' + (top - 10) + ' ' + b + ' ' + (y - 8) + '" class="hop" marker-end="url(#mmArrow)"/>' + text((a + b) / 2, top + 6, (h[1] > h[0] ? '+' : '−') + Math.abs(h[1] - h[0]), 15, 'class="hopt"');
    });
    if (opt.at !== undefined) body += '<circle cx="' + X(opt.at) + '" cy="' + y + '" r="9" class="at"/>';
    return svg(W, 100, '<defs><marker id="mmArrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="arrow"/></marker></defs>' + body, 'mm-line');
  }

  // The balance. side = { x: how many boxes, n: how many unit weights (negative = balloons) }.
  function scale(left, right, tilt) {
    function pan(side, cx) {
      var items = [], i, out = '';
      for (i = 0; i < side.x; i++) items.push('x');
      for (i = 0; i < Math.min(Math.abs(side.n), 12); i++) items.push(side.n < 0 ? '-' : '1');
      if (Math.abs(side.n) > 12) items = items.slice(0, side.x).concat('n');
      var per = 5, w = 27;
      items.forEach(function (k, j) {
        var row = Math.floor(j / per), count = Math.min(per, items.length - row * per);
        var x = cx - (count * w) / 2 + (j % per) * w, y = 112 - row * 27;
        if (k === 'x') out += '<rect x="' + (x + 1) + '" y="' + y + '" width="25" height="25" rx="4" class="box"/>' + text(x + 13.5, y + 18.5, 'x', 17, 'class="boxt"');
        else if (k === 'n') out += '<rect x="' + (x - 10) + '" y="' + y + '" width="46" height="25" rx="4" class="one"/>' + text(x + 13, y + 18, side.n, 16, 'class="onet"');
        else out += '<circle cx="' + (x + 13.5) + '" cy="' + (y + 13) + '" r="11.5" class="' + (k === '1' ? 'one' : 'neg') + '"/>' + text(x + 13.5, y + 18.5, k === '1' ? '1' : '−1', 14, 'class="onet"');
      });
      return out + '<path d="M' + (cx - 78) + ' 138h156q-10 20 -78 20t-78 -20z" class="pan"/>';
    }
    var d = tilt ? (tilt > 0 ? 14 : -14) : 0;
    return svg(440, 236,
      '<path d="M220 170L186 226H254Z" class="stand"/><g style="transform:rotate(' + d * 0.35 + 'deg);transform-origin:220px 168px" class="beam"><path d="M96 168H344" class="arm"/>' +
      '<g transform="translate(0 8)">' + pan(left, 108) + pan(right, 332) + '</g></g><circle cx="220" cy="168" r="7" class="pin"/>', 'mm-scale');
  }

  // Algebra tiles for (x + a)(x + b): one x², a + b bars, a·b units.
  function area(a, b, opt) {
    opt = opt || {};
    var X = 92, u = 22, W = X + a * u, H = X + b * u, ox = 34, oy = 30, body = '', i, j;
    body += '<rect x="' + ox + '" y="' + oy + '" width="' + X + '" height="' + X + '" class="sq"/>' + (opt.plain ? '' : text(ox + X / 2, oy + X / 2 + 8, 'x²', 24, 'class="tt"'));
    for (i = 0; i < a; i++) body += '<rect x="' + (ox + X + i * u) + '" y="' + oy + '" width="' + u + '" height="' + X + '" class="ba"/>';
    for (j = 0; j < b; j++) body += '<rect x="' + ox + '" y="' + (oy + X + j * u) + '" width="' + X + '" height="' + u + '" class="ba"/>';
    for (i = 0; i < a; i++) for (j = 0; j < b; j++) body += '<rect x="' + (ox + X + i * u) + '" y="' + (oy + X + j * u) + '" width="' + u + '" height="' + u + '" class="' + (opt.hole ? 'hole' : 'un') + '"/>';
    if (!opt.hideSides) body += text(ox + X / 2, 20, 'x', 18) + (a ? text(ox + X + (a * u) / 2, 20, a, 18) : '') + text(16, oy + X / 2 + 6, 'x', 18) + (b ? text(16, oy + X + (b * u) / 2 + 6, b, 18) : '');
    return svg(W + ox + 8, H + oy + 8, body, 'mm-area');
  }
  // a × b split into tens and units (the big rectangle of long multiplication).
  function bigArea(tens, units, by) {
    return svg(360, 118, '<rect x="40" y="26" width="220" height="84" class="sq"/><rect x="260" y="26" width="92" height="84" class="ba"/>' +
      text(150, 18, tens, 17) + text(306, 18, units, 17) + text(20, 74, by, 17) + text(150, 76, tens + ' × ' + by, 19, 'class="tt"') + text(306, 76, units + ' × ' + by, 17), 'mm-area');
  }

  // Grid with straight lines [a, b] (y = ax + b), a parabola [a, b, c] and points.
  function graph(opt) {
    var S = 300, R = opt.range || 6, u = S / (2 * R), X = function (x) { return S / 2 + x * u; }, Y = function (y) { return S / 2 - y * u; }, body = '', i;
    for (i = -R; i <= R; i++) body += '<path d="M' + X(i) + ' 0V' + S + 'M0 ' + Y(i) + 'H' + S + '" class="' + (i ? 'gr' : 'ax') + '"/>';
    for (i = -R + 2; i < R; i += 2) if (i) body += text(X(i), S / 2 + 14, i, 10) + text(S / 2 - 11, Y(i) + 4, i, 10);
    (opt.lines || []).forEach(function (l, k) { body += '<path d="M' + X(-R) + ' ' + Y(-R * l[0] + l[1]) + 'L' + X(R) + ' ' + Y(R * l[0] + l[1]) + '" class="l' + k + '"/>'; });
    if (opt.par) {
      var p = '', q = opt.par;
      for (var x = -R; x <= R; x += 0.1) { var y = q[0] * x * x + q[1] * x + q[2]; if (Math.abs(y) <= R * 1.6) p += (p ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(y).toFixed(1); }
      body += '<path d="' + p + '" class="l0"/>';
    }
    (opt.points || []).forEach(function (pt) { body += '<circle cx="' + X(pt[0]) + '" cy="' + Y(pt[1]) + '" r="6" class="pt"/>'; });
    return '<svg class="mm mm-graph" viewBox="0 0 300 300" style="max-width:340px">' + body + '</svg>';
  }

  /* ---------- hands-on versions ---------- */

  // Tap each bead once: the number said aloud lands on it.
  function countMount(n, icon) {
    return function (host, done) {
      var said = 0;
      host.innerHTML = '<div class="mm-count">' + new Array(n + 1).join('<button type="button" class="mm-tap"><span>' + icon + '</span><b></b></button>') + '</div><p class="jw-small">' + t('المس كل واحدة مرة وعُدّ بصوتك', 'Touch each one once and count aloud') + '</p>';
      host.onclick = function (e) {
        var b = e.target.closest('.mm-tap');
        if (!b || b.disabled) return;
        b.disabled = true; said++; L.tone('tap');
        b.querySelector('b').innerHTML = L.digits(said);
        if (said === n) done();
      };
    };
  }

  // Build a number from golden beads.
  function buildMount(n) {
    return function (host, done, wrong) {
      var places = [1000, 100, 10, 1].filter(function (p) { return p <= Math.max(n, 10); }), have = 0;
      host.innerHTML = '<div class="jw-stage" data-m></div><div class="mm-build">' + places.map(function (p) {
        return '<div><button type="button" data-add="' + p + '" aria-label="+' + p + '">+ ' + L.digits(p) + '</button><button type="button" data-add="-' + p + '" aria-label="-' + p + '">−</button></div>';
      }).join('') + '</div><button type="button" class="jw-go" data-check>' + t('تأكيد', 'Check') + '</button>';
      var stage = host.querySelector('[data-m]');
      function draw() { stage.innerHTML = have ? golden(have) : '<p class="jw-small">' + t('الصينية فارغة', 'The tray is empty') + '</p>'; }
      draw();
      host.onclick = function (e) {
        var b = e.target.closest('button');
        if (!b) return;
        if (b.dataset.add) {
          var step = +b.dataset.add, p = Math.abs(step), digit = Math.floor(have / p) % 10;
          if (step > 0 ? digit === 9 : digit === 0) return;     // nine is the most a place can hold
          have += step; L.tone('tap'); draw();
        } else if ('check' in b.dataset) { if (have === n) { host.onclick = null; done(); } else wrong(); }
      };
    };
  }

  // Share counters one by one, then say how many each plate got.
  function shareMount(total, groups) {
    return function (host, done, wrong) {
      var each = Math.floor(total / groups), left = total % groups, dealt = 0;
      function draw() {
        var out = '', inBowl = total - dealt;
        for (var g = 0; g < groups; g++) out += '<span class="mm-plate">' + new Array(Math.floor(dealt / groups) + (g < dealt % groups ? 1 : 0) + 1).join('<i></i>') + '</span>';
        host.innerHTML = '<div class="mm-bowl">' + new Array(inBowl + 1).join('<i></i>') + '</div><div class="mm-plates">' + out + '</div>';
        var ended = inBowl === left;
        var foot = document.createElement('div');
        foot.className = 'jw-foot';
        if (!ended) foot.innerHTML = '<button type="button" class="jw-go" data-deal>' + t('وزّع دورة', 'Give one to each') + '</button>';
        else {
          foot.innerHTML = '<p class="jw-small">' + t('كم صار في كل طبق؟', 'How many on each plate?') + '</p>' + L.shuffle([each, each + 1, Math.max(0, each - 1) || each + 2, groups === each ? each + 3 : groups]
            .filter(function (v, i, a) { return a.indexOf(v) === i; })).map(function (v) { return '<button type="button" class="jw-opt" data-v="' + v + '">' + L.digits(v) + '</button>'; }).join('');
        }
        host.appendChild(foot);
      }
      draw();
      host.onclick = function (e) {
        var b = e.target.closest('button');
        if (!b) return;
        if ('deal' in b.dataset) { dealt += groups; L.tone('tap'); draw(); }
        else if (b.dataset.v) { if (+b.dataset.v === each) { b.classList.add('is-right'); host.onclick = null; done(); } else { b.disabled = true; b.classList.add('is-wrong'); wrong(); } }
      };
    };
  }

  // Colour n of d parts.
  function colourMount(n, d) {
    return function (host, done, wrong) {
      host.innerHTML = '<div class="mm-colour">' + pie(0, d, 230) + '</div><button type="button" class="jw-go" data-check>' + t('تأكيد', 'Check') + '</button>';
      host.onclick = function (e) {
        var p = e.target.closest('path');
        if (p) { p.classList.toggle('is-on'); L.tone('tap'); return; }
        if (e.target.closest('[data-check]')) { if (host.querySelectorAll('path.is-on').length === n) { host.onclick = null; done(); } else wrong(); }
      };
    };
  }

  function side(x, n) {
    var s = x ? (x === 1 ? 'x' : x + 'x') : '';
    if (n || !s) s += s ? (n < 0 ? ' - ' + -n : ' + ' + n) : String(n);
    return s;
  }
  // Solve on the balance: whatever is done to one pan is done to the other.
  // left ax + b, right cx + d. Finished when one box stands alone.
  function balanceMount(a, b, c, d) {
    return function (host, done, wrong) {
      var L1 = { x: a, n: b }, R1 = { x: c, n: d }, steps = [];
      function solved() { return L1.x === 1 && !L1.n && !R1.x || R1.x === 1 && !R1.n && !L1.x; }
      function moves() {
        var out = [];
        if (L1.x && R1.x) out.push(['x', t('انزع x من الكفتين', 'Take x off both')]);
        if (L1.n > 0 && R1.n > 0) out.push(['1', t('انزع 1 من الكفتين', 'Take 1 off both')]);
        if (L1.n < 0 || R1.n < 0) out.push(['p', t('أضف 1 إلى الكفتين', 'Add 1 to both')]);
        var boxes = L1.x || R1.x;
        if (!(L1.x && R1.x) && boxes > 1) out.push(['d', t('اقسم الكفتين على ', 'Share both by ') + boxes]);
        return out;
      }
      function draw() {
        host.innerHTML = scale(L1, R1, 0) + '<p class="mm-eq">' + L.digits(m(side(L1.x, L1.n) + ' = ' + side(R1.x, R1.n))) + '</p>' +
          (steps.length ? '<div class="mm-steps">' + steps.slice(-3).map(function (s) { return '<span>' + L.digits(m(s)) + '</span>'; }).join('') + '</div>' : '') +
          '<div class="jw-foot">' + moves().map(function (mv) { return '<button type="button" class="jw-soft" data-mv="' + mv[0] + '">' + L.digits(mv[1]) + '</button>'; }).join('') + '</div>';
      }
      draw();
      host.onclick = function (e) {
        var btn = e.target.closest('[data-mv]');
        if (!btn) return;
        var k = btn.dataset.mv, before = side(L1.x, L1.n) + ' = ' + side(R1.x, R1.n);
        if (k === 'x') { L1.x--; R1.x--; }
        else if (k === '1') { L1.n--; R1.n--; }
        else if (k === 'p') { L1.n++; R1.n++; }
        else {
          var box = L1.x ? L1 : R1, other = L1.x ? R1 : L1;
          if (box.n || other.n % box.x) { wrong(); btn.disabled = true; return; }   // clear the extra weights first
          other.n /= box.x; box.x = 1;
        }
        if (steps[steps.length - 1] !== before) steps.push(before);
        L.tone('tap'); draw();
        if (solved()) { host.onclick = null; host.querySelector('.jw-foot').remove(); done(); }
      };
    };
  }

  window.JameaMaterials = {
    rods: rods, bars: bars, pairs: pairs, things: things, golden: golden, array: array, plates: plates, pie: pie, strip: strip, frac: frac,
    line: line, scale: scale, area: area, bigArea: bigArea, graph: graph, side: side,
    countMount: countMount, buildMount: buildMount, shareMount: shareMount, colourMount: colourMount, balanceMount: balanceMount
  };
})();
