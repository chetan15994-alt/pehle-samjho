'use strict';
// The built-in "understanding checker". It needs no API key and no internet:
// every decision is a transparent rule, so a parent or a judge can see exactly
// why the app said what it said.

const { normalize, tokens, pad, compileEntry, matchEntry } = require('./text');
const { findConcept, compileList, CONCEPTS } = require('./lexicon');
const { say, fill, pickLang, childName } = require('./messages');

const VERDICTS = ['understood', 'missed_trap', 'wrong_target', 'parrot', 'partial', 'unclear'];
const MAX_UTTERANCE = 600;

const entityCache = new Map();
function entityList(q, name) {
  const key = q.id + ':' + name;
  if (!entityCache.has(key)) {
    const raw = (q.entities && q.entities[name]) || [];
    entityCache.set(key, compileList(raw));
  }
  return entityCache.get(key);
}

function findToken(padded, token, q) {
  const [kind, name] = token.split(':');
  if (kind === 'c') return findConcept(padded, name);
  if (kind === 'e') {
    for (const entry of entityList(q, name)) {
      const m = matchEntry(padded, entry);
      if (m) return m;
    }
    return null;
  }
  throw new Error('Bad rule token: ' + token);
}

// A group is "c:a|c:b|e:x": satisfied if any member is found.
function findGroup(padded, group, q) {
  for (const token of group.split('|')) {
    const m = findToken(padded, token.trim(), q);
    if (m) return m;
  }
  return null;
}

function ruleMatches(padded, rule, q) {
  const hits = [];
  for (const g of rule.all || []) {
    const m = findGroup(padded, g, q);
    if (!m) return null;
    hits.push(m);
  }
  for (const g of rule.none || []) {
    if (findGroup(padded, g, q)) return null;
  }
  return hits;
}

function heardPhrase(padded, hit, window) {
  if (!hit) return '';
  if (!window) return hit.word;
  const before = padded.slice(0, hit.index).trim().split(' ').filter(Boolean);
  return before.slice(-window).concat(hit.word).join(' ');
}

// "Parroting" = reading the whole question back instead of explaining it.
function isParrot(utterance, questionTexts) {
  const u = tokens(utterance);
  if (u.length < 6) return false;
  for (const text of questionTexts) {
    const qt = new Set(tokens(text));
    if (!qt.size) continue;
    const qLen = tokens(text).length;
    const inQ = u.filter((t) => qt.has(t)).length;
    const covered = new Set(u.filter((t) => qt.has(t))).size;
    // Nearly every word comes from the question AND nearly all of the question is there.
    if (inQ / u.length >= 0.75 && covered / qt.size >= 0.88 && u.length >= 0.75 * qLen) return true;
  }
  return false;
}

function cleanUtterance(utterance) {
  return String(utterance == null ? '' : utterance).slice(0, MAX_UTTERANCE);
}

function anyConcept(padded) {
  return CONCEPTS.some((c) => findConcept(padded, c));
}

function classifyBuiltIn(q, utteranceRaw) {
  const utterance = cleanUtterance(utteranceRaw);
  const toks = tokens(utterance);
  const padded = pad(utterance);
  if (!toks.length) return { verdict: 'unclear' };
  if (isParrot(utterance, Object.values(q.text))) return { verdict: 'parrot' };

  for (const rule of q.misreads || []) {
    const hits = ruleMatches(padded, rule, q);
    if (hits) {
      return {
        verdict: rule.type,
        hint: rule.hint,
        heard: heardPhrase(padded, hits[0], rule.heardWindow),
      };
    }
  }
  for (const rule of q.understood || []) {
    if (ruleMatches(padded, rule, q)) {
      return { verdict: 'understood', trapMentioned: !!findGroup(padded, q.trapConcept, q) };
    }
  }
  if (toks.length === 1 && !anyConcept(padded) && !Object.keys(q.entities || {}).some((e) => findToken(padded, 'e:' + e, q))) {
    return { verdict: 'unclear' };
  }
  return { verdict: 'partial', hint: 'what' };
}

// ---------- Homework mode: any question, no AI key ----------
// Finds the "trap words" inside the question itself and checks the child's
// explanation against them. Less precise than the built-in bank, and the UI says so.

