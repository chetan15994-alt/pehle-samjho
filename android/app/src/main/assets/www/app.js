/* Pehle Samjho: browser app. Plain JavaScript, no build step. */
(() => {
  'use strict';

  const T = window.PS_I18N;
  const $ = (id) => document.getElementById(id);
  const LANG_CODES = { en: 'en-IN', hi: 'hi-IN', kn: 'kn-IN' };
  const LANG_ORDER_HOME = ['en', 'hi', 'kn'];
  const LANG_ORDER_Q = ['en', 'hi', 'kn'];
  const SESSION_SIZE = 5;
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

  // Browser storage can be blocked (private mode, some embeds), so every access is guarded.
  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem('ps.' + key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem('ps.' + key, JSON.stringify(value)); } catch { /* ignore */ }
    },
  };

  const savedSettings = store.get('settings', {});
  const state = {
    config: { stt: 'browser', tts: 'browser', checker: 'built-in', llm: null },
    questions: [],
    byId: {},
    settings: {
      name: typeof savedSettings.name === 'string' ? savedSettings.name : '',
      homeLang: LANG_CODES[savedSettings.homeLang] ? savedSettings.homeLang : 'en',
      qLang: LANG_CODES[savedSettings.qLang] ? savedSettings.qLang : 'en',
    },
    mode: 'practice',
    queue: [],
    index: 0,
    results: [],
    current: null,
    failedTries: 0,
    locked: false,
    report: null,
    noVoiceWarned: {},
    sarvamSttBroken: false,
    ttsBroken: false,
    demoTimers: [],
  };

  function clearDemoTimers() {
    while (state.demoTimers.length) clearTimeout(state.demoTimers.pop());
  }

  function scheduleDemo(fn, ms) {
    state.demoTimers.push(setTimeout(fn, ms));
  }

  // ---------- Words on screen ----------

  function t(key, vars) {
    const lang = state.settings.homeLang;
    let s = (T[lang] && T[lang][key]) || T.en[key] || key;
    if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m));
    return s;
  }

  function applyI18n() {
    document.documentElement.lang = state.settings.homeLang;
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-ph]').forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
    $('taglineText').textContent = t('heroSub');
    $('introText').textContent = t('intro');
    $('privacyText').textContent = t('modePrivacy') + '. ' + t('modeHelp');
    $('micHint').textContent = t('speakHold');
    $('mic').setAttribute('aria-label', t('speak'));
    document.querySelectorAll('#topLang button[data-lang]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.lang === state.settings.homeLang));
    });
    buildLangGroup('homeLangGroup', 'homeLang', LANG_ORDER_HOME);
    buildLangGroup('qLangGroup', 'qLang', LANG_ORDER_Q);
    renderMode();
  }

  async function setHomeLang(code) {
    if (!LANG_CODES[code] || state.settings.homeLang === code) return;
    state.settings.homeLang = code;
    saveSettings();
    applyI18n();
    if (!$('screenQuestion').hidden && state.current) {
      const q = state.current;
      $('promptText').textContent = t('prompt');
      $('demoBanner').textContent = t('demoBanner');
      $('judgeIntro').textContent = t('judgeIntro');
      if (state.failedTries > 0) $('tries').textContent = t('tries', { n: state.failedTries + 1 });
      renderSamples(q);
      if (!$('picture').hidden) renderPicture(q);
      if (!$('doneBox').hidden) {
        const last = state.index >= state.queue.length - 1;
        $('nextBtn').textContent = last ? t('finish') : t('next');
        if (!$('doneText').hidden) {
          $('doneText').textContent = state.mode === 'judge' ? t('judgeOutro') : t('writeAnswer');
        }
      }
    } else if (!$('screenReport').hidden && state.results.length) {
      try {
        const res = await fetch('/api/report', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: state.settings.name, lang: state.settings.homeLang, results: state.results.filter(Boolean) }),
        });
        if (res.ok) {
          state.report = await res.json();
          renderReport(state.report, true);
        }
      } catch { /* ignore */ }
    }
  }

  function langLabel(code) {
    return t(code === 'en' ? 'langEn' : code === 'hi' ? 'langHi' : 'langKn');
  }

  function buildLangGroup(groupId, settingKey, order) {
    const group = $(groupId);
    group.textContent = '';
    for (const code of order) {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = settingKey;
      input.value = code;
      input.checked = state.settings[settingKey] === code;
      input.addEventListener('change', () => {
        if (settingKey === 'homeLang') {
          setHomeLang(code);
        } else {
          state.settings[settingKey] = code;
          saveSettings();
        }
      });
      const span = document.createElement('span');
      span.textContent = langLabel(code);
      label.append(input, span);
      group.append(label);
    }
  }

  function renderMode() {
    $('modeVoice').textContent = state.config.stt === 'sarvam' && !state.sarvamSttBroken ? t('modeVoiceSarvam') : t('modeVoiceBrowser');
    $('modeCheck').textContent = state.config.llm ? t('modeCheckAi') : t('modeCheckRules');
    $('modeHelp').textContent = t('modeHelp');
    $('hwNote').textContent = state.config.llm ? t('hwAi') : t('hwBasic');
  }

  function saveSettings() {
    state.settings.name = $('childName').value.trim().slice(0, 30);
    store.set('settings', state.settings);
  }

  // ---------- Screens ----------

  const SCREENS = { setup: 'screenSetup', homework: 'screenHomework', question: 'screenQuestion', report: 'screenReport' };

  function show(name) {
    clearDemoTimers();
    stopSpeaking();
    stopAllListening();
    for (const [key, id] of Object.entries(SCREENS)) $(id).hidden = key !== name;
    window.scrollTo(0, 0);
    const heading = $(SCREENS[name]).querySelector('h1, h2, .page-text');
    if (heading) { heading.setAttribute('tabindex', '-1'); heading.focus({ preventScroll: true }); }
  }

  function showAlert(el, message) {
    el.textContent = message;
    el.hidden = !message;
  }

  // ---------- Speaking (text to speech) ----------

  let voices = [];
  let speechToken = 0;
  let currentAudio = null;

  function loadVoices() {
    try { voices = window.speechSynthesis ? window.speechSynthesis.getVoices() : []; } catch { voices = []; }
  }
  if (window.speechSynthesis) {
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }

  function pickVoice(lang) {
    if (!voices.length) loadVoices();
    const code = LANG_CODES[lang].toLowerCase();
    const norm = (v) => String(v.lang || '').replace('_', '-').toLowerCase();
    return voices.find((v) => norm(v) === code && /google/i.test(v.name))
      || voices.find((v) => norm(v) === code)
      || voices.find((v) => norm(v).startsWith(lang + '-'))
      || (lang === 'en' ? voices.find((v) => norm(v).startsWith('en')) : null);
  }

  function stopSpeaking() {
    speechToken += 1;
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch { /* ignore */ }
    if (currentAudio) { try { currentAudio.pause(); } catch { /* ignore */ } currentAudio = null; }
  }

  // Resolves when speaking ends (or is interrupted). Never rejects.
  async function speakOne(text, lang, rate, token) {
    if (!text || token !== speechToken) return;
    if (state.config.tts === 'sarvam' && !state.ttsBroken) {
      try {
        const res = await fetch('/api/tts', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, lang }),
        });
        if (!res.ok) throw new Error('tts ' + res.status);
        const data = await res.json();
        if (token !== speechToken) return;
        await new Promise((resolve) => {
          currentAudio = new Audio('data:' + data.mime + ';base64,' + data.audio);
          currentAudio.onended = resolve;
          currentAudio.onerror = resolve;
          currentAudio.onpause = resolve;
          currentAudio.play().catch(resolve);
        });
        return;
      } catch {
        state.ttsBroken = true;
      }
    }
    if (!window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== 'function') return;
    const voice = pickVoice(lang);
    if (!voice) {
      if (!state.noVoiceWarned[lang]) {
        state.noVoiceWarned[lang] = true;
        const alertEl = !$('screenReport').hidden ? $('reportAlert') : !$('screenHomework').hidden ? $('hwAlert') : $('alert');
        showAlert(alertEl, t('noVoice') + ' (' + langLabel(lang) + ')');
      }
      return;
    }
    await new Promise((resolve) => {
      const u = new SpeechSynthesisUtterance(text);
      u.voice = voice;
      u.lang = voice.lang;
      u.rate = rate;
      u.onend = resolve;
      u.onerror = resolve;
      window.speechSynthesis.speak(u);
      // Some browsers never fire onend; never block the app on it.
      setTimeout(resolve, Math.min(30000, 2500 + text.length * 120));
    });
  }

  async function speakSequence(parts) {
    stopSpeaking();
    const token = speechToken;
    for (const [text, lang, rate] of parts) {
      if (token !== speechToken) return;
      await speakOne(text, lang, rate || 0.92, token);
    }
  }

  // ---------- Listening (speech to text) ----------

  function inputMode() {
    const canRecord = !!(window.MediaRecorder && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
    if (state.config.stt === 'sarvam' && canRecord && !state.sarvamSttBroken) return 'sarvam';
    if (SR) return 'browser';
    return 'none';
  }

  function listenBrowser(lang, onInterim) {
    const rec = new SR();
    rec.lang = LANG_CODES[lang];
    rec.interimResults = true;
    rec.continuous = true;
    rec.maxAlternatives = 1;
    let finalText = '';
    let interim = '';
    let error = null;
    const done = new Promise((resolve) => {
      rec.onresult = (e) => {
        interim = '';
        for (let i = e.resultIndex; i < e.results.length; i += 1) {
          const r = e.results[i];
          if (r.isFinal) finalText += r[0].transcript + ' ';
          else interim += r[0].transcript;
        }
        onInterim((finalText + interim).trim());
      };
      rec.onerror = (e) => { error = e.error; };
      rec.onend = () => resolve({ text: (finalText + interim).trim(), error });
    });
    rec.start();
    return { stop: () => { try { rec.stop(); } catch { /* ignore */ } }, done };
  }

  async function listenSarvam(lang) {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const types = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4'];
    const mimeType = types.find((m) => window.MediaRecorder.isTypeSupported && window.MediaRecorder.isTypeSupported(m)) || '';
    const rec = new window.MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    const chunks = [];
    rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
    const done = new Promise((resolve) => {
      rec.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
        if (blob.size < 500) { resolve({ text: '', error: 'no-speech' }); return; }
        try {
          const res = await fetch('/api/stt?lang=' + encodeURIComponent(lang), {
            method: 'POST', headers: { 'Content-Type': blob.type || 'audio/webm' }, body: blob,
          });
          if (!res.ok) throw new Error('stt ' + res.status);
          const data = await res.json();
          resolve({ text: String(data.transcript || '').trim() });
        } catch {
          state.sarvamSttBroken = true;
          renderMode();
          resolve({ text: '', error: 'sarvam' });
        }
      };
    });
    rec.start();
    return { stop: () => { if (rec.state !== 'inactive') rec.stop(); }, done };
  }

  const mics = [];

  function stopAllListening() {
    for (const m of mics) m.cancel();
  }

  // One talk button: tap to start and tap to stop, or hold while talking.
  function setupMic(btn, opts) {
    let session = null;
    let starting = false;
    let pressedAt = 0;
    let cancelled = false;
    let autoStop = null;

    const setListening = (on) => {
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (opts.hintEl) opts.hintEl.textContent = on ? t('listening') : t('speakHold');
    };

    async function begin() {
      if (starting || session || opts.isLocked()) return;
      stopSpeaking();
      showAlert(opts.alertEl, '');
      const mode = inputMode();
      if (mode === 'none') {
        showAlert(opts.alertEl, t('noSpeech'));
        if (opts.onUnsupported) opts.onUnsupported();
        return;
      }
      starting = true;
      cancelled = false;
      setListening(true);
      try {
        const lang = opts.getLang();
        session = mode === 'sarvam' ? await listenSarvam(lang) : listenBrowser(lang, opts.onInterim);
      } catch (err) {
        starting = false;
        setListening(false);
        const denied = err && (err.name === 'NotAllowedError' || err.name === 'SecurityError');
        showAlert(opts.alertEl, denied ? t('micDenied') : t('errorGeneric'));
        return;
      }
      starting = false;
      if (cancelled) {
        if (session) session.stop();
        session = null;
        setListening(false);
        return;
      }
      if (opts.onStart) opts.onStart(mode);
      clearTimeout(autoStop);
      autoStop = setTimeout(finish, 25000);
      const result = await session.done;
      clearTimeout(autoStop);
      session = null;
      setListening(false);
      if (cancelled) return;
      if (result.error === 'not-allowed' || result.error === 'service-not-allowed') {
        showAlert(opts.alertEl, t('micDenied'));
        if (opts.onUnsupported) opts.onUnsupported();
        return;
      }
      if (result.error === 'audio-capture') {
        showAlert(opts.alertEl, t('noMic'));
        if (opts.onUnsupported) opts.onUnsupported();
        return;
      }
      if (result.error === 'language-not-supported') {
        showAlert(opts.alertEl, t('langUnsupported'));
        if (opts.onUnsupported) opts.onUnsupported();
        return;
      }
      if (result.error === 'network') {
        showAlert(opts.alertEl, t('netError'));
        if (opts.onUnsupported) opts.onUnsupported();
        return;
      }
      if (result.error === 'sarvam') {
        showAlert(opts.alertEl, t('errorGeneric'));
        return;
      }
      if (result.error === 'aborted') return;
      opts.onResult(result.text || '');
    }

    function finish() {
      if (session) {
        if (opts.hintEl) opts.hintEl.textContent = t('working');
        session.stop();
      }
    }

    btn.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      e.preventDefault();
      if (session) { finish(); return; }
      pressedAt = Date.now();
      try { if (btn.setPointerCapture) btn.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      begin();
    });
    const endHold = () => {
      // Held down for a while = hold-to-talk, so letting go means "done".
      if (session && !starting && Date.now() - pressedAt > 700) finish();
    };
    btn.addEventListener('pointerup', endHold);
    btn.addEventListener('pointercancel', endHold);
    btn.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      if (e.repeat) return;
      if (session) finish(); else begin();
    });
    btn.addEventListener('contextmenu', (e) => e.preventDefault());

    const api = {
      cancel() {
        cancelled = true;
        clearTimeout(autoStop);
        if (session) session.stop();
        setListening(false);
      },
    };
    mics.push(api);
    return api;
  }

  // ---------- Practice session ----------

  function pickPracticeQuestions() {
    const traps = store.get('traps', {});
    const pool = state.questions.filter((q) => !q.grownUp).map((q) => {
      const s = traps[q.trap] || { seen: 0, struggled: 0 };
      const fresh = s.seen === 0 ? 2 : 0;
      const weak = s.seen ? (s.struggled / s.seen) * 1.5 : 0;
      return { q, score: fresh + weak + Math.random() * 0.6 };
    });
    pool.sort((a, b) => b.score - a.score);
    return pool.slice(0, SESSION_SIZE).map((p) => p.q).sort((a, b) => a.level - b.level);
  }

  function startSession(mode, queue) {
    state.mode = mode;
    state.queue = queue;
    state.index = 0;
    state.results = [];
    show('question');
    showQuestion();
  }

  function questionText(q) {
    return q.custom ? q.text : q.text[state.settings.qLang];
  }

  function renderDots() {
    const dots = $('dots');
    dots.textContent = '';
    state.queue.forEach((q, i) => {
      const li = document.createElement('li');
      const r = state.results[i];
      if (i === state.index && !r) li.className = 'now';
      else if (r) li.className = r.understood ? 'ok' : 'miss';
      li.setAttribute('aria-label', String(i + 1));
      dots.append(li);
    });
    dots.hidden = state.queue.length < 2;
  }

  function showQuestion() {
    const q = state.queue[state.index];
    state.current = q;
    state.failedTries = 0;
    state.locked = false;

    $('page').classList.remove('solved');
    $('qEmoji').textContent = q.emoji || '📘';
    const qt = $('qText');
    qt.textContent = questionText(q);
    qt.lang = state.settings.qLang;
    $('promptText').textContent = t('prompt');
    $('demoBanner').hidden = state.mode !== 'demo';
    $('demoBanner').textContent = t('demoBanner');
    $('judgeIntro').hidden = state.mode !== 'judge';
    $('judgeIntro').textContent = t('judgeIntro');
    $('tries').textContent = '';
    $('heardBubble').hidden = true;
    $('replyBubble').hidden = true;
    $('picture').hidden = true;
    $('doneBox').hidden = true;
    $('skipBtn').hidden = false;
    showAlert($('alert'), '');
    $('mic').classList.remove('busy');
    $('micHint').textContent = t('speakHold');
    renderDots();
    renderSamples(q);
    speakQuestion();
    if (state.mode === 'demo' && q.samples) {
      const s = q.samples[state.settings.homeLang] || q.samples.en;
      scheduleDemo(() => {
        if (state.mode !== 'demo' || state.current !== q) return;
        submitAnswer(s.wrong);
        scheduleDemo(() => {
          if (state.mode !== 'demo' || state.current !== q) return;
          submitAnswer(s.right);
          scheduleDemo(() => {
            if (state.mode !== 'demo' || state.current !== q) return;
            nextQuestion();
          }, 2000);
        }, 2200);
      }, 1800);
    }
  }

  function speakQuestion() {
    const q = state.current;
    speakSequence([[questionText(q), state.settings.qLang, 0.85], [t('prompt'), state.settings.homeLang, 0.92]]);
  }

  function renderSamples(q) {
    const box = $('demoChips');
    box.textContent = '';
    const lang = state.settings.homeLang;
    const items = [];
    if (q.samples && q.samples[lang]) {
      items.push([t('sampleWrong'), q.samples[lang].wrong]);
      items.push([t('sampleParrot'), questionText(q)]);
      items.push([t('sampleRight'), q.samples[lang].right]);
    } else {
      items.push([t('sampleParrot'), questionText(q)]);
    }
    for (const [label, text] of items) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip';
      b.textContent = label;
      b.title = text;
      b.addEventListener('click', () => { clearDemoTimers(); if (state.mode === 'demo') state.mode = 'practice'; submitAnswer(text); });
      box.append(b);
    }
  }

  function renderHeard(text, heard) {
    const p = $('heardText');
    p.textContent = '';
    const shown = text || '…';
    const idx = heard ? shown.toLowerCase().indexOf(String(heard).toLowerCase()) : -1;
    if (idx >= 0) {
      p.append(document.createTextNode(shown.slice(0, idx)));
      const mark = document.createElement('mark');
      mark.textContent = shown.slice(idx, idx + heard.length);
      p.append(mark, document.createTextNode(shown.slice(idx + heard.length)));
    } else {
      p.textContent = shown;
    }
    $('heardBubble').classList.remove('live');
    $('heardBubble').hidden = false;
  }

  const ICONS = { understood: '🌟', missed_trap: '🔍', wrong_target: '🎯', parrot: '🦜', partial: '💡', unclear: '👂' };

  function renderPicture(q) {
    const rows = $('pictureRows');
    rows.textContent = '';
    const lang = state.settings.homeLang;
    for (const row of q.picture || []) {
      const div = document.createElement('div');
      div.className = 'pic-row';
      const label = document.createElement('span');
      label.className = 'pic-label';
      label.textContent = row.label[lang] || row.label.en;
      const items = document.createElement('span');
      items.className = 'pic-items' + (row.faded ? ' faded' : '');
      items.textContent = row.count ? row.emoji.repeat(row.count) : row.emoji;
      items.setAttribute('aria-label', (row.count || '') + ' ' + (row.label[lang] || row.label.en));
      if (row.note) {
        const note = document.createElement('span');
        note.className = 'pic-note';
        note.textContent = row.note[lang] || row.note.en;
        items.append(note);
      }
      div.append(label, items);
      rows.append(div);
    }
    $('picture').hidden = false;
  }

  async function submitAnswer(text) {
    if (state.locked) return;
    const q = state.current;
    state.locked = true;
    $('mic').classList.add('busy');
    showAlert($('alert'), '');
    renderHeard(text, '');
    $('micHint').textContent = t('working');

    let data;
    try {
      const body = {
        utterance: text,
        lang: state.settings.homeLang,
        questionLang: state.settings.qLang,
        name: state.mode === 'judge' ? '' : state.settings.name,
        attempt: state.failedTries + 1,
      };
      if (q.custom) body.customQuestion = q.text; else body.questionId = q.id;
      const res = await fetch('/api/check', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error('check ' + res.status);
      data = await res.json();
    } catch {
      state.locked = false;
      $('mic').classList.remove('busy');
      $('micHint').textContent = t('speakHold');
      showAlert($('alert'), t('errorGeneric'));
      return;
    }

    if (data.countsAsAttempt) state.failedTries += 1;
    renderHeard(text, data.heard);
    $('replyIcon').textContent = ICONS[data.verdict] || '💬';
    $('replyText').textContent = data.reply;
    $('replyBubble').classList.toggle('good', !!data.done);
    $('replyBubble').hidden = false;
    if (data.showPicture) renderPicture(q);

    if (data.done || data.giveUp) {
      const attempts = state.failedTries + (data.done ? 1 : 0);
      state.results[state.index] = {
        id: q.id, trap: q.trap, understood: !!data.done, attempts, firstTry: !!data.done && attempts === 1,
      };
      if (data.done) $('page').classList.add('solved');
      $('doneText').textContent = data.done
        ? (state.mode === 'judge' ? t('judgeOutro') : t('writeAnswer'))
        : '';
      $('doneText').hidden = !data.done;
      const last = state.index >= state.queue.length - 1;
      $('nextBtn').textContent = last ? t('finish') : t('next');
      $('doneBox').hidden = false;
      $('skipBtn').hidden = true;
      $('tries').textContent = '';
      $('micHint').textContent = '';
      renderDots();
      speakSequence([[data.reply, state.settings.homeLang]]);
      $('nextBtn').focus({ preventScroll: true });
      $('doneBox').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return;
    }

    state.locked = false;
    $('mic').classList.remove('busy');
    $('micHint').textContent = t('speakHold');
    if (state.failedTries > 0) $('tries').textContent = t('tries', { n: state.failedTries + 1 });
    $('replyBubble').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    speakSequence([[data.reply, state.settings.homeLang]]);
  }

  function nextQuestion() {
    if (state.index >= state.queue.length - 1) { finishSession(); return; }
    state.index += 1;
    showQuestion();
  }

  function skipQuestion() {
    const q = state.current;
    state.results[state.index] = { id: q.id, trap: q.trap, understood: false, attempts: state.failedTries, firstTry: false };
    nextQuestion();
  }

  // ---------- Report ----------

  function updateTrapStats() {
    const traps = store.get('traps', {});
    for (const r of state.results) {
      if (!r || r.trap === 'custom') continue;
      const s = traps[r.trap] || { seen: 0, struggled: 0 };
      s.seen += 1;
      if (!r.understood || r.attempts > 2) s.struggled += 1;
      traps[r.trap] = s;
    }
    store.set('traps', traps);
  }

  async function finishSession() {
    const results = state.results.filter(Boolean);
    if (!results.length) { show('setup'); return; }
    if (state.mode === 'practice') {
      updateTrapStats();
      const history = store.get('history', []);
      history.push({
        at: Date.now(),
        total: results.length,
        understood: results.filter((r) => r.understood).length,
        firstTry: results.filter((r) => r.firstTry).length,
      });
      store.set('history', history.slice(-30));
    }
    show('report');
    let report;
    try {
      const res = await fetch('/api/report', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: state.settings.name, lang: state.settings.homeLang, results }),
      });
      if (!res.ok) throw new Error('report');
      report = await res.json();
    } catch {
      report = {
        text: '', shareText: '', total: results.length,
        understood: results.filter((r) => r.understood).length, firstTry: results.filter((r) => r.firstTry).length,
      };
    }
    state.report = report;
    renderReport(report);
  }

  function renderReport(r, silent) {
    showAlert($('reportAlert'), '');
    const stats = $('stats');
    stats.textContent = '';
    const addStat = (num, label, good) => {
      const d = document.createElement('div');
      d.className = 'stat' + (good ? ' good' : '');
      const b = document.createElement('b');
      b.textContent = String(num);
      const s = document.createElement('span');
      s.textContent = label;
      d.append(b, s);
      stats.append(d);
    };
    addStat(r.total, t('statQuestions'));
    addStat(r.understood, t('statUnderstood'), true);
    addStat(r.firstTry, t('statFirst'));
    $('reportText').textContent = r.text || t('errorGeneric');
    const wa = $('reportWA');
    if (r.shareText) {
      wa.href = 'https://wa.me/?text=' + encodeURIComponent(r.shareText);
      wa.hidden = false;
    } else {
      wa.hidden = true;
    }
    $('reportCopy').textContent = t('copy');
    renderBars();
    if (!silent && r.text) speakSequence([[r.text, state.settings.homeLang]]);
  }

  function renderBars() {
    const history = store.get('history', []).slice(-7);
    const bars = $('bars');
    bars.textContent = '';
    if (history.length < 2) {
      const p = document.createElement('p');
      p.className = 'bars-empty';
      p.textContent = t('noHistory');
      bars.append(p);
      bars.style.borderBottom = '0';
      return;
    }
    bars.style.borderBottom = '';
    history.forEach((h, i) => {
      const pct = h.total ? Math.round((h.firstTry / h.total) * 100) : 0;
      const bar = document.createElement('div');
      bar.className = 'bar' + (i === history.length - 1 ? ' latest' : '');
      bar.style.height = Math.max(4, pct) + '%';
      bar.title = new Date(h.at).toLocaleDateString() + ': ' + pct + '%';
      const label = document.createElement('span');
      label.textContent = pct + '%';
      bar.append(label);
      bars.append(bar);
    });
  }

  async function copyReport() {
    const text = state.report && state.report.shareText;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.append(ta);
      ta.select();
      try { document.execCommand('copy'); } catch { /* ignore */ }
      ta.remove();
    }
    $('reportCopy').textContent = t('copied');
  }

  // ---------- Homework mode ----------

  function startHomework() {
    const text = $('hwText').value.trim();
    if (text.length < 8) {
      showAlert($('hwAlert'), t('hwPlaceholder'));
      $('hwText').focus();
      return;
    }
    showAlert($('hwAlert'), '');
    startSession('homework', [{ id: 'custom', custom: true, trap: 'custom', emoji: '📘', text: text.slice(0, 600) }]);
  }

  // ---------- Wiring ----------

  function wire() {
    $('setupForm').addEventListener('submit', (e) => {
      e.preventDefault();
      saveSettings();
      startSession('practice', pickPracticeQuestions());
    });
    $('childName').addEventListener('change', saveSettings);
    $('homeworkBtn').addEventListener('click', () => { saveSettings(); show('homework'); });
    $('judgeBtn').addEventListener('click', () => {
      saveSettings();
      if (state.byId.q12) startSession('judge', [state.byId.q12]);
    });
    $('brandBtn').addEventListener('click', () => show('setup'));
    document.querySelectorAll('#topLang button[data-lang]').forEach((btn) => {
      btn.addEventListener('click', () => setHomeLang(btn.dataset.lang));
    });
    document.querySelectorAll('[data-go]').forEach((el) => el.addEventListener('click', () => show(el.dataset.go)));
    $('modeBtn').addEventListener('click', () => {
      const help = $('modeHelp');
      help.hidden = !help.hidden;
      $('modeBtn').setAttribute('aria-expanded', String(!help.hidden));
    });
    $('listenBtn').addEventListener('click', speakQuestion);
    $('nextBtn').addEventListener('click', nextQuestion);
    $('skipBtn').addEventListener('click', skipQuestion);
    $('againBtn').addEventListener('click', () => startSession('practice', pickPracticeQuestions()));
    $('reportListen').addEventListener('click', () => state.report && speakSequence([[state.report.text, state.settings.homeLang]]));
    $('reportCopy').addEventListener('click', copyReport);
    $('hwUse').addEventListener('click', startHomework);
    $('typeForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const v = $('typeInput').value.trim();
      if (!v) return;
      $('typeInput').value = '';
      submitAnswer(v);
    });

    setupMic($('mic'), {
      getLang: () => state.settings.homeLang,
      isLocked: () => state.locked,
      alertEl: $('alert'),
      hintEl: $('micHint'),
      onStart: () => {
        clearDemoTimers();
        if (state.mode === 'demo') state.mode = 'practice';
        $('heardText').textContent = '…';
        $('heardBubble').classList.add('live');
        $('heardBubble').hidden = false;
      },
      onInterim: (text) => {
        $('heardText').textContent = text || '…';
      },
      onResult: (text) => submitAnswer(text),
      onUnsupported: () => { $('demo').open = true; },
    });

    setupMic($('hwMic'), {
      getLang: () => state.settings.qLang,
      isLocked: () => false,
      alertEl: $('hwAlert'),
      hintEl: null,
      onInterim: (text) => { $('hwText').value = text; },
      onResult: (text) => {
        if (text) $('hwText').value = text;
        else showAlert($('hwAlert'), t('hwNoSpeech'));
      },
    });
  }

  async function init() {
    $('childName').value = state.settings.name;
    applyI18n();
    wire();
    try {
      const [cfg, qs] = await Promise.all([
        fetch('/api/config').then((r) => r.json()),
        fetch('/api/questions').then((r) => r.json()),
      ]);
      state.config = cfg;
      state.questions = qs.questions || [];
      state.byId = Object.fromEntries(state.questions.map((q) => [q.id, q]));
      renderMode();
    } catch {
      showAlert($('setupAlert'), t('errorGeneric'));
    }
    if (inputMode() === 'none') $('demo').open = true;
    const demoParam = new URLSearchParams(window.location.search).get('demo');
    if (demoParam) {
      const demoLang = LANG_CODES[demoParam] ? demoParam : 'en';
      state.settings.homeLang = demoLang;
      state.settings.qLang = 'en';
      if (!state.settings.name) state.settings.name = demoLang === 'kn' ? 'Ananya' : 'Kabir';
      $('childName').value = state.settings.name;
      applyI18n();
      const qDemo = [state.byId.q1, state.byId.q4].filter(Boolean);
      if (qDemo.length) {
        startSession('demo', qDemo);
        return;
      }
    }
    show('setup');
  }

  init();
})();
