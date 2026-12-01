# Pehle Samjho (पहले समझो): understand first, then solve

**Pehle Samjho is a voice-first app where an Indian child aged 6–10 says, in Hindi, Kannada or English, what a maths question is asking; the app catches the exact word they misread and asks one guiding question, and never gives the answer.**

> **हिंदी:** पहले समझो एक वॉइस-फ़र्स्ट ऐप है जहाँ 6–10 साल के बच्चे हिंदी, कन्नड़ या अंग्रेज़ी में अपने शब्दों में बताते हैं कि गणित का सवाल क्या पूछ रहा है — ऐप ग़लत पढ़ा गया शब्द पकड़कर सही दिशा दिखाता है, पर कभी जवाब नहीं बताता।
>
> **ಕನ್ನಡ:** ಪೆಹಲೆ ಸಮಝೋ (ಮೊದಲು ಅರ್ಥಮಾಡಿಕೋ) 6–10 ವರ್ಷದ ಮಕ್ಕಳಿಗಾಗಿ ಧ್ವನಿ-ಮೊದಲ ಆ್ಯಪ್ ಆಗಿದ್ದು, ಮಗು ಪ್ರಶ್ನೆ ಏನು ಕೇಳುತ್ತಿದೆ ಎಂದು ಕನ್ನಡ, ಹಿಂದಿ ಅಥವಾ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಹೇಳಿದಾಗ, ತಪ್ಪಾಗಿ ಓದಿದ ಪದವನ್ನು ಹಿಡಿದು ಒಂದು ಮಾರ್ಗದರ್ಶಿ ಪ್ರಶ್ನೆ ಕೇಳುತ್ತದೆ — ಆದರೆ ಎಂದಿಗೂ ಉತ್ತರ ಹೇಳುವುದಿಲ್ಲ.

> Built for *India Runs on Voice* (Scaler × Wispr Flow), Education theme.

---

## For evaluators (60-second check)

