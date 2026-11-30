'use strict';
process.env.NODE_ENV = 'test';
for (const k of ['SARVAM_API_KEY', 'ANTHROPIC_API_KEY', 'OPENAI_API_KEY', 'GEMINI_API_KEY', 'LLM_PROVIDER']) delete process.env[k];

const test = require('node:test');
const assert = require('node:assert/strict');
const { createServer } = require('../server');

let server;
let base;

test.before(async () => {
  server = createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = 'http://127.0.0.1:' + server.address().port;
});
test.after(() => new Promise((resolve) => server.close(resolve)));

const post = (path, body, headers) => fetch(base + path, {
  method: 'POST', headers: { 'Content-Type': 'application/json', ...headers },
  body: typeof body === 'string' ? body : JSON.stringify(body),
});

test('home page and assets load with no keys set', async () => {
  const res = await fetch(base + '/');
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.match(html, /Pehle Samjho/);
  assert.match(html, /own words/);
  assert.match(res.headers.get('content-security-policy'), /default-src 'self'/);
  for (const asset of ['/app.js', '/i18n.js', '/styles.css', '/icon.svg', '/og.png', '/manifest.webmanifest']) {
    const r = await fetch(base + asset);
    assert.equal(r.status, 200, asset);
  }
});

test('config reports keyless mode', async () => {
  const cfg = await (await fetch(base + '/api/config')).json();
  assert.equal(cfg.stt, 'browser');
  assert.equal(cfg.tts, 'browser');
  assert.equal(cfg.checker, 'built-in');
  assert.equal(cfg.llm, null);
});

test('selftest endpoint verifies all 108 built-in samples', async () => {
  const s = await (await fetch(base + '/api/selftest')).json();
  assert.equal(s.ok, true);
  assert.equal(s.passed, 108);
  assert.equal(s.total, 108);
});

test('questions endpoint hides answers', async () => {
  const data = await (await fetch(base + '/api/questions')).json();
  assert.equal(data.questions.length, 12);
  assert.ok(!JSON.stringify(data).includes('"answer"'));
});

test('check: full loop for a built-in question', async () => {
  let r = await (await post('/api/check', { questionId: 'q1', utterance: 'रिया के 5 और अमन के 3, टोटल कितने', lang: 'hi', attempt: 1, name: 'Kabir' })).json();
  assert.equal(r.verdict, 'missed_trap');
  assert.equal(r.heard, 'टोटल');
  assert.equal(r.done, false);
  r = await (await post('/api/check', { questionId: 'q1', utterance: 'अमन के पास रिया से 3 कम हैं, अमन के पास कितने', lang: 'hi', attempt: 2, name: 'Kabir' })).json();
  assert.equal(r.verdict, 'understood');
  assert.equal(r.done, true);
  assert.match(r.reply, /Kabir/);
});

test('check: homework question without AI key uses the basic checker', async () => {
  const r = await (await post('/api/check', {
    customQuestion: 'Priya has 12 stickers. Rohan has 5 fewer stickers than Priya. How many stickers does Rohan have?',
    utterance: 'total stickers of both', lang: 'en', attempt: 1,
  })).json();
  assert.equal(r.verdict, 'missed_trap');
  assert.equal(r.source, 'built-in-basic');
});

test('check: bad input is rejected cleanly', async () => {
  assert.equal((await post('/api/check', '{not json')).status, 400);
  assert.equal((await post('/api/check', { utterance: 'hi' })).status, 400);
  assert.equal((await post('/api/check', { questionId: 'nope', utterance: 'x' })).status, 404);
  const weird = await post('/api/check', { questionId: 'q1', utterance: 12345, lang: '<script>', attempt: 'x' });
  assert.equal(weird.status, 200);
  const big = await post('/api/check', JSON.stringify({ questionId: 'q1', utterance: 'a'.repeat(400 * 1024) }));
  assert.equal(big.status, 413);
});

test('report endpoint', async () => {
  const r = await (await post('/api/report', { name: 'Kabir', lang: 'kn', results: [{ id: 'q1', trap: 'fewer', understood: true, attempts: 1, firstTry: true }] })).json();
  assert.equal(r.total, 1);
  assert.ok(r.shareText.includes('Kabir'));
});

test('voice endpoints say "key not set" instead of failing', async () => {
  const stt = await fetch(base + '/api/stt?lang=hi', { method: 'POST', body: Buffer.alloc(2000) });
  assert.equal(stt.status, 503);
  assert.equal((await stt.json()).error, 'key not set');
  const tts = await post('/api/tts', { text: 'hello', lang: 'en' });
  assert.equal(tts.status, 503);
});

test('static files cannot escape the public folder', async () => {
  const r1 = await fetch(base + '/..%2fserver.js');
  assert.notEqual(r1.status, 200);
  const r2 = await fetch(base + '/%2e%2e/package.json');
  assert.notEqual(r2.status, 200);
  const r3 = await fetch(base + '/some/deep/link');
  assert.equal(r3.status, 200);
  assert.match(await r3.text(), /Pehle Samjho/);
  assert.equal((await fetch(base + '/api/nope')).status, 404);
});
