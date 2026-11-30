package com.hakaya.tariq;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.os.Build;
import android.os.Bundle;
import android.os.Vibrator;
import android.os.VibrationEffect;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebChromeClient;
import java.util.Locale;

public class MainActivity extends Activity {
    private WebView web;
    private TextToSpeech tts;
    private boolean ttsReady = false;
    private boolean ttsArabic = false;
    private java.util.List<android.speech.tts.Voice> arVoices = new java.util.ArrayList<android.speech.tts.Voice>();
    private int pendingVi = 0;
    private String pendingText = null;
    private float pendingPitch = 1f, pendingRate = 1f;

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        requestWindowFeature(Window.FEATURE_NO_TITLE);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        getWindow().setStatusBarColor(0xFF0B1F22);
        getWindow().setNavigationBarColor(0xFF0B1F22);
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setSupportZoom(false);
        web.setBackgroundColor(0xFF0B1F22);
        web.setWebViewClient(new WebViewClient());
        web.setWebChromeClient(new WebChromeClient());
        web.addJavascriptInterface(new Bridge(), "Android");
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
        initTts();
    }

    private void initTts() {
        tts = new TextToSpeech(this, new TextToSpeech.OnInitListener() {
            @Override public void onInit(int status) {
                if (status == TextToSpeech.SUCCESS) {
                    int r = tts.setLanguage(new Locale("ar", "EG"));
                    if (r == TextToSpeech.LANG_MISSING_DATA || r == TextToSpeech.LANG_NOT_SUPPORTED) {
                        r = tts.setLanguage(new Locale("ar"));
                    }
                    ttsArabic = !(r == TextToSpeech.LANG_MISSING_DATA || r == TextToSpeech.LANG_NOT_SUPPORTED);
                    ttsReady = true;
                    try { for (android.speech.tts.Voice v : tts.getVoices()) { if (v.getLocale() != null && "ar".equals(v.getLocale().getLanguage()) && !v.isNetworkConnectionRequired()) arVoices.add(v); } java.util.Collections.sort(arVoices, new java.util.Comparator<android.speech.tts.Voice>() { public int compare(android.speech.tts.Voice a, android.speech.tts.Voice b) { return a.getName().compareTo(b.getName()); } }); } catch (Throwable e) {}
                    tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                        @Override public void onStart(String id) {}
                        @Override public void onDone(String id) { js("window.__onSpeakEnd&&window.__onSpeakEnd()"); }
                        @Override public void onError(String id) { js("window.__onSpeakEnd&&window.__onSpeakEnd()"); }
                    });
                    if (pendingText != null) {
                        String t = pendingText; pendingText = null;
                        doSpeak(t, pendingPitch, pendingRate);
                    }
                }
                js("window.__ttsState&&window.__ttsState(" + ttsReady + "," + ttsArabic + ")");
            }
        });
    }

    private void doSpeak(String text, float pitch, float rate) {
        if (tts == null) return;
        try { if (arVoices.size() > 0) tts.setVoice(arVoices.get(pendingVi % arVoices.size())); } catch (Throwable e) {}
        tts.setPitch(pitch);
        tts.setSpeechRate(rate);
        String id = "u" + System.currentTimeMillis();
        tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, id);
    }

    private void js(final String code) {
        runOnUiThread(new Runnable() { public void run() { try { web.evaluateJavascript(code, null); } catch (Throwable t) {} } });
    }

    public class Bridge {
        @JavascriptInterface public void speak(final String text, final float pitch, final float rate) {
            runOnUiThread(new Runnable() { public void run() {
                if (!ttsReady) { pendingText = text; pendingPitch = pitch; pendingRate = rate; return; }
                if (!ttsArabic) { js("window.__onSpeakEnd&&window.__onSpeakEnd()"); return; }
                doSpeak(text, pitch, rate);
            }});
        }
        @JavascriptInterface public void speak2(final String text, final float pitch, final float rate, final int vi) {
            pendingVi = vi; speak(text, pitch, rate);
        }
        @JavascriptInterface public void openTtsSettings() {
            runOnUiThread(new Runnable() { public void run() {
                try { startActivity(new android.content.Intent("com.android.settings.TTS_SETTINGS").addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)); }
                catch (Throwable t) { try { startActivity(new android.content.Intent(android.provider.Settings.ACTION_SETTINGS).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (Throwable t2) {} }
            }});
        }
        @JavascriptInterface public void stopSpeak() {
            runOnUiThread(new Runnable() { public void run() { if (tts != null) tts.stop(); } });
        }
        @JavascriptInterface public boolean ttsOk() { return ttsReady && ttsArabic; }
        @JavascriptInterface public void vibrate(final int ms) {
            runOnUiThread(new Runnable() { public void run() {
                try {
                    Vibrator v = (Vibrator) getSystemService(VIBRATOR_SERVICE);
                    if (v == null) return;
                    if (Build.VERSION.SDK_INT >= 26) v.vibrate(VibrationEffect.createOneShot(ms, VibrationEffect.DEFAULT_AMPLITUDE));
                    else v.vibrate(ms);
                } catch (Throwable t) {}
            }});
        }
        @JavascriptInterface public String platform() { return "android"; }
    }

    @Override public void onBackPressed() {
        web.evaluateJavascript("(window.__onBack?window.__onBack():false)", new android.webkit.ValueCallback<String>() {
            @Override public void onReceiveValue(String value) {
                if (!"true".equals(value)) { finish(); }
            }
        });
    }

    @Override protected void onPause() { super.onPause(); if (tts != null) tts.stop(); }
    @Override protected void onDestroy() { if (tts != null) { tts.stop(); tts.shutdown(); } super.onDestroy(); }
}
