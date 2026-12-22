'use strict';
// Minimal GitHub REST client: read files and write many files in one commit.
const crypto = require('crypto');

class GitHub {
  constructor({ token, repo, branch = 'main', apiUrl = 'https://api.github.com' }) {
    if (!token || !repo) throw new Error('GITHUB_TOKEN and GITHUB_REPO are required for GitHub storage');
    this.token = token; this.repo = repo; this.branch = branch; this.base = apiUrl.replace(/\/$/, '');
  }

  async api(method, url, body) {
    const res = await fetch(`${this.base}/repos/${this.repo}${url}`, {
      method,
      headers: {
        Authorization: `Bearer ${this.token}`, Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'nppsd-admin',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    const data = text ? JSON.parse(text) : null;
    if (!res.ok) {
      const err = new Error(`GitHub ${method} ${url}: ${res.status} ${data && data.message ? data.message : ''}`);
      err.status = res.status; throw err;
    }
    return data;
  }

  /** Read one text file from the branch. */
  async readText(path) {
    const d = await this.api('GET', `/contents/${encodeURI(path)}?ref=${encodeURIComponent(this.branch)}`);
    if (d.content != null && d.encoding === 'base64') return Buffer.from(d.content, 'base64').toString('utf8');
    const blob = await this.api('GET', `/git/blobs/${d.sha}`);
    return Buffer.from(blob.content, 'base64').toString('utf8');
  }

  async head() {
    const ref = await this.api('GET', `/git/ref/heads/${encodeURIComponent(this.branch)}`);
    const commit = await this.api('GET', `/git/commits/${ref.object.sha}`);
    return { sha: ref.object.sha, tree: commit.tree.sha, date: commit.committer && commit.committer.date, message: commit.message };
  }

  async tree(treeSha) {
    const t = await this.api('GET', `/git/trees/${treeSha}?recursive=1`);
    const map = new Map();
    for (const e of t.tree) if (e.type === 'blob') map.set(e.path, e.sha);
    return map;
  }

  static blobSha(buf) {
    return crypto.createHash('sha1').update(`blob ${buf.length}\0`).update(buf).digest('hex');
  }

  /**
   * Commit files in one go. files: { "path": Buffer|string|null }  (null deletes the file).
   * Only files that really changed are sent. Returns { sha, changed: [paths] } or { changed: [] } when nothing changed.
   */
  async commit(files, message, author) {
    for (let attempt = 0; attempt < 3; attempt++) {
      const h = await this.head();
      const existing = await this.tree(h.tree);
      const entries = [], changed = [];
      for (const [p, val] of Object.entries(files)) {
        if (val === null) {
          if (existing.has(p)) { entries.push({ path: p, mode: '100644', type: 'blob', sha: null }); changed.push(p); }
          continue;
        }
        const buf = Buffer.isBuffer(val) ? val : Buffer.from(String(val), 'utf8');
        if (existing.get(p) === GitHub.blobSha(buf)) continue;
        const blob = await this.api('POST', '/git/blobs', { content: buf.toString('base64'), encoding: 'base64' });
        entries.push({ path: p, mode: '100644', type: 'blob', sha: blob.sha }); changed.push(p);
      }
      if (!entries.length) return { changed: [] };
      const tree = await this.api('POST', '/git/trees', { base_tree: h.tree, tree: entries });
      const body = { message, tree: tree.sha, parents: [h.sha] };
      if (author && author.name && author.email) body.author = author;
      const c = await this.api('POST', '/git/commits', body);
      try {
        await this.api('PATCH', `/git/refs/heads/${encodeURIComponent(this.branch)}`, { sha: c.sha, force: false });
        return { sha: c.sha, changed };
      } catch (e) {
        if (e.status === 422 || e.status === 409) continue; // someone else committed first: try again on top of it
        throw e;
      }
    }
    throw new Error('Could not publish: the website was changed by someone else at the same moment. Please try again.');
  }
}

module.exports = { GitHub };
