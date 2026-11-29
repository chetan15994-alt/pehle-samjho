'use strict';
// Concept lexicon. Each concept lists the ways a child might say it in
// English, romanised Hindi, Devanagari Hindi, Kannada script and romanised
// Kannada. Speech engines also write English words in Indian scripts
// (टोटल, ಟೋಟಲ್), so common ones are included.
//   word$  -> whole word only     word* -> word prefix (Latin)
//   Devanagari matches at the start of a word, Kannada matches anywhere.

const { compileEntry, matchEntry } = require('./text');

const RAW = {
  howMany: [
    'how many', 'how much', 'number of', 'count', 'find', 'work out', 'figure out',
    'pata kar*', 'pata lag*', 'nikal*', 'ginn*', 'gin', 'ginti',
    'पता कर', 'पता लग', 'निकाल', 'गिन', 'ಕಂಡುಹಿಡಿ', 'ಎಣಿಸ', 'kandu*', 'enis*',
    'kitne', 'kitna', 'kitni', 'kitane', 'kitany', 'ketne', 'kitte', 'kittne',
    'कितन',
    'ಎಷ್ಟು', 'ಎಷ್ಟಿ', 'ಎಷ್ಟ್', 'eshtu', 'estu', 'yeshtu', 'yestu', 'eshti*', 'eshtidhe',
  ],
  fewer: [
    'fewer', 'less', 'lesser', 'minus', 'kam', 'kum', 'kamm', 'kammi',
    'कम$', 'कमी',
    'ಕಡಿಮೆ', 'ಕಮ್ಮಿ', 'kadime', 'kadimay', 'kadimey',
  ],
  more: [
    'more', 'extra', 'zyada', 'jyada', 'jada', 'zada', 'zyaada', 'jyaada', 'jiyada', 'adhik',
    'ज्यादा', 'जादा', 'जयादा', 'ज्याद', 'अधिक',
    'ಹೆಚ್ಚು', 'ಹೆಚ್ಚ', 'ಜಾಸ್ತಿ', 'hechchu', 'hecchu', 'hechu', 'jaasti', 'jasti',
  ],
  total: [
    'total', 'altogether', 'all together', 'together', 'in all', 'sum', 'both',
    'kul', 'milake', 'milakar', 'milaake', 'milaakar', 'mila ke', 'mila kar', 'dono', 'donon',
    'टोटल', 'कुल$', 'मिलाके', 'मिलाकर', 'मिला के', 'मिला कर', 'मिलाक', 'दोनों', 'दोनो',
    'ಒಟ್ಟು', 'ಒಟ್ಟಿಗೆ', 'ಎರಡೂ', 'ಟೋಟಲ್', 'ottu', 'ottige',
  ],
  all: [
    'all', 'every one', 'everything', 'sab', 'saare', 'sare', 'saari', 'sabhi', 'sab ke',
    'सब$', 'सबके', 'सारे', 'सारी', 'सभी',
    'ಎಲ್ಲಾ', 'ಎಲ್ಲ', 'ella', 'ellaa',
  ],
  add: [
    'add', 'adding', 'plus', 'jod', 'jodo', 'jodna', 'jodenge', 'jodne', 'jodkar',
    'जोड', 'प्लस',
    'ಕೂಡಿಸ', 'ಕೂಡು', 'ಸೇರಿಸ', 'ಪ್ಲಸ್', 'koodisu', 'kudisu', 'serisu',
  ],
  each: [
    'each', 'every', 'per', 'har', 'har ek', 'pratyek', 'ek ek',
    'हर$', 'प्रत्येक', 'एक एक', 'हरेक',
    'ಪ್ರತಿ', 'ಒಂದೊಂದು', 'prati', 'ondondu',
  ],
  one: ['one', 'ek', 'single', 'एक$', 'ಒಂದು', 'ಒಂದೇ', 'ondu'],
  left: [
    'left', 'remaining', 'remain', 'remains', 'leftover', 'still has', 'still have',
    'bache', 'bacha', 'bachi', 'bachin', 'bachenge', 'bachega', 'baki', 'baaki',
    'बचे', 'बचा', 'बची', 'बचें', 'बाकी',
    'ಉಳಿ', 'ulid*', 'uliyo*',
  ],
  now: ['now', 'ab', 'abhi', 'अब$', 'अभी', 'ಈಗ', 'iga', 'eega'],
  give: [
    'gave', 'give', 'given', 'gives', 'giving', 'gave away',
    'diye', 'diya', 'di', 'de diye', 'de di', 'mili', 'mile', 'mila',
    'दिए', 'दिये', 'दिया', 'दीं', 'मिली', 'मिले',
    'ಕೊಟ್ಟ', 'ಕೊಡ', 'ಸಿಕ್ಕ', 'kotta', 'kottalu', 'sikk*',
  ],
  brother: ['brother', 'bhai', 'bhaiya', 'भाई', 'भैया', 'ಅಣ್ಣ', 'ತಮ್ಮ', 'anna', 'tamma', 'thamma'],
  playing: [
    'play', 'playing', 'plays', 'khel', 'khelte', 'khelne', 'khelna',
    'खेल',
    'ಆಡು', 'ಆಡುತ್ತ', 'ಆಡ', 'ಆಟ', 'aadu*', 'aata', 'aadth*', 'adth*', 'aadt*',
  ],
  not: [
    'not', 'arent', 'isnt', 'dont', 'didnt', 'nahi', 'nahin', 'nai', 'nhi',
    'नहीं', 'नही',
    'ಇಲ್ಲ', 'ಿಲ್ಲ', 'ಆಡದ', 'illa',
  ],
  children: [
    'children', 'kids', 'kid', 'child', 'bachche', 'bacche', 'bachhe', 'bacchon', 'bachchon',
    'बच्चे', 'बच्चों', 'बच्च', 'ಮಕ್ಕಳ', 'makkalu',
  ],
  behind: [
    'behind', 'after', 'back', 'peeche', 'piche', 'pichhe', 'peechhe', 'pichhe',
    'पीछे', 'पिछे', 'ಹಿಂದ', 'hinde', 'hindhe',
  ],
  front: ['front', 'ahead', 'before', 'aage', 'aagey', 'आगे', 'ಮುಂದ', 'munde', 'mundhe'],
  position: [
    'number', 'place', 'position', 'third', 'which',
    'kaunse', 'kaun se', 'kaunsi', 'kaun si', 'konse', 'teesre', 'teesri', 'tisre',
    'कौनसे', 'कौन से', 'कौनसी', 'कौन सी', 'नंबर', 'तीसरे', 'तीसरी',
    'ಎಷ್ಟನೇ', 'ಸ್ಥಾನ', 'ಮೂರನೇ', 'ಮೂರನೆ', 'eshtane',
  ],
  sister: [
    'sister', 'sis', 'behen', 'bahan', 'behan', 'bahen', 'didi',
    'बहन', 'बहिन', 'दीदी', 'ಅಕ್ಕ', 'ತಂಗಿ', 'akka', 'tangi', 'thangi',
  ],
  age: [
    'age', 'old', 'years', 'year', 'umar', 'umr', 'umra', 'saal', 'baras',
    'उम्र', 'उमर', 'साल',
    'ವಯಸ್ಸ', 'ವಯಸ', 'ವರ್ಷ', 'vayassu', 'vayasu', 'varsha',
  ],
  older: [
    'older', 'elder', 'bigger', 'big', 'bada', 'badi', 'bade', 'badaa',
    'बडा', 'बडी', 'बडे', 'ದೊಡ್ಡ', 'dodda', 'doddavalu',
  ],
  younger: [
    'younger', 'smaller', 'small', 'little', 'chhoti', 'choti', 'chhota', 'chota', 'chhote', 'chote',
    'छोटी', 'छोटा', 'छोटे', 'ಚಿಕ್ಕ', 'ಸಣ್ಣ', 'chikka', 'sanna',
  ],
  twice: [
    'twice', 'double', 'two times', '2 times', 'do guna', 'do gune', 'do guni', 'doguna', 'doguni',
    'dugna', 'dugne', 'dugni', '2 guna',
    'दुगने', 'दुगुना', 'दुगना', 'दुगनी', 'दोगुना', 'दोगुनी', 'दोगुने', 'दो गुना', 'दो गुनी', '2 गुना', 'डबल',
    'ಎರಡು ಪಟ್ಟು', '2 ಪಟ್ಟು', 'ದುಪ್ಪಟ್ಟು', 'ಡಬಲ್', 'eradu pattu', 'duppattu',
  ],
  twoMore: [
    '2 more', 'two more', '2 extra', 'do zyada', 'do jyada', '2 zyada', '2 jyada',
    'दो ज्यादा', '2 ज्यादा', 'दो अधिक', '2 अधिक',
    'ಎರಡು ಹೆಚ್ಚು', '2 ಹೆಚ್ಚು', 'eradu hechchu', '2 hechchu',
  ],
  legs: [
    'legs', 'leg', 'feet', 'foot', 'pair', 'pairs', 'paer', 'pairon', 'taang', 'taange', 'taangen',
    'पैर', 'टांग', 'टाग', 'ಕಾಲು', 'ಕಾಲ', 'kaalu', 'kalu',
  ],
  animals: [
    'animals', 'animal', 'janwar', 'jaanwar', 'janvar', 'jaanvar', 'pashu',
    'जानवर', 'पशु', 'ಪ್ರಾಣಿ', 'praani', 'prani',
  ],
  cowHen: [
    'cow', 'cows', 'hen', 'hens', 'gaay', 'gai', 'gaayen', 'murgi', 'murgiyan', 'murgiyaan',
    'गाय', 'मुर्गी', 'मुर्गिय', 'ಹಸು', 'ಕೋಳಿ', 'hasu', 'koli',
  ],
  red: ['red', 'laal', 'lal', 'लाल', 'ಕೆಂಪು', 'kempu'],
  blue: ['blue', 'neela', 'neeli', 'nila', 'नीली', 'नीला', 'नीले', 'ನೀಲಿ'],
  except: [
    'except', 'but', 'other than', 'apart from', 'besides', 'others', 'the rest', 'all the other',
    'alawa', 'alava', 'chhodkar', 'chodkar', 'chhod ke', 'chod ke', 'chhod kar', 'chod kar',
    'अलावा', 'छोडकर', 'छोड के', 'छोड कर', 'बाकी सब', 'baaki sab', 'baki sab',
    'ಬಿಟ್ಟು', 'ಹೊರತು', 'bittu',
  ],
  exceptStrict: ['all but', 'except', 'other than', 'apart from', 'अलावा', 'छोडकर', 'छोड के', 'छोड कर', 'ಬಿಟ್ಟು', 'ಹೊರತು'],
  ranAway: [
    'ran', 'run', 'ran away', 'runs away', 'run away', 'fled',
    'bhaag', 'bhag', 'bhaagi', 'bhage', 'bhaage', 'bhaagin',
    'भाग', 'ಓಡಿ', 'odi', 'odihog*',
  ],
  stay: ['stayed', 'stay', 'stays', 'didnt run', 'ruki', 'ruke', 'ruk', 'रुकी', 'रुके', 'रुक', 'ನಿಂತ'],
  difference: [
    'difference', 'gap', 'compare', 'fark', 'farak', 'antar',
    'फर्क', 'फरक', 'अंतर', 'ಅಂತರ', 'ವ್ಯತ್ಯಾಸ', 'vyatyasa',
  ],
  laddoo: ['laddoo', 'laddoos', 'laddu', 'laddus', 'ladoo', 'ladu', 'sweets', 'लड्डू', 'लड्डु', 'ಲಡ್ಡು', 'ಉಂಡೆ'],
};

const COMPILED = {};
for (const [name, list] of Object.entries(RAW)) COMPILED[name] = list.map(compileEntry);

function compileList(list) {
  return list.map(compileEntry);
}

// Returns { word } for the first entry of the concept found in padded text, else null.
function findConcept(padded, name) {
  const list = COMPILED[name];
  if (!list) throw new Error('Unknown concept: ' + name);
  for (const entry of list) {
    const m = matchEntry(padded, entry);
    if (m) return m;
  }
  return null;
}

function findList(padded, compiled) {
  for (const entry of compiled) {
    const m = matchEntry(padded, entry);
    if (m) return m;
  }
  return null;
}

module.exports = { RAW, findConcept, findList, compileList, CONCEPTS: Object.keys(RAW) };
