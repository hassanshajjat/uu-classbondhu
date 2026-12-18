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
        super.onCreate(savedInstanceState);

        webView = new WebView(this);
        webView.setLayoutParams(new ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT));
        webView.setBackgroundColor(Color.WHITE);
        setContentView(webView);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);      // login session, language, cache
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

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(
                    WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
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
                } catch (ActivityNotFoundException ignored) {
                    // No app can handle it; stay in the WebView.
                }
                return true;
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request,
                                        WebResourceError error) {
                if (request.isForMainFrame()) {
                    view.loadDataWithBaseURL(APP_URL, offlinePage(),
                            "text/html", "UTF-8", null);
                }
            }
        });

        // uu-apk-notification-v1: native update notifications for the
        // APK shell (no web Notification API in WebView). The web app's
        // ⋮ toggle talks to this bridge; a periodic background job
        // checks version.json and notifies about new releases.
        webView.addJavascriptInterface(new UpdateNotificationBridge(),
                "UUAndroidNotifications");
        // uu-inapp-update-v1: in-app APK self-update bridge
        // (window.UUAndroidUpdate) — check/download/install the new
        // APK from inside the app, over the old install.
        webView.addJavascriptInterface(new AppUpdateBridge(),
                "UUAndroidUpdate");
        // uu-forum-notify-v1 + uu-notify-reliable-v1: keep the
        // background check scheduled, restart instant mode if it was
        // on but MIUI killed it, and check right away so opening the
        // app surfaces anything missed. (Background delivery itself
        // must not depend on this — see BootReceiver + status panel.)
        if (UpdateNotifications.anyNotificationsEnabled(this)) {
            UpdateNotifications.ensureBackground(this);
            new Thread(() -> UpdateNotifications.checkAll(
                    this, true, "app-open"),
                    "uu-notification-check-open").start();
        }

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
                } catch (ActivityNotFoundException e) {
                    filePathCallback = null;
                    return false;
                }
                return true;
            }
        });

        // Downloads (e.g. a newer APK) go to the browser / download manager.
        webView.setDownloadListener((url, userAgent, contentDisposition,
                                     mimeType, contentLength) -> {
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
            } catch (ActivityNotFoundException ignored) {
                // Nothing can open it; ignore.
            }
        });

        // uu-force-update-v1: start every cold launch from a clean HTTP
        // cache so a newly published web version is picked up at once.
        // DOM storage / localStorage (login session, language, theme)
        // are untouched — clearCache only drops cached resources.
        webView.clearCache(true);

        if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState);
        } else {
            webView.loadUrl(APP_URL + deepLinkHash(getIntent()));
        }
    }

    private static String deepLinkHash(Intent intent) {
        if (intent == null) {
            return "";
        }
        String open = intent.getStringExtra(EXTRA_OPEN);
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
        super.onNewIntent(intent);
        setIntent(intent);
        String hash = deepLinkHash(intent);
        if (!hash.isEmpty() && webView != null) {
            // The web app listens for hashchange and opens the target.
            webView.evaluateJavascript(
                    "window.location.hash = '" + hash + "';", null);
        }
    }

    /** Bridge used by the web app (window.UUAndroidNotifications). */
    private class UpdateNotificationBridge {

        @JavascriptInterface
        public String getState() {
            return UpdateNotifications.state(MainActivity.this);
        }

        @JavascriptInterface
        public void setEnabled(boolean enabled) {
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
        }

        @JavascriptInterface
        public void setCurrentVersion(String version) {
            UpdateNotifications.setKnownVersion(MainActivity.this, version);
        }

        @JavascriptInterface
        public void notifyUpdate(String version) {
            UpdateNotifications.notifyUpdateAvailable(
                    MainActivity.this, version);
        }

        /** uu-forum-notify-v1: instant-mode state for the ⋮ menu. */
        @JavascriptInterface
        public String getInstantState() {
            return UpdateNotifications.instantState(MainActivity.this);
        }

        /** uu-forum-notify-v1: toggle instant mode (foreground
         *  service checking about every 45 seconds). */
        @JavascriptInterface
        public void setInstantEnabled(boolean enabled) {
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
        }

        /** uu-forum-notify-v1: identity for background checks so own
         *  messages/polls and the CR's own notices never notify. */
        @JavascriptInterface
        public void setIdentity(String studentId, String lang,
                                boolean isCr) {
            UpdateNotifications.setIdentity(
                    MainActivity.this, studentId, lang, isCr);
        }

        /** uu-notify-reliable-v1: JSON status for the ⋮ panel
         *  (permission / instant / battery / service / last check). */
        @JavascriptInterface
        public String getNotificationStatus() {
            return UpdateNotifications.statusJson(MainActivity.this);
        }

        /** uu-notify-reliable-v1: status-panel fix button. */
        @JavascriptInterface
        public void requestNotificationPermission() {
            if (Build.VERSION.SDK_INT >= 33
                    && !UpdateNotifications.permissionGranted(
                            MainActivity.this)) {
                runOnUiThread(() -> requestPermissions(
                        new String[]{
                                android.Manifest.permission
                                        .POST_NOTIFICATIONS},
                        NOTIFICATION_PERMISSION_REQUEST));
            }
        }

        /** uu-notify-reliable-v1: guided flow step — ask Android to
         *  exempt the app from battery optimization (Redmi/MIUI
         *  otherwise kills background checks), with settings
         *  fallbacks when the direct request is unavailable. */
        @JavascriptInterface
        public void openBatterySettings() {
            runOnUiThread(() -> {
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
                    } catch (Exception ignored) {
                        // Fall through to the settings list.
                    }
                    try {
                        startActivity(new Intent(Settings
                                .ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS));
                        return;
                    } catch (Exception ignored) {
                        // Fall through to app details.
                    }
                }
                openAppDetailsSettings();
            });
        }

        /** uu-notify-reliable-v1: MIUI/HyperOS autostart switch —
         *  without it Redmi may never restart the service after a
         *  reboot/swipe-kill. Falls back to app details settings. */
        @JavascriptInterface
        public void openAutostartSettings() {
            runOnUiThread(() -> {
                try {
                    Intent intent = new Intent();
                    intent.setComponent(new android.content.ComponentName(
                            "com.miui.securitycenter",
                            "com.miui.permcenter.autostart"
                                    + ".AutoStartManagementActivity"));
                    startActivity(intent);
                } catch (Exception ignored) {
                    openAppDetailsSettings();
                }
            });
        }

        /** uu-notify-reliable-v1: status-panel fix button — restart
         *  job/service now and run one check immediately. */
        @JavascriptInterface
        public void restartBackground() {
            UpdateNotifications.ensureBackground(MainActivity.this);
            new Thread(() -> UpdateNotifications.checkAll(
                    MainActivity.this, true, "manual"),
                    "uu-notification-check-manual").start();
        }

        /** uu-forum-notify-v1: the open web app announces a new item;
         *  post the phone notification natively (deduped by id
         *  against the background checks). */
        @JavascriptInterface
        public void notifyMessage(String kind, String id, String title,
                                  String body) {
            UpdateNotifications.notifyMessage(
                    MainActivity.this, kind, id, title, body);
        }
    }

    private void openAppDetailsSettings() {
        try {
            Intent intent = new Intent(
                    Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
            intent.setData(Uri.parse("package:" + getPackageName()));
            startActivity(intent);
        } catch (Exception ignored) {
            // No settings app reachable; the web guidance text remains.
        }
    }

    /** uu-inapp-update-v1: forward ApkUpdater status to the web app. */
    private void reportApkUpdateStatus(String status, String detail) {
        runOnUiThread(() -> {
            if (webView != null) {
                webView.evaluateJavascript(
                        "window.__uuApkUpdateResult && "
                                + "window.__uuApkUpdateResult('"
                                + status + "', '" + detail + "')",
                        null);
            }
        });
    }

    /** Bridge used by the web app (window.UUAndroidUpdate). */
    private class AppUpdateBridge {

        @JavascriptInterface
        public void checkForApkUpdate(String lang) {
            ApkUpdater.checkAndUpdate(MainActivity.this,
                    MainActivity.this::reportApkUpdateStatus);
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        // uu-inapp-update-v1: returning from the unknown-apps
        // settings screen continues a downloaded update by itself.
        ApkUpdater.resumePendingInstall(this, this::reportApkUpdateStatus);
        // uu-notify-reliable-v1: returning from battery/autostart
        // settings (or just reopening) heals a killed service and
        // refreshes the ⋮ status panel with the new state.
        UpdateNotifications.ensureBackground(this);
        if (webView != null) {
            webView.evaluateJavascript(
                    "window.__uuNotificationStatusRefresh && "
                            + "window.__uuNotificationStatusRefresh()",
                    null);
        }
    }

    @Override
    public void onRequestPermissionsResult(int requestCode,
                                           String[] permissions,
                                           int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions,
                grantResults);
        if (requestCode != NOTIFICATION_PERMISSION_REQUEST) {
            return;
        }
        boolean granted = UpdateNotifications.permissionGranted(this);
        if (!granted) {
            // Master off also turns instant mode off.
            UpdateNotifications.setEnabled(this, false);
        } else {
            UpdateNotifications.ensureBackground(this);
        }
        if (webView != null) {
            webView.evaluateJavascript(
                    "window.__uuUpdateNotificationPermissionResult && "
                            + "window.__uuUpdateNotificationPermissionResult("
                            + granted + ")",
                    null);
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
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
        filePathCallback = null;
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (webView != null) {
            webView.saveState(outState);
        }
    }

    @Override
    protected void onDestroy() {
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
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
