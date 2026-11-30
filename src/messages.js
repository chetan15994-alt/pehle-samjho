'use strict';
// Everything the app SAYS to a child or a parent, in English, Hindi and Kannada.

const LANGS = ['en', 'hi', 'kn'];
const L = (en, hi, kn) => ({ en, hi, kn });

const MSG = {
  prompt: L(
    'Tell me in your own words: what is the question asking?',
    'अपने शब्दों में बताओ, सवाल क्या पूछ रहा है?',
    'ನಿನ್ನ ಮಾತಿನಲ್ಲಿ ಹೇಳು, ಪ್ರಶ್ನೆ ಏನು ಕೇಳುತ್ತಿದೆ?'
  ),
  unclear: L(
    "I couldn't hear that clearly. Press the button and say it again.",
    'मुझे ठीक से सुनाई नहीं दिया। बटन दबाकर फिर से बोलो।',
    'ನನಗೆ ಸರಿಯಾಗಿ ಕೇಳಿಸಲಿಲ್ಲ. ಬಟನ್ ಒತ್ತಿ ಮತ್ತೆ ಹೇಳು.'
  ),
  parrot: L(
    'You read the whole question back! Now say it your way: what do we need to find?',
    'तुमने पूरा सवाल दोहरा दिया! अब अपने तरीके से बताओ, हमें क्या ढूँढना है?',
    'ನೀನು ಇಡೀ ಪ್ರಶ್ನೆಯನ್ನೇ ಮತ್ತೆ ಹೇಳಿದೆ! ಈಗ ನಿನ್ನ ರೀತಿಯಲ್ಲಿ ಹೇಳು, ನಾವು ಏನನ್ನು ಕಂಡುಹಿಡಿಯಬೇಕು?'
  ),
  success: L(
    'Well done, {name}! You understood the question. Now solve it!',
    'शाबाश, {name}! तुमने सवाल समझ लिया। अब हल करो!',
    'ಶಭಾಷ್, {name}! ನೀನು ಪ್ರಶ್ನೆಯನ್ನು ಅರ್ಥಮಾಡಿಕೊಂಡೆ. ಈಗ ಉತ್ತರ ಕಂಡುಹಿಡಿ!'
  ),
  successTip: L(
    'Good, {name}! Just remember: {remind}. Now solve it!',
    'बहुत अच्छे, {name}! बस याद रखना: {remind}। अब हल करो!',
    'ಚೆನ್ನಾಗಿದೆ, {name}! ನೆನಪಿಡು: {remind}. ಈಗ ಉತ್ತರ ಕಂಡುಹಿಡಿ!'
  ),
  picture: L(
    'Look at this picture, then try again.',
    'यह तस्वीर देखो, फिर से कोशिश करो।',
    'ಈ ಚಿತ್ರ ನೋಡು, ಮತ್ತೆ ಪ್ರಯತ್ನಿಸು.'
  ),
  giveUp: L(
    "That's okay! We'll look at this one together later. Let's go to the next question.",
    'कोई बात नहीं! इस सवाल को बाद में साथ में देखेंगे। चलो अगला सवाल।',
    'ಪರವಾಗಿಲ್ಲ! ಈ ಪ್ರಶ್ನೆಯನ್ನು ಆಮೇಲೆ ಜೊತೆಗೆ ನೋಡೋಣ. ಮುಂದಿನ ಪ್ರಶ್ನೆಗೆ ಹೋಗೋಣ.'
  ),
  genericTrap: L(
    "You said '{heard}'. But the question says '{trapWord}'. Listen again: what does that word change?",
    "तुमने '{heard}' बोला। पर सवाल में '{trapWord}' लिखा है। फिर से सुनो, यह शब्द क्या बदलता है?",
    "ನೀನು '{heard}' ಅಂದೆ. ಆದರೆ ಪ್ರಶ್ನೆಯಲ್ಲಿ '{trapWord}' ಅಂತ ಇದೆ. ಮತ್ತೆ ಕೇಳು, ಆ ಪದ ಏನನ್ನು ಬದಲಾಯಿಸುತ್ತದೆ?"
  ),
  genericWhat: L(
    'Good try! Listen to the last part of the question again. What does it ask us to find?',
    'अच्छी कोशिश! सवाल का आख़िरी हिस्सा फिर से सुनो। वह हमें क्या ढूँढने को कह रहा है?',
    'ಒಳ್ಳೆಯ ಪ್ರಯತ್ನ! ಪ್ರಶ್ನೆಯ ಕೊನೆಯ ಭಾಗವನ್ನು ಮತ್ತೆ ಕೇಳು. ಅದು ಏನನ್ನು ಕಂಡುಹಿಡಿಯಲು ಹೇಳುತ್ತಿದೆ?'
  ),
  genericTarget: L(
    "We already know about '{heard}'. Listen to the end: who or what is the question asking about?",
    "'{heard}' के बारे में तो सवाल में बताया है। आख़िर में सवाल किसके बारे में पूछ रहा है?",
    "'{heard}' ಬಗ್ಗೆ ಪ್ರಶ್ನೆಯಲ್ಲೇ ಹೇಳಿದ್ದಾರೆ. ಕೊನೆಯಲ್ಲಿ ಪ್ರಶ್ನೆ ಯಾರ ಬಗ್ಗೆ ಕೇಳುತ್ತಿದೆ?"
  ),
  genericTip: L(
    'Good, {name}! Keep an eye on the word "{trapWord}". Now solve it!',
    'बहुत अच्छे, {name}! "{trapWord}" शब्द पर ध्यान रखना। अब हल करो!',
    'ಚೆನ್ನಾಗಿದೆ, {name}! "{trapWord}" ಪದದ ಮೇಲೆ ಗಮನವಿರಲಿ. ಈಗ ಉತ್ತರ ಕಂಡುಹಿಡಿ!'
  ),
  defaultName: L('friend', 'दोस्त', 'ಗೆಳೆಯ'),
};

