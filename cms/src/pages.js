'use strict';
// Page templates. Each takes the content (C) and returns the page HTML.
const path = require('path');
const { esc, tt, telOf, slugify, initials, ICON, PICK_ICONS, MON } = require('./util');
const { head, header, footer, banner, cta, btn, xbtn } = require('./layout');
const { LIS_READ, lcdHtml, reportHtml, heroHud, spectrumPath } = require('./device');
const { worldMap, partnerMap } = require('./map');
const { sizeOf } = require('./imgsize');

const page = (C, seo, p, cur, main, extra = '', tail = '') =>
  head(C.site, seo, p, extra) + header(C.site, cur) + main + tail + footer(C.site);

// ---------------------------------------------------------------- shared bits
/** "800+ users" -> a big number plus the word. */
function trustBold(b) {
  const m = String(b || '').match(/^([\d.,]+\+?)\s*(.*)$/);
  return m ? `<b><span class="x-trust__num">${esc(m[1])}</span> ${esc(m[2])}</b>` : `<b>${esc(b || '')}</b>`;
}

/** Client logos as white tiles in two rows that drift in opposite directions (home "trusted by" band). */
function logoRows(C, root) {
  const rows = [[], []];
  for (const l of (C.clients.logos || [])) {
    if (!l.image) continue;
    const sz = sizeOf(path.join(root, l.image)) || { w: 150, h: 60 };
    const r = sz.w / sz.h;
    let h = Math.min(Math.sqrt(3600 / r), 50), w = h * r;
    if (w > 124) { w = 124; h = w / r; }
    w = Math.round(w); h = Math.round(h);
    rows[rows[0].length > rows[1].length ? 1 : 0].push([l, w, h]);
  }
  return rows.map((row, k) => {
    const tile = ([l, w, h], hidden) => `<span class="lgt"><img src="${esc(l.image)}" loading="lazy" width="${w}" height="${h}" alt="${hidden ? '' : esc(l.name) + ' logo'}"${hidden ? ' aria-hidden="true"' : ''}></span>`;
    return `<div class="logos logos--${k ? 'b' : 'a'}"><div class="logos__track">${row.map(x => tile(x)).join('')}${row.map(x => tile(x, 1)).join('')}</div></div>`;
  }).join('\n    ');
}

/** width/height attributes for a local image, read from the file. */
function dims(root, src) {
  if (!src || /^https?:/.test(src)) return '';
  const s = sizeOf(path.join(root, src));
  return s ? ` width="${s.w}" height="${s.h}"` : '';
}

function youtubeId(u) {
  const m = String(u || '').match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/);
  return m ? m[1] : String(u || '').trim();
}

// ---------------------------------------------------------------- events helpers
const pd = s => { const [y, m, d] = s.split('-').map(Number); return { y, m, d, t: Date.UTC(y, m - 1, d) }; };
function evWhen(e) {
  if (!e.start) return ['TBA', (e.when || '').split('·')[0].trim() || ''];
  const a = pd(e.start), b = pd(e.end || e.start);
  const big = a.m === b.m ? `${a.d}–${b.d}` : `${a.d} ${MON[a.m - 1]} – ${b.d}`;
  return [a.t === b.t ? `${a.d}` : big, `${MON[b.m - 1]} ${b.y}`];
}
function evLong(e) {
  if (!e.start) return e.when || '';
  const a = pd(e.start), b = pd(e.end || e.start);
  if (a.t === b.t) return `${a.d} ${MON[a.m - 1]} ${a.y}`;
  if (a.m === b.m) return `${a.d}–${b.d} ${MON[b.m - 1]} ${b.y}`;
  return `${a.d} ${MON[a.m - 1]} – ${b.d} ${MON[b.m - 1]} ${b.y}`;
}
const evFlag = (src, w = 26, h = 17) => `<img class="ev-flag" src="${esc(src)}" alt="" width="${w}" height="${h}">`;
const evTags = e => (e.tags || []).map(t => `<span>${esc(t)}</span>`).join('');
const evSlug = e => e.slug || slugify(e.name);
const dataDates = e => e.start ? ` data-start="${e.start}" data-end="${e.end || e.start}"` : '';

/** Upcoming events (not yet ended) in editor order, plus ended ones for the "past shows" list. */
function splitEvents(C, today) {
  const up = [], gone = [];
  for (const e of (C.events.events || [])) {
    const end = e.end || e.start;
    if (end && pd(end).t < today) gone.push(e); else up.push(e);
  }
  return { up, gone };
}

function evCard(e, i) {
  const [big, small] = evWhen(e);
  return `<a class="evc rv" href="/events/#${evSlug(e)}" style="--d:${i * 90}ms"${dataDates(e)}>`
    + '<span class="evc__badge" hidden></span>'
    + `<span class="evc__date"><b>${big}</b><span>${esc(small)}</span></span>`
    + `<span class="evc__name">${esc(e.name)}</span>`
    + `<span class="evc__loc">${evFlag(e.flag)}${esc(e.city)}, ${esc(e.country)}</span>`
    + `<span class="evc__tags">${evTags(e)}</span>`
    + `<span class="evc__go">Details ${ICON.CHEV}</span></a>`;
}

