'use strict';
// Pehle Samjho server. Plain Node.js, no npm dependencies, so `docker compose up`
// has nothing to download or break. Starts with zero API keys.

const http = require('http');
const fs = require('fs');
const path = require('path');

const { QUESTIONS, BY_ID, publicQuestion } = require('./src/questions');
const { classifyBuiltIn, classifyCustom, respond } = require('./src/engine');
const { buildReport, pickLang, say, LANGS } = require('./src/messages');
const providers = require('./src/providers');

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const PUBLIC_DIR = path.join(__dirname, 'public');
const VERSION = require('./package.json').version;

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
};

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'microphone=(self)',
  'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; media-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'",
};

function send(res, status, body, type) {
  const data = typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body);
  res.writeHead(status, { 'Content-Type': type || 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...SECURITY_HEADERS });
  res.end(data);
}

function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    let tooBig = false;
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) {
        tooBig = true;
        chunks.length = 0;
        if (size > limit * 8) req.destroy(); // someone is flooding us; stop reading
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => {
      if (tooBig) reject(Object.assign(new Error('Request too large'), { status: 413 }));
      else resolve(Buffer.concat(chunks));
    });
    req.on('error', reject);
  });
}

async function readJson(req) {
  const buf = await readBody(req, 256 * 1024);
  if (!buf.length) return {};
  try {
    const data = JSON.parse(buf.toString('utf8'));
    return data && typeof data === 'object' ? data : {};
  } catch {
    throw Object.assign(new Error('Invalid JSON'), { status: 400 });
  }
}

// ---------- API ----------

async function handleCheck(req, res) {
  const body = await readJson(req);
  const lang = pickLang(body.lang);
  const name = typeof body.name === 'string' ? body.name : '';
  const attempt = Number(body.attempt) || 1;
  const utterance = typeof body.utterance === 'string' ? body.utterance.slice(0, 600) : '';
  const cfg = providers.config();

  if (body.questionId) {
    const q = BY_ID[String(body.questionId)];
    if (!q) return send(res, 404, { error: 'Unknown question' });
    let result = classifyBuiltIn(q, utterance);
    let source = 'built-in';
    // Rules decide whenever they are sure. Only an unusual "partial" answer goes
    // to the AI for a second opinion, and only if a key is set.
    if (result.verdict === 'partial' && cfg.llm) {
      const qLang = pickLang(body.questionLang);
      const ai = await providers.llmCheck({ questionText: q.text[qLang], utterance, lang, attempt, answer: q.answer });
      if (ai && ai.verdict !== 'partial' && ai.verdict !== 'unclear') {
        const out = respond({ verdict: ai.verdict, heard: ai.heard, trapMentioned: true }, { question: q, lang, name, attempt });
        if (!out.done && !out.giveUp) out.reply = ai.reply + (out.showPicture ? ' ' + say('picture', lang) : '');
        return send(res, 200, { ...out, source: 'ai' });
      }
    }
    const out = respond(result, { question: q, lang, name, attempt });
    return send(res, 200, { ...out, source });
  }

  const custom = typeof body.customQuestion === 'string' ? body.customQuestion.trim().slice(0, 600) : '';
  if (!custom) return send(res, 400, { error: 'Send questionId or customQuestion' });
  if (cfg.llm) {
    const ai = await providers.llmCheck({ questionText: custom, utterance, lang, attempt, answer: null });
    if (ai) {
      const out = respond({ verdict: ai.verdict, heard: ai.heard, trapMentioned: true }, { question: null, lang, name, attempt });
      if (!out.done && !out.giveUp && ai.verdict !== 'unclear') out.reply = ai.reply;
      return send(res, 200, { ...out, source: 'ai' });
    }
  }
  const result = classifyCustom(custom, utterance);
  const out = respond(result, { question: null, lang, name, attempt });
  return send(res, 200, { ...out, source: 'built-in-basic' });
}

async function handleStt(req, res, url) {
  if (providers.config().stt !== 'sarvam') {
    return send(res, 503, { error: 'key not set', detail: 'SARVAM_API_KEY is not set, so the browser does speech recognition.' });
  }
  const buf = await readBody(req, 4 * 1024 * 1024);
  if (buf.length < 500) return send(res, 400, { error: 'Audio too short' });
  const lang = pickLang(url.searchParams.get('lang'));
  try {
    const transcript = await providers.sarvamStt(buf, String(req.headers['content-type'] || 'audio/webm'), lang);
    return send(res, 200, { transcript });
  } catch (err) {
    console.warn('[voice] speech-to-text unavailable:', err.message);
    return send(res, 502, { error: 'voice service unavailable' });
  }
}