const TRAP_NAMES = {
  fewer: L("'fewer than' questions", "'कम' वाले सवाल", "'ಕಡಿಮೆ' ಪ್ರಶ್ನೆಗಳು"),
  more: L("'more than' questions", "'ज़्यादा' वाले सवाल", "'ಹೆಚ್ಚು' ಪ್ರಶ್ನೆಗಳು"),
  compare: L("'how many more' questions", "'कितने ज़्यादा' वाले सवाल", "'ಎಷ್ಟು ಹೆಚ್ಚು' ಪ್ರಶ್ನೆಗಳು"),
  each: L("'each' questions", "'हर एक' वाले सवाल", "'ಪ್ರತಿ' ಪ್ರಶ್ನೆಗಳು"),
  left: L("'gave away / left' questions", "'दे दिया / बचा' वाले सवाल", "'ಕೊಟ್ಟರು / ಉಳಿದ' ಪ್ರಶ್ನೆಗಳು"),
  not: L("'not' questions", "'नहीं' वाले सवाल", "'ಇಲ್ಲ' ಪ್ರಶ್ನೆಗಳು"),
  behind: L("'in front / behind' questions", "'आगे-पीछे' वाले सवाल", "'ಮುಂದೆ-ಹಿಂದೆ' ಪ್ರಶ್ನೆಗಳು"),
  younger: L("'younger / older' questions", "'छोटा-बड़ा' वाले सवाल", "'ಚಿಕ್ಕ-ದೊಡ್ಡ' ಪ್ರಶ್ನೆಗಳು"),
  twice: L("'twice as many' questions", "'दोगुना' वाले सवाल", "'ಎರಡು ಪಟ್ಟು' ಪ್ರಶ್ನೆಗಳು"),
  legs: L("'what to count' questions", "'क्या गिनना है' वाले सवाल", "'ಏನನ್ನು ಎಣಿಸಬೇಕು' ಪ್ರಶ್ನೆಗಳು"),
  extra: L('questions with extra information', 'फ़ालतू जानकारी वाले सवाल', 'ಹೆಚ್ಚುವರಿ ಮಾಹಿತಿ ಇರುವ ಪ್ರಶ್ನೆಗಳು'),
  except: L("'all but' questions", "'को छोड़कर' वाले सवाल", "'ಬಿಟ್ಟು' ಪ್ರಶ್ನೆಗಳು"),
  custom: L('homework questions', 'होमवर्क वाले सवाल', 'ಮನೆಕೆಲಸದ ಪ್ರಶ್ನೆಗಳು'),
};