// ================================================================== HOME
function home(C, ctx) {
  const H = C.home, S = C.site, R = LIS_READ;
  const G = H.why.grades.list || [];
  const pills = G.map(g => `<span>${esc(g)}</span>`).join('');
  const half = Math.floor(G.length / 2);
  const pills2 = G.slice(half).concat(G.slice(0, half)).map(g => `<span>${esc(g)}</span>`).join('');
  const inds = (C.applications.industries || []).map(d => `<a class="x-ind" href="/applications/#${esc(d.slug)}">
  <img src="${esc(d.homeImage || d.image)}" alt="LIS-02 in ${esc(String(d.name).toLowerCase())}" loading="lazy">
  <span class="x-ind__txt"><b>${esc(d.name)}</b><small>${esc(d.homeText)}</small><span class="x-ind__tags">${(d.bullets || []).map(x => `<i>${esc(x)}</i>`).join('')}</span></span>
  <span class="x-ind__go">${ICON.ARR_UR}</span>
</a>`).join('');
  const q = (H.quotes.items || []).map(x => `<figure class="x-quote"><div class="x-quote__stars" aria-label="5 out of 5">★★★★★</div><blockquote>“${esc(x.text)}”</blockquote>
<figcaption><span class="x-av">${esc(initials(x.name))}</span><span><b>${esc(x.name)}</b><small>${esc(x.role)}</small></span></figcaption></figure>`).join('');
  const CM = H.compare;
  const cmpRows = (CM.rows || []).map(r => `<div class="x-cmp__row"><span>${esc(r.feature)}</span><b>${esc(r.us)}</b><em>${esc(r.them)}</em></div>`).join('');
  const specs = (H.why.specs || []).map(s => `<div><b>${esc(s.value)}</b><span>${esc(s.label)}</span></div>`).join('');
  const certs = (H.cta.certs || []).map(c => `<span>${esc(c)}</span>`).join('');
  const W = H.why, WV = W.wave, HE = H.hero, RT = H.realTest;
  const objs = (WV.objects || []).map(o => `<li><span class="x-obj__ic">${PICK_ICONS[o.icon] || PICK_ICONS.machine}</span><b>${esc(o.label)}</b></li>`).join('');
  const chips = (HE.chips || []).map(c => `\n      <li><b>${esc(c.value)}</b><span>${esc(c.label)}</span></li>`).join('');
  const AT = [0, 5, 10.6];
  const steps = (RT.steps || []).map((s, i) => `
        <li class="rt-step${i ? '' : ' on'}" data-at="${AT[i] != null ? AT[i] : i * 5}"><b>0${i + 1}</b><span><strong>${esc(s.title)}</strong>${esc(s.text)}</span><i></i></li>`).join('');
  const gal = (H.gallery.items || []).slice(0, 5).map((g, i) =>
    `<figure class="x-tile g${i + 1}"><img src="${esc(g.image)}" alt="${esc(g.alt)}" loading="lazy"><figcaption><b>${esc(g.title)}</b><small>${esc(g.text)}</small></figcaption></figure>`).join('\n      ');
  const { up } = splitEvents(C, ctx.today);
  const EV = H.events;
  const evStrip = `<div class="sec__row" style="margin-bottom:40px"><div class="rv"><p class="eyebrow">${esc(EV.eyebrow)}</p>`
    + `<h2 class="h-sec" id="evh-h" style="margin:0">${tt(EV.title, EV.titleLight)}</h2></div>`
    + `<a class="more" href="/events/">${esc(EV.link)} ${ICON.CHEV}</a></div>`
    + `<div class="evh">${up.slice(0, Number(EV.count) || 4).map(evCard).join('')}</div>`;
  const vid = (src, mob, poster, alt, extra = '') => `<video ${extra}muted loop playsinline preload="metadata" poster="${esc(poster)}" aria-label="${esc(alt)}">
          ${mob ? `<source src="${esc(mob)}" type="video/mp4" media="(max-width: 900px)">\n          ` : ''}<source src="${esc(src)}" type="video/mp4">
        </video>`;

  const main = `<main id="main" class="x-home">
<section class="hero x-hero" aria-label="Introducing the LIS-02">
  <div class="hero__media">
    <video autoplay muted loop playsinline preload="auto" poster="${esc(HE.poster)}" aria-hidden="true">
      ${HE.videoMobile ? `<source src="${esc(HE.videoMobile)}" type="video/mp4" media="(max-width: 900px)">\n      ` : ''}<source src="${esc(HE.video)}" type="video/mp4">
    </video>
  </div>
  <div class="hero__shade"></div>
  <div class="hero__in">
    <p class="hero__kicker"><i></i>${esc(HE.kicker)}</p>
    <h1 class="hero__box"><span class="sr">LIS-02 LIBS spectrometer: </span>${esc(HE.title)} <b>${esc(HE.titleBlue)}</b></h1>
    <p class="hero__sub">${esc(HE.text)}</p>
    <div class="btns">${xbtn(HE.button1, '/contact-us/')}${xbtn(HE.button2, '/portable-libs-spectrometer/', 'glass', false)}</div>
    <ul class="hero__chips">${chips}
    </ul>
  </div>
  ${HE.showDeviceOverlay !== false ? heroHud() : ''}
  <a class="hero__scroll" href="#real-test" aria-label="Scroll to content"><i></i></a>
  <button class="hero__toggle" type="button" aria-label="Pause background video"></button>
</section>

<section class="x-trust" aria-labelledby="trusted">
  <div class="x-wrap"><div class="x-trust__card">
    <div class="x-trust__lead">
      <p class="x-trust__eye"><i></i>${esc(H.trust.eyebrow || 'Trusted across industries')}</p>
      <p class="x-trust__t" id="trusted">${trustBold(H.trust.bold)} <span>${esc(H.trust.text)}</span></p>
    </div>
    <div class="x-trust__rows" aria-label="Client logos">
    ${logoRows(C, ctx.root)}
    </div>
  </div></div>
</section>

<section class="x-sec" id="real-test" aria-labelledby="rt-h">
  <div class="x-wrap">
    <div class="x-head rv">
      <p class="x-eye">${esc(RT.eyebrow)}</p>
      <h2 class="x-h2" id="rt-h">${tt(RT.title, RT.titleLight, '')}</h2>
      <p class="x-lead">${esc(RT.text)}</p>
    </div>
    <div class="x-rt">
      <div class="x-tile x-rt__vid" data-rt>
        ${vid(RT.video, RT.videoMobile, RT.poster, RT.videoAlt, 'data-vis ')}
        <span class="x-badge"><i></i>${esc(RT.videoBadge)}</span>
      </div>
      <figure class="x-tile x-rt__real" data-rf>
        <video muted loop playsinline preload="metadata" poster="${esc(RT.footagePoster)}" aria-label="${esc(RT.footageAlt)}">
          <source src="${esc(RT.footage)}" type="video/mp4">
        </video>
        <figcaption><i></i>${esc(RT.footageCaption)}</figcaption>
        <div class="rf__bar">
          <button class="rf__btn rf__play" type="button" aria-label="Play video"><svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg><svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor"/></svg></button>
          <button class="rf__btn rf__mute" type="button" aria-label="Turn sound on" aria-pressed="false"><svg class="i-off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor"/><path d="m22 9-6 6M16 9l6 6"/></svg><svg class="i-on" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg><span class="rf__hint">${esc(RT.soundHint)}</span></button>
        </div>
        <span class="rf__prog" aria-hidden="true"><i></i></span>
      </figure>
      <ol class="x-rt__steps">${steps}
      </ol>
    </div>
  </div>
</section>

<section class="x-sec x-sec--soft" aria-labelledby="why-h">
  <div class="x-wrap">
    <div class="x-head x-head--row rv">
      <div><p class="x-eye">${esc(W.eyebrow)}</p><h2 class="x-h2" id="why-h">${tt(W.title, W.titleLight, '')}</h2></div>
      ${xbtn(W.button, '/portable-libs-spectrometer/#specs', 'dark')}
    </div>
    <div class="x-bento">
      <article class="x-tile x-b x-b--wave">
        <div class="x-b__txt"><p class="x-eye">${esc(WV.eyebrow)}</p><h3>${tt(WV.title, WV.titleLight, '')}</h3><p>${esc(WV.text)}</p>
        <svg class="x-wave__spec" viewBox="0 0 300 30" preserveAspectRatio="none" aria-hidden="true"><path d="${spectrumPath()}" pathLength="1"/></svg></div>
        <ul class="x-objs" aria-label="What the LIS-02 tests">${objs}</ul>
      </article>
      <article class="x-tile x-b x-b--live" data-loop>
        <div class="x-b__head"><p class="x-eye">${esc(W.live.eyebrow)}</p><h3>${esc(W.live.title)}</h3><p>${R.grades[0]} · ${R.ce.replace('=', ' ')} · ${R.temp}</p></div>
        <div class="x-live__scr"><img src="/assets/product/lis02-screen-hd.webp" alt="LIS-02 screen showing a real SUS303 reading" width="880" height="1511" loading="lazy">${lcdHtml()}</div>
        ${reportHtml('rep--x')}
      </article>
      <article class="x-tile x-b x-b--time rv">
        <b class="x-big">${esc(W.time.value)}<small>${esc(W.time.unit)}</small></b>
        <p><strong>${esc(W.time.bold)}</strong> ${esc(W.time.text)}</p>
        <svg class="x-spec" viewBox="0 0 300 30" preserveAspectRatio="none" aria-hidden="true"><path d="${spectrumPath()}" pathLength="1"/></svg>
      </article>
      <article class="x-tile x-b x-b--kg rv">
        <b class="x-big">${esc(W.weight.value)}<small>${esc(W.weight.unit)}</small></b>
        <p><strong>${esc(W.weight.bold)}</strong> ${esc(W.weight.text)}</p>
        ${W.weight.image ? `<img src="${esc(W.weight.image)}" alt="${esc(W.weight.imageAlt)}"${dims(ctx.root, W.weight.image)} loading="lazy">` : ''}
      </article>
      <article class="x-tile x-b x-b--grades rv">
        <b class="x-big">${esc(W.grades.value)}<small>${esc(W.grades.unit)}</small></b>
        <p><strong>${esc(W.grades.bold)}</strong> ${esc(W.grades.text)}</p>
        <div class="x-pills" aria-hidden="true"><div>${pills}${pills}</div><div>${pills2}${pills2}</div></div>
      </article>
      <div class="x-tile x-b x-b--specs">${specs}</div>
    </div>
  </div>
</section>

<section class="x-sec" aria-labelledby="gal-h">
  <div class="x-wrap">
    <div class="x-head x-head--row rv">
      <div><p class="x-eye">${esc(H.gallery.eyebrow)}</p><h2 class="x-h2" id="gal-h">${tt(H.gallery.title, H.gallery.titleLight, '')}</h2></div>
      <a class="x-link" href="/applications/#samples">${esc(H.gallery.link)} ${ICON.ARR}</a>
    </div>
    <div class="x-gal">
      ${gal}
    </div>
  </div>
</section>

<section class="x-sec x-sec--soft" aria-labelledby="cmp-h">
  <div class="x-wrap x-cmp">
    <div class="x-cmp__txt rv">
      <p class="x-eye">${esc(CM.eyebrow)}</p>
      <h2 class="x-h2" id="cmp-h">${tt(CM.title, CM.titleLight, '')}</h2>
      <p class="x-lead">${esc(CM.text)}</p>
      ${xbtn(CM.button, '/portable-libs-spectrometer/', 'dark')}
    </div>
    <div class="x-cmp__tbl rv" role="table" aria-label="LIS-02 LIBS compared with handheld XRF">
      <div class="x-cmp__row x-cmp__hd"><span>${esc(CM.colFeature)}</span><b>${esc(CM.colUs)}</b><em>${esc(CM.colThem)}</em></div>
      ${cmpRows}
    </div>
  </div>
</section>

<section class="x-sec" aria-labelledby="ind-h">
  <div class="x-wrap">
    <div class="x-head x-head--row rv">
      <div><p class="x-eye">${esc(H.industries.eyebrow)}</p><h2 class="x-h2" id="ind-h">${tt(H.industries.title, H.industries.titleLight, '')}</h2></div>
      <a class="x-link" href="/applications/">${esc(H.industries.link)} ${ICON.ARR}</a>
    </div>
    <div class="x-inds x-stagger">${inds}</div>
  </div>
</section>

<section class="x-sec x-night globe" aria-labelledby="gl-h">
  <div class="x-wrap">
    <div class="x-head x-head--row rv">
      <div><p class="x-eye">${esc(H.global.eyebrow)}</p><h2 class="x-h2" id="gl-h">${tt(H.global.title, H.global.titleLight, '')}</h2></div>
      <p class="x-lead">${esc(H.global.text)}</p>
    </div>
    <div class="stats x-stats">${(H.global.stats || []).map(s => `<div class="stat rv"><b>${esc(s.value)}</b><span>${esc(s.label)}</span><small>${esc(s.text)}</small></div>`).join('')}</div>
    <div class="rv">${worldMap(H.global)}</div>
  </div>
</section>

<section class="x-sec" aria-labelledby="q-h">
  <div class="x-wrap">
    <div class="x-head rv"><p class="x-eye">${esc(H.quotes.eyebrow)}</p><h2 class="x-h2" id="q-h">${tt(H.quotes.title, H.quotes.titleLight, '')}</h2></div>
    <div class="x-quotes x-stagger">${q}</div>
  </div>
</section>

<section class="x-sec x-sec--soft x-sec--ev" aria-labelledby="evh-h">
  <div class="x-wrap">${evStrip}</div>
</section>

<section class="x-sec x-sec--cta" aria-labelledby="cta-h">
  <div class="x-wrap">
    <div class="x-cta rv">
      <div class="x-cta__txt">
        <p class="x-eye">${esc(H.cta.eyebrow)}</p>
        <h2 id="cta-h">${tt(H.cta.title, H.cta.titleLight, '')}</h2>
        <p>${esc(H.cta.text)}</p>
        <div class="btns">${xbtn(H.cta.button, '/contact-us/', 'white')}<a class="x-btn x-btn--glass" href="tel:${telOf(S.phone)}">${esc(H.cta.callLabel)} ${esc(S.phone)}</a></div>
        <div class="x-cta__certs">${certs}</div>
      </div>
      <div class="x-mii" aria-label="Designed and manufactured in India">
        <svg class="x-mii__flag" viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#fff"/><rect width="30" height="6.67" fill="#ff9933"/><rect y="13.33" width="30" height="6.67" fill="#138808"/><circle cx="15" cy="10" r="2.6" fill="none" stroke="#000080" stroke-width=".6"/></svg>
        <b>${esc(H.cta.miiTitle)}</b><span>${esc(H.cta.miiText)}</span>
        <ul>${(H.cta.miiPoints || []).map(p => `<li>${esc(p)}</li>`).join('')}</ul>
      </div>
    </div>
  </div>
</section>
</main>
`;
  return page(C, H.seo, '/', '/', main, `<link rel="preload" as="image" href="${esc(HE.poster)}">\n`);
}

