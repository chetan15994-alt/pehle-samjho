'use strict';
process.env.NODE_ENV = 'test';
const test = require('node:test');
const assert = require('node:assert/strict');

const { QUESTIONS, BY_ID, publicQuestion } = require('../src/questions');
const { classifyBuiltIn, classifyCustom, respond } = require('../src/engine');
const { normalize } = require('../src/text');
const { buildReport, MSG, TRAP_NAMES, PARENT_TIPS } = require('../src/messages');
const { passesGuardrail, parseJsonLoose } = require('../src/providers');

const LANGS = ['en', 'hi', 'kn'];
const MISREAD = ['missed_trap', 'wrong_target'];

test('every question has full content in all three languages', () => {
  assert.equal(QUESTIONS.length, 12);
  for (const q of QUESTIONS) {
    for (const l of LANGS) {
      assert.ok(q.text[l], `${q.id} text ${l}`);
      assert.ok(q.remind[l], `${q.id} remind ${l}`);
      assert.ok(q.samples[l].wrong && q.samples[l].right, `${q.id} samples ${l}`);
      for (const [k, h] of Object.entries(q.hints)) assert.ok(h[l], `${q.id} hint ${k} ${l}`);
      for (const row of q.picture) assert.ok(row.label[l], `${q.id} picture ${l}`);
    }
    for (const m of q.misreads) assert.ok(q.hints[m.hint], `${q.id} missing hint ${m.hint}`);
    assert.ok(q.hints.what, `${q.id} needs a 'what' hint`);
    assert.ok(TRAP_NAMES[q.trap] && PARENT_TIPS[q.trap], `${q.id} trap ${q.trap} needs report text`);
  }
});

test('sample answers: misread, understood and parroting, in every language', () => {
  for (const q of QUESTIONS) {
    for (const l of LANGS) {
      const w = classifyBuiltIn(q, q.samples[l].wrong);
      assert.ok(MISREAD.includes(w.verdict), `${q.id}/${l} wrong -> ${w.verdict}`);
      assert.equal(classifyBuiltIn(q, q.samples[l].right).verdict, 'understood', `${q.id}/${l} right`);
      assert.equal(classifyBuiltIn(q, q.text[l]).verdict, 'parrot', `${q.id}/${l} parrot`);
    }
  }
});

test('cross-language: English question, child answers in Hindi or Kannada', () => {
  const q = BY_ID.q1;
  assert.equal(classifyBuiltIn(q, q.samples.hi.right).verdict, 'understood');
  assert.equal(classifyBuiltIn(q, q.samples.kn.right).verdict, 'understood');
  assert.equal(classifyBuiltIn(q, q.samples.kn.wrong).verdict, 'missed_trap');
});

const HINGLISH = [
  ['q1', 'riya ke 5 aur aman ke 3 total kitne', 'missed_trap'],
  ['q1', 'aman ke paas riya se 3 kam hain to aman ke kitne', 'understood'],
  ['q1', 'riya ke paas kitne hain', 'wrong_target'],
  ['q2', 'dono ke milake kitne kanche', 'missed_trap'],
  ['q2', 'meera ke paas kabir se 2 zyada hai meera ke kitne', 'understood'],
  ['q3', 'sita ke kitne aam hain', 'wrong_target'],
  ['q3', 'sita ke paas ravi se kitne zyada aam hai', 'understood'],
  ['q4', 'ek plate mein kitne laddu', 'wrong_target'],
  ['q4', 'har plate me 4 laddu to sab milake kitne laddu', 'understood'],
  ['q5', 'neha ke paas ab kitni mithai bachi', 'understood'],
  ['q5', 'kitni mithai di', 'wrong_target'],
  ['q6', 'kitne bachche nahi khel rahe', 'wrong_target'],
  ['q6', 'kitne bachche khel rahe hain', 'understood'],
  ['q7', 'tina ke aage kitne bachche', 'missed_trap'],
  ['q7', 'tina ke peeche kitne bachche hain', 'understood'],
  ['q8', 'behen badi hai 2 saal', 'missed_trap'],
  ['q8', 'behen arjun se 2 saal chhoti hai behen ki umar kitni', 'understood'],
  ['q9', 'zoya ke paas ali se do zyada pencil', 'missed_trap'],
  ['q9', 'zoya ke paas ali se double pencil hai zoya ke kitne', 'understood'],
  ['q10', 'kitne janwar hain', 'wrong_target'],
  ['q10', 'kitne pair hain sabke milake', 'understood'],
  ['q11', 'kitni neeli balls', 'wrong_target'],
  ['q11', 'raju ke paas kitni laal ball hai', 'understood'],
  ['q12', '9 bhag gayi kitni bachi', 'missed_trap'],
  ['q12', '9 ko chhodkar sab bhaag gayi to kitni bachi', 'understood'],
];

