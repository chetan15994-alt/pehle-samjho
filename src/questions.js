'use strict';
// The built-in question bank. All puzzles are original (not copied from any
// textbook or contest). Each one has a known "trap": the small word that makes
// children misread the question. The `answer` field is used ONLY by the
// guardrail that stops any reply from revealing it. It is never sent to the browser.
//
// Rule groups: "c:<concept>" refers to src/lexicon.js, "e:<entity>" to the
// question's own names. "c:a|c:b" means either one.

const L = (en, hi, kn) => ({ en, hi, kn });

const QUESTIONS = [
  {
    id: 'q1', trap: 'fewer', level: 1, emoji: '🎈', answer: 2,
    text: L(
      'Riya has 5 balloons. Aman has 3 fewer balloons than Riya. How many balloons does Aman have?',
      'रिया के पास 5 गुब्बारे हैं। अमन के पास रिया से 3 गुब्बारे कम हैं। अमन के पास कितने गुब्बारे हैं?',
      'ರಿಯಾ ಬಳಿ 5 ಬಲೂನುಗಳಿವೆ. ಅಮನ್ ಬಳಿ ರಿಯಾಗಿಂತ 3 ಬಲೂನುಗಳು ಕಡಿಮೆ ಇವೆ. ಅಮನ್ ಬಳಿ ಎಷ್ಟು ಬಲೂನುಗಳಿವೆ?'
    ),
    entities: {
      riya: ['riya', 'ria', 'riyaa', 'रिया', 'ರಿಯಾ', 'ರಿಯ'],
      aman: ['aman', 'amaan', 'अमन', 'ಅಮನ', 'ಅಮನ್'],
    },
    misreads: [
      { type: 'missed_trap', all: ['c:total|c:add|c:more'], none: ['c:fewer'], hint: 'trap' },
      { type: 'wrong_target', all: ['e:riya', 'c:howMany'], none: ['e:aman'], hint: 'target' },
    ],
    understood: [{ all: ['e:aman', 'c:howMany'], none: ['c:total|c:add'] }],
    trapConcept: 'c:fewer',
    hints: {
      trap: L(
        "You said '{heard}'. But the question says '3 fewer than Riya'. Does Aman have more, or fewer?",
        "तुमने '{heard}' बोला। पर सवाल में लिखा है 'रिया से 3 कम'। अमन के पास ज़्यादा हैं या कम?",
        "ನೀನು '{heard}' ಅಂದೆ. ಆದರೆ ಪ್ರಶ್ನೆಯಲ್ಲಿ 'ರಿಯಾಗಿಂತ 3 ಕಡಿಮೆ' ಅಂತ ಇದೆ. ಅಮನ್ ಬಳಿ ಹೆಚ್ಚು ಇವೆಯಾ, ಕಡಿಮೆ ಇವೆಯಾ?"
      ),
      target: L(
        "We already know Riya has 5. Whose balloons is the question asking about?",
        'रिया के गुब्बारे तो हमें पता हैं, 5। सवाल किसके गुब्बारों के बारे में पूछ रहा है?',
        'ರಿಯಾ ಬಳಿ 5 ಬಲೂನುಗಳಿವೆ ಅಂತ ನಮಗೆ ಗೊತ್ತು. ಪ್ರಶ್ನೆ ಯಾರ ಬಲೂನುಗಳ ಬಗ್ಗೆ ಕೇಳುತ್ತಿದೆ?'
      ),
      what: L(
        'Good start! At the very end, who is the question asking about?',
        'अच्छी शुरुआत! अब बताओ, सवाल के आख़िर में किसके बारे में पूछा है?',
        'ಒಳ್ಳೆಯ ಪ್ರಾರಂಭ! ಪ್ರಶ್ನೆಯ ಕೊನೆಯಲ್ಲಿ ಯಾರ ಬಗ್ಗೆ ಕೇಳಿದ್ದಾರೆ?'
      ),
    },
    remind: L('Aman has fewer balloons than Riya', 'अमन के पास रिया से कम गुब्बारे हैं', 'ಅಮನ್ ಬಳಿ ರಿಯಾಗಿಂತ ಕಡಿಮೆ ಬಲೂನುಗಳಿವೆ'),
    picture: [
      { label: L('Riya', 'रिया', 'ರಿಯಾ'), emoji: '🎈', count: 5 },
      { label: L('Aman', 'अमन', 'ಅಮನ್'), emoji: '❓', note: L('3 fewer than Riya', 'रिया से 3 कम', 'ರಿಯಾಗಿಂತ 3 ಕಡಿಮೆ') },
    ],
    samples: {
      en: { wrong: 'Riya has 5 and Aman has 3, how many in total', right: 'Aman has 3 fewer than Riya, how many does Aman have' },
      hi: { wrong: 'रिया के 5 और अमन के 3, टोटल कितने', right: 'अमन के पास रिया से 3 कम हैं, अमन के पास कितने हैं' },
      kn: { wrong: 'ರಿಯಾ ಬಳಿ 5, ಅಮನ್ ಬಳಿ 3, ಒಟ್ಟು ಎಷ್ಟು', right: 'ಅಮನ್ ಬಳಿ ರಿಯಾಗಿಂತ 3 ಕಡಿಮೆ ಇವೆ, ಅಮನ್ ಬಳಿ ಎಷ್ಟು' },
    },
  },
  {
    id: 'q2', trap: 'more', level: 1, emoji: '🔵', answer: 6,
    text: L(
      'Kabir has 4 marbles. Meera has 2 more marbles than Kabir. How many marbles does Meera have?',
      'कबीर के पास 4 कंचे हैं। मीरा के पास कबीर से 2 कंचे ज़्यादा हैं। मीरा के पास कितने कंचे हैं?',
      'ಕಬೀರ್ ಬಳಿ 4 ಗೋಲಿಗಳಿವೆ. ಮೀರಾ ಬಳಿ ಕಬೀರ್‌ಗಿಂತ 2 ಗೋಲಿಗಳು ಹೆಚ್ಚು ಇವೆ. ಮೀರಾ ಬಳಿ ಎಷ್ಟು ಗೋಲಿಗಳಿವೆ?'
    ),
    entities: {
      kabir: ['kabir', 'kabeer', 'कबीर', 'ಕಬೀರ'],
      meera: ['meera', 'mira', 'मीरा', 'ಮೀರಾ', 'ಮೀರ'],
    },
    misreads: [
      { type: 'missed_trap', all: ['c:total|c:add'], none: ['c:more'], hint: 'trap' },
      { type: 'missed_trap', all: ['c:fewer'], none: ['c:more'], hint: 'trap' },
      { type: 'wrong_target', all: ['e:kabir', 'c:howMany'], none: ['e:meera'], hint: 'target' },
    ],
    understood: [{ all: ['e:meera', 'c:howMany'], none: ['c:total|c:add|c:fewer'] }],
    trapConcept: 'c:more',
    hints: {
      trap: L(
        "You said '{heard}'. Listen carefully: '2 more than Kabir'. Is the question asking to add both, or only about Meera?",
        "तुमने '{heard}' बोला। ध्यान से सुनो: 'कबीर से 2 ज़्यादा'। सवाल दोनों के कंचे जोड़ने को कह रहा है, या सिर्फ़ मीरा के बारे में पूछ रहा है?",
        "ನೀನು '{heard}' ಅಂದೆ. ಗಮನವಿಟ್ಟು ಕೇಳು: 'ಕಬೀರ್‌ಗಿಂತ 2 ಹೆಚ್ಚು'. ಪ್ರಶ್ನೆ ಇಬ್ಬರ ಗೋಲಿಗಳನ್ನು ಸೇರಿಸಲು ಹೇಳುತ್ತಿದೆಯಾ, ಅಥವಾ ಮೀರಾ ಬಗ್ಗೆ ಮಾತ್ರ ಕೇಳುತ್ತಿದೆಯಾ?"
      ),
      target: L(
        'We already know Kabir has 4. Whose marbles is the question asking about?',
        'कबीर के कंचे तो पता हैं, 4। सवाल किसके कंचे पूछ रहा है?',
        'ಕಬೀರ್ ಬಳಿ 4 ಗೋಲಿಗಳಿವೆ ಅಂತ ಗೊತ್ತು. ಪ್ರಶ್ನೆ ಯಾರ ಗೋಲಿಗಳ ಬಗ್ಗೆ ಕೇಳುತ್ತಿದೆ?'
      ),
      what: L(
        'Nice! At the end, who is the question asking about?',
        'अच्छा! सवाल में आख़िर में किसके बारे में पूछा है?',
        'ಚೆನ್ನಾಗಿದೆ! ಪ್ರಶ್ನೆಯ ಕೊನೆಯಲ್ಲಿ ಯಾರ ಬಗ್ಗೆ ಕೇಳಿದ್ದಾರೆ?'
      ),
    },
    remind: L('Meera has more marbles than Kabir', 'मीरा के पास कबीर से ज़्यादा कंचे हैं', 'ಮೀರಾ ಬಳಿ ಕಬೀರ್‌ಗಿಂತ ಹೆಚ್ಚು ಗೋಲಿಗಳಿವೆ'),
    picture: [
      { label: L('Kabir', 'कबीर', 'ಕಬೀರ್'), emoji: '🔵', count: 4 },
      { label: L('Meera', 'मीरा', 'ಮೀರಾ'), emoji: '❓', note: L('2 more than Kabir', 'कबीर से 2 ज़्यादा', 'ಕಬೀರ್‌ಗಿಂತ 2 ಹೆಚ್ಚು') },
    ],
    samples: {
      en: { wrong: 'Kabir has 4 and Meera has 2, how many altogether', right: 'Meera has 2 more than Kabir, how many does Meera have' },
      hi: { wrong: 'कबीर के 4 और मीरा के 2, दोनों मिलाके कितने', right: 'मीरा के पास कबीर से 2 ज्यादा हैं, मीरा के कितने हैं' },
      kn: { wrong: 'ಕಬೀರ್ 4, ಮೀರಾ 2, ಒಟ್ಟು ಎಷ್ಟು', right: 'ಮೀರಾ ಬಳಿ ಕಬೀರ್‌ಗಿಂತ 2 ಹೆಚ್ಚು, ಮೀರಾ ಬಳಿ ಎಷ್ಟು' },
    },
  },
  {
    id: 'q3', trap: 'compare', level: 2, emoji: '🥭', answer: 3,
    text: L(
      'Sita has 7 mangoes. Ravi has 4 mangoes. How many more mangoes does Sita have than Ravi?',
      'सीता के पास 7 आम हैं। रवि के पास 4 आम हैं। सीता के पास रवि से कितने आम ज़्यादा हैं?',
      'ಸೀತಾ ಬಳಿ 7 ಮಾವಿನಹಣ್ಣುಗಳಿವೆ. ರವಿ ಬಳಿ 4 ಮಾವಿನಹಣ್ಣುಗಳಿವೆ. ರವಿಗಿಂತ ಸೀತಾ ಬಳಿ ಎಷ್ಟು ಮಾವಿನಹಣ್ಣುಗಳು ಹೆಚ್ಚು ಇವೆ?'
    ),
    entities: {
      sita: ['sita', 'seeta', 'seetha', 'sitha', 'सीता', 'ಸೀತಾ', 'ಸೀತ'],
      ravi: ['ravi', 'रवि', 'ರವಿ'],
    },
    misreads: [
      { type: 'missed_trap', all: ['c:total|c:add'], none: ['c:more|c:difference|c:fewer'], hint: 'trap' },
      { type: 'wrong_target', all: ['e:sita|e:ravi', 'c:howMany'], none: ['c:more|c:difference|c:fewer'], hint: 'target' },
    ],
    understood: [{ all: ['c:more|c:difference|c:fewer', 'c:howMany'], none: ['c:total|c:add'] }],
    trapConcept: 'c:more|c:difference',
    hints: {
      trap: L(
        "You said '{heard}'. But the question is not asking to add their mangoes. Who has more, and how many more?",
        "तुमने '{heard}' बोला। पर सवाल दोनों के आम जोड़ने को नहीं कह रहा। किसके पास ज़्यादा हैं, और कितने ज़्यादा?",
        "ನೀನು '{heard}' ಅಂದೆ. ಆದರೆ ಪ್ರಶ್ನೆ ಇಬ್ಬರ ಮಾವಿನಹಣ್ಣುಗಳನ್ನು ಸೇರಿಸಲು ಹೇಳುತ್ತಿಲ್ಲ. ಯಾರ ಬಳಿ ಹೆಚ್ಚು ಇವೆ, ಮತ್ತು ಎಷ್ಟು ಹೆಚ್ಚು?"
      ),
      target: L(
        'We already know how many each of them has. What is the question asking about Sita and Ravi together?',
        'सीता और रवि के आम तो हमें पता हैं। सवाल सीता और रवि के बीच क्या पूछ रहा है?',
        'ಸೀತಾ ಮತ್ತು ರವಿ ಬಳಿ ಎಷ್ಟು ಇವೆ ಅಂತ ನಮಗೆ ಗೊತ್ತು. ಪ್ರಶ್ನೆ ಸೀತಾ ಮತ್ತು ರವಿ ನಡುವೆ ಏನು ಕೇಳುತ್ತಿದೆ?'
      ),
      what: L(
        "Nice! The question says 'how many more'. More than whom?",
        "अच्छा! सवाल में 'कितने ज़्यादा' लिखा है। किससे ज़्यादा?",
        "ಚೆನ್ನಾಗಿದೆ! ಪ್ರಶ್ನೆಯಲ್ಲಿ 'ಎಷ್ಟು ಹೆಚ್ಚು' ಅಂತ ಇದೆ. ಯಾರಿಗಿಂತ ಹೆಚ್ಚು?"
      ),
    },
    remind: L('we have to find how many more Sita has than Ravi', 'हमें पता करना है कि सीता के पास रवि से कितने ज़्यादा आम हैं', 'ಸೀತಾ ಬಳಿ ರವಿಗಿಂತ ಎಷ್ಟು ಹೆಚ್ಚು ಇವೆ ಅಂತ ಕಂಡುಹಿಡಿಯಬೇಕು'),
    picture: [
      { label: L('Sita', 'सीता', 'ಸೀತಾ'), emoji: '🥭', count: 7 },
      { label: L('Ravi', 'रवि', 'ರವಿ'), emoji: '🥭', count: 4 },
      { label: L('Question', 'सवाल', 'ಪ್ರಶ್ನೆ'), emoji: '⚖️', note: L('Compare, do not add', 'तुलना करो, जोड़ो मत', 'ಹೋಲಿಸು, ಕೂಡಿಸಬೇಡ') },
    ],
    samples: {
      en: { wrong: 'How many mangoes do Sita and Ravi have together', right: 'Sita has more, how many more mangoes than Ravi' },
      hi: { wrong: 'सीता और रवि के टोटल कितने आम', right: 'सीता के पास रवि से कितने ज्यादा आम हैं, यह पूछा है' },
      kn: { wrong: 'ಸೀತಾ ಮತ್ತು ರವಿ ಬಳಿ ಒಟ್ಟು ಎಷ್ಟು', right: 'ಸೀತಾ ಬಳಿ ರವಿಗಿಂತ ಎಷ್ಟು ಹೆಚ್ಚು ಇವೆ' },
    },
  },
  {
    id: 'q4', trap: 'each', level: 2, emoji: '🍽️', answer: 12,
    text: L(
      'There are 3 plates. Each plate has 4 laddoos. How many laddoos are there in all?',
      '3 थालियाँ हैं। हर थाली में 4 लड्डू हैं। कुल कितने लड्डू हैं?',
      '3 ತಟ್ಟೆಗಳಿವೆ. ಪ್ರತಿ ತಟ್ಟೆಯಲ್ಲಿ 4 ಲಡ್ಡುಗಳಿವೆ. ಒಟ್ಟು ಎಷ್ಟು ಲಡ್ಡುಗಳಿವೆ?'
    ),
    entities: {},
    misreads: [
      { type: 'missed_trap', all: ['c:add'], none: ['c:each'], hint: 'trap' },
      { type: 'wrong_target', all: ['c:one', 'c:howMany'], none: ['c:total|c:all|c:each'], hint: 'target' },
    ],
    understood: [{ all: ['c:total|c:all', 'c:howMany|c:laddoo'], none: ['c:add'] }],
    trapConcept: 'c:each',
    hints: {
      trap: L(
        "You said '{heard}'. But the question says 'each plate has 4'. Do we just add 3 and 4, or count the laddoos on every plate?",
        "तुमने '{heard}' बोला। पर सवाल में लिखा है 'हर थाली में 4 लड्डू'। तो क्या सिर्फ़ 3 और 4 जोड़ना है, या हर थाली के लड्डू गिनने हैं?",
        "ನೀನು '{heard}' ಅಂದೆ. ಆದರೆ ಪ್ರಶ್ನೆಯಲ್ಲಿ 'ಪ್ರತಿ ತಟ್ಟೆಯಲ್ಲಿ 4 ಲಡ್ಡು' ಅಂತ ಇದೆ. 3 ಮತ್ತು 4 ಕೂಡಿಸಬೇಕಾ, ಅಥವಾ ಎಲ್ಲಾ ತಟ್ಟೆಗಳ ಲಡ್ಡುಗಳನ್ನು ಎಣಿಸಬೇಕಾ?"
      ),
      target: L(
        'We know one plate has 4. Is the question about one plate, or all the plates?',
        'एक थाली के लड्डू तो पता हैं, 4। सवाल एक थाली के बारे में है या सारी थालियों के?',
        'ಒಂದು ತಟ್ಟೆಯಲ್ಲಿ 4 ಲಡ್ಡು ಅಂತ ಗೊತ್ತು. ಪ್ರಶ್ನೆ ಒಂದು ತಟ್ಟೆಯ ಬಗ್ಗೆಯಾ, ಎಲ್ಲಾ ತಟ್ಟೆಗಳ ಬಗ್ಗೆಯಾ?'
      ),
      what: L(
        'Nice! How many plates is the question asking about?',
        'अच्छा! सवाल कितनी थालियों के लड्डुओं के बारे में पूछ रहा है?',
        'ಚೆನ್ನಾಗಿದೆ! ಪ್ರಶ್ನೆ ಎಷ್ಟು ತಟ್ಟೆಗಳ ಲಡ್ಡುಗಳ ಬಗ್ಗೆ ಕೇಳುತ್ತಿದೆ?'
      ),
    },
    remind: L('each plate has 4, and we count the laddoos on all the plates', 'हर थाली में 4 लड्डू हैं, और हमें सारी थालियों के लड्डू गिनने हैं', 'ಪ್ರತಿ ತಟ್ಟೆಯಲ್ಲಿ 4 ಲಡ್ಡು, ಮತ್ತು ನಾವು ಎಲ್ಲಾ ತಟ್ಟೆಗಳ ಲಡ್ಡು ಎಣಿಸಬೇಕು'),
    picture: [
      { label: L('Plate 1', 'थाली 1', 'ತಟ್ಟೆ 1'), emoji: '🟠', count: 4 },
      { label: L('Plate 2', 'थाली 2', 'ತಟ್ಟೆ 2'), emoji: '🟠', count: 4 },
      { label: L('Plate 3', 'थाली 3', 'ತಟ್ಟೆ 3'), emoji: '🟠', count: 4 },
    ],
    samples: {
      en: { wrong: 'We have to add 3 and 4', right: 'Each plate has 4 laddoos, how many laddoos on all the plates' },
      hi: { wrong: '3 और 4 जोड़ना है', right: 'हर थाली में 4 लड्डू हैं, सब थालियों में कुल कितने लड्डू' },
      kn: { wrong: '3 ಮತ್ತು 4 ಕೂಡಿಸಬೇಕು', right: 'ಪ್ರತಿ ತಟ್ಟೆಯಲ್ಲಿ 4 ಲಡ್ಡು, ಎಲ್ಲಾ ತಟ್ಟೆಗಳಲ್ಲಿ ಒಟ್ಟು ಎಷ್ಟು ಲಡ್ಡು' },
    },
  },
  {
    id: 'q5', trap: 'left', level: 1, emoji: '🍬', answer: 5,
    text: L(
      'Neha had 9 sweets. She gave 4 sweets to her brother. How many sweets does Neha have now?',
      'नेहा के पास 9 मिठाइयाँ थीं। उसने 4 मिठाइयाँ अपने भाई को दे दीं। अब नेहा के पास कितनी मिठाइयाँ हैं?',
      'ನೇಹಾ ಬಳಿ 9 ಸಿಹಿತಿಂಡಿಗಳಿದ್ದವು. ಅವಳು 4 ಸಿಹಿತಿಂಡಿಗಳನ್ನು ತನ್ನ ತಮ್ಮನಿಗೆ ಕೊಟ್ಟಳು. ಈಗ ನೇಹಾ ಬಳಿ ಎಷ್ಟು ಸಿಹಿತಿಂಡಿಗಳಿವೆ?'
    ),
    entities: {
      neha: ['neha', 'nehaa', 'नेहा', 'ನೇಹಾ', 'ನೇಹ'],
    },
    misreads: [
      { type: 'wrong_target', all: ['c:brother', 'c:howMany'], none: ['e:neha|c:left|c:now'], hint: 'target' },
      { type: 'wrong_target', all: ['c:give', 'c:howMany'], none: ['c:left|c:now'], hint: 'target2' },
      { type: 'missed_trap', all: ['c:total|c:add|c:more'], none: ['c:left'], hint: 'trap' },
    ],
    understood: [{ all: ['c:left|c:now'], none: ['c:total|c:add'] }],
    trapConcept: 'c:left|c:give',
    hints: {
      trap: L(
        "You said '{heard}'. But Neha gave some sweets away. After giving, will she have more or fewer?",
        "तुमने '{heard}' बोला। पर नेहा ने मिठाइयाँ दे दीं। देने के बाद उसके पास ज़्यादा होंगी या कम?",
        "ನೀನು '{heard}' ಅಂದೆ. ಆದರೆ ನೇಹಾ ಸಿಹಿತಿಂಡಿಗಳನ್ನು ಕೊಟ್ಟುಬಿಟ್ಟಳು. ಕೊಟ್ಟ ಮೇಲೆ ಅವಳ ಬಳಿ ಹೆಚ್ಚು ಇರುತ್ತಾ, ಕಡಿಮೆ ಇರುತ್ತಾ?"
      ),
      target: L(
        'The question already tells us her brother got 4. Whose sweets is it asking about?',
        'भाई को कितनी मिलीं, वो तो सवाल में लिखा है, 4। सवाल किसकी मिठाइयों के बारे में पूछ रहा है?',
        'ತಮ್ಮನಿಗೆ ಎಷ್ಟು ಸಿಕ್ಕಿತು ಅಂತ ಪ್ರಶ್ನೆಯಲ್ಲೇ ಇದೆ, 4. ಪ್ರಶ್ನೆ ಯಾರ ಸಿಹಿತಿಂಡಿಗಳ ಬಗ್ಗೆ ಕೇಳುತ್ತಿದೆ?'
      ),
      target2: L(
        "We already know she gave 4. The question says 'now'. Who is it asking about now?",
        "कितनी दीं, वो तो हमें पता है, 4। सवाल में 'अब' लिखा है। अब किसके बारे में पूछ रहा है?",
        "ಎಷ್ಟು ಕೊಟ್ಟಳು ಅಂತ ನಮಗೆ ಗೊತ್ತು, 4. ಪ್ರಶ್ನೆಯಲ್ಲಿ 'ಈಗ' ಅಂತ ಇದೆ. ಈಗ ಯಾರ ಬಗ್ಗೆ ಕೇಳುತ್ತಿದೆ?"
      ),
      what: L(
        'Nice! Is the question asking about before, or about now?',
        'अच्छा! सवाल पहले की बात पूछ रहा है या अब की?',
        'ಚೆನ್ನಾಗಿದೆ! ಪ್ರಶ್ನೆ ಮೊದಲಿನದನ್ನು ಕೇಳುತ್ತಿದೆಯಾ, ಈಗಿನದನ್ನಾ?'
      ),
    },
    remind: L('Neha gave 4 away, and we need what she has left now', 'नेहा ने 4 मिठाइयाँ दे दीं, हमें पता करना है अब उसके पास कितनी बचीं', 'ನೇಹಾ 4 ಕೊಟ್ಟಳು, ಈಗ ಅವಳ ಬಳಿ ಎಷ್ಟು ಉಳಿದಿವೆ ಅಂತ ಕಂಡುಹಿಡಿಯಬೇಕು'),
    picture: [
      { label: L('Neha had', 'नेहा के पास थीं', 'ನೇಹಾ ಬಳಿ ಇದ್ದವು'), emoji: '🍬', count: 9 },
      { label: L('Gave to brother', 'भाई को दीं', 'ತಮ್ಮನಿಗೆ ಕೊಟ್ಟಳು'), emoji: '🍬', count: 4, faded: true },
      { label: L('Neha now', 'नेहा के पास अब', 'ನೇಹಾ ಬಳಿ ಈಗ'), emoji: '❓' },
    ],
    samples: {
      en: { wrong: 'How many sweets did her brother get', right: 'Neha gave away 4, how many sweets does Neha have now' },
      hi: { wrong: 'भाई को कितनी मिलीं', right: 'नेहा ने 4 दे दीं, अब नेहा के पास कितनी बचीं' },
      kn: { wrong: 'ತಮ್ಮನಿಗೆ ಎಷ್ಟು ಸಿಕ್ಕಿತು', right: 'ನೇಹಾ 4 ಕೊಟ್ಟಳು, ಈಗ ನೇಹಾ ಬಳಿ ಎಷ್ಟು ಉಳಿದಿವೆ' },
    },
  },
  {
    id: 'q6', trap: 'not', level: 2, emoji: '⚽', answer: 5,
    text: L(
      'There are 8 children in a park. 3 of them are not playing. How many children are playing?',
      'पार्क में 8 बच्चे हैं। उनमें से 3 बच्चे नहीं खेल रहे हैं। कितने बच्चे खेल रहे हैं?',
      'ಉದ್ಯಾನದಲ್ಲಿ 8 ಮಕ್ಕಳಿದ್ದಾರೆ. ಅವರಲ್ಲಿ 3 ಮಕ್ಕಳು ಆಡುತ್ತಿಲ್ಲ. ಎಷ್ಟು ಮಕ್ಕಳು ಆಡುತ್ತಿದ್ದಾರೆ?'
    ),
    entities: {},
    misreads: [
      { type: 'wrong_target', all: ['c:not', 'c:playing'], none: [], hint: 'target' },
      { type: 'wrong_target', all: ['c:children|c:total|c:all', 'c:howMany'], none: ['c:playing'], hint: 'target2' },
    ],
    understood: [{ all: ['c:playing', 'c:howMany|c:children'], none: ['c:not'] }],
    trapConcept: 'c:playing',
    hints: {
      target: L(
        "You said '{heard}'. We already know 3 children are not playing. Which children is the question asking about?",
        "तुमने '{heard}' बोला। जो बच्चे नहीं खेल रहे, वो तो 3 हैं, यह पता है। सवाल किन बच्चों के बारे में पूछ रहा है?",
        "ನೀನು '{heard}' ಅಂದೆ. ಆಡದ ಮಕ್ಕಳು 3 ಅಂತ ನಮಗೆ ಗೊತ್ತು. ಪ್ರಶ್ನೆ ಯಾವ ಮಕ್ಕಳ ಬಗ್ಗೆ ಕೇಳುತ್ತಿದೆ?"
      ),
      target2: L(
        'We know there are 8 children in the park. Which children does the question want us to count?',
        'पार्क में कुल 8 बच्चे हैं, यह तो पता है। सवाल किन बच्चों को गिनने को कह रहा है?',
        'ಉದ್ಯಾನದಲ್ಲಿ ಒಟ್ಟು 8 ಮಕ್ಕಳು ಅಂತ ಗೊತ್ತು. ಪ್ರಶ್ನೆ ಯಾವ ಮಕ್ಕಳನ್ನು ಎಣಿಸಲು ಹೇಳುತ್ತಿದೆ?'
      ),
      what: L(
        'Nice! Is the question about the children who are playing, or the ones who are not?',
        'अच्छा! सवाल खेलने वाले बच्चों के बारे में है या न खेलने वालों के?',
        'ಚೆನ್ನಾಗಿದೆ! ಪ್ರಶ್ನೆ ಆಡುತ್ತಿರುವ ಮಕ್ಕಳ ಬಗ್ಗೆಯಾ, ಆಡದವರ ಬಗ್ಗೆಯಾ?'
      ),
    },
    remind: L('we count only the children who are playing', 'हमें सिर्फ़ खेलने वाले बच्चे गिनने हैं', 'ನಾವು ಆಡುತ್ತಿರುವ ಮಕ್ಕಳನ್ನು ಮಾತ್ರ ಎಣಿಸಬೇಕು'),
    picture: [
      { label: L('In the park', 'पार्क में', 'ಉದ್ಯಾನದಲ್ಲಿ'), emoji: '🧒', count: 8 },
      { label: L('Not playing', 'नहीं खेल रहे', 'ಆಡುತ್ತಿಲ್ಲ'), emoji: '🪑', count: 3 },
      { label: L('Playing', 'खेल रहे', 'ಆಡುತ್ತಿದ್ದಾರೆ'), emoji: '❓' },
    ],
    samples: {
      en: { wrong: 'How many children are not playing', right: 'We need to find how many children are playing' },
      hi: { wrong: 'कितने बच्चे नहीं खेल रहे', right: 'कितने बच्चे खेल रहे हैं, वो पूछा है' },
      kn: { wrong: 'ಎಷ್ಟು ಮಕ್ಕಳು ಆಡುತ್ತಿಲ್ಲ', right: 'ಎಷ್ಟು ಮಕ್ಕಳು ಆಡುತ್ತಿದ್ದಾರೆ ಅಂತ ಕೇಳಿದ್ದಾರೆ' },
    },
  },
  {
    id: 'q7', trap: 'behind', level: 2, emoji: '🚶', answer: 2,
    text: L(
      '5 children are standing in a line. Tina is third from the front. How many children are behind Tina?',
      '5 बच्चे एक लाइन में खड़े हैं। टीना आगे से तीसरे नंबर पर है। टीना के पीछे कितने बच्चे हैं?',
      '5 ಮಕ್ಕಳು ಸಾಲಿನಲ್ಲಿ ನಿಂತಿದ್ದಾರೆ. ಟೀನಾ ಮುಂದಿನಿಂದ ಮೂರನೆಯವಳು. ಟೀನಾಳ ಹಿಂದೆ ಎಷ್ಟು ಮಕ್ಕಳಿದ್ದಾರೆ?'
    ),
    entities: {
      tina: ['tina', 'teena', 'टीना', 'ಟೀನಾ', 'ಟೀನ'],
    },
    misreads: [
      { type: 'missed_trap', all: ['c:front'], none: ['c:behind'], hint: 'trap' },
      { type: 'wrong_target', all: ['c:position'], none: ['c:behind|c:howMany'], hint: 'target' },
    ],
    understood: [{ all: ['c:behind', 'c:howMany|e:tina|c:children'], none: [] }],
    trapConcept: 'c:behind',
    hints: {
      trap: L(
        "You said '{heard}'. Listen carefully: is the question about the children in front of Tina, or behind her?",
        "तुमने '{heard}' बोला। ध्यान से सुनो: सवाल टीना के आगे वालों के बारे में है या पीछे वालों के?",
        "ನೀನು '{heard}' ಅಂದೆ. ಗಮನವಿಟ್ಟು ಕೇಳು: ಪ್ರಶ್ನೆ ಟೀನಾಳ ಮುಂದೆ ಇರುವವರ ಬಗ್ಗೆಯಾ, ಹಿಂದೆ ಇರುವವರ ಬಗ್ಗೆಯಾ?"
      ),
      target: L(
        'The question already tells us Tina is third. Which side of Tina is it asking about?',
        'टीना तीसरे नंबर पर है, यह तो सवाल में लिखा है। सवाल टीना के किस तरफ़ के बच्चों के बारे में पूछ रहा है?',
        'ಟೀನಾ ಮೂರನೆಯವಳು ಅಂತ ಪ್ರಶ್ನೆಯಲ್ಲೇ ಇದೆ. ಪ್ರಶ್ನೆ ಟೀನಾಳ ಯಾವ ಕಡೆಯ ಮಕ್ಕಳ ಬಗ್ಗೆ ಕೇಳುತ್ತಿದೆ?'
      ),
      what: L(
        'Nice! Is the question about the children in front of Tina, or behind her?',
        'अच्छा! सवाल टीना के आगे वालों के बारे में है या पीछे वालों के?',
        'ಚೆನ್ನಾಗಿದೆ! ಪ್ರಶ್ನೆ ಟೀನಾಳ ಮುಂದೆಯವರ ಬಗ್ಗೆಯಾ, ಹಿಂದೆಯವರ ಬಗ್ಗೆಯಾ?'
      ),
    },
    remind: L('we count the children behind Tina', 'हमें टीना के पीछे वाले बच्चे गिनने हैं', 'ನಾವು ಟೀನಾಳ ಹಿಂದೆ ಇರುವ ಮಕ್ಕಳನ್ನು ಎಣಿಸಬೇಕು'),
    picture: [
      { label: L('Front', 'आगे', 'ಮುಂದೆ'), emoji: '➡️', note: L('Tina is 3rd from the front', 'टीना आगे से तीसरी है', 'ಟೀನಾ ಮುಂದಿನಿಂದ ಮೂರನೆಯವಳು') },
      { label: L('Line', 'लाइन', 'ಸಾಲು'), emoji: '🧒', count: 5 },
      { label: L('Behind Tina', 'टीना के पीछे', 'ಟೀನಾಳ ಹಿಂದೆ'), emoji: '❓' },
    ],
    samples: {
      en: { wrong: 'How many children are in front of Tina', right: 'How many kids are standing behind Tina' },
      hi: { wrong: 'टीना के आगे कितने बच्चे', right: 'टीना के पीछे कितने बच्चे हैं' },
      kn: { wrong: 'ಟೀನಾಳ ಮುಂದೆ ಎಷ್ಟು ಮಕ್ಕಳು', right: 'ಟೀನಾಳ ಹಿಂದೆ ಎಷ್ಟು ಮಕ್ಕಳು' },
    },
  },
  {
    id: 'q8', trap: 'younger', level: 2, emoji: '🎂', answer: 5,
    text: L(
      'Arjun is 7 years old. His sister is 2 years younger than him. How old is his sister?',
      'अर्जुन 7 साल का है। उसकी बहन उससे 2 साल छोटी है। उसकी बहन कितने साल की है?',
      'ಅರ್ಜುನ್‌ಗೆ 7 ವರ್ಷ. ಅವನ ತಂಗಿ ಅವನಿಗಿಂತ 2 ವರ್ಷ ಚಿಕ್ಕವಳು. ಅವನ ತಂಗಿಗೆ ಎಷ್ಟು ವರ್ಷ?'
    ),
    entities: {
      arjun: ['arjun', 'arjuna', 'अर्जुन', 'ಅರ್ಜುನ'],
    },
    misreads: [
      { type: 'missed_trap', all: ['c:older'], none: ['c:younger'], hint: 'trap' },
      { type: 'wrong_target', all: ['e:arjun', 'c:age|c:howMany'], none: ['c:sister'], hint: 'target' },
    ],
    understood: [{ all: ['c:sister', 'c:age|c:howMany'], none: ['c:older'] }],
    trapConcept: 'c:younger',
    hints: {
      trap: L(
        "You said '{heard}'. But the question says '2 years younger'. Is his sister older or younger than Arjun?",
        "तुमने '{heard}' बोला। पर सवाल में लिखा है '2 साल छोटी'। बहन अर्जुन से बड़ी है या छोटी?",
        "ನೀನು '{heard}' ಅಂದೆ. ಆದರೆ ಪ್ರಶ್ನೆಯಲ್ಲಿ '2 ವರ್ಷ ಚಿಕ್ಕವಳು' ಅಂತ ಇದೆ. ತಂಗಿ ಅರ್ಜುನ್‌ಗಿಂತ ದೊಡ್ಡವಳಾ, ಚಿಕ್ಕವಳಾ?"
      ),
      target: L(
        'We already know Arjun is 7. Whose age is the question asking about?',
        'अर्जुन की उम्र तो पता है, 7 साल। सवाल किसकी उम्र पूछ रहा है?',
        'ಅರ್ಜುನ್‌ಗೆ 7 ವರ್ಷ ಅಂತ ಗೊತ್ತು. ಪ್ರಶ್ನೆ ಯಾರ ವಯಸ್ಸು ಕೇಳುತ್ತಿದೆ?'
      ),
      what: L(
        'Nice! Whose age does the question ask for?',
        'अच्छा! सवाल में किसकी उम्र पूछी है?',
        'ಚೆನ್ನಾಗಿದೆ! ಪ್ರಶ್ನೆಯಲ್ಲಿ ಯಾರ ವಯಸ್ಸು ಕೇಳಿದ್ದಾರೆ?'
      ),
    },
    remind: L('his sister is 2 years younger than Arjun', 'बहन अर्जुन से 2 साल छोटी है', 'ತಂಗಿ ಅರ್ಜುನ್‌ಗಿಂತ 2 ವರ್ಷ ಚಿಕ್ಕವಳು'),
    picture: [
      { label: L('Arjun', 'अर्जुन', 'ಅರ್ಜುನ್'), emoji: '🎂', note: L('7 years', '7 साल', '7 ವರ್ಷ') },
      { label: L('Sister', 'बहन', 'ತಂಗಿ'), emoji: '❓', note: L('2 years younger', '2 साल छोटी', '2 ವರ್ಷ ಚಿಕ್ಕವಳು') },
    ],
    samples: {
      en: { wrong: 'His sister is 2 years older, how old is she', right: 'The sister is 2 years younger than Arjun, how old is the sister' },
      hi: { wrong: 'बहन 2 साल बड़ी है, उसकी उम्र कितनी', right: 'बहन अर्जुन से 2 साल छोटी है, बहन की उम्र कितनी है' },
      kn: { wrong: 'ತಂಗಿ 2 ವರ್ಷ ದೊಡ್ಡವಳು, ಅವಳಿಗೆ ಎಷ್ಟು ವರ್ಷ', right: 'ತಂಗಿ ಅರ್ಜುನ್‌ಗಿಂತ 2 ವರ್ಷ ಚಿಕ್ಕವಳು, ತಂಗಿಗೆ ಎಷ್ಟು ವರ್ಷ' },
    },
  },
  {
    id: 'q9', trap: 'twice', level: 3, emoji: '✏️', answer: 6,
    text: L(
      'Ali has 3 pencils. Zoya has twice as many pencils as Ali. How many pencils does Zoya have?',
      'अली के पास 3 पेंसिलें हैं। ज़ोया के पास अली से दोगुनी पेंसिलें हैं। ज़ोया के पास कितनी पेंसिलें हैं?',
      'ಅಲಿ ಬಳಿ 3 ಪೆನ್ಸಿಲ್‌ಗಳಿವೆ. ಜೋಯಾ ಬಳಿ ಅಲಿಗಿಂತ ಎರಡು ಪಟ್ಟು ಪೆನ್ಸಿಲ್‌ಗಳಿವೆ. ಜೋಯಾ ಬಳಿ ಎಷ್ಟು ಪೆನ್ಸಿಲ್‌ಗಳಿವೆ?'
    ),
    entities: {
      ali: ['ali', 'aali', 'अली', 'ಅಲಿ'],
      zoya: ['zoya', 'joya', 'zoyaa', 'जोया', 'ಜೋಯಾ', 'ಜೋಯ', 'ಝೋಯಾ'],
    },
    misreads: [
      { type: 'missed_trap', all: ['c:twoMore'], none: ['c:twice'], hint: 'trap' },
      { type: 'missed_trap', all: ['c:total|c:add'], none: ['c:twice'], hint: 'trap' },
      { type: 'wrong_target', all: ['e:ali', 'c:howMany'], none: ['e:zoya'], hint: 'target' },
    ],
    understood: [{ all: ['e:zoya', 'c:howMany'], none: ['c:twoMore|c:total|c:add'] }],
    trapConcept: 'c:twice',
    hints: {
      trap: L(
        "You said '{heard}'. But the question doesn't say '2 more'. It says 'twice as many'. What does twice mean?",
        "तुमने '{heard}' बोला। पर सवाल में '2 ज़्यादा' नहीं, 'दोगुनी' लिखा है। दोगुना का मतलब क्या होता है?",
        "ನೀನು '{heard}' ಅಂದೆ. ಆದರೆ ಪ್ರಶ್ನೆಯಲ್ಲಿ '2 ಹೆಚ್ಚು' ಅಲ್ಲ, 'ಎರಡು ಪಟ್ಟು' ಅಂತ ಇದೆ. ಎರಡು ಪಟ್ಟು ಅಂದರೆ ಏನು?"
      ),
      target: L(
        'We already know Ali has 3. Whose pencils is the question asking about?',
        'अली की पेंसिलें तो पता हैं, 3। सवाल किसकी पेंसिलें पूछ रहा है?',
        'ಅಲಿ ಬಳಿ 3 ಪೆನ್ಸಿಲ್ ಅಂತ ಗೊತ್ತು. ಪ್ರಶ್ನೆ ಯಾರ ಪೆನ್ಸಿಲ್‌ಗಳ ಬಗ್ಗೆ ಕೇಳುತ್ತಿದೆ?'
      ),
      what: L(
        'Nice! Who is the question about, and how does she compare with Ali?',
        'अच्छा! सवाल किसके बारे में है, और उसके पास अली से कैसे ज़्यादा हैं?',
        'ಚೆನ್ನಾಗಿದೆ! ಪ್ರಶ್ನೆ ಯಾರ ಬಗ್ಗೆ, ಮತ್ತು ಅವಳ ಬಳಿ ಅಲಿಗಿಂತ ಹೇಗೆ ಹೆಚ್ಚು ಇವೆ?'
      ),
    },
    remind: L("Zoya has twice Ali's pencils, which means Ali's amount two times", 'ज़ोया के पास अली से दोगुनी पेंसिलें हैं, यानी अली जितनी, दो बार', 'ಜೋಯಾ ಬಳಿ ಅಲಿಗಿಂತ ಎರಡು ಪಟ್ಟು ಪೆನ್ಸಿಲ್‌ಗಳಿವೆ'),
    picture: [
      { label: L('Ali', 'अली', 'ಅಲಿ'), emoji: '✏️', count: 3 },
      { label: L('Zoya', 'ज़ोया', 'ಜೋಯಾ'), emoji: '❓', note: L("Ali's pencils, two times", 'अली जितनी, दो बार', 'ಅಲಿಯಷ್ಟು, ಎರಡು ಸಲ') },
    ],
    samples: {
      en: { wrong: 'Zoya has 2 more pencils than Ali', right: "Zoya has double Ali's pencils, how many does Zoya have" },
      hi: { wrong: 'ज़ोया के पास अली से 2 ज़्यादा पेंसिल हैं', right: 'ज़ोया के पास अली से दोगुनी पेंसिलें हैं, ज़ोया के कितनी हैं' },
      kn: { wrong: 'ಜೋಯಾ ಬಳಿ ಅಲಿಗಿಂತ 2 ಹೆಚ್ಚು ಪೆನ್ಸಿಲ್', right: 'ಜೋಯಾ ಬಳಿ ಅಲಿಗಿಂತ ಎರಡು ಪಟ್ಟು ಪೆನ್ಸಿಲ್, ಜೋಯಾ ಬಳಿ ಎಷ್ಟು' },
    },
  },
  {
    id: 'q10', trap: 'legs', level: 3, emoji: '🐄', answer: 14,
    text: L(
      'A farm has 2 cows and 3 hens. How many legs are there in all?',
      'एक खेत में 2 गायें और 3 मुर्गियाँ हैं। कुल कितने पैर हैं?',
      'ಒಂದು ತೋಟದಲ್ಲಿ 2 ಹಸುಗಳು ಮತ್ತು 3 ಕೋಳಿಗಳಿವೆ. ಒಟ್ಟು ಎಷ್ಟು ಕಾಲುಗಳಿವೆ?'
    ),
    entities: {},
    misreads: [
      { type: 'wrong_target', all: ['c:howMany|c:total', 'c:animals|c:cowHen'], none: ['c:legs'], hint: 'target' },
    ],
    understood: [{ all: ['c:legs'], none: [] }],
    trapConcept: 'c:legs',
    hints: {
      target: L(
        'We can count the animals: 2 cows and 3 hens. But is the question asking us to count animals, or something else?',
        'जानवर तो गिन सकते हैं, 2 गाय और 3 मुर्गियाँ। पर सवाल जानवर गिनने को कह रहा है, या कुछ और?',
        'ಪ್ರಾಣಿಗಳನ್ನು ಎಣಿಸಬಹುದು, 2 ಹಸು ಮತ್ತು 3 ಕೋಳಿ. ಆದರೆ ಪ್ರಶ್ನೆ ಪ್ರಾಣಿಗಳನ್ನು ಎಣಿಸಲು ಹೇಳುತ್ತಿದೆಯಾ, ಬೇರೆ ಏನನ್ನಾದರೂ?'
      ),
      what: L(
        'Nice! At the end, what does the question ask us to count?',
        'अच्छा! सवाल के आख़िर में क्या गिनने को कहा है?',
        'ಚೆನ್ನಾಗಿದೆ! ಪ್ರಶ್ನೆಯ ಕೊನೆಯಲ್ಲಿ ಏನನ್ನು ಎಣಿಸಲು ಹೇಳಿದ್ದಾರೆ?'
      ),
    },
    remind: L('we count legs, not animals', 'हमें जानवर नहीं, उनके पैर गिनने हैं', 'ನಾವು ಪ್ರಾಣಿಗಳನ್ನಲ್ಲ, ಅವುಗಳ ಕಾಲುಗಳನ್ನು ಎಣಿಸಬೇಕು'),
    picture: [
      { label: L('Cows', 'गायें', 'ಹಸುಗಳು'), emoji: '🐄', count: 2 },
      { label: L('Hens', 'मुर्गियाँ', 'ಕೋಳಿಗಳು'), emoji: '🐔', count: 3 },
      { label: L('Count', 'गिनो', 'ಎಣಿಸು'), emoji: '🦵', note: L('Legs, not animals', 'पैर, जानवर नहीं', 'ಕಾಲುಗಳು, ಪ್ರಾಣಿಗಳಲ್ಲ') },
    ],
    samples: {
      en: { wrong: 'How many animals are there', right: 'How many legs are there altogether' },
      hi: { wrong: 'कितने जानवर हैं', right: 'सब जानवरों के कुल कितने पैर हैं' },
      kn: { wrong: 'ಎಷ್ಟು ಪ್ರಾಣಿಗಳಿವೆ', right: 'ಒಟ್ಟು ಎಷ್ಟು ಕಾಲುಗಳಿವೆ' },
    },
  },
  {
    id: 'q11', trap: 'extra', level: 3, emoji: '🔴', answer: 6,
    text: L(
      'Raju has 6 red balls and 4 blue balls. He gives all the blue balls to his friend. How many red balls does Raju have now?',
      'राजू के पास 6 लाल गेंदें और 4 नीली गेंदें हैं। उसने सारी नीली गेंदें अपने दोस्त को दे दीं। अब राजू के पास कितनी लाल गेंदें हैं?',
      'ರಾಜು ಬಳಿ 6 ಕೆಂಪು ಚೆಂಡುಗಳು ಮತ್ತು 4 ನೀಲಿ ಚೆಂಡುಗಳಿವೆ. ಅವನು ಎಲ್ಲಾ ನೀಲಿ ಚೆಂಡುಗಳನ್ನು ತನ್ನ ಸ್ನೇಹಿತನಿಗೆ ಕೊಟ್ಟನು. ಈಗ ರಾಜು ಬಳಿ ಎಷ್ಟು ಕೆಂಪು ಚೆಂಡುಗಳಿವೆ?'
    ),
    entities: {
      raju: ['raju', 'raaju', 'राजू', 'ರಾಜು'],
    },
    misreads: [
      { type: 'wrong_target', all: ['c:blue', 'c:howMany'], none: ['c:red'], hint: 'target' },
      { type: 'missed_trap', all: ['c:total|c:all|c:add'], none: ['c:red'], hint: 'trap' },
    ],
    understood: [{ all: ['c:red', 'c:howMany|c:left|c:now'], none: [] }],
    trapConcept: 'c:red',
    hints: {
      target: L(
        'Raju already gave the blue balls away. Which colour is the question asking about?',
        'नीली गेंदें तो राजू ने दे दीं। सवाल किस रंग की गेंदों के बारे में पूछ रहा है?',
        'ನೀಲಿ ಚೆಂಡುಗಳನ್ನು ರಾಜು ಕೊಟ್ಟುಬಿಟ್ಟ. ಪ್ರಶ್ನೆ ಯಾವ ಬಣ್ಣದ ಚೆಂಡುಗಳ ಬಗ್ಗೆ ಕೇಳುತ್ತಿದೆ?'
      ),
      trap: L(
        "You said '{heard}'. But the question is not about all the balls. Which colour does it ask about?",
        "तुमने '{heard}' बोला। पर सवाल सारी गेंदों के बारे में नहीं है। किस रंग की गेंदें पूछी हैं?",
        "ನೀನು '{heard}' ಅಂದೆ. ಆದರೆ ಪ್ರಶ್ನೆ ಎಲ್ಲಾ ಚೆಂಡುಗಳ ಬಗ್ಗೆ ಅಲ್ಲ. ಯಾವ ಬಣ್ಣದ ಚೆಂಡುಗಳನ್ನು ಕೇಳಿದ್ದಾರೆ?"
      ),
      what: L(
        'Nice! Which colour of balls is the question about?',
        'अच्छा! सवाल किस रंग की गेंदों के बारे में है?',
        'ಚೆನ್ನಾಗಿದೆ! ಪ್ರಶ್ನೆ ಯಾವ ಬಣ್ಣದ ಚೆಂಡುಗಳ ಬಗ್ಗೆ ಇದೆ?'
      ),
    },
    remind: L('the question is only about the red balls; the blue ones are extra information', 'सवाल सिर्फ़ लाल गेंदों के बारे में है, नीली वाली बात ध्यान भटकाने के लिए है', 'ಪ್ರಶ್ನೆ ಕೆಂಪು ಚೆಂಡುಗಳ ಬಗ್ಗೆ ಮಾತ್ರ, ನೀಲಿ ಚೆಂಡುಗಳ ವಿಷಯ ಹೆಚ್ಚುವರಿ ಮಾಹಿತಿ'),
    picture: [
      { label: L('Red', 'लाल', 'ಕೆಂಪು'), emoji: '🔴', count: 6 },
      { label: L('Blue, given away', 'नीली, दे दीं', 'ನೀಲಿ, ಕೊಟ್ಟನು'), emoji: '🔵', count: 4, faded: true },
      { label: L('Question asks', 'सवाल पूछता है', 'ಪ್ರಶ್ನೆ ಕೇಳುವುದು'), emoji: '❓', note: L('Which colour?', 'कौन सा रंग?', 'ಯಾವ ಬಣ್ಣ?') },
    ],
    samples: {
      en: { wrong: 'How many balls are there in total', right: 'How many red balls does Raju have now' },
      hi: { wrong: 'टोटल कितनी गेंदें हैं', right: 'राजू के पास अब कितनी लाल गेंदें हैं' },
      kn: { wrong: 'ಒಟ್ಟು ಎಷ್ಟು ಚೆಂಡುಗಳಿವೆ', right: 'ರಾಜು ಬಳಿ ಈಗ ಎಷ್ಟು ಕೆಂಪು ಚೆಂಡುಗಳಿವೆ' },
    },
  },
  {
    id: 'q12', trap: 'except', level: 4, emoji: '🐑', answer: 9, grownUp: true,
    text: L(
      'A farmer has 17 sheep. All but 9 run away. How many sheep are left?',
      'एक किसान के पास 17 भेड़ें हैं। 9 को छोड़कर बाकी सब भेड़ें भाग गईं। कितनी भेड़ें बचीं?',
      'ಒಬ್ಬ ರೈತನ ಬಳಿ 17 ಕುರಿಗಳಿವೆ. 9 ಕುರಿಗಳನ್ನು ಬಿಟ್ಟು ಉಳಿದೆಲ್ಲವೂ ಓಡಿಹೋದವು. ಎಷ್ಟು ಕುರಿಗಳು ಉಳಿದಿವೆ?'
    ),
    entities: {},
    misreads: [
      { type: 'missed_trap', all: ['c:ranAway'], none: ['c:except|c:stay|c:not'], hint: 'trap', heardWindow: 2 },
      { type: 'missed_trap', all: ['c:fewer'], none: ['c:except|c:stay|c:not'], hint: 'trap' },
      { type: 'missed_trap', all: ['c:add|c:total'], none: ['c:except|c:stay'], hint: 'trap' },
    ],
    understood: [
      { all: ['c:except|c:stay', 'c:left|c:howMany'], none: [] },
      { all: ['c:not', 'c:ranAway'], none: [] },
    ],
    trapConcept: 'c:except',
    hints: {
      trap: L(
        "You said '{heard}'. Listen again: 'all BUT 9 run away'. So which sheep ran away, and which ones stayed?",
        "तुमने '{heard}' बोला। फिर से सुनो: '9 को छोड़कर बाकी सब भाग गईं'। तो कौन सी भेड़ें भागीं, और कौन सी रुकीं?",
        "ನೀನು '{heard}' ಅಂದೆ. ಮತ್ತೆ ಕೇಳು: '9 ಕುರಿಗಳನ್ನು ಬಿಟ್ಟು ಉಳಿದೆಲ್ಲವೂ ಓಡಿಹೋದವು'. ಹಾಗಾದರೆ ಯಾವುವು ಓಡಿಹೋದವು, ಯಾವುವು ಉಳಿದವು?"
      ),
      what: L(
        'Nice! Is the question about the sheep that ran away, or the ones still there?',
        'अच्छा! सवाल भागी हुई भेड़ों के बारे में है या बची हुई भेड़ों के?',
        'ಚೆನ್ನಾಗಿದೆ! ಪ್ರಶ್ನೆ ಓಡಿಹೋದ ಕುರಿಗಳ ಬಗ್ಗೆಯಾ, ಉಳಿದ ಕುರಿಗಳ ಬಗ್ಗೆಯಾ?'
      ),
    },
    remind: L("'all but 9' means every sheep except 9 ran away", "'9 को छोड़कर सब' का मतलब है 9 के अलावा सब भाग गईं", "'9 ಬಿಟ್ಟು ಎಲ್ಲವೂ' ಅಂದರೆ 9 ಬಿಟ್ಟು ಉಳಿದವು ಓಡಿಹೋದವು"),
    picture: [
      { label: L('Sheep', 'भेड़ें', 'ಕುರಿಗಳು'), emoji: '🐑', count: 17 },
      { label: L('Read again', 'फिर पढ़ो', 'ಮತ್ತೆ ಓದು'), emoji: '🔎', note: L('ALL BUT 9 ran away', '9 को छोड़कर सब भागीं', '9 ಬಿಟ್ಟು ಎಲ್ಲವೂ ಓಡಿಹೋದವು') },
    ],
    samples: {
      en: { wrong: '9 sheep ran away, how many are left', right: 'All except 9 ran away, how many are left' },
      hi: { wrong: '9 भेड़ें भाग गईं, कितनी बचीं', right: '9 को छोड़कर सब भाग गईं, कितनी बचीं' },
      kn: { wrong: '9 ಕುರಿಗಳು ಓಡಿಹೋದವು, ಎಷ್ಟು ಉಳಿದಿವೆ', right: '9 ಬಿಟ್ಟು ಎಲ್ಲಾ ಓಡಿಹೋದವು, ಎಷ್ಟು ಉಳಿದಿವೆ' },
    },
  },
];

const BY_ID = Object.fromEntries(QUESTIONS.map((q) => [q.id, q]));

// What the browser is allowed to see: no answers, no rules.
function publicQuestion(q) {
  return {
    id: q.id, trap: q.trap, level: q.level, emoji: q.emoji, grownUp: !!q.grownUp,
    text: q.text, picture: q.picture, samples: q.samples,
  };
}

module.exports = { QUESTIONS, BY_ID, publicQuestion };