// ================================================================== PRODUCT
function product(C, ctx) {
  const P = C.product, S = C.site;
  const sp = (P.specs.items || []).map(s => `<div class="spec"><small>${esc(s.label)}</small><b>${esc(s.value)}</b><p>${esc(s.text)}</p></div>`).join('');
  const hl = String(P.elements.highlight || '').split(/[\s,]+/);
  const el = String(P.elements.list || '').split(/[\s,]+/).filter(Boolean).map(e => `<div class="el${hl.includes(e) ? ' hl' : ''}">${esc(e)}</div>`).join('');
  const bases = (P.bases.items || []).map(b => `<div class="base"><b>${esc(b.symbol)}</b><span>${esc(b.name)}</span></div>`).join('');
  const pkg = (P.package.items || []).map(p => `<div class="pkg__item rv"><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p></div>`).join('');
  const faq = (P.faq.items || []).map(x => `<details><summary>${esc(x.q)}</summary><p>${esc(x.a)}</p></details>`).join('');
  const steps = (P.how.steps || []).map((s, i) => `
      <div class="step rv"><b>${String(i + 1).padStart(2, '0')}</b><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></div>`).join('');
  const ld = '<script type="application/ld+json">' + JSON.stringify({
    '@context': 'https://schema.org', '@type': 'Product', name: P.productName, brand: { '@type': 'Brand', name: S.brand },
    image: `${S.siteUrl}/assets/product/660pxxcasqw-1.png`, description: P.productDescription,
  }) + '</script>\n';
  const O = P.overview;
  const main = `<main id="main">
${banner(P.banner)}

<section class="split split--grey" aria-labelledby="ov">
  <div class="split__txt"><div class="inner rv">
    <span class="badge">${esc(O.badge)}</span>
    <h2 id="ov">${tt(O.title, O.titleLight)}</h2>
    <p>${esc(O.text)}</p>
    <div class="btns">${btn(O.button1, '/contact-us/')}${btn(O.button2, '/download/')}</div>
  </div></div>
  <div class="split__img split__img--contain p-screen"><img src="${esc(O.image)}" alt="${esc(O.imageAlt)}"${dims(ctx.root, O.image)} loading="lazy"></div>
</section>

<section class="sec" aria-labelledby="bases-h">
  <div class="wrap">
    <div class="sec__head rv"><h2 class="h-sec" id="bases-h">${tt(P.bases.title, P.bases.titleLight)}</h2><p>${esc(P.bases.text)}</p></div>
    <div class="bases rv">${bases}</div>
  </div>
</section>

<section class="sec sec--grey" aria-labelledby="how-h">
  <div class="wrap">
    <div class="sec__head rv"><p class="eyebrow">${esc(P.how.eyebrow)}</p><h2 class="h-sec" id="how-h">${tt(P.how.title, P.how.titleLight)}</h2></div>
    <div class="steps">${steps}
    </div>
  </div>
</section>

<section class="sec" id="specs" aria-labelledby="sp-h">
  <div class="wrap">
    <div class="sec__head rv"><p class="eyebrow">${esc(P.specs.eyebrow)}</p><h2 class="h-sec" id="sp-h">${tt(P.specs.title, P.specs.titleLight)}</h2></div>
    <div class="specs rv">${sp}</div>
  </div>
</section>

<section class="sec sec--grey" aria-labelledby="el-h">
  <div class="wrap">
    <div class="sec__head rv"><p class="eyebrow">${esc(P.elements.eyebrow)}</p><h2 class="h-sec" id="el-h">${tt(P.elements.title, P.elements.titleLight)}</h2><p>${esc(P.elements.text)}</p></div>
    <div class="elements rv">${el}</div>
  </div>
</section>

<section class="sec sec--grey" id="package" aria-labelledby="pk-h">
  <div class="wrap">
    <div class="sec__head rv"><p class="eyebrow">${esc(P.package.eyebrow)}</p><h2 class="h-sec" id="pk-h">${tt(P.package.title, P.package.titleLight)}</h2><p>${esc(P.package.text)}</p></div>
    <div class="pkg">${pkg}</div>
  </div>
</section>

<section class="sec" aria-labelledby="faq-h">
  <div class="wrap two">
    <div class="rv"><p class="eyebrow">${esc(P.faq.eyebrow)}</p><h2 class="h-sec" id="faq-h">${tt(P.faq.title, P.faq.titleLight)}</h2>${btn(P.faq.button, '/contact-us/')}</div>
    <div class="faq rv">${faq}</div>
  </div>
</section>

${cta(S, P.cta)}
</main>
`;
  return page(C, P.seo, '/portable-libs-spectrometer/', '/portable-libs-spectrometer/', main, ld);
}