test('romanised Hindi (Hinglish) as speech engines often write it', () => {
  for (const [id, said, expected] of HINGLISH) {
    assert.equal(classifyBuiltIn(BY_ID[id], said).verdict, expected, `${id}: "${said}"`);
  }
});

test('the trap word the child said is quoted back', () => {
  const r = classifyBuiltIn(BY_ID.q1, 'Riya has 5 and Aman has 3, how many in total');
  assert.equal(r.heard, 'total');
  const out = respond(r, { question: BY_ID.q1, lang: 'en', name: 'Kabir', attempt: 1 });
  assert.match(out.reply, /'total'/);
  const sheep = classifyBuiltIn(BY_ID.q12, '9 sheep ran away, how many are left');
  assert.equal(sheep.heard, '9 sheep ran');
});

test('empty, noise and one-word answers', () => {
  const q = BY_ID.q1;
  assert.equal(classifyBuiltIn(q, '').verdict, 'unclear');
  assert.equal(classifyBuiltIn(q, '   ').verdict, 'unclear');
  assert.equal(classifyBuiltIn(q, 'umm').verdict, 'unclear');
  assert.equal(classifyBuiltIn(q, 'Aman').verdict, 'partial');
  assert.equal(classifyBuiltIn(q, null).verdict, 'unclear');
  assert.equal(classifyBuiltIn(q, 'x'.repeat(5000)).verdict, 'unclear');
});

test('hint ladder: hints, then a picture on try 3, then a kind stop on try 4', () => {
  const q = BY_ID.q1;
  const wrong = classifyBuiltIn(q, q.samples.en.wrong);
  const a1 = respond(wrong, { question: q, lang: 'en', attempt: 1 });
  assert.equal(a1.showPicture, false);
  assert.equal(a1.countsAsAttempt, true);
  const a3 = respond(wrong, { question: q, lang: 'en', attempt: 3 });
  assert.equal(a3.showPicture, true);
  const a4 = respond(wrong, { question: q, lang: 'en', attempt: 4 });
  assert.equal(a4.giveUp, true);
  const unclear = respond({ verdict: 'unclear' }, { question: q, lang: 'hi', attempt: 2 });
  assert.equal(unclear.countsAsAttempt, false);
  assert.equal(unclear.reply, MSG.unclear.hi);
});

test('success message reminds the trap if the child did not mention it', () => {
  const q = BY_ID.q1;
  const r = classifyBuiltIn(q, 'aman ke kitne gubbare hain');
  assert.equal(r.verdict, 'understood');
  assert.equal(r.trapMentioned, false);
  const out = respond(r, { question: q, lang: 'hi', name: 'Kabir', attempt: 1 });
  assert.ok(out.done);
  assert.ok(out.reply.includes(q.remind.hi));
});

test('no reply ever contains the answer to a built-in question', () => {
  for (const q of QUESTIONS) {
    const answerInQuestion = normalize(q.text.en).split(' ').includes(String(q.answer));
    if (answerInQuestion) continue;
    for (const l of LANGS) {
      const texts = [...Object.values(q.hints).map((h) => h[l]), q.remind[l]];
      for (const s of texts) {
        assert.ok(!normalize(s).split(' ').includes(String(q.answer)), `${q.id}/${l} reveals answer: ${s}`);
      }
    }
  }
});

test('the browser never receives answers or rules', () => {
  for (const q of QUESTIONS) {
    const p = publicQuestion(q);
    assert.equal(p.answer, undefined);
    assert.equal(p.misreads, undefined);
    assert.equal(p.hints, undefined);
  }
});