async function handleTts(req, res) {
  if (providers.config().tts !== 'sarvam') {
    return send(res, 503, { error: 'key not set', detail: 'SARVAM_API_KEY is not set, so the browser speaks instead.' });
  }
  const body = await readJson(req);
  const text = typeof body.text === 'string' ? body.text.trim() : '';
  if (!text) return send(res, 400, { error: 'No text' });
  try {
    return send(res, 200, await providers.sarvamTts(text, pickLang(body.lang)));
  } catch (err) {
    console.warn('[voice] text-to-speech unavailable:', err.message);
    return send(res, 502, { error: 'voice service unavailable' });
  }
}

async function route(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const p = url.pathname;

  if (p === '/api/health') return send(res, 200, { ok: true, version: VERSION });
  if (p === '/api/selftest' && req.method === 'GET') {
    const start = Date.now();
    let passed = 0;
    let total = 0;
    for (const q of QUESTIONS) {
      for (const l of LANGS) {
        total += 3;
        const wrong = classifyBuiltIn(q, q.samples[l].wrong).verdict;
        if (wrong === 'missed_trap' || wrong === 'wrong_target') passed += 1;
        if (classifyBuiltIn(q, q.samples[l].right).verdict === 'understood') passed += 1;
        if (classifyBuiltIn(q, q.text[l]).verdict === 'parrot') passed += 1;
      }
    }
    return send(res, 200, {
      ok: passed === total,
      questions: QUESTIONS.length,
      languages: LANGS,
      samples: `${passed}/${total}`,
      passed,
      total,
      durationMs: Date.now() - start,
    });
  }
  if (p === '/api/config' && req.method === 'GET') return send(res, 200, { ...providers.config(), version: VERSION });
  if (p === '/api/questions' && req.method === 'GET') return send(res, 200, { questions: QUESTIONS.map(publicQuestion) });
  if (p === '/api/check' && req.method === 'POST') return handleCheck(req, res);
  if (p === '/api/report' && req.method === 'POST') {
    const body = await readJson(req);
    return send(res, 200, buildReport({ name: body.name, lang: body.lang, results: body.results }));
  }
  if (p === '/api/stt' && req.method === 'POST') return handleStt(req, res, url);
  if (p === '/api/tts' && req.method === 'POST') return handleTts(req, res);
  if (p.startsWith('/api/')) return send(res, 404, { error: 'Not found' });

  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, { error: 'Method not allowed' });
  return serveStatic(p, res);
}

function serveStatic(p, res) {
  let rel;
  try { rel = decodeURIComponent(p); } catch { return send(res, 400, 'Bad path', 'text/plain'); }
  if (rel === '/' || rel === '') rel = '/index.html';
  const file = path.normalize(path.join(PUBLIC_DIR, rel));
  if (!file.startsWith(PUBLIC_DIR + path.sep)) return send(res, 403, 'Forbidden', 'text/plain');
  fs.readFile(file, (err, data) => {
    if (err) {
      // Unknown paths fall back to the app so a refresh never shows a blank page.
      if (!path.extname(rel)) return serveStatic('/index.html', res);
      return send(res, 404, 'Not found', 'text/plain');
    }
    res.writeHead(200, {
      'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
      ...SECURITY_HEADERS,
    });
    res.end(data);
  });
}

function createServer() {
  return http.createServer((req, res) => {
    route(req, res).catch((err) => {
      const status = err.status || 500;
      if (status >= 500) console.error('[error]', err.message);
      if (!res.headersSent) send(res, status, { error: status >= 500 ? 'Something went wrong' : err.message });
    });
  });
}

if (require.main === module) {
  const server = createServer();
  server.listen(PORT, HOST, () => {
    const c = providers.config();
    console.log(`Pehle Samjho v${VERSION} running on http://localhost:${PORT}`);
    console.log(`  voice in: ${c.stt} | voice out: ${c.tts} | checker: ${c.checker}${c.llm ? ' (' + c.llm + ')' : ''}`);
    if (c.stt === 'browser') console.log('  No keys set: using the browser for voice. Open it in Chrome or Edge.');
  });
  const stop = () => server.close(() => process.exit(0));
  process.on('SIGTERM', stop);
  process.on('SIGINT', stop);
}

module.exports = { createServer };
