'use strict';
// Builds every page of the site from the content files. Returns { "path/in/site": "file text" }.
const fs = require('fs');
const path = require('path');
const P = require('./pages');

const CONTENT_FILES = ['site', 'home', 'product', 'applications', 'about', 'partners', 'news', 'events', 'downloads', 'contact', 'clients'];

function loadContent(dir) {
  const C = {};
  for (const n of CONTENT_FILES) C[n] = JSON.parse(fs.readFileSync(path.join(dir, `${n}.json`), 'utf8'));
  return C;
}

/**
 * @param C     content object (all content files)
 * @param root  the site folder, used to read image sizes (client logos)
 */
function buildSite(C, root, now = new Date()) {
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const ctx = { root, today };
  const files = {
    'index.html': P.home(C, ctx),
    'portable-libs-spectrometer/index.html': P.product(C, ctx),
    'applications/index.html': P.applications(C, ctx),
    'about-us/index.html': P.about(C, ctx),
    'channel-partners/index.html': P.partners(C, ctx),
    'news/index.html': P.news(C, ctx),
    'download/index.html': P.downloads(C, ctx),
    'contact-us/index.html': P.contact(C, ctx),
    '404.html': P.notFound(C, ctx),
    'sitemap.xml': P.sitemap(C),
    'robots.txt': P.robots(C),
  };
  Object.assign(files, P.events(C, ctx));
  return files;
}

/** Write built files into the site folder; old event calendar files that are no longer built are removed. */
function writeSite(files, root) {
  const evDir = path.join(root, 'events');
  if (fs.existsSync(evDir)) {
    for (const f of fs.readdirSync(evDir)) if (f.endsWith('.ics') && !files[`events/${f}`]) fs.unlinkSync(path.join(evDir, f));
  }
  for (const [rel, text] of Object.entries(files)) {
    const full = path.join(root, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, text);
  }
}

module.exports = { loadContent, buildSite, writeSite, CONTENT_FILES };
