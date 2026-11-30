# Pehle Samjho Android App (Bonus)

Offline-first Android wrapper for **Pehle Samjho**, using the exact same JavaScript rule engine, concept lexicon, and 12-question bank as the web app, paired with native Android speech services.

## How voice works inside Android

Android `WebView` does not expose browser `SpeechRecognition` (`webkitSpeechRecognition`), so `MainActivity.java` bridges:
- **`android.speech.SpeechRecognizer`** (`en-IN`, `hi-IN`, `kn-IN` with partial results and runtime `RECORD_AUDIO` permission) to `window.SpeechRecognition`.
- **`android.speech.tts.TextToSpeech`** (`en-IN`, `hi-IN`, `kn-IN` with utterance completion callbacks) to `window.speechSynthesis`.
- **Offline engine bundle** (`scripts/build-android-assets.js`) packaging `src/text.js`, `src/lexicon.js`, `src/questions.js`, `src/messages.js`, and `src/engine.js` into `app/src/main/assets/www/android-bridge.js` to handle `/api/*` requests locally with zero server or API keys required.
- **WhatsApp & Clipboard**: `https://wa.me/...` opens WhatsApp or Android's share sheet, and report copy uses Android's `ClipboardManager`.

## Build

```bash
# 1. Regenerate bundled web + engine assets from public/ and src/
node scripts/build-android-assets.js

# 2. Build debug APK (requires Android SDK + JDK 17)
cd android && gradle assembleDebug
```

The prebuilt APK is published in **GitHub Releases** (not committed to git).
