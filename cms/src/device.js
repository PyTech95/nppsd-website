'use strict';
// The LIS-02 screen replica, test report and hero overlay.
// The reading is a real one from the client's own device (21/12/2026 13:52:50, record 20261221_2, 181/181),
// and the hero timings are tied to the hero video frames, so these stay in code rather than in the admin panel.
const fs = require('fs');
const path = require('path');
const { esc, f } = require('./util');

const LIS_READ = {
  temp: '32.2°C', ce: 'CE=4.53', db: 'Iron', grades: ['SUS303', 'SUS302'],
  rec: '20261221_2', when: '21/12/2026 13:52:50', pos: '181/181',
  // element, value, ±, [SUS303 spec, state], [SUS302 spec, state]; state ok=green, bad=pink, na=blue
  rows: [
    ['C', '0.01', '±0.01', ['≤ 0.15', 'ok'], ['≤ 0.15', 'ok']],
    ['Si', '0.32', '±0.01', ['≤ 1.00', 'ok'], ['≤ 1.00', 'ok']],
    ['Mn', '1.47', '±0.02', ['≤ 2.00', 'ok'], ['≤ 2.00', 'ok']],
    ['Cr', '17.83', '±0.02', ['17.00 - 19.00', 'ok'], ['17.00 - 19.00', 'ok']],
    ['Ni', '8.86', '±0.04', ['8.00 - 10.00', 'ok'], ['8.00 - 10.00', 'ok']],
    ['Mo', '0.39', '±0.01', ['≤ 0.60', 'ok'], ['', 'bad']],
    ['V', '0.08', '±0.01', ['', 'na'], ['', 'na']],
    ['Cu', '0.41', '±0.01', ['≤ 0.50', 'ok'], ['', 'bad']],
    ['Al', '0.01', '±0.01', ['', 'na'], ['', 'na']],
    ['Fe', '70.62', '±0.03', ['65.83 - 75.00', 'ok'], ['67.78 - 75.00', 'ok']],
    ['S', '0.01', '±0.01', ['0.15 - 0.75', 'na'], ['≤ 0.03', 'na']],
  ],
};
const LIVE_ROWS = 7; // the measurement screen shows C … V; the saved record shows all 11
const [QRN, QRD] = fs.readFileSync(path.join(__dirname, 'qr_path.txt'), 'utf8').trim().split('|');

const ICO = 'fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"';
const I = {
  prn: '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="9" rx="2"/><path d="M7 14h10v7H7zM9.5 16.6h5M9.5 18.8h5"/>',
  box: '<path d="M3 12.5h5l1.5 2.5h5l1.5-2.5h5"/><path d="M5.5 4.5h13l2.5 8v7H3v-7z"/><path d="M7.5 7.5h9M6.8 10h10.4"/>',
  bal: '<path d="M12 3v17M6.5 20.5h11M4.5 6.5h15"/><path d="M5 6.5l-3 7a3 3 0 0 0 6 0zM19 6.5l-3 7a3 3 0 0 0 6 0z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  tgt: '<path d="M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5"/><circle cx="12" cy="12" r="5"/><path d="M12 9.6v4.8M9.6 12h4.8"/>',
  edit: '<path d="M11 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-6"/><path d="M18.5 2.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4z"/>',
  help: '<circle cx="12" cy="12" r="9.5"/><path d="M9.5 9.3a2.6 2.6 0 1 1 3.6 2.4c-.7.3-1.1.9-1.1 1.6v.7M12 17.2v.1"/>',
  chev: '<path d="M9 5l7 7-7 7"/>',
  wifi: '<path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r=".6" fill="currentColor"/>',
  filter: '<path d="M3 4h18l-7 8.5V19l-4 2v-8.5z"/>',
  trash: '<path d="M4 6.5h16M10 11v6M14 11v6M6 6.5l1 14h10l1-14M9 6.5V3.5h6v3"/>',
  first: '<path d="M6 5v14M18 5l-8 7 8 7"/>', prev: '<path d="M15 5l-7 7 7 7"/>',
  next: '<path d="M9 5l7 7-7 7"/>', last: '<path d="M18 5v14M6 5l8 7-8 7"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  bt: '<path d="M6.5 7.5l9 9-4.5 4V3.5l4.5 4-9 9"/><path d="M18.5 9.5a4 4 0 0 1 0 5M21 7.5a7 7 0 0 1 0 9"/>',
  cam: '<path d="M2.5 8h4l2-3h6l2 3h4v11.5H2.5z"/><circle cx="11.5" cy="13.5" r="3.6"/><path d="M19.5 14.5v6M16.5 17.5h6"/>',
};

function ic(k, cls = '') {
  const c = cls ? ` class="${cls}"` : '';
  return `<svg${c} viewBox="0 0 24 24" ${ICO}>${I[k]}</svg>`;
}

