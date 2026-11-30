package com.pehlesamjho.app;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Locale;

public class MainActivity extends Activity {
    private static final String APP_HOST = "appassets.androidplatform.net";
    private static final String START_URL = "https://" + APP_HOST + "/index.html";
    private static final int REQ_RECORD_AUDIO = 1001;

    private WebView webView;
    private SpeechRecognizer speechRecognizer;
    private TextToSpeech tts;
    private boolean ttsReady = false;
    private boolean sttActive = false;
    private String pendingListenLang = null;

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        webView = new WebView(this);
        webView.setBackgroundColor(Color.parseColor("#FAFBFF"));
        setContentView(webView);

        // Apply system bar insets cleanly on Android 15+ edge-to-edge
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            webView.setOnApplyWindowInsetsListener((v, insets) -> {
                android.graphics.Insets bars = insets.getInsets(
                        android.view.WindowInsets.Type.systemBars() | android.view.WindowInsets.Type.ime()
                );
                v.setPadding(bars.left, bars.top, bars.right, bars.bottom);
                return insets;
            });
        } else {
            webView.setFitsSystemWindows(true);
        }

        WebSettings ws = webView.getSettings();
        ws.setJavaScriptEnabled(true);
        ws.setDomStorageEnabled(true);
        ws.setMediaPlaybackRequiresUserGesture(false);
        ws.setAllowFileAccess(false);
        ws.setAllowContentAccess(false);

        webView.addJavascriptInterface(new AndroidBridge(), "PSAndroid");
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (APP_HOST.equals(uri.getHost())) {
                    return serveAsset(uri.getPath());
                }
                return super.shouldInterceptRequest(view, request);
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (APP_HOST.equals(uri.getHost())) {
                    return false;
                }
                openExternalOrShare(uri);
                return true;
            }
        });

        initTts();
        webView.loadUrl(START_URL);
    }

    private WebResourceResponse serveAsset(String rawPath) {
        String rel = (rawPath == null || rawPath.isEmpty() || "/".equals(rawPath)) ? "index.html" : rawPath.replaceFirst("^/+", "");
        if (rel.contains("..")) {
            return new WebResourceResponse("text/plain", "utf-8", 403, "Forbidden", null,
                    new ByteArrayInputStream("Forbidden".getBytes(StandardCharsets.UTF_8)));
        }
        String assetPath = "www/" + rel;
        try {
            InputStream is = getAssets().open(assetPath);
            return new WebResourceResponse(mimeType(rel), "utf-8", is);
        } catch (IOException e) {
            // SPA fallback when path has no extension
            if (!rel.contains(".")) {
                try {
                    return new WebResourceResponse("text/html", "utf-8", getAssets().open("www/index.html"));
                } catch (IOException ignored) { }
            }
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not found", null,
                    new ByteArrayInputStream("Not found".getBytes(StandardCharsets.UTF_8)));
        }
    }

    private String mimeType(String path) {
        if (path.endsWith(".html")) return "text/html";
        if (path.endsWith(".js")) return "text/javascript";
        if (path.endsWith(".css")) return "text/css";
        if (path.endsWith(".svg")) return "image/svg+xml";
        if (path.endsWith(".json") || path.endsWith(".webmanifest")) return "application/manifest+json";
        if (path.endsWith(".png")) return "image/png";
        return "application/octet-stream";
    }

    private void openExternalOrShare(Uri uri) {
        try {
            Intent intent = new Intent(Intent.ACTION_VIEW, uri);
            startActivity(intent);
        } catch (Exception e) {
            String text = uri.getQueryParameter("text");
            if (text != null && !text.isEmpty()) {
                Intent share = new Intent(Intent.ACTION_SEND);
                share.setType("text/plain");
                share.putExtra(Intent.EXTRA_TEXT, text);
                startActivity(Intent.createChooser(share, "Share report"));
            }
        }
    }

    private void initTts() {
        tts = new TextToSpeech(this, status -> {
            if (status == TextToSpeech.SUCCESS) {
                ttsReady = true;
                tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                    @Override
                    public void onStart(String utteranceId) { }

                    @Override
                    public void onDone(String utteranceId) {
                        evalJs("window.__psTtsDone && window.__psTtsDone(" + JSONObject.quote(utteranceId) + ")");
                    }

                    @Override
                    public void onError(String utteranceId) {
                        evalJs("window.__psTtsError && window.__psTtsError(" + JSONObject.quote(utteranceId) + ")");
                    }

                    @Override
                    public void onStop(String utteranceId, boolean interrupted) {
                        evalJs("window.__psTtsDone && window.__psTtsDone(" + JSONObject.quote(utteranceId) + ")");
                    }
                });
                evalJs("window.__psTtsReady && window.__psTtsReady()");
            }
        });
    }

    private void evalJs(String script) {
        runOnUiThread(() -> {
            if (webView != null) {
                webView.evaluateJavascript(script, null);
            }
        });
    }

    private void startListeningOnMain(String langCode) {
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            pendingListenLang = langCode;
            requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, REQ_RECORD_AUDIO);
            return;
        }
        if (!SpeechRecognizer.isRecognitionAvailable(this)) {
            evalJs("window.__psSttError && window.__psSttError('audio-capture'); window.__psSttEnd && window.__psSttEnd();");
            return;
        }
        destroyRecognizer();
        sttActive = true;
        speechRecognizer = SpeechRecognizer.createSpeechRecognizer(this);
        speechRecognizer.setRecognitionListener(new RecognitionListener() {
            @Override
            public void onReadyForSpeech(Bundle params) { }

            @Override
            public void onBeginningOfSpeech() { }

            @Override
            public void onRmsChanged(float rmsdB) { }

            @Override
            public void onBufferReceived(byte[] buffer) { }

            @Override
            public void onEndOfSpeech() { }

            @Override
            public void onError(int error) {
                if (!sttActive) return;
                sttActive = false;
                String code = mapSttError(error);
                evalJs("window.__psSttError && window.__psSttError(" + JSONObject.quote(code) + "); window.__psSttEnd && window.__psSttEnd();");
            }

            @Override
            public void onResults(Bundle results) {
                if (!sttActive) return;
                sttActive = false;
                ArrayList<String> matches = results != null ? results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION) : null;
                String text = (matches != null && !matches.isEmpty()) ? matches.get(0) : "";
                evalJs("window.__psSttFinal && window.__psSttFinal(" + JSONObject.quote(text) + "); window.__psSttEnd && window.__psSttEnd();");
            }

            @Override
            public void onPartialResults(Bundle partialResults) {
                if (!sttActive) return;
                ArrayList<String> matches = partialResults != null ? partialResults.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION) : null;
                if (matches != null && !matches.isEmpty()) {
                    evalJs("window.__psSttPartial && window.__psSttPartial(" + JSONObject.quote(matches.get(0)) + ");");
                }
            }

            @Override
            public void onEvent(int eventType, Bundle params) { }
        });

        Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, langCode);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, langCode);
        intent.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
        intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
        speechRecognizer.startListening(intent);
    }

    private String mapSttError(int error) {
        switch (error) {
            case SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS:
                return "not-allowed";
            case SpeechRecognizer.ERROR_AUDIO:
                return "audio-capture";
            case SpeechRecognizer.ERROR_LANGUAGE_NOT_SUPPORTED:
            case SpeechRecognizer.ERROR_LANGUAGE_UNAVAILABLE:
                return "language-not-supported";
            case SpeechRecognizer.ERROR_NETWORK:
            case SpeechRecognizer.ERROR_NETWORK_TIMEOUT:
            case SpeechRecognizer.ERROR_SERVER:
                return "network";
            case SpeechRecognizer.ERROR_NO_MATCH:
            case SpeechRecognizer.ERROR_SPEECH_TIMEOUT:
                return "no-speech";
            default:
                return "aborted";
        }
    }

    private void destroyRecognizer() {
        sttActive = false;
        if (speechRecognizer != null) {
            try {
                speechRecognizer.cancel();
                speechRecognizer.destroy();
            } catch (Exception ignored) { }
            speechRecognizer = null;
        }
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == REQ_RECORD_AUDIO) {
            String lang = pendingListenLang;
            pendingListenLang = null;
            if (grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED && lang != null) {
                runOnUiThread(() -> startListeningOnMain(lang));
            } else {
                evalJs("window.__psSttError && window.__psSttError('not-allowed'); window.__psSttEnd && window.__psSttEnd();");
            }
        }
    }

    @Override
    public void onBackPressed() {
        if (webView != null) {
            webView.evaluateJavascript(
                    "(function(){var s=document.getElementById('screenSetup');if(s&&s.hidden){document.getElementById('brandBtn').click();return 'nav';}return 'exit';})()",
                    value -> {
                        if (!"\"nav\"".equals(value)) {
                            finish();
                        }
                    }
            );
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onDestroy() {
        destroyRecognizer();
        if (tts != null) {
            try {
                tts.stop();
                tts.shutdown();
            } catch (Exception ignored) { }
        }
        if (webView != null) {
            webView.destroy();
        }
        super.onDestroy();
    }

    public class AndroidBridge {
        @JavascriptInterface
        public void startListening(String langCode) {
            String lang = (langCode == null || langCode.isEmpty()) ? "en-IN" : langCode;
            runOnUiThread(() -> startListeningOnMain(lang));
        }

        @JavascriptInterface
        public void stopListening() {
            runOnUiThread(() -> {
                if (speechRecognizer != null && sttActive) {
                    try {
                        speechRecognizer.stopListening();
                    } catch (Exception ignored) { }
                }
            });
        }

        @JavascriptInterface
        public String getAvailableTtsLangs() {
            JSONArray arr = new JSONArray();
            if (!ttsReady || tts == null) {
                return arr.toString();
            }
            for (String tag : new String[]{"en-IN", "hi-IN", "kn-IN"}) {
                int avail = tts.isLanguageAvailable(Locale.forLanguageTag(tag));
                if (avail >= TextToSpeech.LANG_AVAILABLE) {
                    arr.put(tag);
                }
            }
            return arr.toString();
        }

        @JavascriptInterface
        public void speak(String text, String langCode, float rate, String utteranceId) {
            runOnUiThread(() -> {
                if (!ttsReady || tts == null || text == null || text.isEmpty()) {
                    evalJs("window.__psTtsDone && window.__psTtsDone(" + JSONObject.quote(utteranceId) + ")");
                    return;
                }
                Locale locale = Locale.forLanguageTag((langCode == null || langCode.isEmpty()) ? "en-IN" : langCode);
                tts.setLanguage(locale);
                tts.setSpeechRate(Math.max(0.5f, Math.min(1.5f, rate)));
                tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, utteranceId);
            });
        }

        @JavascriptInterface
        public void stopSpeaking() {
            runOnUiThread(() -> {
                if (tts != null) {
                    try {
                        tts.stop();
                    } catch (Exception ignored) { }
                }
            });
        }

        @JavascriptInterface
        public void copyText(String text) {
            ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
            if (cm != null) {
                cm.setPrimaryClip(ClipData.newPlainText("Pehle Samjho Report", text));
            }
        }
    }
}