// ================================================================== APPLICATIONS
function applications(C) {
  const A = C.applications, S = C.site;
  const secs = (A.industries || []).map((d, i) => `<section class="split${i % 2 ? ' split--rev' : ''}${i % 2 === 0 ? ' split--grey' : ''}" id="${esc(d.slug)}" aria-labelledby="h-${esc(d.slug)}">
  <div class="split__txt"><div class="inner rv">
    <span class="badge">Sector ${String(i + 1).padStart(2, '0')}</span>
    <h2 id="h-${esc(d.slug)}">${tt(d.name, A.sectorWord)}</h2>
    <p>${esc(d.text)}</p><ul class="checks">${(d.bullets || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    ${btn(A.sectorButton, '/contact-us/')}
  </div></div>
  <div class="split__img"><img data-parallax="0.08" src="${esc(d.image)}" alt="" loading="lazy"></div>
</section>`).join('');
  const SM = A.samples;
  const samples = (SM.items || []).map((s, i) => `<article class="feat rv">
  <div class="feat__ic">${PICK_ICONS[s.icon] || PICK_ICONS.flat}</div>
  <span class="num">Sample ${String(i + 1).padStart(2, '0')}</span><h3>${esc(s.title)}</h3><p><b>${esc(s.spec)}</b></p><p>${esc(s.text)}</p>
</article>`).join('');
  const main = `<main id="main">
${banner(A.banner)}
${secs}
<section class="sec" id="samples" aria-labelledby="smp-h">
  <div class="wrap">
    <div class="sec__head rv"><p class="eyebrow">${esc(SM.eyebrow)}</p><h2 class="h-sec" id="smp-h">${tt(SM.title, SM.titleLight)}</h2>
    <p>${esc(SM.text)}</p></div>
    <div class="feats">${samples}</div>
  </div>
</section>
${cta(S, A.cta)}
</main>
`;
  return page(C, A.seo, '/applications/', '/applications/', main);
}

