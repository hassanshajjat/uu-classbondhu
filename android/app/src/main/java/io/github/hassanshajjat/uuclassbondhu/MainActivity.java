package io.github.hassanshajjat.uuclassbondhu;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.ViewGroup;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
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
    private static final int FILE_CHOOSER_REQUEST = 1001;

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
            webView.loadUrl(APP_URL);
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