const PARENT_TIPS = {
  fewer: L(
    "When a question says 'fewer', ask: who has fewer, and fewer than whom?",
    "जब सवाल में 'कम' आए, पूछिए: किसके पास कम है, और किससे कम?",
    "ಪ್ರಶ್ನೆಯಲ್ಲಿ 'ಕಡಿಮೆ' ಬಂದಾಗ ಕೇಳಿ: ಯಾರ ಬಳಿ ಕಡಿಮೆ, ಯಾರಿಗಿಂತ ಕಡಿಮೆ?"
  ),
  more: L(
    "When a question says 'more', ask: who has more? Do we really add both?",
    "जब 'ज़्यादा' आए, पूछिए: किसके पास ज़्यादा है? क्या सच में दोनों को जोड़ना है?",
    "'ಹೆಚ್ಚು' ಬಂದಾಗ ಕೇಳಿ: ಯಾರ ಬಳಿ ಹೆಚ್ಚು? ನಿಜವಾಗಿಯೂ ಇಬ್ಬರದನ್ನೂ ಸೇರಿಸಬೇಕಾ?"
  ),
  compare: L(
    "Children often add in 'how many more' questions. Ask: are we comparing, or adding?",
    "'कितने ज़्यादा' वाले सवालों में बच्चे अक्सर जोड़ देते हैं। पूछिए: हम तुलना कर रहे हैं या जोड़ रहे हैं?",
    "'ಎಷ್ಟು ಹೆಚ್ಚು' ಪ್ರಶ್ನೆಗಳಲ್ಲಿ ಮಕ್ಕಳು ಹೆಚ್ಚಾಗಿ ಕೂಡಿಸುತ್ತಾರೆ. ಕೇಳಿ: ನಾವು ಹೋಲಿಸುತ್ತಿದ್ದೇವಾ, ಕೂಡಿಸುತ್ತಿದ್ದೇವಾ?"
  ),
  each: L(
    "Show 'each' with real things: 3 bowls with 4 spoons in each bowl.",
    "'हर एक' वाले सवाल असली चीज़ों से दिखाइए, जैसे 3 कटोरी और हर कटोरी में 4 चम्मच।",
    "'ಪ್ರತಿ' ಪ್ರಶ್ನೆಗಳನ್ನು ನಿಜವಾದ ವಸ್ತುಗಳಿಂದ ತೋರಿಸಿ, ಉದಾಹರಣೆಗೆ 3 ಬಟ್ಟಲು, ಪ್ರತಿ ಬಟ್ಟಲಿನಲ್ಲಿ 4 ಚಮಚ."
  ),
  left: L(
    "In 'gave away' questions, ask: after giving, will there be more or fewer?",
    "'दे दिया' या 'बचा' वाले सवाल में पूछिए: देने के बाद ज़्यादा होंगे या कम?",
    "'ಕೊಟ್ಟರು' ಅಥವಾ 'ಉಳಿದ' ಪ್ರಶ್ನೆಗಳಲ್ಲಿ ಕೇಳಿ: ಕೊಟ್ಟ ಮೇಲೆ ಹೆಚ್ಚು ಇರುತ್ತಾ, ಕಡಿಮೆ ಇರುತ್ತಾ?"
  ),
  not: L(
    "Ask your child to put a finger on the word 'not' before answering.",
    "जवाब से पहले बच्चे से 'नहीं' शब्द पर उँगली रखने को कहिए।",
    "ಉತ್ತರಿಸುವ ಮೊದಲು 'ಇಲ್ಲ' ಪದದ ಮೇಲೆ ಬೆರಳಿಡಲು ಮಗುವಿಗೆ ಹೇಳಿ."
  ),
  behind: L(
    "Line up a few toys and ask who is in front and who is behind.",
    'कुछ खिलौनों की लाइन बनाइए और पूछिए कि आगे कौन है, पीछे कौन।',
    'ಕೆಲವು ಆಟಿಕೆಗಳ ಸಾಲು ಮಾಡಿ, ಮುಂದೆ ಯಾರು, ಹಿಂದೆ ಯಾರು ಅಂತ ಕೇಳಿ.'
  ),
  younger: L(
    'Use family ages as examples: who is younger, who is older?',
    'घर के लोगों की उम्र से उदाहरण दीजिए: कौन छोटा है, कौन बड़ा?',
    'ಮನೆಯವರ ವಯಸ್ಸಿನ ಉದಾಹರಣೆ ಕೊಡಿ: ಯಾರು ಚಿಕ್ಕವರು, ಯಾರು ದೊಡ್ಡವರು?'
  ),
  twice: L(
    "Show the difference between 'twice' and '2 more' with coins.",
    "'दोगुना' और '2 ज़्यादा' का फ़र्क सिक्कों से दिखाइए।",
    "'ಎರಡು ಪಟ್ಟು' ಮತ್ತು '2 ಹೆಚ್ಚು' ವ್ಯತ್ಯಾಸವನ್ನು ನಾಣ್ಯಗಳಿಂದ ತೋರಿಸಿ."
  ),
  legs: L(
    "Pause at the last line and ask: what exactly are we counting?",
    "सवाल की आख़िरी लाइन पर रुकिए और पूछिए: हमें ठीक-ठीक क्या गिनना है?",
    'ಪ್ರಶ್ನೆಯ ಕೊನೆಯ ಸಾಲಿನಲ್ಲಿ ನಿಲ್ಲಿಸಿ ಕೇಳಿ: ನಾವು ನಿಖರವಾಗಿ ಏನನ್ನು ಎಣಿಸಬೇಕು?'
  ),
  extra: L(
    'Some questions carry extra information. Ask: which fact do we actually need?',
    'कुछ सवालों में फ़ालतू जानकारी होती है। पूछिए: कौन सी बात सच में काम की है?',
    'ಕೆಲವು ಪ್ರಶ್ನೆಗಳಲ್ಲಿ ಬೇಡದ ಮಾಹಿತಿ ಇರುತ್ತದೆ. ಕೇಳಿ: ನಿಜವಾಗಿ ಯಾವ ಮಾಹಿತಿ ಬೇಕು?'
  ),
  except: L(
    "Explain 'all but' with everyday talk: 'eat everything but the sweet'.",
    "'को छोड़कर' रोज़ की बातों से समझाइए: 'मीठे को छोड़कर सब खा लो'।",
    "'ಬಿಟ್ಟು' ಅರ್ಥವನ್ನು ದಿನನಿತ್ಯದ ಮಾತಿನಿಂದ ತಿಳಿಸಿ: 'ಸಿಹಿ ಬಿಟ್ಟು ಎಲ್ಲಾ ತಿನ್ನು'."
  ),
  custom: L(
    'Before solving homework, ask your child to say the question in their own words.',
    'होमवर्क हल करने से पहले बच्चे से सवाल अपने शब्दों में कहलवाइए।',
    'ಮನೆಕೆಲಸ ಮಾಡುವ ಮೊದಲು ಪ್ರಶ್ನೆಯನ್ನು ಮಗುವಿನ ಮಾತಿನಲ್ಲೇ ಹೇಳಿಸಿ.'
  ),
};

