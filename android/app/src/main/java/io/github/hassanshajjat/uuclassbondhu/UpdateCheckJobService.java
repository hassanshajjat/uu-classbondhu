package io.github.hassanshajjat.uuclassbondhu;

import android.app.job.JobParameters;
import android.app.job.JobService;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * uu-apk-notification-v1: periodic background check (scheduled by
 * {@link UpdateNotifications}) that fetches the live version.json and
 * posts a phone notification when it names a newer release than the
 * one this install last ran. Runs only while the student has update
 * notifications turned on; the job is persisted across reboots.
 */
public class UpdateCheckJobService extends JobService {

    private static final String VERSION_URL =
            "https://hassanshajjat.github.io/uu-classbondhu/version.json";
    private static final Pattern VERSION_PATTERN =
            Pattern.compile("\"version\"\\s*:\\s*\"([^\"]+)\"");

    private volatile boolean cancelled;

    @Override
    public boolean onStartJob(JobParameters params) {
        cancelled = false;
        new Thread(() -> {
            boolean retry = false;
            try {
                checkForUpdate();
            } catch (Exception ignored) {
                // Offline or server hiccup: the periodic job runs again
                // on its next window, so no immediate retry is needed.
                retry = false;
            }
            if (!cancelled) {
                jobFinished(params, retry);
            }
        }, "uu-update-check").start();
        return true; // work continues on the background thread
    }

    @Override
    public boolean onStopJob(JobParameters params) {
        cancelled = true;
        return true; // reschedule when constraints allow again
    }

    private void checkForUpdate() throws Exception {
        if (!UpdateNotifications.isEnabled(this)) {
            return;
        }
        HttpURLConnection connection = (HttpURLConnection) new URL(
                VERSION_URL + "?t=" + System.currentTimeMillis())
                .openConnection();
        connection.setConnectTimeout(10000);
        connection.setReadTimeout(10000);
        connection.setRequestProperty("Cache-Control", "no-store");
        try {
            if (connection.getResponseCode() != HttpURLConnection.HTTP_OK) {
                return;
            }
            StringBuilder body = new StringBuilder();
            try (BufferedReader reader = new BufferedReader(
                    new InputStreamReader(connection.getInputStream(),
                            StandardCharsets.UTF_8))) {
                String line;
                while ((line = reader.readLine()) != null) {
                    body.append(line);
                }
            }
            Matcher matcher = VERSION_PATTERN.matcher(body.toString());
            if (!matcher.find()) {
                return;
            }
            String remoteVersion = matcher.group(1);
            String knownVersion = UpdateNotifications.prefs(this)
                    .getString(UpdateNotifications.KEY_KNOWN_VERSION, null);
            if (knownVersion == null) {
                // First check before the app ever reported its version:
                // treat the current release as the baseline, do not nag.
                UpdateNotifications.setKnownVersion(this, remoteVersion);
                return;
            }
            if (!remoteVersion.equals(knownVersion)) {
                UpdateNotifications.notifyUpdateAvailable(
                        this, remoteVersion);
            }
        } finally {
            connection.disconnect();
        }
    }
}
