package io.github.hassanshajjat.uuclassbondhu;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.Locale;
import java.util.TimeZone;

/**
 * In-app APK self-update (uu-inapp-update-v1).
 *
 * Why students kept having to uninstall/reinstall: every CI build was
 * signed with a fresh random debug key, so Android refused to install
 * a new APK over the old one (signature mismatch). The build now uses
 * one stable signing key (see android/app/build.gradle), so updates
 * install over the old app — and this class makes that happen from
 * inside the app: ⋮ → "অ্যাপ আপডেট চেক করুন" (or tapping an update
 * notification) checks the GitHub app-latest release, downloads the
 * APK into the app cache with progress, and opens the package
 * installer. No browser download, no uninstall. The only remaining
 * uninstall case is the one-time move from an old random-key build
 * to the first stable-key build (Android shows a signature error).
 */
final class ApkUpdater {

    interface StatusCallback {
        /** "downloading" (+percent) | "installer" | "up-to-date" |
         *  "unknown-apps" | "failed" — mirrors __uuApkUpdateResult. */
        void onStatus(String status, String detail);
    }

    private static final String RELEASE_API_URL =
            "https://api.github.com/repos/hassanshajjat/uu-classbondhu"
                    + "/releases/tags/app-latest";
    private static final String APK_ASSET_NAME = "UU-ClassBondhu.apk";
    private static final String PREFS = "uu_apk_updater";
    private static final String KEY_PENDING_INSTALL = "pending_install";
    /** Asset published just before the student installed it manually
     *  must not look "newer" than the install itself. */
    private static final long NEWER_SLACK_MS = 60_000L;

    private static volatile boolean busy = false;

    private ApkUpdater() {
    }

    private static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    static File updateDir(Context context) {
        File dir = new File(context.getCacheDir(), "updates");
        if (!dir.exists()) {
            dir.mkdirs();
        }
        return dir;
    }

    /**
     * Check the app-latest release; if its APK asset is newer than
     * this install, download it and open the installer. Runs on a
     * background thread; status callbacks fire on that thread (the
     * caller hops to the UI thread).
     */
    static void checkAndUpdate(Activity activity, StatusCallback callback) {
        if (busy) {
            return;
        }
        busy = true;
        new Thread(() -> {
            try {
                JSONObject asset = fetchApkAsset();
                if (asset == null) {
                    callback.onStatus("failed", "");
                    return;
                }
                long assetUpdatedAt = parseIso8601(
                        asset.optString("updated_at", ""));
                long installedAt = installedAtMs(activity);
                if (assetUpdatedAt <= 0
                        || assetUpdatedAt <= installedAt + NEWER_SLACK_MS) {
                    callback.onStatus("up-to-date", "");
                    return;
                }
                String downloadUrl =
                        asset.optString("browser_download_url", "");
                if (downloadUrl.isEmpty()) {
                    callback.onStatus("failed", "");
                    return;
                }
                File apk = new File(updateDir(activity), APK_ASSET_NAME);
                if (!download(downloadUrl, apk, callback)) {
                    callback.onStatus("failed", "");
                    return;
                }
                prefs(activity).edit()
                        .putString(KEY_PENDING_INSTALL, apk.getAbsolutePath())
                        .apply();
                launchInstaller(activity, callback);
            } catch (Exception e) {
                callback.onStatus("failed", "");
            } finally {
                busy = false;
            }
        }, "uu-apk-update").start();
    }

    /** After returning from the unknown-apps settings screen (or any
     *  resume), continue a downloaded update automatically. */
    static void resumePendingInstall(Activity activity,
                                     StatusCallback callback) {
        String path = prefs(activity).getString(KEY_PENDING_INSTALL, null);
        if (path == null || busy) {
            return;
        }
        File apk = new File(path);
        if (!apk.exists() || apk.length() == 0) {
            prefs(activity).edit().remove(KEY_PENDING_INSTALL).apply();
            return;
        }
        if (canInstall(activity)) {
            launchInstaller(activity, callback);
        }
    }

    private static boolean canInstall(Context context) {
        return Build.VERSION.SDK_INT < 26
                || context.getPackageManager()
                        .canRequestPackageInstalls();
    }

