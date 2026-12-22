'use strict';
// NPPSD admin panel + site server.
//
// STORAGE=github (default when GITHUB_TOKEN is set): every "Publish" is one commit to the website repository,
//   and the host (Render) redeploys the static site from it. Nothing on this server needs to persist.
// STORAGE=local: content and pages are written to this server's disk, and this server also serves the public
//   site at "/". Use this on a server with a persistent disk.
const fs = require('fs');
const fsp = fs.promises;
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const multer = require('multer');
const { loadContent, buildSite, writeSite, CONTENT_FILES } = require('./build');
const { GitHub } = require('./github');

const ROOT = path.resolve(process.env.SITE_ROOT || path.join(__dirname, '..', '..'));
const CONTENT_DIR = path.join(__dirname, '..', 'content');
const CONTENT_REPO_DIR = process.env.CONTENT_REPO_PATH || 'cms/content'; // where the content files live in the repository
const PORT = Number(process.env.PORT) || 3000;
const PASSWORD = process.env.ADMIN_PASSWORD || '';
const STORAGE = process.env.STORAGE || (process.env.GITHUB_TOKEN ? 'github' : 'local');
const REPO = process.env.GITHUB_REPO || 'PyTech95/nppsd-website';
const BRANCH = process.env.GITHUB_BRANCH || 'main';
const gh = STORAGE === 'github' && process.env.GITHUB_TOKEN
  ? new GitHub({ token: process.env.GITHUB_TOKEN, repo: REPO, branch: BRANCH, apiUrl: process.env.GITHUB_API_URL }) : null;

// Settings still missing: the panel starts, but sign-in explains what to add.
const SETUP = [];
if (!PASSWORD || PASSWORD.length < 8) SETUP.push('ADMIN_PASSWORD (at least 8 characters)');
if (STORAGE === 'github' && !process.env.GITHUB_TOKEN) SETUP.push('GITHUB_TOKEN');
if (SETUP.length) console.warn('Admin panel not ready, missing: ' + SETUP.join(', '));
const SECRET = crypto.createHash('sha256').update('nppsd-admin:' + (process.env.SESSION_SECRET || PASSWORD || crypto.randomBytes(16).toString('hex'))).digest();

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');

// ------------------------------------------------------------------ sessions
const COOKIE = 'nppsd_admin';
const sign = v => crypto.createHmac('sha256', SECRET).update(v).digest('base64url');
function readCookie(req) {
  const m = (req.headers.cookie || '').match(new RegExp(`(?:^|; )${COOKIE}=([^;]+)`));
  if (!m) return false;
  const [exp, sig] = decodeURIComponent(m[1]).split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const good = sign(exp);
  return good.length === sig.length && crypto.timingSafeEqual(Buffer.from(good), Buffer.from(sig));
}
function setCookie(req, res, on) {
  const exp = String(Date.now() + 12 * 3600 * 1000);
  const secure = req.secure ? '; Secure' : '';
  res.setHeader('Set-Cookie', on
    ? `${COOKIE}=${encodeURIComponent(exp + '.' + sign(exp))}; Path=/; HttpOnly; SameSite=Strict; Max-Age=43200${secure}`
    : `${COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure}`);
}
const tries = new Map();
function tooMany(ip) {
  const t = tries.get(ip) || { n: 0, at: Date.now() };
  if (Date.now() - t.at > 15 * 60 * 1000) { t.n = 0; t.at = Date.now(); }
  tries.set(ip, t);
  return t;
}
function auth(req, res, next) {
  if (!readCookie(req)) return res.status(401).json({ error: 'Please sign in again.' });
  // Same-origin check for changes (the cookie is SameSite=Strict too)
  if (req.method !== 'GET') {
    const o = req.headers.origin;
    let host = null; try { host = o ? new URL(o).host : null; } catch { host = 'bad'; }
    if (o && host !== req.headers.host) return res.status(403).json({ error: 'Blocked request from another site.' });
  }
  next();
}

