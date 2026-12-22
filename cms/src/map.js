'use strict';
// Dotted world maps: the home "Global presence" map and the Channel Partners map.
// Places are given as longitude/latitude; the admin panel lets editors click on the map instead.
const { esc, f } = require('./util');

const MAP = { lon0: -35.0, lon1: 170.0, lat_t: 70.0, lat_b: -38.0, world_top: 84.0, world_bot: -58.0 };
const deg = r => r * 180 / Math.PI;
const rad = d => d * Math.PI / 180;
const my = lat => deg(1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * rad(lat))));

function frame() {
  const M = MAP;
  const W = M.lon1 - M.lon0, Ht = my(M.lat_t), Hc = Ht - my(M.lat_b);
  const Yw = my(M.world_top), Hw = Yw - my(M.world_bot), T = Yw - Ht;
  const pt = (lon, lat) => [lon - M.lon0, Ht - my(lat)];
  const pct = (lon, lat) => { const p = pt(lon, lat); return [p[0] / W * 100, p[1] / Hc * 100]; };
  const worldBase = `width:${f(360 / W * 100, 3)}%;height:${f(Hw / Hc * 100, 3)}%;left:${f(-(M.lon0 + 180) / W * 100, 3)}%;top:${f(-T / Hc * 100, 3)}%`;
  return { M, W, Ht, Hc, Yw, Hw, T, pt, pct, worldBase };
}

const flagImg = (src, cls, w, h, alt = '') => `<img class="${cls}" src="${esc(src)}" alt="${esc(alt)}" width="${w}" height="${h}">`;

/** Home page map: Noida HQ with arcs to each hub. */
function worldMap(g) {
  const F = frame();
  const { W, Hc, Hw, Yw, Ht, pt, pct, M } = F;
  const s0 = W / 360, c = (Hc - Hw * s0) / 2, T = Yw - Ht;
  const world = `${F.worldBase};--wm-from:translate(${f((M.lon0 + 180) / 360 * 100, 3)}%,${f((c + T) / Hw * 100, 3)}%) scale(${f(s0, 4)})`;
  const hq = g.hq;
  const [nx, ny] = pt(hq.lon, hq.lat);
  const arcs = [], comets = [], pins = [], legend = [];
  (g.hubs || []).forEach((h, i) => {
    const [hx, hy] = pt(h.lon, h.lat);
    const mx = (nx + hx) / 2, my_ = (ny + hy) / 2;
    const dx = hx - nx, dy = hy - ny, L = Math.hypot(dx, dy) || 1;
    let ux = -dy / L, uy = dx / L;
    if (uy > 0) { ux = -ux; uy = -uy; } // bend upwards
    const k = 0.26 * L;
    const d = `M${f(nx, 2)} ${f(ny, 2)}Q${f(mx + ux * k, 2)} ${f(my_ + uy * k, 2)} ${f(hx, 2)} ${f(hy, 2)}`;
    const dl = 1.4 + i * 0.15;
    arcs.push(`<path class="wm__arc" pathLength="1" style="--d:${f(dl, 2)}s" d="${d}"/>`);
    comets.push(`<g class="wm__comet"><circle class="h" r="1.6"/><circle r=".6"/>`
      + `<animateMotion dur="2.6s" begin="${f(i * 0.5, 1)}s" repeatCount="indefinite" path="${d}" keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines=".45 0 .55 1"/>`
      + `<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.12;.85;1" dur="2.6s" begin="${f(i * 0.5, 1)}s" repeatCount="indefinite"/></g>`);
    const [x, y] = pct(h.lon, h.lat);
    const side = h.side === 'l' ? 'l' : 'r';
    pins.push(`<div class="wm__pin wm__pin--${side}" style="left:${f(x, 2)}%;top:${f(y, 2)}%;--d:${f(dl + 0.6, 2)}s"><span class="wm__dot"></span>`
      + `<div class="wm__lab">${flagImg(h.flag, 'wm__flag', 30, 20)}<span><b>${esc(h.city)}</b><small>${esc(h.line)}</small></span></div></div>`);
    legend.push(`<li>${flagImg(h.flag, 'wm__flag', 30, 20)}<span><b>${esc(h.city)}</b><small>${esc(h.line)}</small></span></li>`);
  });
  const [x, y] = pct(hq.lon, hq.lat);
  const hqHtml = `<div class="wm__pin wm__pin--hq" style="left:${f(x, 2)}%;top:${f(y, 2)}%;--d:1.05s"><span class="wm__dot"></span>`
    + `<div class="wm__hq">${flagImg(hq.flag, 'wm__flag', 66, 44, 'Flag of India')}`
    + `<b>${esc(hq.title)}</b><small>${esc(hq.line)}</small></div></div>`;
  const glow = `<div class="wm__glow" style="left:${f(x, 2)}%;top:${f(y, 2)}%"></div>`;
  legend.unshift(`<li class="hq">${flagImg(hq.flag, 'wm__flag', 30, 20)}<span><b>${esc(hq.title)}</b><small>${esc(hq.line)}</small></span></li>`);
  const label = `World map: NPPSD headquarters in ${hq.city || 'Noida'}, with hubs in ${(g.hubs || []).map(h => h.city).join(', ').replace(/, ([^,]*)$/, ' and $1')}`;
  return `<div class="wm" style="aspect-ratio:${f(W, 2)}/${f(Hc, 2)}" role="img" aria-label="${esc(label)}">`
    + `<div class="wm__world" style="${world}"><img src="/assets/map/world-dots.svg" alt="" width="3600" height="1803"></div>${glow}`
    + `<svg class="wm__svg" viewBox="0 0 ${f(W, 2)} ${f(Hc, 2)}" preserveAspectRatio="none" aria-hidden="true">${arcs.join('')}<g class="wm__comets">${comets.join('')}</g></svg>`
    + `${pins.join('')}${hqHtml}</div><ul class="wm__legend" aria-hidden="true">${legend.join('')}</ul>`;
}

/** Channel Partners map with one clickable pin per partner. */
function partnerMap(list) {
  const F = frame();
  const pins = list.map((p, i) => {
    const [x, y] = F.pct(Number(p.lon), Number(p.lat));
    return `<button type="button" class="pm__pin" data-reg="${esc(p.region)}" data-i="${i}" style="left:${f(x, 2)}%;top:${f(y, 2)}%" aria-label="${esc(p.country)}"><i></i><span>${esc(p.country)}</span></button>`;
  }).join('');
  return `<div class="pm" style="aspect-ratio:${f(F.W, 2)}/${f(F.Hc, 2)}"><div class="pm__world" style="${F.worldBase}">`
    + `<img src="/assets/map/world-dots.svg" alt="" width="3600" height="1803" loading="lazy"></div>${pins}</div>`;
}

module.exports = { MAP, worldMap, partnerMap, frame };
