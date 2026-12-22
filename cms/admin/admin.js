/* NPPSD website editor (no build step, plain JavaScript). */
(function () {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const h = (tag, attrs = {}, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'html') el.innerHTML = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat()) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(c));
    return el;
  };
  const S = window.SCHEMA, ICONS = window.ICONS || {};
  const st = { content: null, orig: {}, hashes: {}, cur: null, me: null };
  const DRAFT = 'nppsd-admin-draft';

  // ------------------------------------------------------------------ helpers
  async function call(method, url, body) {
    const r = await fetch('/admin/api' + url, {
      method, credentials: 'same-origin',
      headers: body && !(body instanceof FormData) ? { 'Content-Type': 'application/json' } : {},
      body: body ? (body instanceof FormData ? body : JSON.stringify(body)) : undefined,
    });
    const data = await r.json().catch(() => ({}));
    if (r.status === 401 && url !== '/login') { showLogin(); throw new Error(data.error || 'Please sign in.'); }
    if (!r.ok) throw new Error(data.error || `Error ${r.status}`);
    return data;
  }
  function toast(msg, kind = '', ms = 4500) {
    const t = h('div', { class: 'toast' + (kind ? ' toast--' + kind : '') }, msg);
    $('#toasts').append(t); setTimeout(() => t.remove(), ms);
  }
  const clone = o => JSON.parse(JSON.stringify(o));
  const dirtyFiles = () => S.order.filter(n => JSON.stringify(st.content[n]) !== st.orig[n]);
  let draftTimer;
  function changed() {
    const d = dirtyFiles();
    $('#state').innerHTML = d.length ? `<b>${d.length === 1 ? '1 section has' : d.length + ' sections have'} unpublished changes</b>` : '<span class="ok">✓ Everything is published</span>';
    $('#publishBtn').disabled = !d.length;
    document.querySelectorAll('.side a').forEach(a => a.classList.toggle('dirty', d.includes(a.dataset.f)));
    clearTimeout(draftTimer);
    draftTimer = setTimeout(() => {
      if (d.length) localStorage.setItem(DRAFT, JSON.stringify({ at: Date.now(), hashes: st.hashes, files: Object.fromEntries(d.map(n => [n, st.content[n]])) }));
      else localStorage.removeItem(DRAFT);
    }, 400);
  }
  window.addEventListener('beforeunload', e => { if (st.content && dirtyFiles().length) { e.preventDefault(); e.returnValue = ''; } });

  function blankFor(fields) {
    const o = {};
    for (const f of fields) {
      if (f.type === 'group') o[f.key] = blankFor(f.fields);
      else if (f.type === 'list' || f.type === 'strings' || f.type === 'paragraphs') o[f.key] = [];
      else if (f.type === 'checkbox') o[f.key] = true;
      else if (f.type === 'pin') { o.lon = 0; o.lat = 20; }
      else if (f.type === 'select') { const opts = optionsOf(f, null); o[f.key] = opts.length ? opts[0][0] : ''; }
      else if (f.type === 'number') o[f.key] = f.min || 0;
      else o[f.key] = '';
    }
    return o;
  }
  function optionsOf(f) {
    if (f.options) return f.options;
    if (f.optionsFrom) return (st.content[st.cur][f.optionsFrom] || []).map(x => [x.key, x.label]);
    return [];
  }

  // ------------------------------------------------------------------ fields
  function field(f, obj, file) {
    const id = 'f' + Math.random().toString(36).slice(2, 9);
    const set = v => { obj[f.key] = v; changed(); };
    const wrap = (...kids) => h('div', { class: 'fld' }, h('label', { for: id }, f.label), ...kids, f.help ? h('div', { class: 'hint' }, f.help) : null);
    const v = obj[f.key];
    switch (f.type) {
      case 'group': return group(f, obj[f.key] || (obj[f.key] = {}), file);
      case 'list': return list(f, obj[f.key] || (obj[f.key] = []), file);
      case 'textarea': case 'text': case 'url': {
        const el = f.type === 'textarea'
          ? h('textarea', { id, rows: 3 }, v || '')
          : h('input', { id, type: 'text', value: v == null ? '' : v, placeholder: f.type === 'url' ? '/page/ or https://…' : null });
        const cnt = f.max ? h('div', { class: 'count' }) : null;
        const upd = () => { if (cnt) { cnt.textContent = `${el.value.length} / ${f.max}`; cnt.classList.toggle('over', el.value.length > f.max); } };
        el.addEventListener('input', () => { set(el.value); upd(); if (el.tagName === 'TEXTAREA') autosize(el); });
        upd(); if (el.tagName === 'TEXTAREA') requestAnimationFrame(() => autosize(el));
        return wrap(el, cnt);
      }
      case 'number': { const el = h('input', { id, type: 'number', value: v, min: f.min, max: f.max }); el.addEventListener('input', () => set(Number(el.value))); return wrap(el); }
      case 'date': { const el = h('input', { id, type: 'date', value: v || '' }); el.addEventListener('input', () => set(el.value)); return wrap(el); }
      case 'checkbox': {
        const el = h('input', { id, type: 'checkbox' }); el.checked = v !== false;
        el.addEventListener('change', () => set(el.checked));
        return h('div', { class: 'fld fld--check' }, el, h('label', { for: id }, f.label), f.help ? h('div', { class: 'hint' }, f.help) : null);
      }
      case 'select': {
        const opts = optionsOf(f);
        const el = h('select', { id }, opts.map(([k, l]) => h('option', { value: k }, l)));
        if (!opts.some(o => o[0] === v) && v) el.append(h('option', { value: v }, v));
        el.value = v == null ? '' : v; el.addEventListener('change', () => set(el.value));
        return wrap(el);
      }
      case 'strings': case 'paragraphs': {
        const sep = f.type === 'strings' ? '\n' : '\n\n';
        const el = h('textarea', { id, rows: f.type === 'strings' ? 4 : 6 }, (v || []).join(sep));
        el.addEventListener('input', () => {
          const parts = f.type === 'strings' ? el.value.split('\n') : el.value.split(/\n\s*\n/);
          set(parts.map(s => s.trim()).filter(Boolean)); autosize(el);
        });
        requestAnimationFrame(() => autosize(el));
        return wrap(el, h('div', { class: 'hint' }, f.type === 'strings' ? 'One per line.' : 'Leave an empty line between paragraphs.'));
      }
      case 'icon': {
        const box = h('div', { class: 'icons', role: 'group', 'aria-label': f.label });
        for (const k of f.icons) {
          const b = h('button', { type: 'button', title: k, 'aria-pressed': String(v === k), html: ICONS[k] || k });
          b.addEventListener('click', () => { set(k); box.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); });
          box.append(b);
        }
        return h('div', { class: 'fld' }, h('label', {}, f.label), box);
      }
      case 'pin': {
        const txt = h('span');
        const show = () => { txt.textContent = obj.lon == null ? 'Not placed yet' : `Longitude ${Number(obj.lon).toFixed(2)}, latitude ${Number(obj.lat).toFixed(2)}`; };
        show();
        const b = h('button', { type: 'button', class: 'btn btn--sm' }, 'Pick on the map');
        b.addEventListener('click', () => pickOnMap(obj, () => { show(); changed(); }));
        return h('div', { class: 'fld' }, h('label', {}, f.label), h('div', { class: 'pin' }, b, txt));
      }
      case 'image': case 'video': case 'file': case 'flag': return media(f, obj, id);
    }
    return wrap(h('em', {}, 'Unknown field type ' + f.type));
  }

  function autosize(el) { el.style.height = 'auto'; el.style.height = Math.min(el.scrollHeight + 2, 420) + 'px'; }

  function media(f, obj, id) {
    const kind = f.type;
    const pv = h('div', { class: 'media__pv' + (kind === 'flag' ? ' flag' : '') });
    const p = h('div', { class: 'media__path' });
    const show = () => {
      const v = obj[f.key];
      pv.innerHTML = '';
      if (!v) pv.textContent = kind === 'file' ? 'No file' : 'None';
      else if (kind === 'video') pv.append(h('video', { src: v, muted: true, preload: 'metadata' }));
      else if (kind === 'file') pv.textContent = v.split('.').pop().toUpperCase();
      else pv.append(h('img', { src: v, alt: '' }));
      p.textContent = v || '';
    };
    const input = h('input', { type: 'file', id, hidden: true, accept: kind === 'video' ? 'video/mp4,video/webm' : kind === 'file' ? '.pdf,.zip,.xlsx,.xls,.docx,.doc,.csv,.pptx' : 'image/*' });
    input.addEventListener('change', async () => {
      const file = input.files[0]; if (!file) return;
      const fd = new FormData(); fd.append('kind', kind); fd.append('file', file);
      up.disabled = true; up.textContent = 'Uploading…';
      try {
        const r = await call('POST', '/upload', fd);
        obj[f.key] = r.path; show(); changed();
        toast('Uploaded. Publish to put it on the website.', 'ok');
      } catch (e) { toast(e.message, 'bad', 8000); }
      up.disabled = false; up.textContent = 'Upload new'; input.value = '';
    });
    const up = h('button', { type: 'button', class: 'btn btn--sm' }, 'Upload new');
    up.addEventListener('click', () => input.click());
    const lib = h('button', { type: 'button', class: 'btn btn--sm' }, 'Choose existing');
    lib.addEventListener('click', () => library(kind === 'flag' ? 'image' : kind, path => { obj[f.key] = path; show(); changed(); }, kind === 'flag' ? '/flags/' : ''));
    const rm = f.optional ? h('button', { type: 'button', class: 'btn btn--sm btn--bad' }, 'Remove') : null;
    if (rm) rm.addEventListener('click', () => { obj[f.key] = ''; show(); changed(); });
    show();
    return h('div', { class: 'fld' }, h('label', { for: id }, f.label),
      h('div', { class: 'media' }, pv, h('div', { class: 'media__side' }, h('div', { class: 'media__btns' }, up, lib, rm), p, input)),
      f.help ? h('div', { class: 'hint' }, f.help) : null);
  }

  function group(f, obj, file) {
    const d = h('details', { class: 'grp' + (f.inline ? ' grp--inline' : ''), open: !f.collapsed });
    d.append(h('summary', {}, f.label));
    const inner = h('div', { class: 'grp__in' });
    if (f.help) inner.append(h('p', { class: 'ghelp' }, f.help));
    for (const sub of f.fields) inner.append(field(sub, obj, file));
    d.append(inner);
    return d;
  }

  function list(f, arr, file) {
    const box = h('div', { class: 'list' + (f.grid ? ' list--grid' : '') });
    const thumbKey = (f.fields.find(x => x.type === 'image' || x.type === 'flag') || {}).key;
    const render = () => {
      box.innerHTML = '';
      arr.forEach((it, i) => {
        const title = (f.summary && it[f.summary]) || `${f.itemLabel || 'Item'} ${i + 1}`;
        const ops = h('span', { class: 'item__ops' });
        const op = (label, txt, fn, hide) => { if (hide) return; const b = h('button', { type: 'button', title: label, 'aria-label': label }, txt); b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); fn(); }); ops.append(b); };
        op('Move up', '↑', () => { [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]; render(); changed(); }, i === 0);
        op('Move down', '↓', () => { [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]]; render(); changed(); }, i === arr.length - 1);
        op('Copy', '⧉', () => { arr.splice(i + 1, 0, clone(it)); render(); changed(); }, f.fixed || (f.max && arr.length >= f.max));
        op('Delete', '🗑', () => { if (confirm(`Delete "${title}"?`)) { arr.splice(i, 1); render(); changed(); } }, f.fixed);
        const sum = h('summary', {}, h('span', { class: 'item__n' }, String(i + 1)),
          thumbKey && it[thumbKey] ? h('img', { class: 'item__thumb', src: it[thumbKey], alt: '' }) : null,
          h('span', { class: 'item__t' }, title), ops);
        const det = h('details', { class: 'item' }, sum);
        det.addEventListener('toggle', () => {
          if (det.open && !det.dataset.built) {
            det.dataset.built = '1';
            const inner = h('div', { class: 'item__in' });
            for (const sub of f.fields) inner.append(field(sub, it, file));
            inner.addEventListener('input', () => { const t = (f.summary && it[f.summary]) || `${f.itemLabel || 'Item'} ${i + 1}`; sum.querySelector('.item__t').textContent = t; });
            det.append(inner);
          }
        });
        box.append(det);
      });
      if (!f.fixed && !(f.max && arr.length >= f.max)) {
        const add = h('button', { type: 'button', class: 'btn btn--sm list__add' }, `+ Add ${String(f.itemLabel || 'item').toLowerCase()}`);
        add.addEventListener('click', () => {
          const it = blankFor(f.fields);
          if (f.addFirst) arr.unshift(it); else arr.push(it);
          render(); changed();
          const dets = box.querySelectorAll('details.item');
          const d = dets[f.addFirst ? 0 : dets.length - 1]; d.open = true; d.scrollIntoView({ block: 'center', behavior: 'smooth' });
        });
        box.append(add);
      }
    };
    render();
    return h('div', { class: 'fld' }, h('label', {}, f.label), f.help ? h('div', { class: 'hint' }, f.help) : null, box);
  }

  // ------------------------------------------------------------------ modals
  function modal(title, body) {
    $('#modalTitle').textContent = title;
    const b = $('#modalBody'); b.innerHTML = ''; b.append(body);
    $('#modal').hidden = false;
    $('#modalClose').focus();
  }
  const closeModal = () => { $('#modal').hidden = true; };
  $('#modalClose').addEventListener('click', closeModal);
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

  async function library(kind, pick, filter = '') {
    const grid = h('div', { class: 'lib' }, 'Loading…');
    const q = h('input', { type: 'search', placeholder: 'Search by file name', value: filter.replace(/\//g, '') });
    modal(kind === 'video' ? 'Choose a video' : kind === 'file' ? 'Choose a file' : 'Choose a picture', h('div', {}, h('div', { class: 'lib__bar' }, q), grid));
    let items = [];
    try { items = (await call('GET', '/media?kind=' + kind)).items; } catch (e) { grid.textContent = e.message; return; }
    const draw = () => {
      grid.innerHTML = '';
      const s = q.value.trim().toLowerCase();
      for (const it of items.filter(x => !s || x.path.toLowerCase().includes(s)).slice(0, 300)) {
        const b = h('button', { type: 'button' },
          kind === 'image' ? h('img', { src: it.path, alt: '', loading: 'lazy' }) : kind === 'video' ? h('video', { src: it.path, muted: true, preload: 'metadata', style: 'width:100%;height:100px;object-fit:cover' }) : null,
          h('span', {}, it.path.replace('/assets/', '') + ` · ${it.size < 1048576 ? Math.max(1, Math.round(it.size / 1024)) + ' KB' : (it.size / 1048576).toFixed(1) + ' MB'}`));
        b.addEventListener('click', () => { pick(it.path); closeModal(); });
        grid.append(b);
      }
      if (!grid.children.length) grid.textContent = 'Nothing found.';
    };
    q.addEventListener('input', draw); draw();
  }

  // Same projection as the website maps (src/map.js)
  const deg = r => r * 180 / Math.PI, rad = d => d * Math.PI / 180;
  const my = lat => deg(1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * rad(lat))));
  const myInv = Y => deg((Math.atan(Math.exp(rad(Y) / 1.25)) - Math.PI / 4) / 0.4);
  const TOP = my(84), BOT = my(-58);
  function pickOnMap(obj, done) {
    const dot = h('i');
    const img = h('img', { src: '/assets/map/world-dots.svg', alt: 'World map' });
    const box = h('div', { class: 'mapp' }, img, dot);
    const info = h('span');
    let lon = Number(obj.lon) || 0, lat = Number(obj.lat) || 0;
    const place = () => {
      dot.style.left = ((lon + 180) / 360 * 100) + '%';
      dot.style.top = ((TOP - my(lat)) / (TOP - BOT) * 100) + '%';
      info.textContent = `Longitude ${lon.toFixed(2)}, latitude ${lat.toFixed(2)}`;
    };
    box.addEventListener('click', e => {
      const r = box.getBoundingClientRect();
      lon = (e.clientX - r.left) / r.width * 360 - 180;
      lat = myInv(TOP - (e.clientY - r.top) / r.height * (TOP - BOT));
      lon = Math.round(lon * 100) / 100; lat = Math.round(lat * 100) / 100; place();
    });
    const ok = h('button', { type: 'button', class: 'btn btn--pri' }, 'Use this place');
    ok.addEventListener('click', () => { obj.lon = lon; obj.lat = lat; closeModal(); done(); });
    place();
    modal('Click where the pin should go', h('div', {}, box, h('div', { class: 'mapp__info' }, info, ok)));
  }

  // ------------------------------------------------------------------ pages
  function side() {
    const nav = $('#side'); nav.innerHTML = '';
    nav.append(h('h3', {}, 'Pages'));
    for (const n of S.order) {
      if (n === 'clients') nav.append(h('h3', {}, 'Everywhere'));
      const a = h('a', { href: '#' + n, 'data-f': n }, S.files[n].title, h('i', { title: 'Unpublished changes' }));
      if (n === st.cur) a.setAttribute('aria-current', 'page');
      nav.append(a);
    }
    nav.append(h('p', { class: 'help' }, 'Change anything, press "Preview page" to check it, then "Publish changes". The live website updates about a minute later.'));
  }

  function show(n) {
    if (!S.files[n]) n = S.order[0];
    st.cur = n; side();
    const F = S.files[n], main = $('#main');
    main.innerHTML = '';
    main.append(h('h1', {}, F.title), h('p', { class: 'lead' }, 'Page on the website: ', h('a', { href: st.siteUrl + F.page, target: '_blank', rel: 'noopener' }, F.page)));
    const obj = st.content[n];
    for (const f of F.fields) {
      const el = field(f, obj, n);
      main.append(el.classList.contains('grp') ? el : h('div', { class: 'grp' }, h('div', { class: 'grp__in', style: 'padding-top:16px' }, el)));
    }
    main.focus();
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', () => show(location.hash.slice(1)));

  function preview() {
    const F = S.files[st.cur];
    const form = h('form', { method: 'POST', action: '/admin/api/preview', target: '_blank', hidden: true },
      h('input', { type: 'hidden', name: 'payload', value: JSON.stringify({ content: st.content, page: F.page }) }));
    document.body.append(form); form.submit(); form.remove();
  }

  async function publish() {
    const d = dirtyFiles(); if (!d.length) return;
    const note = prompt('What did you change? (a few words, for the history log)', d.map(n => S.files[n].title).join(', '));
    if (note === null) return;
    const b = $('#publishBtn'); b.disabled = true; b.textContent = 'Publishing…';
    try {
      const r = await call('POST', '/publish', { content: st.content, baseHashes: st.hashes, note });
      for (const n of S.order) st.orig[n] = JSON.stringify(st.content[n]);
      if (r.hashes) st.hashes = r.hashes;
      localStorage.removeItem(DRAFT);
      toast(r.storage === 'github' ? 'Published. The live website shows it in about 1 minute.' : 'Published.', 'ok', 8000);
    } catch (e) { toast(e.message, 'bad', 12000); }
    b.textContent = 'Publish changes'; changed();
  }

  async function load() {
    const r = await call('GET', '/content');
    st.content = r.content; st.hashes = r.hashes;
    for (const n of S.order) st.orig[n] = JSON.stringify(r.content[n]);
    st.siteUrl = r.content.site.siteUrl;
    $('#liveLink').href = st.siteUrl;
    $('#login').hidden = true; $('#app').hidden = false;
    show(location.hash.slice(1) || 'home');
    changed();
    const draft = JSON.parse(localStorage.getItem(DRAFT) || 'null');
    if (draft && draft.files && Object.keys(draft.files).length) {
      const same = Object.keys(draft.files).every(n => draft.hashes && draft.hashes[n] === st.hashes[n]);
      const box = h('div', { class: 'restore' }, h('p', {}, same
        ? `You have unpublished changes from ${new Date(draft.at).toLocaleString()} (${Object.keys(draft.files).map(n => S.files[n] ? S.files[n].title : n).join(', ')}).`
        : 'You have older unpublished changes, but the website was changed since then. Restoring them would undo those newer changes.'));
      const yes = h('button', { type: 'button', class: 'btn btn--sm btn--pri' }, 'Restore my changes');
      const no = h('button', { type: 'button', class: 'btn btn--sm' }, 'Discard them');
      yes.addEventListener('click', () => { Object.assign(st.content, draft.files); box.remove(); show(st.cur); changed(); });
      no.addEventListener('click', () => { localStorage.removeItem(DRAFT); box.remove(); });
      box.append(yes, no);
      $('#main').prepend(box);
    }
  }

  function showLogin() { $('#app').hidden = true; $('#login').hidden = false; setTimeout(() => $('#pw').focus(), 50); }
  $('#loginForm').addEventListener('submit', async e => {
    e.preventDefault(); $('#loginErr').textContent = '';
    try { await call('POST', '/login', { password: $('#pw').value }); $('#pw').value = ''; await load(); } catch (err) { $('#loginErr').textContent = err.message; }
  });
  $('#logoutBtn').addEventListener('click', async () => {
    if (dirtyFiles().length && !confirm('You have unpublished changes. They stay saved in this browser. Sign out?')) return;
    await call('POST', '/logout').catch(() => {}); showLogin();
  });
  $('#previewBtn').addEventListener('click', preview);
  $('#publishBtn').addEventListener('click', publish);

  call('GET', '/me').then(load).catch(() => showLogin());
})();
