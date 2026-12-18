package io.github.hassanshajjat.uuclassbondhu;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.view.ViewGroup;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.JavascriptInterface;
import android.webkit.WebViewClient;

/**
 * UU ClassBondhu Android shell (uu-pwa-app-v1, uu-force-update-v1).
 *
 * A deliberately tiny native wrapper around the live web app: the board,
 * forum, polls and every future update ship through GitHub Pages, while
 * this APK just gives students a real installable app icon. File uploads
 * (routine PDF/photo, class-note pictures, profile photo) work through
 * the standard WebView file chooser.
 */
public class MainActivity extends Activity {

    private static final String APP_URL =
            "https://hassanshajjat.github.io/uu-classbondhu/";
    private static final String APP_HOST = "hassanshajjat.github.io";
    /** Notification tap target: "forum" | "notifications" |
     *  "app-update" (uu-forum-notify-v1, uu-inapp-update-v1). */
    static final String EXTRA_OPEN = "open";
    private static final int FILE_CHOOSER_REQUEST = 1001;
    private static final int NOTIFICATION_PERMISSION_REQUEST = 1003;

    private WebView webView;
    private ValueCallback<Uri[]> filePathCallback;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // uu-crash-fix-v1 (video: splash ~1s, then back to launcher
        // every tap): launch is bulletproof — WebView loads FIRST,
        // every native extra is deferred and guarded, and nothing
        // in onCreate/onResume can crash the process.
        try {
            super.onCreate(savedInstanceState);
        } catch (Throwable ignored) {
            // Continue building the WebView regardless.
        }