// ================================================================== ABOUT
function about(C) {
  const A = C.about, S = C.site;
  const tl = (A.milestones.items || []).map(m => `<div class="tl rv"><b>${esc(m.year)}</b><h3>${esc(m.title)}</h3><p>${esc(m.text)}</p></div>`).join('');
  const wy = (A.whys.items || []).map((w, i) => `<div class="why rv"><b>${String(i + 1).padStart(2, '0')}</b><h3>${esc(w.title)}</h3><p>${esc(w.text)}</p></div>`).join('');
  const M = A.mission, Fd = A.founder, St = A.story;
  const vid = youtubeId(M.youtube);
  const av = Fd.photo ? `<div class="av av--photo" aria-hidden="true"><img src="${esc(Fd.photo)}" alt="" loading="lazy"></div>` : `<div class="av" aria-hidden="true">${esc(Fd.initials || initials(`${Fd.name} ${Fd.nameLight}`))}</div>`;
  const main = `<main id="main">
${banner(A.banner)}

<section class="sec" aria-labelledby="story-h">
  <div class="wrap two">
    <div class="rv"><p class="eyebrow">${esc(St.eyebrow)}</p><h2 class="h-sec" id="story-h">${tt(St.title, St.titleLight)}</h2></div>
    <div class="rv">
      <p class="lead">${esc(St.lead)}</p>
${(St.paragraphs || []).map(p => `      <p>${esc(p)}</p>`).join('\n')}
    </div>
  </div>
</section>

<section class="split split--grey ab-film" aria-labelledby="mv-h">
  <div class="split__txt"><div class="inner rv">
    <h2 id="mv-h">${tt(M.title, M.titleLight)}</h2>
    <p class="eyebrow">${esc(M.missionLabel)}</p><p>${esc(M.mission)}</p>
    <p class="eyebrow" style="margin-top:22px">${esc(M.visionLabel)}</p><p>${esc(M.vision)}</p>
  </div></div>
  <div class="split__img ab-video">
    ${vid ? `<iframe src="https://www.youtube-nocookie.com/embed/${esc(vid)}?rel=0&amp;playsinline=1&amp;modestbranding=1" title="${esc(M.videoTitle)}" loading="lazy" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>` : ''}
  </div>
</section>

<section class="sec" aria-labelledby="ki-h">
  <div class="wrap person rv">
    ${av}
    <div><p class="eyebrow">${esc(Fd.eyebrow)}</p><h2 class="h-sec" id="ki-h" style="font-size:27.2px">${tt(Fd.name, Fd.nameLight)}</h2>
    <p class="lead">${esc(Fd.text)}</p></div>
  </div>
</section>

<section class="sec sec--grey" aria-labelledby="why-h2">
  <div class="wrap"><div class="sec__head rv"><p class="eyebrow">${esc(A.whys.eyebrow)}</p><h2 class="h-sec" id="why-h2">${tt(A.whys.title, A.whys.titleLight)}</h2></div><div class="whys">${wy}</div></div>
</section>

<section class="sec" aria-labelledby="ms-h">
  <div class="wrap"><div class="sec__head rv"><p class="eyebrow">${esc(A.milestones.eyebrow)}</p><h2 class="h-sec" id="ms-h">${tt(A.milestones.title, A.milestones.titleLight)}</h2></div><div class="timeline">${tl}</div></div>
</section>

${cta(S, A.cta)}
</main>
`;
  return page(C, A.seo, '/about-us/', '/about-us/', main);
}

// ================================================================== CHANNEL PARTNERS
const PARTNER_JS = `<script>
(function(){
  var tabs=[].slice.call(document.querySelectorAll('.pt__tab')),cards=[].slice.call(document.querySelectorAll('.pc')),pins=[].slice.call(document.querySelectorAll('.pm__pin'));
  function show(r,hi){
    tabs.forEach(function(t){var on=t.dataset.reg===r;t.classList.toggle('is-on',on);t.setAttribute('aria-selected',on?'true':'false');});
    cards.forEach(function(c){var on=r==='all'||c.dataset.reg===r;c.hidden=!on;c.classList.toggle('is-hi',hi!=null&&c.dataset.i===hi);});
    pins.forEach(function(p){p.classList.toggle('is-dim',r!=='all'&&p.dataset.reg!==r);p.classList.toggle('is-hi',hi!=null&&p.dataset.i===hi);});
  }
  tabs.forEach(function(t){t.addEventListener('click',function(){show(t.dataset.reg);});});
  pins.forEach(function(p){p.addEventListener('click',function(){show(p.dataset.reg,p.dataset.i);});});
})();
</script>
`;

