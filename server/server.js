#!/usr/bin/env node
/* مِنهاج — سيرفر Node: نفس طبقة الصلاحيات اللي في الواجهة، بس بتشتغل على السيرفر بجلسات. */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const STORE = process.env.MINHAJ_STORE || path.join(__dirname, 'store.json');
const SECRET = process.env.MINHAJ_SECRET || crypto.randomBytes(24).toString('hex');

require(path.join(ROOT, 'assets/js/data.js'));
require(path.join(ROOT, 'assets/js/api.js'));
const M = globalThis.M;

function loadSeed() {
  if (fs.existsSync(STORE)) {
    try { return JSON.parse(fs.readFileSync(STORE, 'utf8')); } catch (e) { /* fall through */ }
  }
  return M.buildSeed();
}

function save(db) {
  const tmp = STORE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db));
  fs.renameSync(tmp, STORE);
}

const api = M.createApi({ seed: loadSeed(), onChange: () => save(api.db()) });
save(api.db());

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json' };

function sign(v) { return crypto.createHmac('sha256', SECRET).update(v).digest('base64url'); }
function makeCookie(userId) { return 'sid=' + encodeURIComponent(userId + '.' + sign(userId)) + '; Path=/; HttpOnly; SameSite=Lax'; }
function readUser(req) {
  const raw = (req.headers.cookie || '').split(';').map((s) => s.trim()).find((s) => s.startsWith('sid='));
  if (!raw) return null;
  const val = decodeURIComponent(raw.slice(4));
  const i = val.lastIndexOf('.');
  if (i < 0) return null;
  const id = val.slice(0, i), sig = val.slice(i + 1);
  if (sign(id) !== sig) return null;
  return api.db().users.some((u) => u.id === id) ? id : null;
}

function body(req) {
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (c) => { data += c; if (data.length > 1e6) req.destroy(); });
    req.on('end', () => { try { resolve(data ? JSON.parse(data) : {}); } catch (e) { resolve({}); } });
  });
}

function serveStatic(req, res, urlPath) {
  const rel = urlPath === '/' ? '/index.html' : urlPath;
  const file = path.join(ROOT, decodeURIComponent(rel.split('?')[0]));
  if (!file.startsWith(ROOT)) { res.writeHead(403).end('forbidden'); return; }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('مش موجود'); return; }
    res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache' });
    res.end(buf);
  });
}

const server = http.createServer(async (req, res) => {
  const url = req.url || '/';
  const p = url.split('?')[0];

  if (p === '/api/session' && req.method === 'POST') {
    const b = await body(req);
    const u = api.db().users.find((x) => x.id === b.userId);
    if (!u) { res.writeHead(400, { 'content-type': 'application/json' }).end(JSON.stringify({ error: 'حساب مش موجود' })); return; }
    res.writeHead(200, { 'content-type': 'application/json', 'set-cookie': makeCookie(u.id) }).end(JSON.stringify({ ok: true, user: { id: u.id, name: u.name, role: u.role } }));
    return;
  }
  if (p === '/api/session' && req.method === 'DELETE') {
    res.writeHead(200, { 'content-type': 'application/json', 'set-cookie': 'sid=; Path=/; Max-Age=0' }).end(JSON.stringify({ ok: true }));
    return;
  }

  if (p.startsWith('/api/')) {
    const userId = readUser(req);
    const b = req.method === 'POST' || req.method === 'PATCH' ? await body(req) : {};
    const r = api.request(userId, req.method, url, b);
    res.writeHead(r.status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
    res.end(JSON.stringify(r));
    return;
  }

  if (req.method === 'GET') serveStatic(req, res, url);
  else res.writeHead(405).end();
});

const PORT = Number(process.env.PORT || 8080);
if (require.main === module) {
  server.listen(PORT, () => console.log('مِنهاج شغّال على http://localhost:' + PORT));
}
module.exports = { server, api };