const GENERIC_TRAPS = [
  { trap: 'except', inQuestion: 'exceptStrict', opposite: [] },
  { trap: 'twice', inQuestion: 'twice', opposite: ['twoMore', 'add'] },
  { trap: 'each', inQuestion: 'each', opposite: ['add'] },
  { trap: 'fewer', inQuestion: 'fewer', opposite: ['more', 'total', 'add'] },
  { trap: 'compare', inQuestion: 'difference', opposite: ['total', 'add'] },
  { trap: 'younger', inQuestion: 'younger', opposite: ['older'] },
  { trap: 'older', inQuestion: 'older', opposite: ['younger'] },
  { trap: 'behind', inQuestion: 'behind', opposite: ['front'] },
  { trap: 'front', inQuestion: 'front', opposite: ['behind'] },
  { trap: 'left', inQuestion: 'give', opposite: ['total', 'add', 'more'] },
  { trap: 'left', inQuestion: 'left', opposite: ['total', 'add', 'more'] },
  { trap: 'more', inQuestion: 'more', opposite: ['fewer'] },
  { trap: 'not', inQuestion: 'not', opposite: [] },
];

const STOP = new Set([
  'how', 'many', 'much', 'does', 'do', 'did', 'have', 'has', 'had', 'are', 'is', 'was', 'were', 'the', 'a', 'an',
  'there', 'in', 'of', 'to', 'than', 'with', 'and', 'what', 'will', 'be', 'all', 'his', 'her', 'their', 'its',
  'he', 'she', 'him', 'they', 'them', 'but', 'some', 'from', 'into', 'away', 'get', 'got', 'took', 'take', 'ate',
  'now', 'left', 'find', 'total', 'each', 'more', 'fewer', 'less', 'then', 'so', 'if', 'on', 'at', 'for', 'by',
  'ke', 'paas', 'pass', 'hai', 'hain', 'mein', 'me', 'se', 'ko', 'ka', 'ki', 'kya', 'aur', 'tha', 'the', 'thi',
  'ab', 'kitne', 'kitni', 'kitna', 'kul', 'ne', 'usne', 'vah', 'woh', 'apne', 'apni', 'liya', 'liye', 'khaye',
  'के', 'पास', 'है', 'हैं', 'में', 'से', 'को', 'का', 'की', 'क्या', 'और', 'था', 'थे', 'थी', 'थीं', 'अब', 'कितने', 'कितनी', 'कितना', 'कुल', 'एक',
  'ने', 'उसने', 'वह', 'अपने', 'अपनी', 'लिए', 'लिया', 'खाए', 'गए', 'गई',
  'ಬಳಿ', 'ಎಷ್ಟು', 'ಇವೆ', 'ಇದೆ', 'ಮತ್ತು', 'ಈಗ', 'ಒಟ್ಟು', 'ಒಂದು',
  'ಅವಳು', 'ಅವನು', 'ತನ್ನ', 'ಅವರಲ್ಲಿ', 'ಅವರಿಗೆ', 'ಇದರಲ್ಲಿ',
]);

const MODIFIER_CONCEPTS = [
  'howMany', 'fewer', 'more', 'total', 'all', 'add', 'each', 'one',
  'left', 'now', 'give', 'not', 'twice', 'twoMore', 'except', 'exceptStrict', 'difference',
];

function lastAskSentence(text) {
  const parts = String(text).split(/[?？।.!\n]+/).map((s) => s.trim()).filter(Boolean);
  if (!parts.length) return '';
  for (let i = parts.length - 1; i >= 0; i -= 1) {
    if (findConcept(pad(parts[i]), 'howMany')) return parts[i];
  }
  return parts[parts.length - 1];
}

function focusWords(questionText) {
  const sentence = lastAskSentence(questionText);
  return tokens(sentence).filter((t) => !STOP.has(t) && !/^\d+$/.test(t) && t.length >= 2);
}

function stemHit(padded, word) {
  if (/^[a-z]+$/.test(word)) {
    const stem = word.length > 4 ? word.slice(0, 4) : word;
    return matchEntry(padded, compileEntry(stem + '*'));
  }
  const stem = Array.from(word).slice(0, Math.max(2, Math.min(4, Array.from(word).length))).join('');
  const i = padded.indexOf(stem);
  return i === -1 ? null : { word: stem, index: i };
}