        // uu-crash-fix-v1: a missing/disabled WebView package
        // (HyperOS "unsupported" WebView) must show a calm message,
        // not crash-loop on every entry.
        try {
            webView = new WebView(this);
        } catch (Throwable webViewError) {
            android.widget.TextView fallback =
                    new android.widget.TextView(this);
            fallback.setText("UU ClassBondhu\n\n"
                    + "এই ফোনে WebView পাওয়া যাচ্ছে না। Settings থেকে "
                    + "Android System WebView চালু/আপডেট করে আবার "
                    + "চেষ্টা করুন।\n\n"
                    + "WebView is unavailable on this phone. Enable "
                    + "or update Android System WebView in Settings, "
                    + "then try again.");
            fallback.setPadding(64, 96, 64, 64);
            fallback.setTextSize(17f);
            setContentView(fallback);
            return;
        }
        try {
            webView.setLayoutParams(new ViewGroup.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.MATCH_PARENT));
            webView.setBackgroundColor(Color.WHITE);
            setContentView(webView);
        } catch (Throwable ignored) {
            // Still try to configure/load below.
        }
        try {
            WebSettings settings = webView.getSettings();
            settings.setJavaScriptEnabled(true);
            settings.setDomStorageEnabled(true); // login, language, cache
            settings.setDatabaseEnabled(true);
            settings.setLoadWithOverviewMode(true);
            settings.setUseWideViewPort(true);
            settings.setSupportZoom(false);
            settings.setBuiltInZoomControls(false);
            settings.setMediaPlaybackRequiresUserGesture(false);
        // uu-force-update-v1: never let the WebView HTTP cache pin an
        // old app shell — revalidate with the server like a browser.
        // (The web app also self-detects new releases via version.json
        // and offers a Refresh banner that clears caches.)
            settings.setCacheMode(WebSettings.LOAD_DEFAULT);
            settings.setUserAgentString(settings.getUserAgentString()
                    + " UUClassBondhuApp/1.0");
        } catch (Throwable ignored) {
            // Defaults still load the app.
        }

        try {
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(
                    WebView view, WebResourceRequest request) {
                Uri url = request == null ? null : request.getUrl();
                if (url == null) {
                    return true;
                }
                String scheme = url.getScheme();
                // Keep the app itself inside the WebView; send everything
                // else (external links, downloads, tel:, mailto:) out to
                // the phone's own apps.
                if (("https".equals(scheme) || "http".equals(scheme))
                        && APP_HOST.equals(url.getHost())) {
                    return false;
                }
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, url));
                } catch (Throwable ignored) {
                    // No app can handle it; stay in the WebView.
                }
                return true;
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request,
                                        WebResourceError error) {
                try {
                    if (view != null && request != null
                            && request.isForMainFrame()) {
                        view.loadDataWithBaseURL(APP_URL, offlinePage(),
                                "text/html", "UTF-8", null);
                    }
                } catch (Throwable ignored) {
                    // Error page is best-effort.
                }
            }
        });
        } catch (Throwable ignored) {
            // Default client still loads the app.
        }

        // uu-apk-notification-v1: native update notifications for the
        // APK shell (no web Notification API in WebView). The web app's
        // ⋮ toggle talks to this bridge; a periodic background job
        // checks version.json and notifies about new releases.
        try {
            webView.addJavascriptInterface(new UpdateNotificationBridge(),
                    "UUAndroidNotifications");
        } catch (Throwable ignored) {
            // Web app works without the bridge (unsupported state).
        }
        // uu-inapp-update-v1: in-app APK self-update bridge
        // (window.UUAndroidUpdate) — check/download/install the new
        // APK from inside the app, over the old install.
        try {
            webView.addJavascriptInterface(new AppUpdateBridge(),
                    "UUAndroidUpdate");
        } catch (Throwable ignored) {
            // Web updates still apply; APK update is optional.
        }
        // uu-forum-notify-v1 + uu-notify-reliable-v1: keep the
        // background check scheduled, restart instant mode if it was
        // on but MIUI killed it, and check right away so opening the
        // app surfaces anything missed. (Background delivery itself
        // must not depend on this — see BootReceiver + status panel.)
        try {
        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(
                    WebView view,
                    ValueCallback<Uri[]> callback,
                    FileChooserParams params) {
                if (filePathCallback != null) {
                    filePathCallback.onReceiveValue(null);
                }
                filePathCallback = callback;
                Intent intent = params.createIntent();
                try {
                    startActivityForResult(intent, FILE_CHOOSER_REQUEST);
                } catch (Throwable e) {
                    filePathCallback = null;
                    return false;
                }
                return true;
            }
        });
        } catch (Throwable ignored) {
            // File chooser is optional; the board still loads.
        }
        try {
            webView.setDownloadListener((url, userAgent,
                    contentDisposition, mimeType, contentLength) -> {
                try {
                    startActivity(new Intent(
                            Intent.ACTION_VIEW, Uri.parse(url)));
                } catch (Throwable ignored) {
                    // Nothing can open it; ignore.
                }
            });
        } catch (Throwable ignored) {
            // Downloads are optional.
        }

        // uu-force-update-v1: start every cold launch from a clean HTTP
        // cache so a newly published web version is picked up at once.
        // DOM storage / localStorage (login session, language, theme)
        // are untouched — clearCache only drops cached resources.
        try {
            webView.clearCache(true);
        } catch (Throwable ignored) {
            // Cache clear is best-effort.
        }
        // WebView content FIRST (uu-crash-fix-v1).
        try {
            if (savedInstanceState != null) {
                webView.restoreState(savedInstanceState);
            } else {
                webView.loadUrl(APP_URL + deepLinkHash(getIntent()));
            }
        } catch (Throwable ignored) {
            try {
                webView.loadUrl(APP_URL);
            } catch (Throwable ignored2) {
                // Offline page / next launch recovers.
            }
        }
        // Native extras deferred until the app is visibly up, each
        // guarded: service revive / status / catch-up check can
        // never take down launch.
        try {
            webView.postDelayed(() -> {
                try {
                    if (UpdateNotifications
                            .anyNotificationsEnabled(this)) {
                        UpdateNotifications
                                .ensureBackgroundFromForeground(this);
                        new Thread(() -> {
                            try {
                                UpdateNotifications.checkAll(
                                        this, true, "app-open");
                            } catch (Throwable ignored) {
                                // Background job retries.
                            }
                        }, "uu-notification-check-open").start();
                    }
                } catch (Throwable ignored) {
                    // Notifications never block entering the app.
                }
            }, 2500L);
        } catch (Throwable ignored) {
            // Deferred extras are optional.
        }
    }

    private static String deepLinkHash(Intent intent) {
        if (intent == null) {
            return "";
        }
        String open;
        try {
            open = intent.getStringExtra(EXTRA_OPEN);
        } catch (Throwable ignored) {
            return "";
        }
        if ("forum".equals(open)) {
            return "#forum";
        }
        if ("notifications".equals(open)) {
            return "#notifications";
        }
        if ("app-update".equals(open)) {
            return "#app-update";
        }
        return "";
    }

    @Override
    protected void onNewIntent(Intent intent) {
        try {
            super.onNewIntent(intent);
            setIntent(intent);
            String hash = deepLinkHash(intent);
            if (!hash.isEmpty() && webView != null) {
                webView.evaluateJavascript(
                        "window.location.hash = '" + hash + "';", null);
            }
        } catch (Throwable ignored) {
            // Deep link is best-effort.
        }
    }

    /** Bridge used by the web app (window.UUAndroidNotifications). */
    private class UpdateNotificationBridge {

        @JavascriptInterface
        public String getState() {
            try {
                String state = UpdateNotifications.state(
                        MainActivity.this);
                return state == null ? "off" : state;
            } catch (Throwable ignored) {
                return "off"; // bridge failure never breaks the web app
            }
        }

        @JavascriptInterface
        public void setEnabled(boolean enabled) {
            try {
            UpdateNotifications.setEnabled(MainActivity.this, enabled);
            if (enabled && Build.VERSION.SDK_INT >= 33
                    && !UpdateNotifications.permissionGranted(
                            MainActivity.this)) {
                runOnUiThread(() -> requestPermissions(
                        new String[]{
                                android.Manifest.permission
                                        .POST_NOTIFICATIONS},
                        NOTIFICATION_PERMISSION_REQUEST));
            }
            } catch (Throwable ignored) {
                // Bridge failure never crashes the app.
            }
        }

        @JavascriptInterface
        public void setCurrentVersion(String version) {
            try {
            UpdateNotifications.setKnownVersion(MainActivity.this, version);
            } catch (Throwable ignored) {
                // Best-effort only.
            }
        }

        @JavascriptInterface
        public void notifyUpdate(String version) {
            try {
            UpdateNotifications.notifyUpdateAvailable(
                    MainActivity.this, version);
            } catch (Throwable ignored) {
                // Best-effort only.
            }
        }

        /** uu-forum-notify-v1: instant-mode state for the ⋮ menu. */
        @JavascriptInterface
        public String getInstantState() {
            try {
                String state = UpdateNotifications.instantState(
                        MainActivity.this);
                return state == null ? "off" : state;
            } catch (Throwable ignored) {
                return "off";
            }
        }

        /** uu-forum-notify-v1: toggle instant mode (foreground
         *  service checking about every 45 seconds). */
        @JavascriptInterface
        public void setInstantEnabled(boolean enabled) {
            try {
            UpdateNotifications.setInstantEnabled(
                    MainActivity.this, enabled);
            if (enabled && Build.VERSION.SDK_INT >= 33
                    && !UpdateNotifications.permissionGranted(
                            MainActivity.this)) {
                runOnUiThread(() -> requestPermissions(
                        new String[]{
                                android.Manifest.permission
                                        .POST_NOTIFICATIONS},
                        NOTIFICATION_PERMISSION_REQUEST));
            }
            } catch (Throwable ignored) {
                // Bridge failure never crashes the app.
            }
        }

        /** uu-forum-notify-v1: identity for background checks so own
         *  messages/polls and the CR's own notices never notify. */
        @JavascriptInterface
        public void setIdentity(String studentId, String lang,
                                boolean isCr) {
            try {
                UpdateNotifications.setIdentity(
                        MainActivity.this, studentId, lang, isCr);
            } catch (Throwable ignored) {
                // Best-effort only.
            }
        }

        /** uu-notify-reliable-v1: JSON status for the ⋮ panel
         *  (permission / instant / battery / service / last check). */
        @JavascriptInterface
        public String getNotificationStatus() {
            try {
                String json = UpdateNotifications.statusJson(
                        MainActivity.this);
                return json == null ? "{}" : json;
            } catch (Throwable ignored) {
                return "{}"; // panel renders calmly / hides
            }
        }

        /** uu-notify-reliable-v1: status-panel fix button. */
        @JavascriptInterface
        public void requestNotificationPermission() {
            try {
            if (Build.VERSION.SDK_INT >= 33
                    && !UpdateNotifications.permissionGranted(
                            MainActivity.this)) {
                runOnUiThread(() -> requestPermissions(
                        new String[]{
                                android.Manifest.permission
                                        .POST_NOTIFICATIONS},
                        NOTIFICATION_PERMISSION_REQUEST));
            }
            } catch (Throwable ignored) {
                // Permission request is best-effort.
            }
        }

        /** uu-notify-reliable-v1: guided flow step — ask Android to
         *  exempt the app from battery optimization (Redmi/MIUI
         *  otherwise kills background checks), with settings
         *  fallbacks when the direct request is unavailable. */
        @JavascriptInterface
        public void openBatterySettings() {
            try {
            runOnUiThread(() -> {
              try {
                if (Build.VERSION.SDK_INT >= 23
                        && !UpdateNotifications.batteryExempt(
                                MainActivity.this)) {
                    try {
                        Intent intent = new Intent(Settings
                                .ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS);
                        intent.setData(Uri.parse("package:"
                                + getPackageName()));
                        startActivity(intent);
                        return;
                    } catch (Throwable ignored) {
                        // Fall through to the settings list.
                    }
                    try {
                        startActivity(new Intent(Settings
                                .ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS));
                        return;
                    } catch (Throwable ignored) {
                        // Fall through to app details.
                    }
                }
                openAppDetailsSettings();
              } catch (Throwable ignored) {
                // Settings navigation is best-effort.
              }
            });
            } catch (Throwable ignored) {
                // Settings navigation is best-effort.
            }
        }

        /** uu-notify-reliable-v1: MIUI/HyperOS autostart switch —
         *  without it Redmi may never restart the service after a
         *  reboot/swipe-kill. Falls back to app details settings. */
        @JavascriptInterface
        public void openAutostartSettings() {
            try {
            runOnUiThread(() -> {
                try {
                    Intent intent = new Intent();
                    intent.setComponent(new android.content.ComponentName(
                            "com.miui.securitycenter",
                            "com.miui.permcenter.autostart"
                                    + ".AutoStartManagementActivity"));
                    startActivity(intent);
                } catch (Throwable ignored) {
                    openAppDetailsSettings();
                }
            });
            } catch (Throwable ignored) {
                // Settings navigation is best-effort.
            }
        }

        /** uu-notify-reliable-v1: status-panel fix button — restart
         *  job/service now and run one check immediately. */
        @JavascriptInterface
        public void restartBackground() {
            try {
                // Fix-button tap = foreground user action.
                UpdateNotifications.ensureBackgroundFromForeground(
                        MainActivity.this);
                new Thread(() -> {
                    try {
                        UpdateNotifications.checkAll(
                                MainActivity.this, true, "manual");
                    } catch (Throwable ignored) {
                        // Job retries.
                    }
                }, "uu-notification-check-manual").start();
            } catch (Throwable ignored) {
                // Best-effort only.
            }
        }

        /** uu-forum-notify-v1: the open web app announces a new item;
         *  post the phone notification natively (deduped by id
         *  against the background checks). */
        @JavascriptInterface
        public void notifyMessage(String kind, String id, String title,
                                  String body) {
            try {
                UpdateNotifications.notifyMessage(
                        MainActivity.this, kind, id, title, body);
            } catch (Throwable ignored) {
                // Best-effort only.
            }
        }
    }

    private void openAppDetailsSettings() {
        try {
            Intent intent = new Intent(
                    Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
            intent.setData(Uri.parse("package:" + getPackageName()));
            startActivity(intent);
        } catch (Throwable ignored) {
            // No settings app reachable; the web guidance text remains.
        }
    }

    /** uu-inapp-update-v1: forward ApkUpdater status to the web app. */
    private void reportApkUpdateStatus(String status, String detail) {
        // Whitelist status + numeric detail: never inject raw text.
        final String safeStatus = status != null
                && status.matches("[a-z-]+") ? status : "failed";
        final String safeDetail = detail != null
                && detail.matches("[0-9]+") ? detail : "";
        try {
            runOnUiThread(() -> {
                try {
                    if (webView != null) {
                        webView.evaluateJavascript(
                                "window.__uuApkUpdateResult && "
                                        + "window.__uuApkUpdateResult('"
                                        + safeStatus + "', '"
                                        + safeDetail + "')",
                                null);
                    }
                } catch (Throwable ignored) {
                    // Status flash is best-effort.
                }
            });
        } catch (Throwable ignored) {
            // Status flash is best-effort.
        }
    }

    /** Bridge used by the web app (window.UUAndroidUpdate). */
    private class AppUpdateBridge {

        @JavascriptInterface
        public void checkForApkUpdate(String lang) {
            try {
                ApkUpdater.checkAndUpdate(MainActivity.this,
                        MainActivity.this::reportApkUpdateStatus);
            } catch (Throwable ignored) {
                reportApkUpdateStatus("failed", "");
            }
        }
    }

    @Override
    protected void onResume() {
        // uu-crash-fix-v1: resume housekeeping must never kick the
        // student out or crash — each step guarded separately.
        try {
            super.onResume();
        } catch (Throwable ignored) {
            // Continue; the WebView is the app.
        }
        // Deferred + guarded (uu-crash-fix-v1): nothing native runs
        // synchronously on the launch/resume path.
        try {
            android.view.View anchor = webView;
            Runnable extras = () -> {
                try {
                    // Once-per-process + stale-flag-safe.
                    ApkUpdater.resumePendingInstall(
                            this, this::reportApkUpdateStatus);
                } catch (Throwable ignored) {
                    // Update continuation is best-effort.
                }
                try {
                    UpdateNotifications
                            .ensureBackgroundFromForeground(this);
                } catch (Throwable ignored) {
                    // Job fallback remains.
                }
            };
            if (anchor != null) {
                anchor.postDelayed(extras, 1500L);
            }
        } catch (Throwable ignored) {
            // Extras are optional; the WebView is the app.
        }
        try {
            if (webView != null) {
                webView.evaluateJavascript(
                        "window.__uuNotificationStatusRefresh && "
                                + "window.__uuNotificationStatusRefresh()",
                        null);
            }
        } catch (Throwable ignored) {
            // Panel refresh is best-effort.
        }
    }

    @Override
    public void onRequestPermissionsResult(int requestCode,
                                           String[] permissions,
                                           int[] grantResults) {
        try {
            super.onRequestPermissionsResult(requestCode, permissions,
                    grantResults);
        } catch (Throwable ignored) {
            // Continue with our own handling.
        }
        if (requestCode != NOTIFICATION_PERMISSION_REQUEST) {
            return;
        }
        try {
            boolean granted = UpdateNotifications.permissionGranted(this);
            if (!granted) {
                UpdateNotifications.setEnabled(this, false);
            } else {
                UpdateNotifications.ensureBackgroundFromForeground(this);
            }
            if (webView != null) {
                webView.evaluateJavascript(
                        "window.__uuUpdateNotificationPermissionResult && "
                                + "window.__uuUpdateNotificationPermissionResult("
                                + granted + ")",
                        null);
            }
        } catch (Throwable ignored) {
            // Permission outcome handling is best-effort.
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        try {
            super.onActivityResult(requestCode, resultCode, data);
        } catch (Throwable ignored) {
            // Continue; file callback still needs an answer.
        }
        try {
        if (requestCode != FILE_CHOOSER_REQUEST || filePathCallback == null) {
            return;
        }
        Uri[] results = null;
        if (resultCode == RESULT_OK && data != null) {
            if (data.getClipData() != null) {
                int count = data.getClipData().getItemCount();
                results = new Uri[count];
                for (int i = 0; i < count; i++) {
                    results[i] = data.getClipData().getItemAt(i).getUri();
                }
            } else if (data.getData() != null) {
                results = new Uri[]{data.getData()};
            }
        }
        filePathCallback.onReceiveValue(results);
        } catch (Throwable ignored) {
            try {
                if (filePathCallback != null) {
                    filePathCallback.onReceiveValue(null);
                }
            } catch (Throwable ignored2) {
                // Chooser already gone.
            }
        }
        filePathCallback = null;
    }

    @Override
    public void onBackPressed() {
        try {
            if (webView != null && webView.canGoBack()) {
                webView.goBack();
                return;
            }
        } catch (Throwable ignored) {
            // Fall through to leaving.
        }
        try {
            super.onBackPressed();
        } catch (Throwable ignored) {
            finish();
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        try {
            super.onSaveInstanceState(outState);
            if (webView != null && outState != null) {
                webView.saveState(outState);
            }
        } catch (Throwable ignored) {
            // State restore is a nicety; fresh load recovers.
        }
    }

    @Override
    protected void onDestroy() {
        try {
            if (webView != null) {
                webView.destroy();
                webView = null;
            }
        } catch (Throwable ignored) {
            // Destroy must complete.
        }
        try {
            super.onDestroy();
        } catch (Throwable ignored) {
            // Nothing else to do.
        }
    }

    private String offlinePage() {
        return "<!DOCTYPE html><html lang=\"bn\"><head><meta charset=\"utf-8\">"
                + "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">"
                + "<title>UU ClassBondhu</title></head>"
                + "<body style=\"font-family:sans-serif;text-align:center;"
                + "padding:3rem 1.5rem;color:#14231c;background:#eef3f1\">"
                + "<h2>ইন্টারনেট সংযোগ নেই</h2>"
                + "<p>No internet connection. Check your connection and try again.</p>"
                + "<p><a href=\"" + APP_URL + "\" style=\"display:inline-block;"
                + "padding:.8rem 1.6rem;border-radius:12px;background:#0a5c47;"
                + "color:#fff;text-decoration:none;font-weight:bold\">"
                + "আবার চেষ্টা করো / Retry</a></p>"
                + "</body></html>";
    }
}