function partners(C) {
  const P = C.partners, S = C.site;
  const list = P.partners || [];
  const cards = list.map((p, i) => {
    const det = (p.details || []).filter(d => d.value);
    let rows;
    if (det.length) {
      rows = det.map(d => d.link
        ? `<li><small>${esc(d.label)}</small><a href="${esc(d.link)}"${/^https?:/.test(d.link) ? ' target="_blank" rel="noopener"' : ''}>${esc(d.value)}</a></li>`
        : `<li><small>${esc(d.label)}</small><span>${esc(d.value)}</span></li>`).join('');
    } else {
      const subj = encodeURIComponent(`Channel partner contact: ${p.country}`);
      rows = `<li class="pc__soon"><span>${esc(P.soonText)}</span><a href="mailto:${esc(S.email)}?subject=${subj}">${esc(P.introLink)}</a></li>`;
    }
    return `<article class="pc" data-reg="${esc(p.region)}" data-i="${i}"><div class="pc__top"><img class="pc__flag" src="${esc(p.flag)}" alt="" width="36" height="24"><div><b>${esc(p.country)}</b><small>${esc(p.city)}</small></div>`
      + `<span class="pc__kind">${esc(p.kind)}</span></div><h3>${esc(p.name)}</h3><ul>${rows}</ul></article>`;
  });
  const J = P.join, apply = encodeURIComponent('Channel partner application');
  cards.push(`<article class="pc pc--join" data-reg="all"><div class="pc__top"><span class="pc__plus">+</span><div><b>${esc(J.label)}</b><small>${esc(J.sub)}</small></div></div>`
    + `<h3>${esc(J.title)}</h3><ul><li class="pc__soon"><span>${esc(J.text)}</span>`
    + `<a href="mailto:${esc(S.email)}?subject=${apply}">${esc(J.link)}</a></li></ul></article>`);
  const regs = [{ key: 'all', label: P.allLabel }].concat(P.regions || []);
  const tabs = regs.map(r => `<button type="button" role="tab" class="pt__tab${r.key === 'all' ? ' is-on' : ''}" data-reg="${esc(r.key)}" aria-selected="${r.key === 'all'}">${esc(r.label)}</button>`).join('');
  const main = `<main id="main">
${banner(P.banner)}
<section class="sec" aria-labelledby="pt-h">
  <div class="wrap">
    <div class="sec__head rv"><p class="eyebrow">${esc(P.head.eyebrow)}</p><h2 class="h-sec" id="pt-h">${tt(P.head.title, P.head.titleLight)}</h2>
      <p>${esc(P.head.text)}</p></div>
    <div class="pt rv">
      <div class="pt__tabs" role="tablist" aria-label="Regions">${tabs}</div>
      <div class="pt__body">${partnerMap(list)}<div class="pt__cards">${cards.join('')}</div></div>
    </div>
  </div>
</section>
${cta(S, P.cta)}
</main>
${PARTNER_JS}`;
  return page(C, P.seo, '/channel-partners/', '/channel-partners/', main);
}

// ================================================================== NEWS
function news(C) {
  const N = C.news;
  const card = n => {
    const fit = n.fit === 'contain' ? ' style="object-fit:contain;background:#eef1f4;padding:14px"' : '';
    const short = String(n.title).split(',')[0].split(' — ')[0].replace('Meet NPPSD at ', '');
    const pic = n.image
      ? `<div class="ncard__img"><img src="${esc(n.image)}" alt="" loading="lazy"${fit}></div>`
      : `<div class="ncard__img ncard__tix">${n.flag ? `<img src="${esc(n.flag)}" alt="" width="54" height="36">` : ''}<b>${esc(short)}</b><small>${esc(n.date)}</small></div>`;
    return `<article class="ncard rv" data-type="${esc(n.type)}">
  ${pic}
  <div class="ncard__body"><div class="meta"><b>${esc(n.kind)}</b> · ${esc(n.date)}</div><h3>${esc(n.title)}</h3><p>${esc(n.text)}</p>${n.tag ? `<span class="pill">${esc(n.tag)}</span>` : ''}</div>
</article>`;
  };
  const filt = [{ key: 'all', label: 'All' }].concat(N.filters || []).map(x =>
    `\n      <button type="button"${x.key === 'all' ? ' class="is-on"' : ''} aria-pressed="${x.key === 'all'}" data-f="${esc(x.key)}">${esc(x.label)}</button>`).join('');
  const main = `<main id="main">
${banner(N.banner)}
<section class="sec" aria-label="Articles">
  <div class="wrap">
    <div class="filters" role="group" aria-label="Filter news">${filt}
    </div>
    <div class="news">${(N.items || []).map(card).join('')}</div>
  </div>
</section>
</main>
`;
  return page(C, N.seo, '/news/', '/news/', main);
}