// ------------------------------------------------------------------ content storage
const hash = s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 12);
const pretty = obj => JSON.stringify(obj, null, 2) + '\n';

async function readAllContent() {
  const content = {}, hashes = {};
  await Promise.all(CONTENT_FILES.map(async n => {
    const text = gh ? await gh.readText(`${CONTENT_REPO_DIR}/${n}.json`) : await fsp.readFile(path.join(CONTENT_DIR, `${n}.json`), 'utf8');
    content[n] = JSON.parse(text); hashes[n] = hash(text);
  }));
  return { content, hashes };
}

/** Make sure every /assets/… file the content uses is on this server's disk (needed for image sizes and previews). */
async function ensureLocal(content) {
  if (!gh) return;
  const want = new Set();
  JSON.stringify(content, (k, v) => { if (typeof v === 'string' && v.startsWith('/assets/')) want.add(v.split(/[?#]/)[0]); return v; });
  for (const p of want) {
    const full = path.join(ROOT, p);
    if (!full.startsWith(ROOT) || fs.existsSync(full)) continue;
    try {
      const r = await fetch(`https://raw.githubusercontent.com/${REPO}/${BRANCH}${p}`);
      if (r.ok) { await fsp.mkdir(path.dirname(full), { recursive: true }); await fsp.writeFile(full, Buffer.from(await r.arrayBuffer())); }
    } catch { /* image sizes fall back to defaults */ }
  }
}

function checkContent(content) {
  for (const n of CONTENT_FILES) if (!content || typeof content[n] !== 'object' || Array.isArray(content[n])) throw new Error(`Missing section: ${n}`);
  const site = content.site;
  if (!/^https?:\/\/[^/]+$/.test(String(site.siteUrl || '').replace(/\/$/, ''))) throw new Error('Company details: the website address must look like https://www.example.com');
  site.siteUrl = site.siteUrl.replace(/\/$/, '');
}

// ------------------------------------------------------------------ admin API
const api = express.Router();
api.use(express.json({ limit: '5mb' }));

api.post('/login', (req, res) => {
  if (SETUP.length) return res.status(503).json({ error: `The admin panel is not set up yet. Add ${SETUP.join(' and ')} under Environment in the hosting dashboard, then wait for the restart.` });
  const t = tooMany(req.ip);
  if (t.n >= 10) return res.status(429).json({ error: 'Too many attempts. Please wait 15 minutes.' });
  const given = Buffer.from(String((req.body && req.body.password) || ''));
  const real = Buffer.from(PASSWORD);
  const ok = given.length === real.length && crypto.timingSafeEqual(given, real);
  if (!ok) { t.n++; return res.status(401).json({ error: 'Wrong password.' }); }
  tries.delete(req.ip);
  setCookie(req, res, true);
  res.json({ ok: true });
});
api.post('/logout', (req, res) => { setCookie(req, res, false); res.json({ ok: true }); });

api.get('/me', auth, (req, res) => res.json({ ok: true, storage: STORAGE, repo: gh ? REPO : null }));

api.get('/content', auth, async (req, res) => {
  try { res.json(await readAllContent()); } catch (e) { res.status(500).json({ error: e.message }); }
});

api.get('/status', auth, async (req, res) => {
  try {
    if (gh) { const h = await gh.head(); return res.json({ last: { date: h.date, message: h.message.split('\n')[0], sha: h.sha.slice(0, 7) } }); }
    const st = await fsp.stat(path.join(ROOT, 'index.html')).catch(() => null);
    res.json({ last: st ? { date: st.mtime, message: 'Saved on this server' } : null });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Preview one page from unsaved content (opened in a new tab by a form post)
api.post('/preview', auth, express.urlencoded({ extended: false, limit: '5mb' }), async (req, res) => {
  try {
    const { content, page } = JSON.parse(req.body.payload);
    checkContent(content);
    await ensureLocal(content);
    const files = buildSite(content, ROOT);
    const key = page === '/' ? 'index.html' : `${String(page).replace(/^\/|\/$/g, '')}/index.html`;
    const html = files[key];
    if (!html) return res.status(404).send('Unknown page');
    const bar = '<div style="position:fixed;z-index:99999;left:50%;bottom:16px;transform:translateX(-50%);background:#0b1424;color:#fff;font:600 13px system-ui;padding:10px 16px;border-radius:999px;box-shadow:0 10px 30px rgba(0,0,0,.35)">Preview: not published yet</div>';
    res.set('Cache-Control', 'no-store').type('html').send(html.replace('</body>', bar + '</body>'));
  } catch (e) { res.status(400).type('text').send('Preview failed: ' + e.message); }
});

api.post('/publish', auth, async (req, res) => {
  try {
    const { content, baseHashes, note } = req.body || {};
    checkContent(content);
    const current = await readAllContent();
    const theirs = CONTENT_FILES.filter(n => baseHashes && baseHashes[n] && current.hashes[n] !== baseHashes[n]
      && pretty(content[n]) !== pretty(current.content[n]));
    if (theirs.length) {
      return res.status(409).json({ error: `Someone else published changes to: ${theirs.join(', ')} while you were editing. Copy your text somewhere, reload the page, and make your change again.` });
    }
    await ensureLocal(content);
    const built = buildSite(content, ROOT);
    const files = {};
    for (const n of CONTENT_FILES) files[`${CONTENT_REPO_DIR}/${n}.json`] = pretty(content[n]);
    Object.assign(files, built);
    const msg = `Website update from the admin panel${note ? ': ' + String(note).slice(0, 120) : ''}`;
    let result;
    if (gh) {
      // remove event calendar files that are no longer built
      const h = await gh.head(); const tree = await gh.tree(h.tree);
      for (const p of tree.keys()) if (/^events\/[^/]+\.ics$/.test(p) && !built[p]) files[p] = null;
      result = await gh.commit(files, msg);
    } else {
      for (const n of CONTENT_FILES) await fsp.writeFile(path.join(CONTENT_DIR, `${n}.json`), files[`${CONTENT_REPO_DIR}/${n}.json`]);
      writeSite(built, ROOT);
      result = { changed: Object.keys(files) };
    }
    const fresh = await readAllContent().catch(() => null);
    res.json({ ok: true, changed: result.changed.length, sha: result.sha || null, hashes: fresh ? fresh.hashes : null, storage: STORAGE });
  } catch (e) { console.error(e); res.status(500).json({ error: e.message }); }
});

// ------------------------------------------------------------------ uploads and media library
const LIMITS = { image: 15, video: 60, file: 40 }; // MB
const TYPES = {
  image: /^image\/(jpeg|png|webp|gif|svg\+xml|avif)$/,
  video: /^video\/(mp4|webm|quicktime)$/,
  file: /^(application\/(pdf|zip|vnd\.[\w.+-]+|msword|octet-stream)|text\/csv|image\/.*)$/,
};
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: LIMITS.video * 1024 * 1024 } });

function safeName(name, ext) {
  const base = path.basename(name, path.extname(name)).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'file';
  return `${base}-${Date.now().toString(36)}${ext}`;
}

api.post('/upload', auth, upload.single('file'), async (req, res) => {
  try {
    const kind = ['image', 'video', 'file', 'flag'].includes(req.body.kind) ? req.body.kind : 'image';
    const f = req.file;
    if (!f) return res.status(400).json({ error: 'No file received.' });
    const k = kind === 'flag' ? 'image' : kind;
    if (!TYPES[k].test(f.mimetype)) return res.status(400).json({ error: `This file type (${f.mimetype}) can't be used here.` });
    if (f.size > LIMITS[k] * 1024 * 1024) return res.status(400).json({ error: `The file is too big. The limit is ${LIMITS[k]} MB.` });
    let buf = f.buffer, ext = path.extname(f.originalname).toLowerCase() || '.bin';
    // Photos: resize to at most 2400 px and save as WebP, so pages stay fast. Logos and flags keep transparency.
    if (k === 'image' && /jpeg|png|webp|avif/.test(f.mimetype)) {
      const sharp = require('sharp');
      const max = kind === 'flag' ? 200 : 2400;
      buf = await sharp(buf).rotate().resize({ width: max, height: max, fit: 'inside', withoutEnlargement: true }).webp({ quality: 84 }).toBuffer();
      ext = '.webp';
    }
    const month = new Date().toISOString().slice(0, 7);
    const rel = `/assets/uploads/${month}/${safeName(f.originalname, ext)}`;
    const full = path.join(ROOT, rel);
    await fsp.mkdir(path.dirname(full), { recursive: true });
    await fsp.writeFile(full, buf);
    if (gh) await gh.commit({ [rel.slice(1)]: buf }, `Upload ${path.basename(rel)} from the admin panel`);
    res.json({ ok: true, path: rel, size: buf.length });
  } catch (e) { console.error(e); res.status(500).json({ error: e.message }); }
});

const MEDIA_EXT = { image: /\.(webp|png|jpe?g|gif|svg|avif)$/i, video: /\.(mp4|webm|mov)$/i, file: /\.(pdf|zip|xlsx?|docx?|csv|pptx?)$/i };
api.get('/media', auth, async (req, res) => {
  const kind = MEDIA_EXT[req.query.kind] ? req.query.kind : 'image';
  const out = [];
  async function walk(dir) {
    for (const e of await fsp.readdir(dir, { withFileTypes: true }).catch(() => [])) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) { if (!['css', 'js', 'map'].includes(e.name)) await walk(full); continue; }
      if (!MEDIA_EXT[kind].test(e.name)) continue;
      const st = await fsp.stat(full);
      out.push({ path: '/' + path.relative(ROOT, full).split(path.sep).join('/'), size: st.size, time: st.mtimeMs });
    }
  }
  await walk(path.join(ROOT, 'assets'));
  out.sort((a, b) => (b.path.includes('/uploads/') - a.path.includes('/uploads/')) || b.time - a.time);
  res.json({ items: out });
});

// ------------------------------------------------------------------ routes
app.get('/healthz', (req, res) => res.type('text').send('ok'));
app.use('/admin/api', api);
app.get('/admin', (req, res, next) => (req.path === '/admin' && !req.originalUrl.startsWith('/admin/') ? res.redirect('/admin/') : next()));
app.get('/admin/icons.js', (req, res) => res.type('js').send('window.ICONS=' + JSON.stringify(require('./util').PICK_ICONS) + ';'));
app.use('/admin', express.static(path.join(__dirname, '..', 'admin'), { index: 'index.html', maxAge: 0 }));

// Never serve the CMS source or dot-files as part of the website
app.use((req, res, next) => (/^\/(cms|node_modules|\.)/.test(req.path) ? res.status(404).end() : next()));

// Site files (local mode: the whole public site; GitHub mode: assets for previews, then the live copy as fallback)
app.use(express.static(ROOT, { extensions: ['html'], dotfiles: 'deny', maxAge: STORAGE === 'local' ? '1h' : 0 }));
if (gh) {
  app.get(/^\/assets\//, async (req, res) => {
    const r = await fetch(`https://raw.githubusercontent.com/${REPO}/${BRANCH}${req.path}`).catch(() => null);
    if (!r || !r.ok) return res.status(404).end();
    res.type(path.extname(req.path)).send(Buffer.from(await r.arrayBuffer()));
  });
  app.get('/', (req, res) => res.redirect('/admin/'));
}
app.use((req, res) => {
  const nf = path.join(ROOT, '404.html');
  if (fs.existsSync(nf)) return res.status(404).sendFile(nf);
  res.status(404).send('Not found');
});

// In local mode, make sure the pages exist on first start
if (STORAGE === 'local' && !fs.existsSync(path.join(ROOT, 'index.html'))) {
  writeSite(buildSite(loadContent(CONTENT_DIR), ROOT), ROOT);
}

app.listen(PORT, () => console.log(`NPPSD admin on http://localhost:${PORT}/admin/ (storage: ${STORAGE}${gh ? ', repo ' + REPO + '@' + BRANCH : ''})`));