* **Live link (no login, HTTPS voice works in Chrome/Edge):** [https://chetan15994-alt.github.io/pehle-samjho/](https://chetan15994-alt.github.io/pehle-samjho/) · [Auto-demo (`/?demo=1`)](https://chetan15994-alt.github.io/pehle-samjho/?demo=1)
* **Demo video:** [https://youtu.be/iP4VRpnRO_4](https://youtu.be/iP4VRpnRO_4)

1. **Start with one command (zero `.env`, zero API keys needed):**
   ```bash
   docker compose up --build
   ```
   *(If port `3000` is already in use on your machine, change `"3000:3000"` in `docker-compose.yml` to `"3001:3000"`.)*
   Or without Docker (Node 20+): `node server.js`
2. **Instant zero-click demo (no microphone required):**
   Open **http://localhost:3000/?demo=1** (also `?demo=hi`, `?demo=kn`, `?demo=en`). It auto-plays a simulated child misread → hint quoting the misread word → understood → next flow in under 20 seconds.
3. **Interactive voice check (Chrome or Edge):**
   Open **http://localhost:3000**, pick **Hindi** (or **Kannada**) as home language and **English** as question language, tap the yellow mic button, and say *"Riya ke 5 aur Aman ke 3, total kitne"* → the app quotes **`total`** and asks a guiding question without revealing the answer.
4. **Verify via `curl`:**
   ```bash
   curl -s http://localhost:3000/api/health
   # → {"ok":true,"version":"1.0.0"}

   curl -s http://localhost:3000/api/selftest
   # → {"ok":true,"questions":12,"languages":["en","hi","kn"],"samples":"108/108","passed":108,"total":108,...}

   curl -s http://localhost:3000/api/check -H 'content-type: application/json' \
     -d '{"questionId":"q1","utterance":"Riya ke 5 aur Aman ke 3, total kitne","lang":"hi","attempt":1}'
   # → {"verdict":"missed_trap","heard":"total","trapMentioned":false,"done":false,"giveUp":false,"showPicture":false,"countsAsAttempt":true,"reply":"तुमने 'total' बोला। पर सवाल में लिखा है 'रिया से 3 कम'। अमन के पास ज़्यादा हैं या कम?","source":"built-in"}
   ```
5. **Benchmark & tests:** **27 / 27** automated tests pass (`npm test`), **108 / 108** built-in sample checks pass (`/api/selftest`), median check < 1 ms, zero external runtime dependencies.
6. **Supporting docs & bonus APK:**
   - Rubric-to-evidence map: [docs/EVALUATION.md](docs/EVALUATION.md)
   - Built-by-voice workflow (Wispr Flow): [docs/BUILT_BY_VOICE.md](docs/BUILT_BY_VOICE.md)
   - Bonus offline Android APK (native `SpeechRecognizer` + `TextToSpeech`): [GitHub Releases (`v1.0-round2`)](https://github.com/chetan15994-alt/pehle-samjho/releases/tag/v1.0-round2) · Source in [android/](android/)

---

## The problem

Indian children often fail word problems because they misread the question, not because they can't calculate. They grab the numbers and add, and they miss small words like *fewer, each, not, twice, all but*. In India's 2024 national survey (PARAKH Rashtriya Sarvekshan), the average maths score falls from 60% in Class 3 to 37% in Class 9, and multi-step reasoning is where scores collapse. Research with 6-year-olds shows that adding help with the language of the question significantly improves word-problem results (Fuchs et al., 2021), while AI tutors that hand out answers hurt learning once removed (Bastani et al., PNAS 2025).

At home the usual fix is "phir se padho" (read it again). The child rereads the same sentence without understanding it.

## Why voice is the product, not a feature

- A 6-year-old can't type, and often can't read a full question fluently yet. Listening and speaking are the only ways they can use any app.
- **Saying the question in your own words is the skill being trained.** The child's spoken explanation is what the app checks. Tapping a multiple-choice option only shows the final answer and hides where understanding broke.
- Children think in their home language. Mixed speech lets them show understanding they can't yet write.

## What the app does

| Step | What happens |
|---|---|
| Parent setup | Child's name, the language the question is in, the language the child speaks at home |
| Question | Read aloud slowly, shown on a ruled "notebook page" |
| Child explains | Tap the yellow button and talk (tap again when done), or hold while talking |
| Check | Decides between *understood*, *missed the trap word*, *talking about the wrong thing*, *just repeated the question*, *on the right track* and *couldn't hear* |
| Hint ladder | Try 1–2: a specific spoken question that quotes the child's own words. Try 3: a picture hint. Try 4: a kind stop ("we'll look at it together later") |
| Success | "Now solve it", plus a reminder of the trap word if the child didn't mention it |
| Parent report | In the home language, read aloud. Shows what was hard and one concrete tip for tonight. Share on WhatsApp or copy |
| Progress | First-try understanding over the last 7 sessions. Tomorrow's questions are chosen from today's weak spots |
| Homework mode | The parent reads tonight's question aloud and the child explains it |

There are 12 original questions covering 12 trap types: *fewer than, more than, how many more, each, gave away / left, not, behind, younger, twice, what to count, extra information, all but*.

## Architecture

```mermaid
flowchart LR
  U["Child speaks (EN / HI / KN / Hinglish)"] --> B["Browser Web Speech (default)\nor Sarvam STT / Android Native STT"]
  B --> API["POST /api/check (Node.js, zero deps)"]
  API --> N["1. Cross-script normaliser\n(nukta, Indic digits, ZWJ)"]
  N --> P["2. Parrot detector"]
  P --> R["3. Concept lexicon + trap rules\n(and subject check for homework)"]
  R --> AI["4. Optional LLM second opinion\n(8s timeout + fallback)"]
  AI --> G["5. Number-leak guardrail\n(blocks answer numbers)"]
  G --> OUT["Spoken guiding hint + picture on try 3"]
```

**Keyless by design.** With no keys set, the browser does speech in and out and the built-in rule checker decides. Every decision is a transparent rule, so a parent (or a judge) can see why the app said what it said.

**Optional keys** (copy `.env.example` to `.env`):

| Key | What it adds | If it fails or is slow |
|---|---|---|
| `SARVAM_API_KEY` | Sarvam speech-to-text (code-mixed) and Indian-language voices | Falls back to the browser's speech |
| `ANTHROPIC_API_KEY` / `OPENAI_API_KEY` / `GEMINI_API_KEY` | AI second opinion on unusual answers; full checking of homework questions | Falls back to the built-in checker |

**The answer never leaks.** Answers stay on the server and are never sent to the browser. Any AI reply that contains a number not already in the question is thrown away.

## Privacy

- No accounts and no login for the child.
- **No voice recordings are stored.** With Sarvam, audio is sent once for transcription and discarded.
- Progress lives only in the browser on that device.
- India's DPDP rules require parental consent for children's data. The parent sets the app up and sits with the child, and nothing about the child is stored on the server.

## Project layout

```
server.js            HTTP server, API routes, static files, security headers
src/text.js          normalisation and matching across scripts
src/lexicon.js       concept words in English, Hinglish, Hindi and Kannada
src/questions.js     12 questions, rules, hints, pictures, samples (3 languages)
src/engine.js        checker, homework-mode checker, hint ladder
src/messages.js      what the app says, parent tips, report builder
src/providers.js     optional Sarvam + AI, with timeouts, fallbacks and the guardrail
public/              the web app (plain HTML, CSS and JavaScript, no build step)
test/                engine and API tests: `npm test`
docs/                evaluator evidence map & Wispr Flow build-by-voice log
android/             bonus offline Android APK wrapper (native SpeechRecognizer + TTS)
```

## Tests

```bash
npm test
```

There are 27 tests. They check every sample answer in all three languages (108/108 via `/api/selftest`: misread, understood and parroting), romanised Hinglish as speech engines write it, answers that cross languages, the hint ladder, that no reply reveals an answer, the AI guardrail, the homework checker (including wrong-person detection), bad input, oversized requests, path traversal, and that the app runs with no keys.

## Honest limits

- The built-in checker fully understands the 12 built-in questions. Homework questions get a simpler check unless an AI key is set.
- Browser speech recognition works in Chrome and Edge (and Safari on some devices), not Firefox. The auto-demo (`/?demo=1`) and sample-answer buttons let anyone test the flow without a microphone.
- Recognition is weaker on young children's voices. Answers are kept short, "couldn't hear" doesn't count as a try, and the live transcript shows the child what was heard.
- Kannada text-to-speech needs a Kannada voice on the device (or a Sarvam key). Without one, the text is shown on screen.

## Licence

MIT