    private static void launchInstaller(Activity activity,
                                        StatusCallback callback) {
        String path = prefs(activity).getString(KEY_PENDING_INSTALL, null);
        if (path == null) {
            callback.onStatus("failed", "");
            return;
        }
        File apk = new File(path);
        if (!canInstall(activity)) {
            // Ask Android for the per-app "install unknown apps"
            // grant; resumePendingInstall continues on return.
            callback.onStatus("unknown-apps", "");
            try {
                Intent settings = new Intent(
                        Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                        Uri.parse("package:" + activity.getPackageName()));
                settings.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                activity.startActivity(settings);
            } catch (Exception e) {
                callback.onStatus("failed", "");
            }
            return;
        }
        Uri uri = ApkFileProvider.uriFor(activity, apk);
        Intent install = new Intent(Intent.ACTION_VIEW);
        install.setDataAndType(uri,
                "application/vnd.android.package-archive");
        install.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK
                | Intent.FLAG_GRANT_READ_URI_PERMISSION);
        try {
            activity.startActivity(install);
            prefs(activity).edit().remove(KEY_PENDING_INSTALL).apply();
            callback.onStatus("installer", "");
        } catch (Exception e) {
            callback.onStatus("failed", "");
        }
    }

    private static long installedAtMs(Context context) {
        try {
            PackageInfo info = context.getPackageManager()
                    .getPackageInfo(context.getPackageName(), 0);
            return info.lastUpdateTime;
        } catch (Exception e) {
            return 0L;
        }
    }

    private static JSONObject fetchApkAsset() throws Exception {
        HttpURLConnection conn = (HttpURLConnection)
                new URL(RELEASE_API_URL).openConnection();
        conn.setConnectTimeout(15000);
        conn.setReadTimeout(15000);
        conn.setRequestProperty("Accept", "application/vnd.github+json");
        conn.setRequestProperty("User-Agent", "UUClassBondhuApp");
        if (conn.getResponseCode() != 200) {
            return null;
        }
        StringBuilder body = new StringBuilder();
        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(conn.getInputStream(),
                        StandardCharsets.UTF_8))) {
            String line;
            while ((line = reader.readLine()) != null) {
                body.append(line);
            }
        }
        JSONArray assets = new JSONObject(body.toString())
                .optJSONArray("assets");
        if (assets == null) {
            return null;
        }
        for (int i = 0; i < assets.length(); i++) {
            JSONObject asset = assets.optJSONObject(i);
            if (asset != null
                    && APK_ASSET_NAME.equals(asset.optString("name"))) {
                return asset;
            }
        }
        return null;
    }

    private static boolean download(String url, File target,
                                    StatusCallback callback)
            throws Exception {
        HttpURLConnection conn = (HttpURLConnection)
                new URL(url).openConnection();
        conn.setConnectTimeout(15000);
        conn.setReadTimeout(30000);
        conn.setInstanceFollowRedirects(true);
        conn.setRequestProperty("User-Agent", "UUClassBondhuApp");
        if (conn.getResponseCode() != 200) {
            return false;
        }
        long total = conn.getContentLengthLong();
        File tmp = new File(target.getParentFile(),
                target.getName() + ".part");
        long done = 0;
        int lastPercent = -1;
        callback.onStatus("downloading", "0");
        try (InputStream in = conn.getInputStream();
             FileOutputStream out = new FileOutputStream(tmp)) {
            byte[] buffer = new byte[16384];
            int read;
            while ((read = in.read(buffer)) != -1) {
                out.write(buffer, 0, read);
                done += read;
                if (total > 0) {
                    int percent = (int) (done * 100 / total);
                    if (percent != lastPercent) {
                        lastPercent = percent;
                        callback.onStatus("downloading",
                                String.valueOf(percent));
                    }
                }
            }
        }
        if (done == 0 || (total > 0 && done != total)) {
            tmp.delete();
            return false;
        }
        if (target.exists()) {
            target.delete();
        }
        return tmp.renameTo(target);
    }

    private static long parseIso8601(String value) {
        if (value == null || value.isEmpty()) {
            return 0L;
        }
        String[] patterns = {
                "yyyy-MM-dd'T'HH:mm:ss'Z'",
                "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'",
        };
        for (String pattern : patterns) {
            try {
                SimpleDateFormat format =
                        new SimpleDateFormat(pattern, Locale.US);
                format.setTimeZone(TimeZone.getTimeZone("UTC"));
                return format.parse(value).getTime();
            } catch (Exception ignored) {
                // try the next pattern
            }
        }
        return 0L;
    }
}