test('homework mode without AI: finds trap words inside any question', () => {
  const hw = 'Priya has 12 stickers. Rohan has 5 fewer stickers than Priya. How many stickers does Rohan have?';
  assert.equal(classifyCustom(hw, 'Priya and Rohan total stickers').verdict, 'missed_trap');
  assert.equal(classifyCustom(hw, 'how many stickers does rohan have, 5 fewer than priya').verdict, 'understood');
  assert.equal(classifyCustom(hw, hw).verdict, 'parrot');
  assert.equal(classifyCustom(hw, '').verdict, 'unclear');
  const hwHi = 'एक डिब्बे में 6 पेन हैं। ऐसे 4 डिब्बे हैं। हर डिब्बे में 6 पेन हैं तो कुल कितने पेन हैं?';
  assert.equal(classifyCustom(hwHi, '6 और 4 जोड़ना है').verdict, 'missed_trap');
  assert.equal(classifyCustom(hwHi, 'हर डिब्बे में 6 पेन, कुल कितने पेन').verdict, 'understood');
});

test('homework mode without AI: catches wrong person or wrong target', () => {
  const hwEn = 'Priya has 12 stickers. Rohan has 5 fewer stickers than Priya. How many stickers does Rohan have?';
  assert.equal(classifyCustom(hwEn, 'How many stickers does Priya have').verdict, 'wrong_target');
  const hwHi = 'मोहन के पास 5 आम हैं। सोहन के पास मोहन से 2 ज़्यादा आम हैं। सोहन के पास कितने आम हैं?';
  assert.equal(classifyCustom(hwHi, 'मोहन ने कितने आम खाए').verdict, 'wrong_target');
  assert.equal(classifyCustom(hwHi, 'सोहन के पास कितने आम हैं').verdict, 'understood');
  const hwEn2 = 'Asha has 8 pens. Vikram has 3 more pens than Asha. How many pens does Vikram have?';
  assert.equal(classifyCustom(hwEn2, 'How many pens does Asha have').verdict, 'wrong_target');
  const hwKn = 'ರವಿ ಬಳಿ 6 ಪುಸ್ತಕಗಳಿವೆ. ಅನು ಬಳಿ ರವಿಗಿಂತ 2 ಕಡಿಮೆ ಇವೆ. ಅನು ಬಳಿ ಎಷ್ಟು ಪುಸ್ತಕಗಳಿವೆ?';
  assert.equal(classifyCustom(hwKn, 'ರವಿ ಬಳಿ ಎಷ್ಟು ಪುಸ್ತಕಗಳಿವೆ').verdict, 'wrong_target');
  const out = respond(classifyCustom(hwHi, 'मोहन ने कितने आम खाए'), { question: null, lang: 'hi', attempt: 1 });
  assert.match(out.reply, /मोहन/);
});

test('parent report in three languages', () => {
  const results = [
    { id: 'q1', trap: 'fewer', understood: true, attempts: 1, firstTry: true },
    { id: 'q9', trap: 'twice', understood: false, attempts: 4, firstTry: false },
    { id: 'q4', trap: 'each', understood: true, attempts: 3, firstTry: false },
  ];
  const en = buildReport({ name: 'Kabir', lang: 'en', results });
  assert.equal(en.total, 3);
  assert.equal(en.understood, 2);
  assert.equal(en.firstTry, 1);
  assert.deepEqual(en.weakTraps, ['twice', 'each']);
  assert.match(en.text, /Kabir/);
  assert.match(en.text, /twice/);
  for (const l of ['hi', 'kn']) {
    const r = buildReport({ name: 'Kabir', lang: l, results });
    assert.ok(r.text.length > 20);
    assert.ok(!/\{\w+\}/.test(r.text), 'no unfilled placeholders: ' + r.text);
  }
  const clear = buildReport({ name: '', lang: 'hi', results: [results[0]] });
  assert.ok(clear.text.includes(MSG.defaultName.hi));
  assert.deepEqual(buildReport({ lang: 'xx', results: 'nope' }).total, 0);
});

test('AI guardrail blocks any reply that reveals a number', () => {
  const q = 'Riya has 5 balloons. Aman has 3 fewer balloons than Riya. How many balloons does Aman have?';
  assert.equal(passesGuardrail('Does Aman have more or fewer than Riya?', q, 2), true);
  assert.equal(passesGuardrail('Aman has 2 balloons!', q, 2), false);
  assert.equal(passesGuardrail('Riya has 5. Who has fewer?', q, 2), true);
  assert.equal(passesGuardrail('The answer is 8', q, 2), false);
  assert.equal(passesGuardrail('', q, 2), false);
  assert.deepEqual(parseJsonLoose('```json\n{"verdict":"partial"}\n```'), { verdict: 'partial' });
  assert.equal(parseJsonLoose('no json'), null);
});