const REPORT = {
  headline: L(
    'Today {name} understood {understood} of {total} questions on their own, {first} on the first try.',
    '{name} ने आज {total} में से {understood} सवाल ख़ुद समझे, {first} पहली बार में।',
    '{name}: ಇಂದು {total} ಪ್ರಶ್ನೆಗಳಲ್ಲಿ {understood} ಸ್ವತಃ ಅರ್ಥವಾದವು, {first} ಮೊದಲ ಪ್ರಯತ್ನದಲ್ಲೇ.'
  ),
  weak: L('Still tricky: {list}.', 'अभी थोड़े मुश्किल: {list}।', 'ಇನ್ನೂ ಸ್ವಲ್ಪ ಕಷ್ಟ: {list}.'),
  tip: L('Tip for today: {tip}', 'आज का सुझाव: {tip}', 'ಇಂದಿನ ಸಲಹೆ: {tip}'),
  allClear: L(
    'All clear today! Tomorrow, try the grown-up challenge together.',
    "आज सब बढ़िया रहा! कल 'बड़ों के लिए चुनौती' साथ में आज़माइए।",
    "ಇಂದು ಎಲ್ಲಾ ಚೆನ್ನಾಗಿತ್ತು! ನಾಳೆ 'ದೊಡ್ಡವರಿಗೆ ಸವಾಲು' ಜೊತೆಯಾಗಿ ಪ್ರಯತ್ನಿಸಿ."
  ),
  footer: L('From Pehle Samjho: understand first, then solve.', 'पहले समझो से: पहले समझो, फिर हल करो।', 'ಪೆಹಲೆ ಸಮಝೋ: ಮೊದಲು ಅರ್ಥಮಾಡಿಕೋ, ನಂತರ ಉತ್ತರಿಸು.'),
  sep: L(', ', ', ', ', '),
};

