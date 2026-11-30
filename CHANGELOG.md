# Changelog

## Round 2 (27–30 Nov 2026)

- **Core prototype (`0cfc75a`):** Built zero-dependency Node.js server (`server.js`), cross-script text normaliser (`src/text.js`), 35-concept EN/HI/KN lexicon (`src/lexicon.js`), 12 original trap-word puzzles (`src/questions.js`), rule engine + hint ladder (`src/engine.js`), parent report + WhatsApp share (`src/messages.js`), optional Sarvam + LLM providers with number-leak guardrail (`src/providers.js`), and school-notebook UI (`public/`).
- **Round 2 adversarial fixes (`e5c2988`):** Hardened colloquial Kannada & Devanagari Hinglish matching, parrot & fact-only edge cases, Kannada report grammar, chart label spacing, 502 voice error handling, and 8s AI timeout.
- **Engine & mobile polish (`b629c60`):** Caught `"17 minus 9"` in the grown-up challenge (`q12`), caught lead-in parroting, fixed Sarvam mic cancellation race & mobile `pointercancel`, routed `noVoice` alerts to active screens, and added edge-to-edge safe-area support.
- **Offline Android APK (`ea4b9f9`):** Built native Android wrapper (`android/`) bundling the JS engine offline and bridging Android `SpeechRecognizer` & `TextToSpeech` for `en-IN`, `hi-IN`, and `kn-IN`.
- **Evaluator & gate readiness:** Added raw HTML fallback text + `<noscript>` + Open Graph preview (`public/og.png`), auto-playing `/?demo=1` mode, `GET /api/selftest` (`108/108`), wrong-target person checks in homework mode, `render.yaml`, `docs/EVALUATION.md`, and `docs/BUILT_BY_VOICE.md`.
