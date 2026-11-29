'use strict';
// Optional outside services. The app works fully without any of them:
//   - Sarvam AI (speech-to-text and text-to-speech for Indian languages)
//   - An LLM (Anthropic, OpenAI or Gemini) as a second opinion for unusual answers
//     and as the main checker for homework questions.
// If a key is missing, or a service fails or is slow, the app falls back to the
// browser's own voice features and the built-in checker.

const { numbersIn } = require('./text');
const { VERDICTS } = require('./engine');

const LANG_CODES = { en: 'en-IN', hi: 'hi-IN', kn: 'kn-IN' };
const LANG_NAMES = { en: 'simple Indian English', hi: 'simple Hindi (Devanagari script)', kn: 'simple Kannada (Kannada script)' };

function env(name) {
  const v = process.env[name];
  const s = v ? String(v).trim() : '';
  // Treat untouched placeholders from .env.example as "not set".
  return s && !/^your-/i.test(s) ? s : '';
}

function llmProvider() {
  const forced = env('LLM_PROVIDER').toLowerCase();
  const has = { anthropic: !!env('ANTHROPIC_API_KEY'), openai: !!env('OPENAI_API_KEY'), gemini: !!env('GEMINI_API_KEY') };
  if (forced && has[forced]) return forced;
  return ['anthropic', 'openai', 'gemini'].find((p) => has[p]) || '';
}

function config() {
  const sarvam = !!env('SARVAM_API_KEY');
  const llm = llmProvider();
  return {
    stt: sarvam ? 'sarvam' : 'browser',
    tts: sarvam ? 'sarvam' : 'browser',
    checker: llm ? 'built-in+ai' : 'built-in',
    llm: llm || null,
  };
}

async function fetchWithTimeout(url, options, ms) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { ...options, signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

// ---------- Sarvam ----------

async function sarvamStt(buffer, mime, lang) {
  const key = env('SARVAM_API_KEY');
  if (!key) { const e = new Error('SARVAM_API_KEY not set'); e.status = 503; throw e; }
  const ext = /ogg/.test(mime) ? 'ogg' : /mp4|m4a|aac/.test(mime) ? 'm4a' : /wav/.test(mime) ? 'wav' : 'webm';
  const attempt = async (withMode) => {
    const fd = new FormData();
    fd.append('file', new Blob([buffer], { type: mime || 'audio/webm' }), 'speech.' + ext);
    fd.append('model', env('SARVAM_STT_MODEL') || 'saaras:v4');
    if (withMode) fd.append('mode', env('SARVAM_STT_MODE') || 'codemix');
    fd.append('language_code', LANG_CODES[lang] || 'unknown');
    return fetchWithTimeout('https://api.sarvam.ai/speech-to-text', {
      method: 'POST', headers: { 'api-subscription-key': key }, body: fd,
    }, 20000);
  };
  let res = await attempt(true);
  if (res.status === 400 || res.status === 422) res = await attempt(false);
  if (!res.ok) { const e = new Error('Sarvam STT failed: ' + res.status); e.status = 502; throw e; }
  const data = await res.json();
  return String(data.transcript || '');
}

async function sarvamTts(text, lang) {
  const key = env('SARVAM_API_KEY');
  if (!key) { const e = new Error('SARVAM_API_KEY not set'); e.status = 503; throw e; }
  const base = { text: String(text).slice(0, 1500), model: env('SARVAM_TTS_MODEL') || 'bulbul:v3', pace: 0.9 };
  if (env('SARVAM_TTS_SPEAKER')) base.speaker = env('SARVAM_TTS_SPEAKER');
  const send = (body) => fetchWithTimeout('https://api.sarvam.ai/text-to-speech', {
    method: 'POST',
    headers: { 'api-subscription-key': key, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }, 20000);
  let res = await send({ ...base, language_code: LANG_CODES[lang] || 'en-IN' });
  if (res.status === 400 || res.status === 422) res = await send({ ...base, target_language_code: LANG_CODES[lang] || 'en-IN' });
  if (!res.ok) { const e = new Error('Sarvam TTS failed: ' + res.status); e.status = 502; throw e; }
  const data = await res.json();
  const audio = Array.isArray(data.audios) ? data.audios[0] : '';
  if (!audio) { const e = new Error('Sarvam TTS returned no audio'); e.status = 502; throw e; }
  return { audio, mime: 'audio/wav' };
}

// ---------- LLM ----------

async function callLlm(system, user) {
  const provider = llmProvider();
  if (!provider) return null;
  if (provider === 'anthropic') {
    const res = await fetchWithTimeout('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': env('ANTHROPIC_API_KEY'), 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({
        model: env('ANTHROPIC_MODEL') || 'claude-haiku-5-5', max_tokens: 400, system,
        messages: [{ role: 'user', content: user }],
      }),
    }, 15000);
    if (!res.ok) throw new Error('Anthropic ' + res.status);
    const data = await res.json();
    return (data.content || []).map((c) => c.text || '').join('');
  }
  if (provider === 'openai') {
    const res = await fetchWithTimeout('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + env('OPENAI_API_KEY'), 'content-type': 'application/json' },
      body: JSON.stringify({
        model: env('OPENAI_MODEL') || 'gpt-4.1-mini',
        response_format: { type: 'json_object' },
        messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
      }),
    }, 15000);
    if (!res.ok) throw new Error('OpenAI ' + res.status);
    const data = await res.json();
    return data.choices && data.choices[0] && data.choices[0].message ? data.choices[0].message.content : '';
  }
  const model = env('GEMINI_MODEL') || 'gemini-2.5-flash';
  const res = await fetchWithTimeout(
    'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent',
    {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': env('GEMINI_API_KEY') },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: 'user', parts: [{ text: user }] }],
        generationConfig: { responseMimeType: 'application/json' },
      }),
    }, 15000);
  if (!res.ok) throw new Error('Gemini ' + res.status);
  const data = await res.json();
  const parts = data.candidates && data.candidates[0] && data.candidates[0].content ? data.candidates[0].content.parts : [];
  return (parts || []).map((p) => p.text || '').join('');
}