function pickLang(lang) {
  return LANGS.includes(lang) ? lang : 'en';
}

function fill(template, vars) {
  return String(template).replace(/\{(\w+)\}/g, (m, k) => (vars && vars[k] != null ? String(vars[k]) : m));
}

function say(key, lang, vars) {
  const entry = MSG[key];
  if (!entry) throw new Error('Unknown message: ' + key);
  return fill(entry[pickLang(lang)], vars);
}

function childName(name, lang) {
  const clean = String(name || '').replace(/[<>{}]/g, '').trim().slice(0, 30);
  return clean || MSG.defaultName[pickLang(lang)];
}

// results: [{ id, trap, understood, attempts, firstTry }]
function buildReport({ name, lang, results }) {
  const l = pickLang(lang);
  const list = Array.isArray(results) ? results.slice(0, 50) : [];
  const total = list.length;
  const understood = list.filter((r) => r && r.understood).length;
  const first = list.filter((r) => r && r.understood && r.firstTry).length;
  const weakTraps = [];
  for (const r of list) {
    if (!r || !TRAP_NAMES[r.trap]) continue;
    const weak = !r.understood || Number(r.attempts) > 2;
    if (weak && !weakTraps.includes(r.trap)) weakTraps.push(r.trap);
  }
  const lines = [fill(REPORT.headline[l], { name: childName(name, l), understood, total, first })];
  if (weakTraps.length) {
    lines.push(fill(REPORT.weak[l], { list: weakTraps.slice(0, 2).map((t) => TRAP_NAMES[t][l]).join(REPORT.sep[l]) }));
    lines.push(fill(REPORT.tip[l], { tip: PARENT_TIPS[weakTraps[0]][l] }));
  } else if (total > 0) {
    lines.push(REPORT.allClear[l]);
  }
  return {
    text: lines.join(' '),
    shareText: lines.join('\n') + '\n\n' + REPORT.footer[l],
    total, understood, firstTry: first, weakTraps,
  };
}

module.exports = { LANGS, MSG, TRAP_NAMES, PARENT_TIPS, say, fill, pickLang, childName, buildReport };
