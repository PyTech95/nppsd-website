'use strict';
// Small helpers shared by the page templates.

/** Escape plain text for HTML. Content files hold plain text, never HTML. */
function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Two-tone heading: dark words, then grey words. */
function tt(dark, light, cls = 'lt') {
  return light ? `${esc(dark)} <span${cls ? ` class="${cls}"` : ''}>${esc(light)}</span>` : esc(dark);
}

/** Turn a phone number into a tel: value, e.g. "+91 9289924641" -> "+919289924641". */
function telOf(phone) {
  return String(phone || '').replace(/[^\d+]/g, '');
}

function slugify(s) {
  return String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

/** Initials from a person's name, skipping titles such as Mr. or Dr. */
function initials(name) {
  const skip = /^(mr|mrs|ms|miss|dr|prof|shri|smt)\.?$/i;
  return String(name || '').split(/\s+/).filter(w => w && !skip.test(w)).slice(0, 2)
    .map(w => w[0].toUpperCase()).join('');
}

/** Python-style fixed formatting. */
const f = (x, n) => Number(x).toFixed(n);

const ICON = {
  ARROW: '<svg class="ic" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">'
    + '<circle cx="12" cy="12" r="12" fill="currentColor" opacity="1"/>'
    + '<path d="M10 7l5 5-5 5" fill="none" stroke="var(--arrow,#1d68b8)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  CHEV: '<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  PHONE_MAIL: '<svg width="30" height="30" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
    + '<path d="M11 21.5c-3.2-3.2-5.4-6.9-6-9.4-.2-.9.1-1.8.8-2.4l1.6-1.4c.6-.5 1.5-.4 2 .2l2 2.6c.4.6.4 1.4-.1 1.9l-1 1.1c.7 1.6 2.1 3.3 3.6 4.6l1.1-1c.5-.5 1.3-.5 1.9-.1l2.6 2c.6.5.7 1.4.2 2l-1.4 1.6c-.6.7-1.5 1-2.4.8"/>'
    + '<rect x="15" y="5" width="13" height="9" rx="1"/><path d="M15.3 5.5l6.2 4.8 6.2-4.8"/></svg>',
  DOC: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>',
  ARR: '<svg class="x-arr" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" '
    + 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  ARR_UR: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" fill="none" '
    + 'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  IN_FLAG: '<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#fff"/><rect width="30" height="6.67" fill="#ff9933"/><rect y="13.33" width="30" height="6.67" fill="#138808"/><circle cx="15" cy="10" r="2.6" fill="none" stroke="#000080" stroke-width=".6"/></svg>',
};

/** Icons an editor can pick for "what it tests" tiles and sample cards. */
const PICK_ICONS = {
  pipe: '<svg viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="13" cy="24" rx="6" ry="11"/><path d="M13 13h24M13 35h24"/><ellipse cx="37" cy="24" rx="6" ry="11"/><ellipse cx="37" cy="24" rx="3" ry="6"/></svg>',
  valve: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M4 20h10v10H4zM34 20h10v10H34z"/><path d="M14 18l10 7-10 7zM34 18l-10 7 10 7z"/><path d="M24 25V12M17 9h14"/></svg>',
  vessel: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 12a10 6 0 0 1 20 0v24a10 6 0 0 1-20 0z"/><path d="M14 20h20M14 30h20M24 6V2M20 2h8M16 42l-3 4M32 42l3 4"/></svg>',
  turbine: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="4"/><path d="M24 20c-2-8 0-14 6-16-1 6 0 11-2 16M28 24c8-2 14 0 16 6-6-1-11 0-16-2M24 28c2 8 0 14-6 16 1-6 0-11 2-16M20 24c-8 2-14 0-16-6 6 1 11 0 16 2"/></svg>',
  gear: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="7"/><path d="M24 6v6M24 36v6M6 24h6M36 24h6M11.3 11.3l4.2 4.2M32.5 32.5l4.2 4.2M11.3 36.7l4.2-4.2M32.5 15.5l4.2-4.2"/><circle cx="24" cy="24" r="13"/></svg>',
  machine: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 38h36M10 38V18h12v20M22 26h16v12"/><circle cx="16" cy="12" r="5"/><path d="M16 7v-3M16 20v-3M11 12H8M24 12h-3M28 26l4-8h6l-2 8"/></svg>',
  pin: '<svg viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="24" cy="10" rx="6" ry="3"/><path d="M18 10v28M30 10v28"/><ellipse cx="24" cy="38" rx="6" ry="3"/><circle cx="24" cy="24" r="2.2" class="f"/></svg>',
  wire: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M4 30c8-12 14 8 22-4s14 6 18-2"/><path d="M4 36c8-12 14 8 22-4s14 6 18-2" opacity=".45"/><circle cx="26" cy="26" r="2.2" class="f"/></svg>',
  weld: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M4 30h17l3-6 3 6h17M4 36h40"/><path d="M21 30c1-4 5-4 6 0"/><circle cx="24" cy="21" r="2.2" class="f"/></svg>',
  flat: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 30l18-10 18 10-18 10z"/><path d="M6 30v4l18 10 18-10v-4"/><circle cx="24" cy="30" r="2.2" class="f"/></svg>',
};

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

module.exports = { esc, tt, telOf, slugify, initials, f, ICON, PICK_ICONS, MON };