// ================================================================== EVENTS
function ics(C, e) {
  if (!e.start) return null;
  const S = C.site;
  const a = e.start.replace(/-/g, '');
  const endD = new Date(pd(e.end || e.start).t + 86400000);
  const b = endD.toISOString().slice(0, 10).replace(/-/g, '');
  const desc = String(e.text).replace(/,/g, '\\,').replace(/;/g, '\\;');
  const host = S.siteUrl.replace(/^https?:\/\//, '').replace(/\/.*$/, '');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//NPPSD//Events//EN', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
    `UID:${evSlug(e)}@${host}`, `DTSTAMP:${a}T000000Z`,
    `DTSTART;VALUE=DATE:${a}`, `DTEND;VALUE=DATE:${b}`,
    `SUMMARY:${e.name} - meet NPPSD (LIS-02)`,
    `LOCATION:${e.venue}\\, ${e.city}\\, ${e.country}`,
    `DESCRIPTION:${desc} Book a meeting: ${S.siteUrl}/contact-us/?event=${encodeURIComponent(e.name)}`,
    `URL:${S.siteUrl}/events/#${evSlug(e)}`, 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
}

function yearBar(list) {
  const dated = list.filter(x => x.start);
  if (!dated.length) return '';
  const yr = pd(dated[0].start).y;
  const marks = dated.filter(e => pd(e.start).y === yr).map((e, i) => {
    const a = pd(e.start);
    const yday = (a.t - Date.UTC(yr, 0, 1)) / 86400000;
    const pos = yday / 365 * 100;
    const side = ['up', 'dn', 'up', 'dn', 'up2', 'dn', 'up'][i % 7];
    return `<a class="yb__m ${side}" href="#${evSlug(e)}" style="left:${pos.toFixed(2)}%;--d:${(0.5 + i * 0.12).toFixed(2)}s">`
      + `<i></i><span>${evFlag(e.flag, 20, 13)}${esc(String(e.name).replace(' ' + yr, ''))}</span></a>`;
  }).join('');
  const months = MON.map(m => `<span>${m}</span>`).join('');
  return `<div class="yb rv"><div class="yb__in"><div class="yb__line"></div><b class="yb__now" hidden></b>`
    + `<div class="yb__mo">${months}</div>${marks}</div></div>`;
}

function events(C, ctx) {
  const E = C.events, S = C.site;
  const { up, gone } = splitEvents(C, ctx.today);
  const nxt = up.find(e => e.start) || up[0];
  const rows = up.map(e => {
    const [big, small] = evWhen(e);
    const cal = e.start ? `<a class="btn btn--line" href="/events/${evSlug(e)}.ics" download>Add to calendar</a>` : '';
    return `<article class="ev rv" id="${evSlug(e)}" data-r="${esc(e.region)}"${dataDates(e)}>
  <div class="ev__date"><b>${big}</b><span>${esc(small)}</span></div>
  <div class="ev__body">
    <p class="ev__loc">${evFlag(e.flag)}<span>${esc(e.city)}, ${esc(e.country)}</span><em>${esc(e.venue)}</em></p>
    <h3>${esc(e.name)}</h3>
    <p>${esc(e.text)}</p>
    <p class="ev__meta"><span class="ev__tags">${evTags(e)}</span><span class="ev__stand">Stand: ${esc(e.stand || 'to be announced')}</span></p>
  </div>
  <div class="ev__act">${btn('Book a meeting', '/contact-us/?event=' + encodeURIComponent(e.name))}${cal}</div>
</article>`;
  }).join('');
  const autoPast = gone.slice().reverse().map(e => {
    const b = pd(e.end || e.start);
    return { name: e.name, place: `${e.city}, ${e.country}`, flag: e.flag, date: `${MON[b.m - 1]} ${b.y}`, stand: e.stand && e.stand !== 'to be announced' ? e.stand : e.venue, text: e.text };
  });
  const past = autoPast.concat(E.past.items || []).map(p =>
    `<div class="evp rv"><p class="ev__loc">${evFlag(p.flag)}<span>${esc(p.place)}</span></p><h3>${esc(p.name)}</h3><p class="evp__d">${esc(p.date)} · ${esc(p.stand)}</p><p>${esc(p.text)}</p></div>`).join('');
  const filt = [{ key: 'all', label: E.allLabel }].concat(E.regions || []).map(r =>
    `<button type="button" class="${r.key === 'all' ? 'is-on' : ''}" aria-pressed="${r.key === 'all'}" data-r="${esc(r.key)}">${esc(r.label)}</button>`).join('');
  const expect = (E.expect.items || []).map((x, i) => `<div class="exp rv" style="--d:${i * 90}ms"><b>${String(i + 1).padStart(2, '0')}</b><h3>${esc(x.title)}</h3><p>${esc(x.text)}</p></div>`).join('');
  const graph = up.filter(e => e.start).map(e => ({
    '@type': 'Event', name: e.name, startDate: e.start, endDate: e.end || e.start,
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode', eventStatus: 'https://schema.org/EventScheduled',
    location: { '@type': 'Place', name: e.venue, address: `${e.city}, ${e.country}` },
    description: e.text, url: `${S.siteUrl}/events/#${evSlug(e)}`,
  }));
  const ld = '<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }) + '</script>\n';
  let nextUp = '';
  if (nxt) {
    const nxBtns = btn('Book a meeting', '/contact-us/?event=' + encodeURIComponent(nxt.name))
      + (nxt.start ? `<a class="btn btn--ghost" href="/events/${evSlug(nxt)}.ics" download>Add to calendar</a>` : '');
    const where = `${evLong(nxt)} &middot; ${esc(nxt.venue)}${String(nxt.venue).includes(nxt.city) ? '' : ', ' + esc(nxt.city)}`;
    nextUp = `<section class="sec nextup" aria-labelledby="nx-h">
  <div class="wrap nextup__in">
    <div class="nextup__card rv">
      <p class="eyebrow" style="color:#5aa4ee">${esc(E.nextUpLabel)}</p>
      <h2 id="nx-h">${esc(nxt.name)}</h2>
      <p class="nextup__where">${evFlag(nxt.flag, 30, 20)}<span>${where}</span></p>
      <p>${esc(nxt.text)}</p>
      <div class="btns">${nxBtns}</div>
    </div>
    ${nxt.start ? `<div class="cd rv" data-count="${nxt.start}T10:00:00${nxt.utcOffset || '+05:30'}" aria-label="Countdown to ${esc(nxt.name)}">
      <div><b data-u="d">00</b><span>Days</span></div><div><b data-u="h">00</b><span>Hours</span></div><div><b data-u="m">00</b><span>Minutes</span></div><div><b data-u="s">00</b><span>Seconds</span></div>
    </div>` : ''}
  </div>
</section>`;
  }
  const main = `<main id="main">
${banner(E.banner)}

${nextUp}

<section class="sec" aria-labelledby="cal-h">
  <div class="wrap">
    <div class="sec__head rv"><p class="eyebrow">${esc(E.calendar.eyebrow)}</p><h2 class="h-sec" id="cal-h">${tt(E.calendar.title, E.calendar.titleLight)}</h2>
    <p>${esc(E.calendar.text)}</p></div>
    ${yearBar(up)}
    <div class="filters ev-filters" role="group" aria-label="Filter events by region">${filt}</div>
    <div class="evlist">${rows}</div>
  </div>
</section>

<section class="sec sec--grey" aria-labelledby="ex-h">
  <div class="wrap">
    <div class="sec__head rv"><p class="eyebrow">${esc(E.expect.eyebrow)}</p><h2 class="h-sec" id="ex-h">${tt(E.expect.title, E.expect.titleLight)}</h2></div>
    <div class="exps">${expect}</div>
  </div>
</section>

<section class="sec" aria-labelledby="pa-h">
  <div class="wrap">
    <div class="sec__head rv"><p class="eyebrow">${esc(E.past.eyebrow)}</p><h2 class="h-sec" id="pa-h">${tt(E.past.title, E.past.titleLight)}</h2></div>
    <div class="evps">${past}</div>
  </div>
</section>

${cta(S, E.cta)}
</main>
`;
  const files = { 'events/index.html': page(C, E.seo, '/events/', '/events/', main, ld) };
  for (const e of up) { const t = ics(C, e); if (t) files[`events/${evSlug(e)}.ics`] = t; }
  return files;
}

// ================================================================== DOWNLOADS
function downloads(C) {
  const D = C.downloads, S = C.site;
  const cards = (D.items || []).map(it => {
    const avail = /^avail/i.test(it.status || '');
    const action = it.file
      ? `<a class="btn" href="${esc(it.file)}" download>${esc(D.downloadButton)} ${ICON.ARROW}</a>`
      : btn(D.requestButton, `mailto:${S.email}?subject=${encodeURIComponent('Document request: ' + it.title)}`);
    return `<article class="dl rv"><div class="top"><span class="ico">${ICON.DOC}</span><span class="st${avail ? '' : ' req'}">${esc(it.status)}</span></div>
<small>${esc(it.kind)}</small><h3>${esc(it.title)}</h3><p>${esc(it.text)}</p>${action}</article>`;
  }).join('');
  const main = `<main id="main">
${banner(D.banner)}
<section class="sec sec--grey" aria-label="Documents"><div class="wrap"><div class="dls">${cards}</div></div></section>
${cta(S, D.cta)}
</main>
`;
  return page(C, D.seo, '/download/', '/download/', main);
}

// ================================================================== CONTACT
function contact(C) {
  const K = C.contact, S = C.site, F = K.form, I = K.info;
  const opts = (F.industries || []).map(o => `<option>${esc(o)}</option>`).join('');
  const main = `<main id="main">
${banner(K.banner)}
<section class="sec" aria-labelledby="f-h">
  <div class="wrap two">
    <div>
      <p class="eyebrow">${esc(F.eyebrow)}</p>
      <h2 class="h-sec" id="f-h" style="font-size:27.2px">${tt(F.title, F.titleLight)}</h2>
      <div class="form-ok" role="status"><b>${esc(F.thanks)}</b><br>${esc(F.thanksText)}</div>
      <form class="form" name="enquiry" method="POST" action="/contact-us/?sent=1" data-netlify="true" netlify-honeypot="bot-field">
        <input type="hidden" name="form-name" value="enquiry">
        <p class="hp"><label>Leave empty <input name="bot-field" tabindex="-1" autocomplete="off"></label></p>
        <div><label for="f-name">Full name *</label><input id="f-name" name="name" required autocomplete="name"></div>
        <div><label for="f-co">Company</label><input id="f-co" name="company" autocomplete="organization"></div>
        <div><label for="f-em">Work email *</label><input id="f-em" type="email" name="email" required autocomplete="email"></div>
        <div><label for="f-ph">Phone</label><input id="f-ph" type="tel" name="phone" autocomplete="tel"></div>
        <div><label for="f-ct">Country</label><input id="f-ct" name="country" autocomplete="country-name"></div>
        <div><label for="f-in">Industry</label><select id="f-in" name="industry"><option value="">Select industry</option>${opts}</select></div>
        <div class="full"><label for="f-msg">Message *</label><textarea id="f-msg" name="message" required></textarea></div>
        <p class="full note">${esc(F.consent)}</p>
        <div class="full"><button class="btn" type="submit">${esc(F.button)} ${ICON.ARROW}</button></div>
      </form>
      <div class="form-err" role="alert">Sorry, the form could not be sent. Please email <a href="mailto:${esc(S.email)}">${esc(S.email)}</a> or call ${esc(S.phone)}.</div>
    </div>
    <aside>
      <div class="cinfo">
        <h3>${esc(I.title)}</h3>
        <dl>
          <dt>${esc(I.callLabel)}</dt><dd><a href="tel:${telOf(S.phone)}">${esc(S.phone)}</a></dd>
          <dt>${esc(I.mailLabel)}</dt><dd><a href="mailto:${esc(S.email)}">${esc(S.email)}</a></dd>
          <dt>${esc(I.addressLabel)}</dt><dd>${esc(S.addressFull)}</dd>
          <dt>${esc(I.hoursLabel)}</dt><dd>${esc(S.hours)}</dd>
        </dl>
      </div>
      <iframe id="map" class="map" title="${esc(S.brand)} location map" loading="lazy" referrerpolicy="no-referrer-when-downgrade"
        src="https://www.google.com/maps?q=${esc(encodeURIComponent(S.mapQuery || S.addressFull).replace(/%20/g, '+'))}&amp;output=embed"></iframe>
    </aside>
  </div>
</section>
</main>
`;
  return page(C, K.seo, '/contact-us/', '/contact-us/', main);
}

// ================================================================== 404, sitemap, robots
function notFound(C) {
  let body = head(C.site, { title: `Page not found | ${C.site.brand}`, description: 'The page you were looking for could not be found.' }, '/404');
  body = body.replace('<head>', '<head>\n<meta name="robots" content="noindex">');
  return body + header(C.site, '') + `<main id="main" class="nf"><div><b>404</b><h1 style="color:#fff;font-weight:300;text-transform:uppercase">Page not found</h1>
<p style="color:#c9d2dc">The page you were looking for has moved or no longer exists.</p>
<div class="btns" style="justify-content:center">${btn('Back to home', '/')}${btn('Contact us', '/contact-us/', 'btn--ghost')}</div></div></main>
` + footer(C.site);
}

const PAGES = ['/', '/portable-libs-spectrometer/', '/applications/', '/about-us/', '/channel-partners/', '/news/', '/events/', '/download/', '/contact-us/'];
function sitemap(C) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PAGES.map(p => `  <url><loc>${C.site.siteUrl}${p}</loc></url>`).join('\n')}
</urlset>
`;
}
const robots = C => `User-agent: *\nAllow: /\nDisallow: /cms/\nSitemap: ${C.site.siteUrl}/sitemap.xml\n`;

module.exports = { home, product, applications, about, partners, news, events, downloads, contact, notFound, sitemap, robots, PAGES };
