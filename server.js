const http = require('http');
const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const root = __dirname;
const dataDirectory = path.join(root, 'data');
const usersFile = path.join(dataDirectory, 'users.json');
const resultsFile = path.join(dataDirectory, 'results.json');
const secret = process.env.AUTH_SECRET || 'local-development-only-change-me';
const port = Number(process.env.PORT || 4173);
const types = { '.css': 'text/css; charset=utf-8', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.md': 'text/markdown; charset=utf-8' };

async function readJson(file, fallback) {
  try { return JSON.parse(await fsp.readFile(file, 'utf8')); } catch (error) { if (error.code === 'ENOENT') return fallback; throw error; }
}
async function writeJson(file, data) { await fsp.mkdir(dataDirectory, { recursive: true }); await fsp.writeFile(file, JSON.stringify(data, null, 2), 'utf8'); }
function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) { return { salt, hash: crypto.scryptSync(password, salt, 64).toString('hex') }; }
function passwordMatches(password, user) { return crypto.timingSafeEqual(Buffer.from(crypto.scryptSync(password, user.salt, 64).toString('hex'), 'hex'), Buffer.from(user.hash, 'hex')); }
function safeUser(user) { return { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt }; }
function issueToken(user) {
  const payload = Buffer.from(JSON.stringify({ id: user.id, exp: Date.now() + 604800000 })).toString('base64url');
  return `${payload}.${crypto.createHmac('sha256', secret).update(payload).digest('base64url')}`;
}
function tokenPayload(request) {
  const token = request.headers.authorization?.replace(/^Bearer\s+/i, '');
  if (!token || !token.includes('.')) return null;
  const [payload, signature] = token.split('.'); const expected = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  if (signature.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null;
  try { const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')); return decoded.exp > Date.now() ? decoded : null; } catch { return null; }
}
function send(response, status, data) { response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); response.end(JSON.stringify(data)); }
async function body(request) {
  const chunks = []; let length = 0;
  for await (const chunk of request) { length += chunk.length; if (length > 50_000) throw new Error('Request too large'); chunks.push(chunk); }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); } catch { throw new Error('Invalid request data'); }
}
async function currentUser(request) { const payload = tokenPayload(request); if (!payload) return null; return (await readJson(usersFile, [])).find((user) => user.id === payload.id) || null; }

async function api(request, response, url) {
  if (request.method === 'POST' && url.pathname === '/api/auth/register') {
    const input = await body(request); const name = String(input.name || '').trim().slice(0, 40); const email = String(input.email || '').trim().toLowerCase(); const password = String(input.password || '');
    if (name.length < 2 || !/^\S+@\S+\.\S+$/.test(email) || password.length < 8) return send(response, 400, { error: 'Enter a name, valid email, and password with at least 8 characters.' });
    const users = await readJson(usersFile, []); if (users.some((user) => user.email === email)) return send(response, 409, { error: 'An account with this email already exists.' });
    const user = { id: crypto.randomUUID(), name, email, ...hashPassword(password), createdAt: new Date().toISOString() }; users.push(user); await writeJson(usersFile, users);
    return send(response, 201, { user: safeUser(user), token: issueToken(user) });
  }
  if (request.method === 'POST' && url.pathname === '/api/auth/login') {
    const input = await body(request); const email = String(input.email || '').trim().toLowerCase(); const password = String(input.password || ''); const user = (await readJson(usersFile, [])).find((candidate) => candidate.email === email);
    if (!user || !passwordMatches(password, user)) return send(response, 401, { error: 'Incorrect email or password.' });
    return send(response, 200, { user: safeUser(user), token: issueToken(user) });
  }
  if (request.method === 'GET' && url.pathname === '/api/auth/me') { const user = await currentUser(request); return user ? send(response, 200, { user: safeUser(user) }) : send(response, 401, { error: 'Please sign in.' }); }
  if (request.method === 'POST' && url.pathname === '/api/results') {
    const user = await currentUser(request); if (!user) return send(response, 401, { error: 'Please sign in.' }); const input = await body(request);
    const result = { id: crypto.randomUUID(), userId: user.id, exam: String(input.exam || 'SSC CHSL').slice(0, 80), score: Number(input.score) || 0, correct: Number(input.correct) || 0, wrong: Number(input.wrong) || 0, attempted: Number(input.attempted) || 0, submittedAt: new Date().toISOString() };
    const results = await readJson(resultsFile, []); results.push(result); await writeJson(resultsFile, results); return send(response, 201, { result });
  }
  if (request.method === 'GET' && url.pathname === '/api/results') { const user = await currentUser(request); if (!user) return send(response, 401, { error: 'Please sign in.' }); const results = await readJson(resultsFile, []); return send(response, 200, { results: results.filter((result) => result.userId === user.id).slice(-20).reverse() }); }
  return send(response, 404, { error: 'Not found.' });
}
function serveFile(request, response, url) {
  const requestPath = url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname); const filePath = path.resolve(root, `.${requestPath}`);
  if (!filePath.startsWith(root) || filePath.startsWith(dataDirectory)) { response.writeHead(403); response.end('Forbidden'); return; }
  fs.readFile(filePath, (error, file) => { if (error) { response.writeHead(error.code === 'ENOENT' ? 404 : 500); response.end(error.code === 'ENOENT' ? 'Not found' : 'Server error'); return; } response.writeHead(200, { 'Content-Type': types[path.extname(filePath)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); response.end(file); });
}
async function seedDemoUser() { const users = await readJson(usersFile, []); if (users.some((user) => user.email === 'demo@prepsutra.app')) return; users.push({ id: crypto.randomUUID(), name: 'Demo Aspirant', email: 'demo@prepsutra.app', ...hashPassword('Password@123'), createdAt: new Date().toISOString() }); await writeJson(usersFile, users); }

seedDemoUser().then(() => http.createServer(async (request, response) => { const url = new URL(request.url, `http://${request.headers.host}`); try { if (url.pathname.startsWith('/api/')) return await api(request, response, url); serveFile(request, response, url); } catch (error) { console.error(error); send(response, 500, { error: 'Something went wrong. Please try again.' }); } }).listen(port, () => console.log(`PrepSutra is ready at http://localhost:${port}`))).catch((error) => { console.error(error); process.exit(1); });
