'use strict';
// Text helpers that work the same way for English, romanised Hindi (Hinglish),
// Devanagari and Kannada script. Speech-to-text output from Indian children is
// messy and code-mixed, so every comparison goes through normalize() first.

const NUKTA_MAP = {
  'क़': 'क', 'ख़': 'ख', 'ग़': 'ग', 'ज़': 'ज',
  'ड़': 'ड', 'ढ़': 'ढ', 'फ़': 'फ', 'य़': 'य',
};

const KANNADA = /[ಀ-೿]/;
const DEVANAGARI = /[ऀ-ॿ]/;

function normalize(input) {
  let s = String(input == null ? '' : input).normalize('NFC').toLowerCase();
  s = s
    .replace(/[क़-य़]/g, (c) => NUKTA_MAP[c])
    .replace(/़/g, '')            // drop nukta: ज़्यादा -> ज्यादा
    .replace(/ँ/g, 'ं')      // chandrabindu -> anusvara
    .replace(/[​-‍﻿]/g, '') // zero-width joiners (common in Kannada)
    .replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x966))
    .replace(/[೦-೯]/g, (d) => String(d.charCodeAt(0) - 0xCE6))
    .replace(/['’`]/g, '');       // aren't -> arent
  s = s.replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim().replace(/\s+/g, ' ');
  return s;
}

function tokens(input) {
  const n = normalize(input);
  return n ? n.split(' ') : [];
}

// A lexicon entry can end with "$" (whole word only) or "*" (word prefix).
// Kannada entries always match as substrings because Kannada joins words
// together (ಬಲೂನುಗಳಿವೆ = ಬಲೂನು + ಗಳು + ಇವೆ). Devanagari entries match at the
// start of a word so that कितने / कितनी / कितना all match "कितन".
function compileEntry(raw) {
  let e = String(raw);
  let exact = false;
  let prefix = false;
  if (e.endsWith('$')) { exact = true; e = e.slice(0, -1); }
  if (e.endsWith('*')) { prefix = true; e = e.slice(0, -1); }
  const norm = normalize(e);
  let mode;
  if (KANNADA.test(norm)) mode = 'sub';
  else if (DEVANAGARI.test(norm)) mode = exact ? 'word' : 'prefix';
  else mode = prefix ? 'prefix' : 'word';
  return { raw, e: norm, mode };
}

function wordAround(padded, start, end) {
  let a = start;
  while (a > 0 && padded[a - 1] !== ' ') a -= 1;
  let b = end;
  while (b < padded.length && padded[b] !== ' ') b += 1;
  return padded.slice(a, b).trim();
}

// padded must be ' ' + normalize(text) + ' '
function matchEntry(padded, entry) {
  if (!entry.e) return null;
  if (entry.mode === 'word') {
    const i = padded.indexOf(' ' + entry.e + ' ');
    return i === -1 ? null : { word: entry.e, index: i + 1 };
  }
  if (entry.mode === 'prefix') {
    const i = padded.indexOf(' ' + entry.e);
    return i === -1 ? null : { word: wordAround(padded, i + 1, i + 1 + entry.e.length), index: i + 1 };
  }
  const i = padded.indexOf(entry.e);
  return i === -1 ? null : { word: wordAround(padded, i, i + entry.e.length), index: i };
}

function pad(text) {
  return ' ' + normalize(text) + ' ';
}

function scriptOf(text) {
  if (KANNADA.test(text)) return 'kn';
  if (DEVANAGARI.test(text)) return 'hi';
  return 'latin';
}

function numbersIn(text) {
  const n = normalize(text);
  return new Set((n.match(/\d+/g) || []).map((x) => String(Number(x))));
}

module.exports = { normalize, tokens, compileEntry, matchEntry, pad, scriptOf, numbersIn };
