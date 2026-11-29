# Pehle Samjho (पहले समझो): understand first, then solve

A voice-first helper for children aged 6 to 10. Before solving a maths word problem, the child **says in their own words what the question is asking**. The app listens, finds the exact place where the child misread the question, and replies with one small spoken hint. **It never gives the answer.**

It works in **English, Hindi and Kannada**, including mixed speech ("Riya ke 5 aur Aman ke 3, total kitne"). The question can be in one language and the child can answer in another.

> Built for *India Runs on Voice* (Scaler × Wispr Flow), Education theme.

---

## Run it (one command, no keys needed)

```bash
docker compose up --build
```

Open **http://localhost:3000** in **Chrome or Edge** (these browsers have built-in speech recognition) and allow the microphone.

- No `.env` file and no API keys are needed. The app starts and the full flow works.
- No microphone, or testing in a noisy room? Open **"No microphone? Try a sample answer"** under any question to send a sample child answer (a misread, a parroted one and a correct one), or type what the child said.

Without Docker: `node server.js` (Node 20 or later, no `npm install` needed).

## Try this in 60 seconds

1. Pick **Hindi** as the child's home language and **English** as the question language. Tap **Start practice**.
2. The app reads the question aloud, then asks: *"अपने शब्दों में बताओ, सवाल क्या पूछ रहा है?"*
3. Tap the yellow button and say a typical misreading: **"Riya ke 5 aur Aman ke 3, total kitne"**.
   The app quotes back the word it caught (*total*) and asks: *"अमन के पास ज़्यादा हैं या कम?"*
4. Say it right: **"Aman ke paas Riya se 3 kam hain, Aman ke kitne"**. The app says *शाबाश… अब हल करो!*
5. Finish the session to see the **parent report** (read aloud, shareable on WhatsApp) and the progress chart.
6. Try **Grown-up challenge** yourself. Most adults misread it.

## The problem

Indian children often fail word problems because they misread the question, not because they can't calculate. They grab the numbers and add, and they miss small words like *fewer, each, not, twice, all but*. In India's 2024 national survey (PARAKH Rashtriya Sarvekshan), the average maths score falls from 60% in Class 3 to 37% in Class 9, and multi-step reasoning is where scores collapse. Research with 6-year-olds shows that adding help with the language of the question significantly improves word-problem results (Fuchs et al., 2021).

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

## How it works

```
Browser (Chrome/Edge)                      Node server (no dependencies)
───────────────────────                    ─────────────────────────────
Speech recognition (hi-IN/kn-IN/en-IN) ──► POST /api/check
  or recorded audio ──► /api/stt (Sarvam)    1. normalise text (Latin, Devanagari, Kannada;
Speech output (browser voices)                  nukta, digits, zero-width joiners)
  or /api/tts (Sarvam)                       2. parrot check (did the child just read it back?)
                                             3. question-specific rules over a concept lexicon
                                                (fewer / kam / कम / ಕಡಿಮೆ …)
                                             4. optional AI second opinion for unusual answers
                                             5. guardrail: no reply may contain the answer
                                           POST /api/report  → parent report in 3 languages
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
```

## Tests

```bash
npm test
```

There are 23 tests. They check every sample answer in all three languages (misread, understood and parroting), romanised Hinglish as speech engines write it, answers that cross languages, the hint ladder, that no reply reveals an answer, the AI guardrail, the homework checker, bad input, oversized requests, path traversal, and that the app runs with no keys.

## Honest limits

- The built-in checker fully understands the 12 built-in questions. Homework questions get a simpler check unless an AI key is set.
- Browser speech recognition works in Chrome and Edge (and Safari on some devices), not Firefox. The sample-answer buttons let anyone test the flow without a microphone.
- Recognition is weaker on young children's voices. Answers are kept short, "couldn't hear" doesn't count as a try, and the live transcript shows the child what was heard.
- Kannada text-to-speech needs a Kannada voice on the device (or a Sarvam key). Without one, the text is shown on screen.

## Licence

MIT