function parseJsonLoose(text) {
  if (!text) return null;
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end <= start) return null;
  try { return JSON.parse(text.slice(start, end + 1)); } catch { return null; }
}

// The guardrail: the AI may never reveal the answer. Any number in its reply
// must already appear in the question, and for built-in questions the known
// answer may never appear unless the question itself contains it.
function passesGuardrail(reply, questionText, answer) {
  if (!reply || typeof reply !== 'string' || reply.length > 400) return false;
  const allowed = numbersIn(questionText);
  for (const n of numbersIn(reply)) if (!allowed.has(n)) return false;
  if (answer != null && !allowed.has(String(answer)) && numbersIn(reply).has(String(answer))) return false;
  return true;
}

const SYSTEM = (lang) => [
  'You help a child aged 6 to 10 understand a maths word problem BEFORE solving it.',
  'The child has said, in their own words, what the question is asking. Decide whether the child understood what is being asked.',
  'Rules: never solve the problem, never state the answer, never do any arithmetic, never use a number that is not in the question.',
  'Reply to the child in ' + (LANG_NAMES[lang] || LANG_NAMES.en) + ': warm, at most 25 words, ending with ONE short guiding question (or praise if understood).',
  'Verdicts: understood = child correctly said what must be found; missed_trap = child changed the meaning of a key word such as fewer, more, each, not, twice, except, younger;',
  'wrong_target = child asked about something the question already tells us, or the wrong person or object; parrot = child just read the question back;',
  'partial = on the right track but did not say what must be found; unclear = empty or meaningless speech.',
  'Output ONLY JSON: {"verdict":"...","heard":"exact words of the child that show the mistake, or empty","reply":"..."}',
].join(' ');

async function llmCheck({ questionText, utterance, lang, attempt, answer }) {
  if (!llmProvider()) return null;
  try {
    const user = JSON.stringify({ question: questionText, child_said: utterance, attempt_number: attempt });
    const raw = await callLlm(SYSTEM(lang), user);
    const data = parseJsonLoose(raw);
    if (!data || !VERDICTS.includes(data.verdict)) return null;
    const reply = String(data.reply || '').trim();
    if (!passesGuardrail(reply, questionText, answer)) return null;
    return { verdict: data.verdict, heard: String(data.heard || '').slice(0, 80), reply };
  } catch (err) {
    if (process.env.NODE_ENV !== 'test') console.warn('[ai] falling back to built-in checker:', err.message);
    return null;
  }
}

module.exports = { config, sarvamStt, sarvamTts, llmCheck, passesGuardrail, parseJsonLoose, llmProvider, LANG_CODES };