function classifyCustom(questionText, utteranceRaw) {
  const utterance = cleanUtterance(utteranceRaw);
  const toks = tokens(utterance);
  const padded = pad(utterance);
  const qPadded = pad(questionText);
  if (!toks.length) return { verdict: 'unclear' };
  if (isParrot(utterance, [questionText])) return { verdict: 'parrot' };

  let found = null;
  for (const rule of GENERIC_TRAPS) {
    const inQ = findConcept(qPadded, rule.inQuestion);
    if (!inQ) continue;
    if (!found) found = { rule, trapWord: inQ.word };
    if (findConcept(padded, rule.inQuestion) || (rule.trap === 'except' && findConcept(padded, 'except'))) continue;
    if (rule.trap === 'except') {
      const ran = findConcept(padded, 'ranAway');
      if (ran && !findConcept(padded, 'stay') && !findConcept(padded, 'not')) {
        return { verdict: 'missed_trap', heard: ran.word, trapWord: inQ.word, trap: 'except' };
      }
      continue;
    }
    for (const opp of rule.opposite) {
      const m = findConcept(padded, opp);
      if (m) return { verdict: 'missed_trap', heard: m.word, trapWord: inQ.word, trap: rule.trap };
    }
  }

  const askSentence = lastAskSentence(questionText);
  const askPadded = pad(askSentence);
  const asksTotal = !!(findConcept(askPadded, 'total') || findConcept(askPadded, 'all') || findConcept(askPadded, 'each'));
  const focus = focusWords(questionText);
  if (!asksTotal && focus.length) {
    const setupTokens = tokens(questionText).filter((w) => {
      if (STOP.has(w) || /^\d+$/.test(w) || w.length < 2) return false;
      const wp = pad(w);
      return !MODIFIER_CONCEPTS.some((c) => findConcept(wp, c));
    });
    const otherEntities = setupTokens.filter((w) => !focus.some((fw) => stemHit(pad(w), fw)));
    const otherHit = otherEntities.find((w) => stemHit(padded, w));
    if (otherHit && !focus.every((w) => stemHit(padded, w))) {
      return { verdict: 'wrong_target', heard: otherHit, trapWord: found ? found.trapWord : '' };
    }
  }

  const focusHit = focus.some((w) => stemHit(padded, w));
  const asks = !!(findConcept(padded, 'howMany') || (found && findConcept(padded, found.rule.inQuestion)));
  if ((focusHit && asks) || (focusHit && focus.length <= 1)) {
    return {
      verdict: 'understood',
      trapWord: found ? found.trapWord : '',
      trapMentioned: !found || !!findConcept(padded, found.rule.inQuestion),
    };
  }
  if (toks.length === 1 && !anyConcept(padded)) return { verdict: 'unclear' };
  return { verdict: 'partial', trapWord: found ? found.trapWord : '' };
}

// ---------- Turning a verdict into what the child hears ----------

function respond(result, ctx) {
  const lang = pickLang(ctx.lang);
  const name = childName(ctx.name, lang);
  const attempt = Math.max(1, Math.min(20, Number(ctx.attempt) || 1));
  const q = ctx.question || null;
  const out = {
    verdict: result.verdict,
    heard: result.heard || '',
    trapMentioned: !!result.trapMentioned,
    done: false, giveUp: false, showPicture: false,
  };

  if (result.verdict === 'understood') {
    out.done = true;
    if (q) {
      out.reply = result.trapMentioned
        ? say('success', lang, { name })
        : say('successTip', lang, { name, remind: q.remind[lang] });
    } else {
      out.reply = result.trapWord && !result.trapMentioned
        ? say('genericTip', lang, { name, trapWord: result.trapWord })
        : say('success', lang, { name });
    }
    return out;
  }
  if (result.verdict === 'unclear') {
    out.reply = say('unclear', lang);
    out.countsAsAttempt = false;
    return out;
  }
  out.countsAsAttempt = true;
  if (attempt >= 4) {
    out.giveUp = true;
    out.reply = say('giveUp', lang);
    return out;
  }

  let hint;
  if (result.verdict === 'parrot') {
    hint = say('parrot', lang);
  } else if (q) {
    const h = (q.hints[result.hint] || q.hints.what)[lang];
    hint = fill(h, { heard: result.heard || '' });
  } else if (result.verdict === 'missed_trap') {
    hint = say('genericTrap', lang, { heard: result.heard, trapWord: result.trapWord });
  } else if (result.verdict === 'wrong_target' && result.heard) {
    hint = say('genericTarget', lang, { heard: result.heard });
  } else {
    hint = say('genericWhat', lang);
  }
  if (attempt >= 3 && q && q.picture) {
    out.showPicture = true;
    hint = hint + ' ' + say('picture', lang);
  }
  out.reply = hint;
  return out;
}

module.exports = {
  VERDICTS, classifyBuiltIn, classifyCustom, respond, isParrot, focusWords, lastAskSentence, normalize,
};
