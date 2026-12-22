(function () {
  var d = document;

  /* header: transparent over the hero, white once scrolled */
  var hdr = d.querySelector('.hdr');
  function onScroll() {
    if (!hdr) return;
    hdr.classList.toggle('is-solid', window.scrollY > 60);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* full-screen menu */
  var menu = d.getElementById('menu');
  var openBtn = d.querySelector('.hdr__burger');
  var closeBtn = d.querySelector('.menu__close');
  function setMenu(open) {
    if (!menu) return;
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    openBtn && openBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    d.body.classList.toggle('no-scroll', open);
    if (window.__lenis) { open ? window.__lenis.stop() : window.__lenis.start(); }
    if (open) { closeBtn && closeBtn.focus(); } else { openBtn && openBtn.focus(); }
  }
  openBtn && openBtn.addEventListener('click', function () { setMenu(true); });
  closeBtn && closeBtn.addEventListener('click', function () { setMenu(false); });
  d.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu && menu.classList.contains('is-open')) setMenu(false);
  });

  /* hero video: respect reduced motion, add play/pause */
  var vid = d.querySelector('.hero video');
  var tog = d.querySelector('.hero__toggle');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PAUSE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14"/><rect x="14" y="5" width="4" height="14"/></svg>';
  var PLAY = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5v14l12-7z"/></svg>';
  function syncTog() {
    if (!tog || !vid) return;
    var paused = vid.paused;
    tog.innerHTML = paused ? PLAY : PAUSE;
    tog.setAttribute('aria-label', paused ? 'Play background video' : 'Pause background video');
  }
  if (vid) {
    if (reduce) { vid.removeAttribute('autoplay'); vid.pause(); }
    else {
      var p = vid.play();
      if (p && p.catch) p.catch(function () { syncTog(); });
    }
    vid.addEventListener('play', syncTog);
    vid.addEventListener('pause', syncTog);
    syncTog();
    tog && tog.addEventListener('click', function () { vid.paused ? vid.play() : vid.pause(); });
  }

  /* hero: the clip is shown whole, at its normal size; a soft, live copy of it fills the edges */
  (function () {
    var m = d.querySelector('.x-hero .hero__media');
    if (!m || !vid) return;
    var c = d.createElement('canvas'), W = 48, H = 27, g, last = 0, on = true;
    c.className = 'hero__amb'; c.width = W; c.height = H; c.setAttribute('aria-hidden', 'true');
    m.insertBefore(c, m.firstChild); g = c.getContext('2d');
    var po = new Image();
    po.onload = function () { if (vid.readyState < 2) g.drawImage(po, 0, 0, W, H); };
    po.src = vid.getAttribute('poster') || '';
    function tick(ts) {
      if (on && vid.readyState >= 2 && ts - last > 80) { last = ts; try { g.drawImage(vid, 0, 0, W, H); } catch (e) {} }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { on = en[0].isIntersecting; }).observe(m);
  })();

  /* hero: live result overlay, driven by the video's own clock */
  (function () {
    var hud = d.querySelector('.hud'), hero = d.querySelector('.hero');
    if (!hud || !vid || !hero) return;
    var D = JSON.parse(hud.getAttribute('data-hud')), TS = D.tests, PS = D.pulses;
    var ping = d.querySelector('.hud__ping'), line = d.querySelector('.hud__l1'), l2 = d.querySelector('.hud__l2');
    var tag = d.querySelector('.hud__tag'), tagb = tag && tag.querySelector('.hud__tagb'), TR = D.track || [], place = -1;
    var avoid = Array.prototype.slice.call(hero.querySelectorAll('.hero__kicker,.hero__box,.hero__sub,.hero__chips,.btns,.hero__meta,.hud,.hero__scroll'));
    var lcd = hud.querySelector('.lcd'), rows = lcd.querySelectorAll('.lcd__pg--live .lcd__row');
    var r1 = lcd.querySelector('.lcd__cam .r1'), lt = lcd.querySelector('.lcd__t');
    var dev = hud.querySelector('.hud__dev'), chip = hud.querySelector('.hud__chip');
    var q = function (s) { return hud.querySelector(s); };
    var wv = q('.hud__wv'), wsc = q('.hud__wsc');
    var cur = -2, running = false, visible = true, op = [0.5, 0.5];
    function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
    function ease(x) { return 1 - Math.pow(1 - x, 3); }
    var fit = 'cover';
    function readOP() {
      fit = getComputedStyle(vid).objectFit;
      var o = getComputedStyle(vid).objectPosition.split(' ');
      op = [parseFloat(o[0]) / 100 || 0.5, isNaN(parseFloat(o[1])) ? 0.5 : parseFloat(o[1]) / 100];
    }
    function load(i) {
      var T = TS[i];
      q('.hud__n').textContent = T.label;
      q('.hud__rep').innerHTML = T.saved;
    }
    function mapPt(nx, ny) {
      var hr = hero.getBoundingClientRect(), vr = vid.getBoundingClientRect();
      var vw = vid.videoWidth || 1920, vh = vid.videoHeight || 1080;
      var s = (fit === 'contain' ? Math.min : Math.max)(vr.width / vw, vr.height / vh), dw = vw * s, dh = vh * s;
      return [vr.left - hr.left + (vr.width - dw) * op[0] + nx * dw, vr.top - hr.top + (vr.height - dh) * op[1] + ny * dh];
    }
    function frame() {
      var t = vid.currentTime, i = -1, k, T, e = -1;
      for (k = 0; k < TS.length; k++) if (t >= TS[k].show && t < TS[k].hide) i = k;
      if (i !== cur && i >= 0) load(i);
      cur = i;
      hud.classList.toggle('on', i >= 0);
      if (i >= 0) {
        T = TS[i]; e = t - T.t0;
        var meas = e >= 0 && e < 1, res = e >= 1, grade = e >= 2.4, rep = e >= T.rep_at;
        hud.classList.toggle('s-measure', meas); hud.classList.toggle('s-result', res);
        hud.classList.toggle('s-grade', grade); hud.classList.toggle('s-report', e >= T.rep_at - 0.6 && e < T.rep_at + 1.4);
        hud.classList.toggle('s-record', e >= T.rec_at);
        hud.classList.toggle('h-measure', e >= -0.2 && e < 1); hud.classList.toggle('h-match', res && !grade); hud.classList.toggle('h-grade', grade); hud.classList.toggle('h-rep', rep);
        r1.style.strokeDashoffset = String(1 - clamp(e / 0.9));
        /* the spectrum the laser wave produces fills the card while it measures */
        var pr = clamp(e / 0.95);
        if (wv) { wv.style.strokeDashoffset = String(1 - pr); wsc.setAttribute('x', (pr * 300 - 1).toFixed(1)); }
        hud.classList.toggle('w-live', e >= 0 && e < 1);
        var tt = (clamp(e) * 1).toFixed(1) + ' s';
        lt.textContent = tt; q('.hud__t').textContent = tt;
        rows.forEach(function (r, j) {
          var b = r.querySelector('b'), v = b.getAttribute('data-v'), p = clamp((e - 1.05 - j * 0.14) / 0.45);
          var dec = (v.split('.')[1] || '').length;
          b.textContent = p <= 0 ? '\u2014' : (parseFloat(v) * ease(p)).toFixed(dec);
          r.classList.toggle('ok', p >= 1);
        });
      }
      /* pulse marker on the spot the laser hits, and a line from it to the screen */
      var P = null;
      for (k = 0; k < PS.length; k++) if (t >= PS[k][0] && t <= PS[k][1]) P = PS[k];
      ping.classList.toggle('on', !!P);
      var pt = null;
      if (P) {
        var f = (t - P[0]) / (P[1] - P[0]);
        pt = mapPt(P[2] + (P[4] - P[2]) * f, P[3] + (P[5] - P[3]) * f);
        ping.style.transform = 'translate(' + pt[0].toFixed(1) + 'px,' + pt[1].toFixed(1) + 'px)';
      }
      if (i >= 0 && pt && e >= -0.05 && e < 1.9) {
        var hr = hero.getBoundingClientRect(), tgt = (dev.offsetParent ? dev : chip).getBoundingClientRect();
        var x2 = tgt.left - hr.left + 6, y2 = tgt.top - hr.top + tgt.height * (tgt === chip ? 0.5 : 0.42);
        var mx = (pt[0] + x2) / 2;
        /* a wave that leaves the contact point and travels along the curve into the meter */
        var x1 = pt[0], y1 = pt[1], dd = '', len = 0, lx = x1, ly = y1, ph = t * Math.PI * 2 * 1.8, N = 160;
        for (var n = 0; n <= N; n++) {
          var u = n / N, a1 = 1 - u;
          var bx = a1 * a1 * a1 * x1 + 3 * a1 * a1 * u * mx + 3 * a1 * u * u * mx + u * u * u * x2;
          var by = a1 * a1 * a1 * y1 + 3 * a1 * a1 * u * y1 + 3 * a1 * u * u * y2 + u * u * u * y2;
          var tx = 3 * a1 * a1 * (mx - x1) + 3 * u * u * (x2 - mx), ty = 6 * a1 * u * (y2 - y1);
          var tl = Math.sqrt(tx * tx + ty * ty) || 1;
          len += Math.sqrt((bx - lx) * (bx - lx) + (by - ly) * (by - ly)); lx = bx; ly = by;
          var off = 5.5 * Math.sin(Math.PI * Math.min(1, u * 1.25)) * Math.sin(len / 7 - ph);
          dd += (n ? ' L' : 'M') + (bx - ty / tl * off).toFixed(1) + ' ' + (by + tx / tl * off).toFixed(1);
        }
        line.setAttribute('d', dd);
        line.style.strokeDashoffset = String(1 - ease(clamp(e / 0.55)));
        line.style.opacity = String(1 - clamp((e - 1.3) / 0.6));
      } else line.style.opacity = '0';
      /* tag that follows the device the worker holds up after test 1 */
      var tagOn = false;
      if (tag && TR.length && cur === 0 && t >= TR[0][0] + 0.15 && t <= TR[TR.length - 1][0] - 0.05 && tagb.offsetWidth) {
        for (k = 1; k < TR.length && TR[k][0] < t; k++) {}
        var A = TR[k - 1], B = TR[Math.min(k, TR.length - 1)], g = B[0] > A[0] ? (t - A[0]) / (B[0] - A[0]) : 0;
        var dp = mapPt(A[1] + (B[1] - A[1]) * g, A[2] + (B[2] - A[2]) * g);
        var hb = hero.getBoundingClientRect(), w = tagb.offsetWidth, h = tagb.offsetHeight;
        var cands = [[58, -h / 2 + 16], [46, 30], [-58 - w, -h / 2 + 16], [34, -h - 36]];
        var rects = avoid.map(function (el) { var r = el.getBoundingClientRect(); return [r.left - hb.left - 10, r.top - hb.top - 10, r.right - hb.left + 10, r.bottom - hb.top + 10]; });
        var fits = function (c) {
          var x = dp[0] + c[0], y = dp[1] + c[1];
          if (x < 12 || y < 120 || x + w > hb.width - 12 || y + h > hb.height - 70) return false;
          for (var m = 0; m < rects.length; m++) { var R = rects[m]; if (R[2] - R[0] > 0 && x < R[2] && x + w > R[0] && y < R[3] && y + h > R[1]) return false; }
          return dp[0] > 8 && dp[0] < hb.width - 8;
        };
        if (place < 0 || !fits(cands[place])) { place = -1; for (k = 0; k < cands.length; k++) if (fits(cands[k])) { place = k; break; } }
        if (place >= 0) {
          var c = cands[place]; tagOn = true;
          tag.style.transform = 'translate(' + dp[0].toFixed(1) + 'px,' + dp[1].toFixed(1) + 'px)';
          tag.style.setProperty('--lx', c[0] + 'px'); tag.style.setProperty('--ly', c[1].toFixed(1) + 'px');
          var ex = c[0] > 0 ? c[0] : c[0] + w, ey = c[1] + h / 2;
          if (place === 3) { ex = c[0] + 18; ey = c[1] + h; }
          var sx = ex > 0 ? 8 : -8;
          l2.setAttribute('d', 'M' + (dp[0] + sx).toFixed(1) + ' ' + dp[1].toFixed(1) + ' L' + (dp[0] + ex).toFixed(1) + ' ' + (dp[1] + ey).toFixed(1));
        }
      } else place = -1;
      if (tag) { tag.classList.toggle('on', tagOn); l2.classList.toggle('on', tagOn); }
    }
    function loop() { if (!running) return; frame(); requestAnimationFrame(loop); }
    function start() { if (running || !visible) return; running = true; requestAnimationFrame(loop); }
    function stop() { running = false; frame(); }
    readOP(); window.addEventListener('resize', readOP);
    vid.addEventListener('play', start); vid.addEventListener('playing', start);
    vid.addEventListener('pause', stop); vid.addEventListener('seeked', frame);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) {
      visible = en[0].isIntersecting;
      if (visible && !vid.paused) start(); else running = false;
    }).observe(hero);
    if (!vid.paused) start(); else frame();
  })();

  /* product range arrows */
  var track = d.querySelector('.range__track');
  d.querySelectorAll('.range__nav button').forEach(function (b) {
    b.addEventListener('click', function () {
      if (!track) return;
      var card = track.querySelector('.pcard');
      var step = card ? card.getBoundingClientRect().width + 32 : 300;
      track.scrollBy({ left: b.dataset.dir === 'prev' ? -step : step, behavior: 'smooth' });
    });
  });

  /* page loaded -> entrance animations */
  requestAnimationFrame(function () { d.documentElement.classList.add('is-loaded'); d.body.classList.add('is-loaded'); });

  /* stagger children of grids */
  d.querySelectorAll('.feats,.quotes,.news,.values,.timeline,.dls,.pkg,.steps,.stats').forEach(function (grid) {
    Array.prototype.forEach.call(grid.children, function (el, i) {
      if (!el.classList.contains('rv')) el.classList.add('rv');
      el.style.setProperty('--d', (i % 6) * 0.09 + 's');
    });
  });

  /* scroll progress + parallax (one rAF loop) */
  var bar = d.createElement('div'); bar.className = 'progress'; d.body.appendChild(bar);
  var px = Array.prototype.slice.call(d.querySelectorAll('[data-parallax]'));
  var ticking = false;
  function frame() {
    ticking = false;
    var h = d.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = 'scaleX(' + (h > 0 ? window.scrollY / h : 0) + ')';
    if (reduce) return;
    var vh = window.innerHeight;
    px.forEach(function (el) {
      var r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      var k = parseFloat(el.getAttribute('data-parallax')) || 0.12;
      var off = (r.top + r.height / 2 - vh / 2) * -k;
      el.style.transform = 'translate3d(0,' + off.toFixed(1) + 'px,0) scale(1.18)';
    });
  }
  /* --- scroll story + kinetic type, driven from the same frame --- */
  var story = d.querySelector('.story'), stProd = d.querySelector('.st-prod'), stScreen = d.querySelector('.st-screen');
  var stPanels = d.querySelectorAll('.st-panel'), stDots = d.querySelectorAll('.story__dots i'), stCalls = d.querySelectorAll('.st-call');
  var stStage = -1;
  var sp = d.querySelector('.st-sparks');
  if (sp) { for (var n = 0; n < 22; n++) { var ii = d.createElement('i'); ii.style.setProperty('--a', (70 + Math.random() * 150).toFixed(0) + 'deg'); ii.style.setProperty('--l', (70 + Math.random() * 170).toFixed(0) + 'px'); ii.style.animationDelay = (Math.random() * 0.12).toFixed(2) + 's'; sp.appendChild(ii); } }
  var kin = d.querySelectorAll('.kinetic__row');
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ez(v) { v = clamp01(v); return v * v * (3 - 2 * v); }

  /* live test: screen fills with a result, then the test report prints */
  function LiveTest(root) {
    var T = [], rows = root.querySelectorAll('.lcd__pg--live .lcd__row'), tm = root.querySelector('.lcd__t');
    var steps = d.querySelectorAll('.lt-step');
    var ALL = ['s-fire', 's-measure', 's-result', 's-grade', 's-report', 's-stamp', 's-record'];
    function at(ms, fn) { T.push(setTimeout(fn, ms)); }
    function add(c) { root.classList.add(c); }
    function step(k) { steps.forEach(function (s) { s.classList.toggle('on', s.dataset.k === k); }); }
    function count(el, to, ms) {
      var t0 = null, dec = (to.split('.')[1] || '').length, v = parseFloat(to);
      (function f(ts) { if (!t0) t0 = ts; var p = Math.min(1, (ts - t0) / ms); el.textContent = (v * (1 - Math.pow(1 - p, 3))).toFixed(dec); if (p < 1 && root.__on) requestAnimationFrame(f); })(performance.now());
    }
    function reset() {
      T.forEach(clearTimeout); T = []; root.__on = false;
      ALL.forEach(function (c) { root.classList.remove(c); });
      rows.forEach(function (r) { r.classList.remove('ok'); r.querySelector('b').textContent = '—'; });
      if (tm) tm.textContent = '0.0 s'; step('');
    }
    function final() {
      reset(); ALL.forEach(function (c) { if (c !== 's-record') add(c); });
      rows.forEach(function (r) { r.classList.add('ok'); var b = r.querySelector('b'); b.textContent = b.dataset.v; });
    }
    function play(fire) {
      if (reduce) { final(); return; }
      reset(); root.__on = true; var o = 0;
      if (fire) { add('s-fire'); step('fire'); o = 700; }
      at(o, function () {
        add('s-measure'); if (!fire) step('fire');
        var t0 = performance.now();
        (function tick() { var e = Math.min(1, (performance.now() - t0) / 900); if (tm) tm.textContent = e.toFixed(1) + ' s'; if (e < 1 && root.__on) requestAnimationFrame(tick); })();
      });
      at(o + 950, function () { add('s-result'); step('result'); });
      rows.forEach(function (r, i) {
        at(o + 1050 + i * 140, function () { r.classList.add('ok'); var b = r.querySelector('b'); count(b, b.dataset.v, 420); });
      });
      at(o + 2400, function () { add('s-grade'); });
      at(o + 2900, function () { add('s-report'); step('report'); });
      at(o + 3800, function () { add('s-stamp'); });
      at(o + 4700, function () { add('s-record'); });
    }
    return { play: play, reset: reset, final: final };
  }
  var stLT = d.querySelector('.story__stage') && d.querySelector('.story .lcd') ? LiveTest(d.querySelector('.story__stage')) : null;
  d.querySelectorAll('[data-loop]').forEach(function (loopLT) {
    var lt = LiveTest(loopLT), ltTimer = null;
    if (reduce || !('IntersectionObserver' in window)) { lt.final(); }
    else {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) { if (!ltTimer) { lt.play(true); ltTimer = setInterval(function () { lt.play(true); }, 8500); } }
          else { clearInterval(ltTimer); ltTimer = null; lt.reset(); }
        });
      }, { threshold: 0.35 }).observe(loopLT);
    }
  });
  function storyFrame(vh) {
    if (!story) return;
    var r = story.getBoundingClientRect();
    var p = clamp01(-r.top / (r.height - vh));
    story.style.setProperty('--p', p.toFixed(4));
    var stage = p < 0.33 ? 0 : p < 0.64 ? 1 : 2;
    if (stage !== stStage) {
      stStage = stage; story.setAttribute('data-stage', stage);
      stPanels.forEach(function (el, i) { el.classList.toggle('on', i === stage); });
      stDots.forEach(function (el, i) { el.classList.toggle('on', i === stage); });
      stCalls.forEach(function (el) { el.classList.toggle('on', +el.getAttribute('data-s') === stage); });
      if (stLT) { if (stage === 2) stLT.play(false); else stLT.reset(); }
    }
    if (reduce) return;
    var a = ez(p / 0.26), c = ez((p - 0.6) / 0.26);
    if (!stProd) {
      /* 21 Dec: no product photo here any more; the straight screen leads, then makes room for the report */
      if (stScreen) stScreen.style.transform = 'translate(' + ((window.innerWidth < 900 ? -32 : -62) * (1 - c)).toFixed(1) + '%, calc(-50% + ' + (40 * (1 - a)).toFixed(1) + 'px)) scale(' + (0.9 + 0.1 * a).toFixed(3) + ')';
      return;
    }
    var sc = (0.8 + 0.2 * a) * (1 - 0.24 * c), rot = -9 * (1 - a) + 2 * c, ty = 50 * (1 - a);
    var mob = window.innerWidth < 900;
    stProd.style.transform = 'translate(' + (-(mob ? 14 : 22) * c).toFixed(2) + '%, calc(-50% + ' + ty.toFixed(1) + 'px)) rotate(' + rot.toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ')';
    if (stScreen) stScreen.style.transform = 'translate(' + (130 * (1 - c)).toFixed(1) + '%,-50%) rotate(' + (10 * (1 - c)).toFixed(2) + 'deg)';
  }
  function kinFrame(vh) {
    kin.forEach(function (row, i) {
      var r = row.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var x = (r.top - vh) * 0.45 * (i % 2 ? -1 : 1) - (i % 2 ? 900 : 200);
      row.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';
    });
  }
  var baseFrame = frame;
  frame = function () { baseFrame(); var vh = window.innerHeight; storyFrame(vh); if (!reduce) kinFrame(vh); };

  /* smooth scrolling (Lenis) with one rAF loop; native scroll as fallback */
  var lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.07, smoothWheel: true, wheelMultiplier: 0.95, anchors: { offset: -70 } });
    lenis.on('scroll', frame); window.__lenis = lenis;
    (function loop(t) { lenis.raf(t); requestAnimationFrame(loop); })(performance.now());
  } else {
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  }
  window.addEventListener('resize', frame);
  frame();

  /* count-up numbers */
  function countUp(el) {
    var txt = el.textContent, m = txt.match(/^(\D*)([\d,\.]+)(.*)$/);
    if (!m) return;
    var target = parseFloat(m[2].replace(/,/g, '')), dec = (m[2].split('.')[1] || '').length, comma = m[2].indexOf(',') > -1;
    var t0 = null, dur = 1600;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - p, 3), v = target * e;
      var s = dec ? v.toFixed(dec) : Math.round(v).toString();
      if (comma) s = Number(s).toLocaleString('en-US');
      el.textContent = m[1] + s + m[3];
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* reveal on scroll */
  d.querySelectorAll('.split__img').forEach(function (el) { el.classList.add('rv-clip'); });
  /* one flow, top to bottom: cards and grid items fade up one after another as they enter */
  if (!reduce) {
    d.querySelectorAll('.feats, .steps, .two, .news, .evlist, .exps, .evps, .values, .timeline, .pkg, .dls, .quotes, .sec__row, .stats, .av, .evh, .lt-steps, .ticks, .pcards, .cards, .x-stagger').forEach(function (g) {
      if (g.closest('.rv, .rv-clip, .story, .hero')) return;
      var i = 0;
      [].forEach.call(g.children, function (c) {
        if (c.matches('.rv, .rv-clip, .spot, script, style') || c.querySelector('.rv, .rv-clip')) return;
        c.classList.add('rv'); c.style.setProperty('--d', ((i++ % 4) * 0.09).toFixed(2) + 's');
        c.addEventListener('transitionend', function f(e) { if (e.propertyName === 'opacity') { c.style.setProperty('--d', '0s'); c.removeEventListener('transitionend', f); } });
      });
    });
    /* thin progress line along the top while scrolling */
    var bar = d.createElement('div'); bar.className = 'scrollbar'; bar.setAttribute('aria-hidden', 'true'); d.body.appendChild(bar);
    var sbq = false;
    window.addEventListener('scroll', function () {
      if (sbq) return; sbq = true;
      requestAnimationFrame(function () {
        var h = d.documentElement.scrollHeight - window.innerHeight;
        bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, window.scrollY / h) : 0).toFixed(4) + ')'; sbq = false;
      });
    }, { passive: true });
  }
  var rv = d.querySelectorAll('.rv, .rv-clip, .spot, .stat b, .fx__word');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        (e.target.__rv || [e.target]).forEach(function (t) {
          t.classList.add('in');
          if (t.matches('.stat b')) countUp(t);
        });
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    /* a clipped element has no visible area, so newer Chrome never reports it as
       intersecting: watch its parent instead and reveal it from there */
    rv.forEach(function (el) {
      var w = el.classList.contains('rv-clip') && el.parentElement ? el.parentElement : el;
      if (w !== el) { (w.__rv = w.__rv || []).push(el); }
      io.observe(w);
    });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }

  /* news filters */
  var fb = d.querySelectorAll('.filters button');
  fb.forEach(function (b) {
    b.addEventListener('click', function () {
      fb.forEach(function (x) { x.classList.remove('is-on'); x.setAttribute('aria-pressed', 'false'); });
      b.classList.add('is-on'); b.setAttribute('aria-pressed', 'true');
      var f = b.dataset.f;
      d.querySelectorAll('.news .ncard').forEach(function (c) {
        c.hidden = !(f === 'all' || c.dataset.type === f);
      });
    });
  });

  /* enquiry form (Netlify Forms) */
  var form = d.querySelector('form[name="enquiry"]');
  if (form && window.fetch) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = d.querySelector('.form-ok');
      var err = d.querySelector('.form-err');
      if (!/netlify\.app$/.test(location.hostname)) {
        /* no form backend on this host: hand the enquiry to the visitor's email app */
        var fd = new FormData(form), lines = [];
        [['name', 'Name'], ['company', 'Company'], ['email', 'Email'], ['phone', 'Phone'], ['country', 'Country'], ['industry', 'Industry'], ['message', 'Message']].forEach(function (k) {
          var v = fd.get(k[0]); if (v) lines.push(k[1] + ': ' + v);
        });
        location.href = 'mailto:sales@nppsd.co.in?subject=' + encodeURIComponent('LIS-02 enquiry from ' + (fd.get('name') || 'the website')) + '&body=' + encodeURIComponent(lines.join('\n'));
        form.hidden = true;
        if (ok) { ok.innerHTML = '<b>Your email app has opened with this enquiry.</b><br>Press send there, or call +91 9289924641.'; ok.classList.add('show'); }
        return;
      }
      var btn = form.querySelector('button[type="submit"]');
      err && err.classList.remove('show');
      btn && (btn.disabled = true);
      var body = new URLSearchParams(new FormData(form)).toString();
      fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body })
        .then(function (r) {
          if (!r.ok) throw new Error(r.status);
          form.hidden = true;
          ok && ok.classList.add('show');
        })
        .catch(function () { err && err.classList.add('show'); })
        .then(function () { btn && (btn.disabled = false); });
    });
  }

  /* 3D tilt on product cards */
  if (!reduce && window.matchMedia('(hover: hover)').matches) {
    d.querySelectorAll('.pcard__in').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        el.style.transform = 'rotateY(' + (x * 10).toFixed(2) + 'deg) rotateX(' + (-y * 8).toFixed(2) + 'deg)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
    var spot = d.querySelector('.spot'), fl = d.querySelector('.spot__float');
    if (spot && fl) {
      spot.addEventListener('pointermove', function (e) {
        var r = spot.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        fl.style.transform = 'perspective(1200px) rotateY(' + (x * 8).toFixed(2) + 'deg) rotateX(' + (-y * 6).toFixed(2) + 'deg) translate3d(' + (x * 18).toFixed(1) + 'px,' + (y * 12).toFixed(1) + 'px,0)';
      });
      spot.addEventListener('pointerleave', function () { fl.style.transform = ''; });
    }
  }

  /* world map: zoom in from the whole world, then draw routes and pins */
  var maps = d.querySelectorAll('.wm');
  if (maps.length) {
    if (reduce || !('IntersectionObserver' in window)) {
      maps.forEach(function (m) { m.classList.add('on', 'now'); });
    } else {
      var mio = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); mio.unobserve(e.target); } });
      }, { threshold: 0.2 });
      maps.forEach(function (m) { mio.observe(m); });
    }
  }

  /* real-test clip: light up Press / Read / Report in step with the video */
  (function () {
    var v = d.querySelector('[data-rt] video') || d.querySelector('.rtest video'), st = d.querySelectorAll('.rt-step');
    if (!v || !st.length) return;
    var at = [].map.call(st, function (s) { return parseFloat(s.dataset.at); }), raf = 0;
    function draw() {
      var t = v.currentTime, dur = v.duration || 14.5, k = 0;
      for (var i = 0; i < at.length; i++) if (t >= at[i]) k = i;
      var end = k + 1 < at.length ? at[k + 1] : dur;
      st.forEach(function (s, i) {
        s.classList.toggle('on', i === k);
        s.style.setProperty('--p', i === k ? Math.min(1, (t - at[k]) / (end - at[k])).toFixed(3) : 0);
      });
      if (!v.paused) raf = requestAnimationFrame(draw);
    }
    v.addEventListener('play', function () { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); });
    v.addEventListener('seeked', draw);
  })();

  /* looping motion clips: play only while on screen */
  var clips = d.querySelectorAll('video[data-vis]');
  if (clips.length && !reduce) {
    if ('IntersectionObserver' in window) {
      var vio = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          var v = e.target.__clip || e.target;
          if (e.isIntersecting) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
          else v.pause();
        });
      }, { threshold: 0.15 });
      clips.forEach(function (v) {
        var w = v.closest('.split') || v; w.__clip = v; vio.observe(w);
      });
    } else {
      clips.forEach(function (v) { v.autoplay = true; v.play(); });
    }
  }

  /* real footage card: play / pause and sound on / off */
  d.querySelectorAll('[data-rf]').forEach(function (f) {
    var v = f.querySelector('video'), bp = f.querySelector('.rf__play'), bm = f.querySelector('.rf__mute'),
      pg = f.querySelector('.rf__prog i'), userPaused = false, heard = false;
    if (!v || !bp || !bm) return;
    function sync() {
      f.classList.toggle('is-playing', !v.paused);
      f.classList.toggle('is-sound', !v.muted);
      bp.setAttribute('aria-label', v.paused ? 'Play video' : 'Pause video');
      bm.setAttribute('aria-label', v.muted ? 'Turn sound on' : 'Mute');
      bm.setAttribute('aria-pressed', String(!v.muted));
    }
    function go() { var p = v.play(); if (p && p.catch) p.catch(sync); }
    bp.addEventListener('click', function () {
      if (v.paused) { userPaused = false; go(); } else { userPaused = true; v.pause(); }
    });
    bm.addEventListener('click', function () {
      if (v.muted) {
        v.muted = false;
        if (!heard) { heard = true; f.classList.add('heard'); try { v.currentTime = 0; } catch (e) {} }
        userPaused = false; go();
      } else v.muted = true;
      sync();
    });
    ['play', 'pause', 'volumechange'].forEach(function (ev) { v.addEventListener(ev, sync); });
    v.addEventListener('timeupdate', function () {
      if (pg && v.duration) pg.style.transform = 'scaleX(' + (v.currentTime / v.duration).toFixed(4) + ')';
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) { if (!userPaused && (heard || !reduce)) go(); }
          else if (!v.paused) v.pause();
        });
      }, { threshold: 0.25 }).observe(f);
    } else if (!reduce) go();
    sync();
  });

  /* events: region filter */
  var ef = d.querySelectorAll('.ev-filters button');
  ef.forEach(function (b) {
    b.addEventListener('click', function () {
      ef.forEach(function (x) { x.classList.remove('is-on'); x.setAttribute('aria-pressed', 'false'); });
      b.classList.add('is-on'); b.setAttribute('aria-pressed', 'true');
      var r = b.dataset.r;
      d.querySelectorAll('.evlist .ev').forEach(function (c) { c.hidden = !(r === 'all' || c.dataset.r === r); });
    });
  });

  /* events: past / next-up state from today's date */
  var today = new Date(); today.setHours(0, 0, 0, 0);
  function day(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  var nextFound = false;
  d.querySelectorAll('.evc[data-start], .ev[data-start]').forEach(function (c) {
    var st = day(c.dataset.start), en = day(c.dataset.end);
    if (en < today) { c.classList.add('is-past'); return; }
    var badge = c.querySelector('.evc__badge');
    if (badge && !c.__seen) {
      if (st <= today) { badge.textContent = 'Happening now'; badge.hidden = false; }
      else if (!nextFound) {
        var n = Math.round((st - today) / 864e5);
        badge.textContent = 'Next up · ' + n + (n === 1 ? ' day' : ' days'); badge.hidden = false;
      }
    }
    if (c.classList.contains('evc')) nextFound = true;
  });
  var yb = d.querySelector('.yb__now');
  if (yb && today.getFullYear() === 2027) {
    var doy = (today - new Date(2027, 0, 1)) / 864e5;
    yb.style.left = (doy / 365 * 100) + '%'; yb.hidden = false;
  }

  /* events: countdown to the next show */
  var cd = d.querySelector('.cd[data-count]');
  if (cd) {
    var target = new Date(cd.dataset.count).getTime(), last = {};
    var units = { d: cd.querySelector('[data-u="d"]'), h: cd.querySelector('[data-u="h"]'), m: cd.querySelector('[data-u="m"]'), s: cd.querySelector('[data-u="s"]') };
    var tickCd = function () {
      var diff = Math.max(0, target - Date.now());
      if (!diff) cd.classList.add('is-live');
      var v = { d: Math.floor(diff / 864e5), h: Math.floor(diff / 36e5) % 24, m: Math.floor(diff / 6e4) % 60, s: Math.floor(diff / 1e3) % 60 };
      Object.keys(v).forEach(function (k) {
        var t = (v[k] < 10 ? '0' : '') + v[k];
        if (last[k] !== t) {
          units[k].textContent = t; last[k] = t;
          if (!reduce) { units[k].classList.remove('tick'); void units[k].offsetWidth; units[k].classList.add('tick'); }
        }
      });
    };
    tickCd(); setInterval(tickCd, 1000);
  }

  /* contact form: prefill from an event's "Book a meeting" link */
  var qs = new URLSearchParams(location.search), evq = qs.get('event');
  var msg = d.getElementById('f-msg');
  if (evq && msg && !msg.value) {
    msg.value = evq === 'demo'
      ? "I'd like to book a live demo of the LIS-02 (on-site at our plant or by video)."
      : "I'd like to book a meeting with the NPPSD team at " + evq.slice(0, 80) + ".";
  }

  /* year */
  d.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