function lcdRows(n, filled) {
  return LIS_READ.rows.slice(0, n).map(([el, v, pm, g1, g2], i) => {
    const cls = 'lcd__row' + (i % 2 ? ' alt' : '') + (filled ? ' ok' : '');
    const val = filled ? v : '—';
    return `<div class="${cls}" style="--i:${i}"><span>${el}</span><span class="m"><b data-v="${v}">${val}</b><i>${pm}</i></span>`
      + `<span class="g c-${g1[1]}">${g1[0]}</span><span class="g c-${g2[1]}">${g2[0]}</span></div>`;
  }).join('');
}

function lcdHtml() {
  const R = LIS_READ;
  const g = R.grades.map(x => `<span class="lcd__gh"><i>···</i><b>${x}</b></span>`).join('');
  const hd = `<div class="lcd__hd"><span></span><span>Measurement</span>${g}</div>`;
  return `<div class="lcd" aria-hidden="true">
  <div class="lcd__pg lcd__pg--live">
    <div class="lcd__sb"><span class="lcd__bat"><i></i><i></i><i></i></span>${ic('wifi')}<span class="lcd__sp"></span><span>${R.temp}</span><span class="lcd__led"></span></div>
    <div class="lcd__view">
      <div class="lcd__cam"><svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet"><circle class="r0" cx="50" cy="50" r="10"/><circle class="r1" cx="50" cy="50" r="10" pathLength="1"/></svg></div>
      <div class="lcd__tools"><span class="on">${ic('tgt')}</span>${ic('edit')}${ic('help')}</div>
    </div>
    <div class="lcd__ce"><span class="lcd__msg">Measuring… <b class="lcd__t">0.0 s</b></span><b class="lcd__cev">${R.ce}</b></div>
    <div class="lcd__db"><span>DB: ${R.db}</span>${ic('chev')}</div>
    <div class="lcd__tbl">${hd}${lcdRows(LIVE_ROWS, false)}</div>
    <div class="lcd__bar">${ic('prn', 'lcd__prn')}${ic('box')}${ic('bal')}${ic('gear')}</div>
  </div>
  <div class="lcd__pg lcd__pg--rec">
    <div class="lcd__rh"><span>${R.rec}<br>${R.when}</span><span class="lcd__m">M</span><span class="lcd__sp"></span>${ic('help')}</div>
    <div class="lcd__ce"><b class="lcd__cev">${R.ce}</b></div>
    <div class="lcd__rtools">${ic('filter')}<span class="lcd__sp"></span>${ic('edit')}${ic('chev')}</div>
    <div class="lcd__tbl lcd__tbl--rec">${hd}${lcdRows(R.rows.length, true)}</div>
    <div class="lcd__nav">${ic('trash')}${ic('first')}${ic('prev')}<span>${R.pos}</span>${ic('next')}${ic('last')}${ic('plus')}</div>
    <div class="lcd__bar">${ic('prn', 'lcd__prn')}${ic('bt')}${ic('cam')}<span class="lcd__okb">OK</span></div>
  </div>
</div>`;
}

function reportHtml(cls = '') {
  const R = LIS_READ;
  const mark = { ok: '<td class="ok">✓</td>', na: '<td class="na">–</td>', bad: '<td class="bad">✕</td>' };
  const rows = R.rows.map(([el, v, pm, g1], i) =>
    `<tr style="--i:${i}"><th>${el}</th><td>${v} <small>${pm}</small></td><td>${g1[0] || '–'}</td>${mark[g1[1]]}</tr>`).join('');
  return `<div class="rep ${cls}" aria-hidden="true">
  <div class="rep__hd"><img src="/assets/nppsd-logo.png" alt="" width="114" height="15"><span>Test report</span></div>
  <dl class="rep__meta"><div><dt>Record</dt><dd>${R.rec} · ${R.pos}</dd></div><div><dt>Date</dt><dd>${R.when}</dd></div>
  <div><dt>Database</dt><dd>${R.db} · ${R.ce.replace('=', ' ')}</dd></div><div><dt>Method</dt><dd>LIBS · argon-free</dd></div></dl>
  <table class="rep__tbl"><thead><tr><th>El.</th><th>Result %</th><th>${R.grades[0]} %</th><th></th></tr></thead><tbody>${rows}</tbody></table>
  <div class="rep__ft"><div><small>Grade match</small><b>${R.grades[0]}</b><small>${R.grades[1]}: Mo, Cu flagged</small></div>
  <svg class="rep__qr" viewBox="0 0 ${QRN} ${QRN}" shape-rendering="crispEdges"><path d="${QRD}"/></svg></div>
  <span class="rep__stamp">MATCH</span>
</div>`;
}

