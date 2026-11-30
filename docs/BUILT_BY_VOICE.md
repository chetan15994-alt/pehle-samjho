# Built by Voice with Wispr Flow

Pehle Samjho was designed, iterated, and shipped for **India Runs on Voice (Scaler × Wispr Flow)** using **Wispr Flow** for voice-to-text dictation directly into the AI coding workflow.

## Workflow

```
Speak naturally (EN / Hinglish) ──► Wispr Flow types into AI assistant / editor ──► Review diff & run `npm test` ──► Commit
```

Instead of hand-typing long specifications, edge cases, and review notes, ideas and corrections were dictated as conversational voice instructions while testing the app live on macOS and Android.

## Real Dictated Prompt & Instruction Examples

Below are examples of the actual spoken/dictated instructions used across the build window (27–30 Nov 2026):

1. **Product pivot from nephew observation:**
   > *"My 6-year-old nephew can add, but when a question says 3 fewer than Riya he hears 3 and Riya and says total. Target the step before solving — understanding what the question is asking."*
2. **Multilingual & cross-language flow:**
   > *"Make the question language and the child's home language separate so an English-medium child in Bengaluru can hear the question in English and explain it in Kannada or Hindi."*
3. **Keyless judge-ready architecture:**
   > *"Keep zero npm dependencies and make sure docker compose up starts the whole app without any .env file or secret keys, using browser speech and built-in rules by default."*
4. **Never leaking the answer:**
   > *"The answer must never leave the server, and if an optional AI model replies with any number that is not already in the question, throw the reply away and fall back."*
5. **No-microphone fallback for evaluators:**
   > *"Add a no-microphone toggle with sample child answers—misread, parroted, and understood—plus a typing box so judges can test without a mic."*
6. **Bonus offline Android APK & submission push:**
   > *"Understand this context file and app, then create an APK of this app, and analyse and list down errors and gaps."*
   > *"First push it to git and then follow the review and upgrade plan."*

## Verification

- Every prompt above maps directly to implemented modules in [src/engine.js](src/engine.js), [src/providers.js](src/providers.js), [public/app.js](public/app.js), and [android/](../android/).
- A short Wispr Flow dictation clip is included in the Round 2 demo video.
