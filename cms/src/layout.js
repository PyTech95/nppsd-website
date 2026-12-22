'use strict';
// Shared page chrome: <head>, header, footer, page banner and call-to-action band.
const { esc, tt, telOf, ICON } = require('./util');

function btn(label, href, cls = '', whiteArrow = false) {
  const style = whiteArrow ? ' style="--arrow:#fff"' : '';
  return `<a class="btn ${cls}" href="${esc(href)}"${style}>${esc(label)} ${ICON.ARROW}</a>`;
}

function xbtn(label, href, kind = 'pri', arrow = true) {
  return `<a class="x-btn x-btn--${kind}" href="${esc(href)}">${esc(label)}${arrow ? ICON.ARR : ''}</a>`;
}

function orgLd(S) {
  const a = S.address || {};
  return JSON.stringify({
    '@context': 'https://schema.org', '@type': 'Organization', name: S.company, alternateName: S.brand,
    url: S.siteUrl, logo: `${S.siteUrl}/assets/nppsd-logo.png`, email: S.email, telephone: S.phone,
    address: { '@type': 'PostalAddress', streetAddress: a.street, addressLocality: a.city, addressRegion: a.region, postalCode: a.postcode, addressCountry: a.country },
  });
}

function head(S, seo, path, extra = '') {
  const t = esc(seo.title), d = esc(seo.description);
  const og = seo.image || S.ogImage || '/assets/product/660pxxcasqw-1.png';
  const ogUrl = /^https?:/.test(og) ? og : S.siteUrl + og;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#ffffff">
<title>${t}</title>
<meta name="description" content="${d}">
<link rel="canonical" href="${S.siteUrl}${path}">
<link rel="icon" type="image/png" href="/favicon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(S.brand)}">
<meta property="og:title" content="${t}">
<meta property="og:description" content="${d}">
<meta property="og:url" content="${S.siteUrl}${path}">
<meta property="og:image" content="${esc(ogUrl)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@300..700&family=Geist+Mono:wght@400;500&family=Source+Sans+3:wght@400;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/css/site.css">
<link rel="stylesheet" href="/assets/css/v3.css">
<link rel="stylesheet" href="/assets/css/v4.css">
<script type="application/ld+json">${orgLd(S)}</script>
${extra}</head>
<body>
<a class="skip" href="#main">Skip to content</a>
`;
}

function header(S, cur) {
  const nav = S.nav || [];
  const link = (h, l) => `<a href="${esc(h)}"${h === cur ? ' aria-current="page"' : ''}>${esc(l)}</a>`;
  const links = nav.map(n => link(n.url, n.label)).join('');
  const big = [{ url: '/', label: 'Home' }].concat(nav).map(n => link(n.url, n.label)).join('');
  const tel = telOf(S.phone);
  return `<header class="hdr">
  <div class="topbar">
    <div class="topbar__in">
      <a href="tel:${tel}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg><span>${esc(S.phone)}</span></a>
      <a href="mailto:${esc(S.email)}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/></svg><span>${esc(S.email)}</span></a>
      <span class="topbar__hrs">${esc(S.hours)}</span>
    </div>
  </div>
  <div class="hdr__in">
    <a class="hdr__logo" href="/" aria-label="${esc(S.brand)} home">
      <img class="on-dark" src="/assets/nppsd-logo-white.png" alt="${esc(S.brand)}" width="228" height="30">
      <img class="on-light" src="/assets/nppsd-logo.png" alt="${esc(S.brand)}" width="228" height="30">
    </a>
    <nav class="hdr__nav" aria-label="Main">${links}</nav>
    <a class="hdr__demo" href="/contact-us/"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M9 16l2 2 4-4"/></svg>${esc(S.demoButton)}</a>
    <button class="hdr__burger" type="button" aria-label="Open menu" aria-controls="menu" aria-expanded="false"><span></span></button>
  </div>
</header>
<div class="menu" id="menu" aria-hidden="true" role="dialog" aria-label="Site menu">
  <div class="menu__top">
    <a href="/" aria-label="${esc(S.brand)} home"><img src="/assets/nppsd-logo-white.png" alt="${esc(S.brand)}" width="228" height="30"></a>
    <button class="menu__close" type="button">Close menu</button>
  </div>
  <div class="menu__body">
    <nav class="menu__main" aria-label="Menu">${big}</nav>
    <a class="hdr__demo menu__demo" href="/contact-us/">${esc(S.demoButton)}</a>
  </div>
</div>
<a class="fab" href="/contact-us/" aria-label="Contact ${esc(S.brand)}">${ICON.PHONE_MAIL}</a>
`;
}

const SOC = {
  youtube: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.7 15.1V8.9l5.8 3.1z" fill="currentColor"/></svg>',
  facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 8.5V6.8c0-.8.2-1.3 1.4-1.3H17V2.2C16.7 2.2 15.6 2 14.4 2 11.9 2 10.2 3.5 10.2 6.3v2.2H7.5V12h2.7v10H14V12h2.8l.4-3.5z" fill="currentColor"/></svg>',
  instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor"/></svg>',
  linkedin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 3.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM3 9h3v12H3zM9 9h2.9v1.7h.1c.4-.8 1.4-1.9 3.1-1.9 3.3 0 3.9 2.2 3.9 5V21h-3v-6.4c0-1.5 0-3.5-2.1-3.5s-2.5 1.7-2.5 3.4V21H9z" fill="currentColor"/></svg>',
};
const SOC_NAME = { youtube: 'YouTube', facebook: 'Facebook', instagram: 'Instagram', linkedin: 'LinkedIn' };
const FX = {
  ph: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>',
  ml: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>',
};

function footer(S) {
  const F = S.footer || {};
  const soc = Object.keys(SOC).filter(k => S.social && S.social[k])
    .map(k => `<a href="${esc(S.social[k])}" target="_blank" rel="noopener" aria-label="${esc(S.brand)} on ${SOC_NAME[k]}">${SOC[k]}</a>`).join('\n          ');
  const cols = (F.columns || []).map(c => `<nav aria-label="${esc(c.title)}"><h4>${esc(c.title)}</h4>${(c.links || []).map(l => `<a href="${esc(l.url)}">${esc(l.label)}</a>`).join('')}</nav>`).join('\n      ');
  const certs = (S.certs || []).map(c => `<i>${esc(c)}</i>`).join('');
  return `<footer class="fx">
  <div class="fx__in">
    <div class="fx__top">
      <div class="fx__brand">
        <img src="/assets/nppsd-logo-white.png" alt="${esc(S.brand)}" width="228" height="30" loading="lazy">
        <p>${esc(F.blurb)}</p>
        <span class="fx__mii">${ICON.IN_FLAG}${esc(F.madeIn)}</span>
        <div class="fx__social">
          ${soc}
        </div>
      </div>
      <div class="fx__reach">
        <a class="fx__card" href="tel:${telOf(S.phone)}"><i>${FX.ph}</i><small>${esc(F.callLabel || 'Call sales')}</small><b>${esc(S.phone)}</b></a>
        <a class="fx__card" href="mailto:${esc(S.email)}"><i>${FX.ml}</i><small>${esc(F.mailLabel || 'Write to us')}</small><b>${esc(S.email)}</b></a>
        <a class="fx__card" href="/contact-us/#map"><i>${FX.pin}</i><small>${esc(F.visitLabel || 'Visit the plant')}</small><b>${esc(S.addressShort)}</b></a>
      </div>
    </div>
    <div class="fx__cols">
      ${cols}
      <div class="fx__demo"><h4>${esc(F.demoTitle)}</h4><p>${esc(F.demoText)}</p><a class="x-btn x-btn--white" href="/contact-us/">${esc(S.demoButton)}${ICON.ARR}</a><p class="fx__hrs">${esc(S.hours)}</p></div>
    </div>
    <div class="fx__word" aria-hidden="true">${[...String(S.brand || '')].map((c, i) => `<span style="--i:${i}">${esc(c)}</span>`).join('')}</div>
    <div class="fx__bot">
      <span>© <span data-year>${new Date().getFullYear()}</span> ${esc(S.company)}</span>
      <span class="fx__certs">${certs}</span>
    </div>
  </div>
</footer>
<script src="/assets/js/lenis.min.js" defer></script>
<script src="/assets/js/site.js" defer></script>
</body>
</html>
`;
}

/** Page banner. b = {crumb, title, titleBox, text, image, video, poster}. */
function banner(b) {
  const video = b.video, img = video ? (b.poster || b.image) : b.image;
  const bg = video
    ? `<video data-vis muted loop playsinline preload="metadata" poster="${esc(img)}" aria-hidden="true">`
      + `<source src="${esc(video.replace('.mp4', '-720.mp4'))}" media="(max-width: 900px)" type="video/mp4"><source src="${esc(video)}" type="video/mp4"></video>`
    : (img ? `<img src="${esc(img)}" alt="" fetchpriority="high">` : '<span class="banner__plain" aria-hidden="true"></span>');
  const box = b.titleBox ? `<br><span class="box">${esc(b.titleBox)}</span>` : '';
  return `<section class="banner${video ? ' banner--video' : ''}${(img || video) ? '' : ' banner--plain'}">
  <div class="banner__bg">${bg}</div>
  <div class="banner__in">
    <div class="crumbs"><a href="/">Home</a> / ${esc(b.crumb)}</div>
    <h1>${esc(b.title)}${box}</h1>
    <p>${esc(b.text)}</p>
  </div>
</section>`;
}

/** Blue call-to-action band. c = {title, titleLight, text, b1:{label,url}, b2:{label,url}}. */
function cta(S, c) {
  const b1 = c.b1 && c.b1.label ? c.b1 : { label: 'Request a quote', url: '/contact-us/' };
  const b2 = c.b2 && c.b2.label ? c.b2 : { label: 'Email our sales team', url: `mailto:${S.email}` };
  return `<section class="cta cta--plain">
  <div class="cta__bg" aria-hidden="true"></div>
  <div class="wrap cta__in">
    <div class="rv"><h2>${tt(c.title, c.titleLight)}</h2><p>${esc(c.text)}</p></div>
    <div class="btn-stack rv">${btn(b1.label, b1.url, 'btn--block')}${btn(b2.label, b2.url, 'btn--block btn--white', true)}</div>
  </div>
</section>`;
}

module.exports = { btn, xbtn, head, header, footer, banner, cta };