// Hero overlay: the LIS-02 screen in sync with the hero video (times are seconds of hero-v5.mp4, a 20.03 s loop).
// Pulses and track points are fractions of the video frame, measured from the blue contact glow in the clip.
const HERO_TESTS = [
  { show: 3.9, t0: 4.66, hide: 11.8, rec_at: 99, rep_at: 4.5, label: 'Test 1 / 2', saved: 'Printing the test report…' },
  { show: 13.9, t0: 14.8, hide: 19.85, rec_at: 3.1, rep_at: 3.3, label: 'Test 2 / 2', saved: `Saved <b>${LIS_READ.rec}</b> · ${LIS_READ.pos}` },
];
const HERO_MINI = ['Cr', 'Ni', 'Mo'];
const HERO_TRACK = [[8.5, .390, .368], [8.75, .399, .422], [9.0, .431, .476], [9.25, .446, .476], [9.5, .459, .490],
  [9.75, .474, .493], [10.0, .474, .501], [10.25, .476, .499], [10.5, .477, .505], [10.75, .480, .501], [11.0, .484, .510], [11.12, .482, .512]];
const HERO_PULSES = [[4.62, 5.5, .569, .578, .560, .567, 0], [5.5, 6.25, .560, .567, .555, .570, 0], [6.25, 7.0, .555, .570, .560, .564, 0],
  [7.0, 7.88, .560, .564, .570, .578, 0],
  [14.75, 15.5, .559, .603, .532, .592, 1], [15.5, 16.75, .532, .592, .531, .586, 1], [16.75, 18.12, .531, .586, .540, .585, 1]];

/** A LIBS-style emission spectrum: sharp atomic lines over a low continuum. */
let _spec = null;
function spectrumPath(w = 300, h = 30, n = 300) {
  if (_spec && w === 300 && h === 30 && n === 300) return _spec;
  const lines = [[18, .55, 1.2], [27, .35, 1.0], [41, .9, 1.1], [47, .5, .9], [58, .3, 1.0], [66, .62, 1.0], [74, .4, .9],
    [88, 1.0, 1.1], [93, .7, .9], [104, .45, 1.0], [118, .8, 1.0], [126, .35, .9], [139, .58, 1.1],
    [152, .3, 1.0], [163, .72, 1.0], [171, .42, .9], [186, .5, 1.1], [201, .28, 1.0], [214, .66, 1.0],
    [229, .36, 1.0], [243, .48, 1.1], [258, .26, 1.0], [271, .4, 1.0], [286, .22, 1.0]];
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const x = w * i / n;
    let v = .05 + .05 * Math.sin(x / 23.0) + .03 * Math.sin(x / 7.3 + 1.1);
    for (const [c, a, g] of lines) v += a / (1 + ((x - c) / g) ** 2);
    const y = h - 2 - Math.min(v, 1.05) * (h - 5);
    pts.push(`${f(x, 1)} ${f(y, 1)}`);
  }
  const out = 'M' + pts.join(' L');
  if (w === 300 && h === 30 && n === 300) _spec = out;
  return out;
}

function heroHud() {
  const R = LIS_READ;
  const data = esc(JSON.stringify({ tests: HERO_TESTS, pulses: HERO_PULSES, track: HERO_TRACK }));
  const mini = R.rows.filter(r => HERO_MINI.includes(r[0])).map(([el, v]) => `${el} <b>${v}</b>`).join(' · ');
  const g = R.grades[0];
  return `<div class="hud" aria-hidden="true" data-hud="${data}">
    <div class="hud__dev"><img src="/assets/product/lis02-screen-hd.webp" alt="" width="880" height="1511">${lcdHtml()}</div>
    <div class="hud__chip">
      <p class="hud__top"><i class="hud__dot"></i><span>Live on the LIS-02</span><em class="hud__n">Test 1 / 2</em></p>
      <p class="hud__sample">Stainless steel · DB: ${R.db} · ${R.ce}</p>
      <p class="hud__wcap"><span>LIBS pulse → spectrum</span><em class="hud__wlive">live</em></p>
      <svg class="hud__wave" viewBox="0 0 300 30" preserveAspectRatio="none" aria-hidden="true"><path class="hud__wv0" d="M0 28 H300"/><path class="hud__wv" d="${spectrumPath()}" pathLength="1"/><rect class="hud__wsc" x="0" y="0" width="2" height="30"/></svg>
      <p class="hud__state"><span class="hud__s0">Measuring… <b class="hud__t">0.0 s</b></span><span class="hud__sm">Matching 1,200+ grades…</span><span class="hud__s1"><b class="hud__grade">${g}</b> ✓ <small>in 1.0 s</small></span><span class="hud__s2">${ic('prn')} <span class="hud__rep">Printing the test report…</span></span></p>
      <p class="hud__mini">${mini}</p>
    </div>
  </div>
  <span class="hud__ping" aria-hidden="true"><i></i><i></i><s></s><b>Testing</b></span>
  <span class="hud__tag" aria-hidden="true"><s></s><span class="hud__tagb"><small>On its screen now</small><b class="hud__tagg">${g} ✓</b><em class="hud__tagm">${mini}</em></span></span>
  <svg class="hud__line" aria-hidden="true"><path class="hud__l1" d="M0 0" pathLength="1"/><path class="hud__l2" d="M0 0"/></svg>`;
}

module.exports = { LIS_READ, lcdHtml, reportHtml, heroHud, spectrumPath, ic };