test('normalisation handles nukta, digits and zero-width joiners', () => {
  assert.equal(normalize('ज़्यादा'), normalize('ज्यादा'));
  assert.equal(normalize('५ और ३'), '5 और 3');
  assert.equal(normalize('ಕಬೀರ್‌ಗಿಂತ ೨'), 'ಕಬೀರ್ಗಿಂತ 2');
  assert.equal(normalize("Aren't"), 'arent');
});

// Round 2: how real speech engines and real children phrase things.
const REALISTIC = [
  // Chrome hi-IN writes Hinglish in Devanagari, numbers often as words
  ['q1', 'अमन के पास रिया से तीन कम है तो अमन के पास कितने बलून है', 'understood'],
  ['q1', 'रिया के पांच और अमन के तीन टोटल कितने', 'missed_trap'],
  ['q4', 'तीन और चार जोड़ना है', 'missed_trap'],
  ['q4', 'सारी थालियों के लड्डू गिनने हैं', 'understood'],
  ['q8', 'बहन की उम्र कितनी है जो अर्जुन से दो साल छोटी है', 'understood'],
  ['q9', 'ज़ोया के पास अली से दो ज़्यादा पेंसिल', 'missed_trap'],
  ['q1', 'अमन के गुब्बारे पता करने हैं', 'understood'],
  // Colloquial spoken Kannada
  ['q1', 'ಅಮನ್ ಹತ್ರ ಎಷ್ಟು ಬಲೂನ್ ಇದೆ ರಿಯಾಗಿಂತ ಕಡಿಮೆ', 'understood'],
  ['q5', 'ನೇಹಾ ಹತ್ರ ಈಗ ಎಷ್ಟು ಸ್ವೀಟ್ ಇದೆ', 'understood'],
  ['q6', 'ಎಷ್ಟು ಮಕ್ಕಳು ಆಡ್ತಿದ್ದಾರೆ', 'understood'],
  ['q6', 'ಎಷ್ಟು ಮಕ್ಕಳು ಆಡ್ತಿಲ್ಲ', 'wrong_target'],
  ['q2', 'ಟೋಟಲ್ ಎಷ್ಟು ಗೋಲಿ', 'missed_trap'],
  ['q9', 'ಜೋಯಾ ಹತ್ರ ಡಬಲ್ ಪೆನ್ಸಿಲ್, ಜೋಯಾ ಹತ್ರ ಎಷ್ಟು', 'understood'],
  // English as Indian children say it
  ['q6', "how many kids aren't playing", 'wrong_target'],
  ['q7', 'how many are after Tina', 'understood'],
  ['q10', 'how many feet are there', 'understood'],
  ['q9', 'Zoya has two more than Ali', 'missed_trap'],
  ['q12', 'nine are left because all the others ran away', 'understood'],
  ['q12', 'nine sheep stayed so how many are left', 'understood'],
  ['q3', 'Sita has more than Ravi', 'partial'],
  ['q1', 'Aman has 3 fewer than Riya', 'partial'],
];

test('realistic speech-engine output and colloquial phrasing', () => {
  for (const [id, said, expected] of REALISTIC) {
    assert.equal(classifyBuiltIn(BY_ID[id], said).verdict, expected, `${id}: "${said}"`);
  }
});

test('hostile or odd input never crashes the checker', () => {
  const odd = ['<script>alert(1)</script>', '😀😀😀', '?!?!', "' OR 1=1 --", '\u0000‍', '9'.repeat(700), 'ಅ ಆ ಇ', 'क ख ग'];
  for (const q of QUESTIONS) {
    for (const s of odd) {
      const r = classifyBuiltIn(q, s);
      assert.ok(['unclear', 'partial', 'missed_trap', 'wrong_target', 'parrot', 'understood'].includes(r.verdict));
      const out = respond(r, { question: q, lang: 'kn', name: '<b>x</b>', attempt: 2 });
      assert.ok(typeof out.reply === 'string' && out.reply.length > 0);
      assert.ok(!out.reply.includes('<b>'), 'name is cleaned');
    }
  }
  assert.equal(classifyCustom('Ravi has 5 apples but Sita has 3. How many apples do they have in all?', 'how many apples in all').verdict, 'understood');
  assert.equal(classifyBuiltIn(BY_ID.q12, '17 minus 9, how many sheep are left').verdict, 'missed_trap');
  assert.equal(classifyBuiltIn(BY_ID.q1, 'The question says Riya has 5 balloons Aman has 3 fewer balloons than Riya how many balloons does Aman have').verdict, 'parrot');
});
