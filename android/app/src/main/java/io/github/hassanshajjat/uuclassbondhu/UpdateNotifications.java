package io.github.hassanshajjat.uuclassbondhu;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobScheduler;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.PowerManager;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Phone notifications for the Android APK (the WebView shell has no web
 * Notification API, so the PWA path cannot reach APK students).
 *
 * uu-apk-notification-v1 added update notifications: opt-in via the web
 * app's ⋮ toggle, a persisted periodic job checking version.json.
 *
 * uu-forum-notify-v1 generalises this class (name kept so no orphan
 * file is left behind) to Messenger/WhatsApp-style alerts for forum
 * messages, CR notices and polls:
 *  - either notification toggle on = consent for phone alerts;
 *  - background job checks about every 15 minutes (Android's minimum
 *    periodic interval) whenever either toggle is on
 *    (uu-notify-reliable-v1: the old 6-hour update-only interval made
 *    forum/notice alerts effectively never arrive closed-app);
 *  - instant mode additionally runs {@link InstantNotificationService},
 *    a foreground service checking about every 45 seconds, so alerts
 *    land within about a minute even with the app closed (small
 *    persistent shade note, a little extra battery — opt-in only,
 *    default off);
 *  - seen ids are persisted per kind and primed silently on first
 *    check, so history never floods and the open web app + background
 *    checks never double-notify (the web bridge records ids it
 *    already announced here);
 *  - the student's own messages/polls and the CR's own notices never
 *    notify (identity is passed in by the web app).
 * There is no FCM/server push: no private key may live in the client.
 */
final class UpdateNotifications {

    static final String PREFS = "uu_update_notifications";
    static final String KEY_ENABLED = "enabled"; // update notifications
    static final String KEY_INSTANT_ENABLED = "instant_enabled";
    static final String KEY_KNOWN_VERSION = "known_version";
    static final String KEY_LAST_NOTIFIED = "last_notified_version";
    static final String KEY_STUDENT_ID = "student_id";
    static final String KEY_LANG = "lang";
    static final String KEY_IS_CR = "is_cr";
    /* uu-notify-reliable-v1: self-diagnosis for the ⋮ status panel —
       when the last background check ran, how it went, and whether
       the instant foreground service is actually alive. Seen-id and
       primed flags are never reset by an update, so history never
       re-alerts after reinstall/update. */
    static final String KEY_LAST_CHECK_AT = "last_check_at";
    static final String KEY_LAST_CHECK_RESULT = "last_check_result";
    static final String KEY_LAST_CHECK_SOURCE = "last_check_source";
    static final String KEY_SERVICE_RUNNING = "service_running";
    static final String KEY_SERVICE_HEARTBEAT = "service_heartbeat";

    static final String KIND_FORUM = "forum";
    static final String KIND_NOTICE = "notice";
    static final String KIND_POLL = "poll";

    private static final int JOB_ID = 1002;
    private static final int NOTIFICATION_ID_UPDATE = 2002;
    private static final int NOTIFICATION_ID_BASE = 3100;
    private static final String CHANNEL_UPDATES = "uu_updates";
    private static final String CHANNEL_FORUM = "uu_forum";
    private static final String CHANNEL_NOTICES = "uu_notices";
    private static final String CHANNEL_POLLS = "uu_polls";
    /* uu-notify-reliable-v1: 15 minutes (Android's periodic minimum)
       whenever notifications are enabled at all — instant mode adds
       the ~45s foreground service on top for ~1-minute delivery. */
    private static final long CHECK_INTERVAL_MS = 15L * 60L * 1000L;

    private static final String VERSION_URL =
            "https://hassanshajjat.github.io/uu-classbondhu/version.json";
    private static final Pattern VERSION_PATTERN =
            Pattern.compile("\"version\"\\s*:\\s*\"([^\"]+)\"");
    /* Supabase publishable (anon) key: PUBLIC by design, identifies the
       project only; RLS in supabase/schema.sql enforces the rules. */
    private static final String SUPABASE_URL =
            "https://khemcrppvyzvdjbsksbe.supabase.co";
    private static final String SUPABASE_PUBLISHABLE_KEY =
            "sb_publishable_zFBwvVJfIosrnvUn-ce-ng_dItusr3-";

    private UpdateNotifications() {
    }

    static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    /* uu-crash-fix-v1: every entry point below is defensive — a
       notification feature must never crash the app (corrupt prefs
       types, HyperOS service quirks, revoked permissions). */
    static boolean isEnabled(Context context) {
        try {
            return context != null
                    && prefs(context).getBoolean(KEY_ENABLED, false);
        } catch (Throwable ignored) {
            return false;
        }
    }

    static boolean isInstantEnabled(Context context) {
        try {
            return context != null && prefs(context)
                    .getBoolean(KEY_INSTANT_ENABLED, false);
        } catch (Throwable ignored) {
            return false;
        }
    }

    /** Either toggle on = consent for message/notice/poll alerts. */
    static boolean anyNotificationsEnabled(Context context) {
        return isEnabled(context) || isInstantEnabled(context);
    }

    static boolean permissionGranted(Context context) {
        try {
            if (context == null) {
                return false;
            }
            if (Build.VERSION.SDK_INT < 33) {
                return true; // runtime permission is API 33+
            }
            return context.checkSelfPermission(
                    android.Manifest.permission.POST_NOTIFICATIONS)
                    == PackageManager.PERMISSION_GRANTED;
        } catch (Throwable ignored) {
            return false;
        }
    }

    /** "on" | "off" | "denied" — mirrors the web app's menu state. */
    static String state(Context context) {
        if (!isEnabled(context)) {
            return "off";
        }
        return permissionGranted(context) ? "on" : "denied";
    }

    static String instantState(Context context) {
        if (!isInstantEnabled(context)) {
            return "off";
        }
        return permissionGranted(context) ? "on" : "denied";
    }

    static void setEnabled(Context context, boolean enabled) {
        try {
            SharedPreferences.Editor editor = prefs(context).edit()
                    .putBoolean(KEY_ENABLED, enabled);
            if (!enabled) {
                // Master off: instant mode goes off with it.
                editor.putBoolean(KEY_INSTANT_ENABLED, false);
            }
            editor.apply();
            if (!enabled) {
                InstantNotificationService.stop(context);
            }
            reschedule(context);
        } catch (Throwable ignored) {
            // Toggle failure must not crash the bridge/app.
        }
    }

    static void setInstantEnabled(Context context, boolean enabled) {
        try {
            SharedPreferences.Editor editor = prefs(context).edit()
                    .putBoolean(KEY_INSTANT_ENABLED, enabled);
            if (enabled) {
                // Instant implies update notifications too.
                editor.putBoolean(KEY_ENABLED, true);
            }
            editor.apply();
            if (enabled) {
                // Called from the ⋮ toggle (foreground user action),
                // so an FGS start is allowed here.
                InstantNotificationService.startFromForeground(context);
            } else {
                InstantNotificationService.stop(context);
            }
            reschedule(context);
        } catch (Throwable ignored) {
            // Toggle failure must not crash the bridge/app.
        }
    }

    /** Remember which release this install is already running, so the
     *  background check only notifies about genuinely newer ones. */
    static void setKnownVersion(Context context, String version) {
        try {
            if (context == null || version == null || version.isEmpty()) {
                return;
            }
            prefs(context).edit()
                    .putString(KEY_KNOWN_VERSION, version).apply();
        } catch (Throwable ignored) {
            // Best-effort only.
        }
    }

    /** Identity from the web app: skip own messages/polls, skip CR
     *  notices on the CR's own device, notify in the chosen language. */
    static void setIdentity(Context context, String studentId, String lang,
                            boolean isCr) {
        try {
            if (context == null) {
                return;
            }
            prefs(context).edit()
                    .putString(KEY_STUDENT_ID,
                            studentId == null ? "" : studentId)
                    .putString(KEY_LANG, "en".equals(lang) ? "en" : "bn")
                    .putBoolean(KEY_IS_CR, isCr)
                    .apply();
        } catch (Throwable ignored) {
            // Best-effort only.
        }
    }

    private static boolean bangla(Context context) {
        try {
            return context == null
                    || !"en".equals(prefs(context)
                            .getString(KEY_LANG, "bn"));
        } catch (Throwable ignored) {
            return true;
        }
    }

    /** (Re)schedule the persisted periodic background check. */
    static void reschedule(Context context) {
        if (anyNotificationsEnabled(context)) {
            schedule(context);
        } else {
            cancel(context);
        }
    }

    static void schedule(Context context) {
        try {
            if (context == null) {
                return;
            }
            JobScheduler scheduler = (JobScheduler) context
                    .getSystemService(Context.JOB_SCHEDULER_SERVICE);
            if (scheduler == null) {
                return;
            }
            JobInfo job = new JobInfo.Builder(JOB_ID,
                    new ComponentName(context,
                            UpdateCheckJobService.class))
                    .setPeriodic(CHECK_INTERVAL_MS)
                    .setPersisted(true)
                    .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
                    .build();
            scheduler.schedule(job);
        } catch (Throwable ignored) {
            // HyperOS job quirks must never crash the app.
        }
    }

    static void cancel(Context context) {
        try {
            if (context == null) {
                return;
            }
            JobScheduler scheduler = (JobScheduler) context
                    .getSystemService(Context.JOB_SCHEDULER_SERVICE);
            if (scheduler != null) {
                scheduler.cancel(JOB_ID);
            }
        } catch (Throwable ignored) {
            // Best-effort only.
        }
    }

    /* ---------------- uu-notify-reliable-v1: reliability ---------------- */

    /** True when Android battery optimization will not throttle/kill
     *  the background checks. MIUI/HyperOS (Redmi) kills aggressively
     *  without this exemption — the main "only on app open" cause. */
    static boolean batteryExempt(Context context) {
        try {
            if (context == null || Build.VERSION.SDK_INT < 23) {
                return true;
            }
            PowerManager power = (PowerManager) context
                    .getSystemService(Context.POWER_SERVICE);
            return power == null
                    || power.isIgnoringBatteryOptimizations(
                            context.getPackageName());
        } catch (Throwable ignored) {
            return true; // diagnostic only; never block the app
        }
    }

    static void setServiceRunning(Context context, boolean running) {
        try {
            if (context == null) {
                return;
            }
            prefs(context).edit()
                    .putBoolean(KEY_SERVICE_RUNNING, running)
                    .putLong(KEY_SERVICE_HEARTBEAT,
                            running ? System.currentTimeMillis() : 0L)
                    .apply();
        } catch (Throwable ignored) {
            // Diagnostic only.
        }
    }

    static void recordServiceHeartbeat(Context context) {
        try {
            if (context == null) {
                return;
            }
            prefs(context).edit()
                    .putBoolean(KEY_SERVICE_RUNNING, true)
                    .putLong(KEY_SERVICE_HEARTBEAT,
                            System.currentTimeMillis())
                    .apply();
        } catch (Throwable ignored) {
            // Diagnostic only.
        }
    }

    /** Alive = flagged running with a heartbeat in the last 2.5 min
     *  (the service ticks about every 45 seconds). A stale flag means
     *  MIUI/the system killed it after all. */
    static boolean serviceRunning(Context context) {
        try {
            if (context == null) {
                return false;
            }
            SharedPreferences prefs = prefs(context);
            if (!prefs.getBoolean(KEY_SERVICE_RUNNING, false)) {
                return false;
            }
            long heartbeat = prefs.getLong(KEY_SERVICE_HEARTBEAT, 0L);
            return System.currentTimeMillis() - heartbeat < 150000L;
        } catch (Throwable ignored) {
            return false;
        }
    }

    static void recordCheck(Context context, String source,
                            String result) {
        try {
            if (context == null) {
                return;
            }
            prefs(context).edit()
                    .putLong(KEY_LAST_CHECK_AT, System.currentTimeMillis())
                    .putString(KEY_LAST_CHECK_SOURCE,
                            source == null ? "" : source)
                    .putString(KEY_LAST_CHECK_RESULT,
                            result == null ? "" : result)
                    .apply();
        } catch (Throwable ignored) {
            // Diagnostic only.
        }
    }

    /** Restart everything that should be running: persisted 15-min
     *  job always (when enabled), instant service when instant is on.
     *  Called on app open/resume, boot, package replaced and from
     *  the status panel's fix button — a killed service heals on the
     *  next of those instead of staying dead. */
    /** Background-safe: persisted job ONLY. Never starts a
     *  foreground service from boot/job/alarm/receiver — Android
     *  12+ FGS restrictions + HyperOS made that a crash loop
     *  (uu-crash-fix-v1). */
    static void ensureBackground(Context context) {
        try {
            if (!anyNotificationsEnabled(context)) {
                return;
            }
            schedule(context);
        } catch (Throwable ignored) {
            // Best-effort only.
        }
    }

    /** Foreground variant (app open/resume/toggle): job + instant
     *  service revive, where FGS launch is allowed. */
    static void ensureBackgroundFromForeground(Context context) {
        try {
            if (!anyNotificationsEnabled(context)) {
                return;
            }
            schedule(context);
            if (isInstantEnabled(context)) {
                InstantNotificationService.startFromForeground(context);
            }
        } catch (Throwable ignored) {
            // Best-effort only.
        }
    }

    /** JSON for the web app's ⋮ notification-status panel. */
    static String statusJson(Context context) {
        JSONObject status = new JSONObject();
        try {
            if (context == null) {
                return status.toString();
            }
            SharedPreferences prefs = prefs(context);
            status.put("permission", permissionGranted(context));
            status.put("instantEnabled", isInstantEnabled(context));
            status.put("updateEnabled", isEnabled(context));
            status.put("batteryExempt", batteryExempt(context));
            status.put("serviceRunning", serviceRunning(context));
            status.put("lastCheckAt",
                    prefs.getLong(KEY_LAST_CHECK_AT, 0L));
            status.put("lastCheckResult",
                    prefs.getString(KEY_LAST_CHECK_RESULT, ""));
            status.put("lastCheckSource",
                    prefs.getString(KEY_LAST_CHECK_SOURCE, ""));
            status.put("manufacturer",
                    Build.MANUFACTURER == null ? "" : Build.MANUFACTURER);
        } catch (Throwable ignored) {
            // Status is diagnostic only; empty JSON still renders.
        }
        return status.toString();
    }

    /* ------------------------- channels ------------------------- */

    private static void ensureChannel(Context context, String id,
                                      String name, String description,
                                      int importance) {
        if (Build.VERSION.SDK_INT < 26) {
            return;
        }
        NotificationManager manager = (NotificationManager)
                context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager == null) {
            return;
        }
        try {
            NotificationChannel channel =
                    new NotificationChannel(id, name, importance);
            channel.setDescription(description);
            manager.createNotificationChannel(channel);
        } catch (Throwable ignored) {
            // Channel trouble must not crash a check.
        }
    }

    private static PendingIntent openAppIntent(Context context, String open,
                                               int requestCode) {
        Intent intent = new Intent(context, MainActivity.class);
        intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK
                | Intent.FLAG_ACTIVITY_CLEAR_TOP
                | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        if (open != null) {
            intent.putExtra(MainActivity.EXTRA_OPEN, open);
        }
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) {
            flags |= PendingIntent.FLAG_IMMUTABLE;
        }
        return PendingIntent.getActivity(context, requestCode, intent, flags);
    }

    private static Notification.Builder builder(Context context,
                                                String channelId) {
        return Build.VERSION.SDK_INT >= 26
                ? new Notification.Builder(context, channelId)
                : new Notification.Builder(context);
    }

    /* ------------------------- seen ids ------------------------- */

    private static String seenKey(String kind) {
        return "seen_" + kind;
    }

    private static String primedKey(String kind) {
        return "primed_" + kind;
    }

    private static synchronized Set<String> seenIds(Context context,
                                                    String kind) {
        try {
            Set<String> stored = prefs(context)
                    .getStringSet(seenKey(kind), null);
            return stored == null ? new HashSet<>()
                    : new HashSet<>(stored);
        } catch (Throwable ignored) {
            // Corrupt prefs type etc.: start fresh, never crash.
            return new HashSet<>();
        }
    }

    private static synchronized void saveSeenIds(Context context,
                                                 String kind,
                                                 Set<String> ids) {
        Set<String> capped = ids;
        if (ids.size() > 300) {
            capped = new HashSet<>(new ArrayList<>(ids)
                    .subList(ids.size() - 300, ids.size()));
        }
        try {
            prefs(context).edit()
                    .putStringSet(seenKey(kind), capped).apply();
        } catch (Throwable ignored) {
            // Dedupe is best-effort.
        }
    }

    /** Record an id the open web app already announced, so background
     *  checks do not repeat it. Returns false if already recorded. */
    static synchronized boolean markSeen(Context context, String kind,
                                         String id) {
        if (id == null || id.isEmpty()) {
            return true;
        }
        Set<String> seen = seenIds(context, kind);
        boolean fresh = seen.add(id);
        if (fresh) {
            saveSeenIds(context, kind, seen);
        }
        return fresh;
    }

    /* ------------------------- posting ------------------------- */

    /**
     * Post the "update available" notification for {@code version}, at
     * most once per version and only when opted in with permission.
     */
    static boolean notifyUpdateAvailable(Context context, String version) {
      try {
        if (context == null || version == null || version.isEmpty()
                || !anyNotificationsEnabled(context)
                || !permissionGranted(context)) {
            return false;
        }
        SharedPreferences prefs = prefs(context);
        if (version.equals(prefs.getString(KEY_LAST_NOTIFIED, null))) {
            return false;
        }
        NotificationManager manager = (NotificationManager)
                context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager == null) {
            return false;
        }
        ensureChannel(context, CHANNEL_UPDATES,
                "অ্যাপ আপডেট / App updates",
                "নতুন সংস্করণ উপলব্ধ হলে জানানো হবে / "
                        + "Notified when a new version is available",
                NotificationManager.IMPORTANCE_DEFAULT);
        boolean bn = bangla(context);
        Notification notification = builder(context, CHANNEL_UPDATES)
                .setSmallIcon(R.mipmap.ic_launcher)
                .setContentTitle(bn
                        ? "UU ClassBondhu-এর আপডেট উপলব্ধ"
                        : "UU ClassBondhu update available")
                .setContentText(bn
                        ? "নতুন সংস্করণ উপলব্ধ। চাপ দিলেই অ্যাপের ভেতরে আপডেট হবে।"
                        : "A new version is available. Tap to update in the app.")
                .setStyle(new Notification.BigTextStyle().bigText(bn
                        ? "UU ClassBondhu-এর নতুন সংস্করণ উপলব্ধ। "
                                + "চাপ দিলে অ্যাপের ভেতরেই আপডেট হবে, "
                                + "আপনার লগইন ও তথ্য অপরিবর্তিত থাকবে।"
                        : "A new version of UU ClassBondhu is available. "
                                + "Tap to update inside the app. "
                                + "Your login and data will be kept."))
                .setContentIntent(openAppIntent(context, "app-update", 0))
                .setAutoCancel(true)
                .build();
        manager.notify(NOTIFICATION_ID_UPDATE, notification);
        prefs.edit().putString(KEY_LAST_NOTIFIED, version).apply();
        return true;
      } catch (Throwable ignored) {
        return false; // posting must never crash the app
      }
    }

    /**
     * Post one forum/notice/poll phone notification. Called by the
     * background checks and by the web bridge (open app). Deduped by
     * (kind, id) in the persisted seen-set.
     */
    static boolean notifyMessage(Context context, String kind, String id,
                                 String title, String body) {
      try {
        if (context == null || !anyNotificationsEnabled(context)
                || !permissionGranted(context)) {
            return false;
        }
        if (!markSeen(context, kind, id)) {
            return false; // already announced (web app or earlier check)
        }
        NotificationManager manager = (NotificationManager)
                context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager == null) {
            return false;
        }
        String channelId;
        String open;
        int importance = NotificationManager.IMPORTANCE_HIGH;
        if (KIND_FORUM.equals(kind)) {
            channelId = CHANNEL_FORUM;
            open = "forum";
            ensureChannel(context, channelId,
                    "ডিসকাশন ফোরাম / Discussion forum",
                    "ফোরামে নতুন মেসেজ এলে জানানো হবে / "
                            + "Notified about new forum messages",
                    importance);
        } else if (KIND_POLL.equals(kind)) {
            channelId = CHANNEL_POLLS;
            open = "forum";
            importance = NotificationManager.IMPORTANCE_DEFAULT;
            ensureChannel(context, channelId,
                    "পোল / Polls",
                    "নতুন পোল এলে জানানো হবে / "
                            + "Notified about new polls",
                    importance);
        } else {
            channelId = CHANNEL_NOTICES;
            open = "notifications";
            ensureChannel(context, channelId,
                    "নোটিশ / Notices",
                    "CR নতুন নোটিশ প্রকাশ করলে জানানো হবে / "
                            + "Notified when the CR publishes a notice",
                    importance);
        }
        int notificationId = NOTIFICATION_ID_BASE
                + Math.abs((kind + ":" + id).hashCode() % 400);
        Notification notification = builder(context, channelId)
                .setSmallIcon(R.mipmap.ic_launcher)
                .setContentTitle(title)
                .setContentText(body)
                .setStyle(new Notification.BigTextStyle().bigText(body))
                .setContentIntent(openAppIntent(context, open,
                        notificationId))
                .setAutoCancel(true)
                .setCategory(Notification.CATEGORY_MESSAGE)
                .build();
        manager.notify(notificationId, notification);
        return true;
      } catch (Throwable ignored) {
        return false; // posting must never crash the app
      }
    }

    /* ------------------------- background checks ------------------------- */

    private static String httpGet(String url, boolean supabase)
            throws Exception {
        HttpURLConnection connection = (HttpURLConnection) new URL(url)
                .openConnection();
        connection.setConnectTimeout(10000);
        connection.setReadTimeout(10000);
        connection.setRequestProperty("Cache-Control", "no-store");
        if (supabase) {
            connection.setRequestProperty("apikey",
                    SUPABASE_PUBLISHABLE_KEY);
            connection.setRequestProperty("Authorization",
                    "Bearer " + SUPABASE_PUBLISHABLE_KEY);
        }
        try {
            if (connection.getResponseCode() != HttpURLConnection.HTTP_OK) {
                return null;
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
            return body.toString();
        } finally {
            connection.disconnect();
        }
    }

    /** Version check (job, instant service, app open).
     *  Returns true when the server answered. */
    static boolean checkForUpdate(Context context) {
        if (!anyNotificationsEnabled(context)) {
            return false;
        }
        try {
            String body = httpGet(
                    VERSION_URL + "?t=" + System.currentTimeMillis(), false);
            if (body == null) {
                return false;
            }
            Matcher matcher = VERSION_PATTERN.matcher(body);
            if (!matcher.find()) {
                return false;
            }
            String remoteVersion = matcher.group(1);
            String knownVersion = prefs(context)
                    .getString(KEY_KNOWN_VERSION, null);
            if (knownVersion == null) {
                setKnownVersion(context, remoteVersion);
                return true;
            }
            if (!remoteVersion.equals(knownVersion)) {
                notifyUpdateAvailable(context, remoteVersion);
            }
            return true;
        } catch (Throwable ignored) {
            // Offline/server hiccup: next scheduled check retries.
            return false;
        }
    }

    private static String bengaliNumerals(String text) {
        String digits = "০১২৩৪৫৬৭৮৯";
        StringBuilder out = new StringBuilder();
        for (char c : text.toCharArray()) {
            out.append(c >= '0' && c <= '9' ? digits.charAt(c - '0') : c);
        }
        return out.toString();
    }

    /** Attachment-aware preview, mirroring the web marker encoding. */
    private static String forumPreview(Context context, String message) {
        boolean bn = bangla(context);
        String text = message == null ? "" : message.trim();
        if (text.startsWith("[[uu-attach:")) {
            boolean image = text.startsWith("[[uu-attach:image:");
            String caption = "";
            int newline = text.indexOf('\n');
            if (newline >= 0) {
                caption = text.substring(newline + 1).trim();
            }
            String label = image
                    ? (bn ? "📷 ছবি" : "📷 Photo")
                    : (bn ? "📄 ফাইল" : "📄 File");
            return caption.isEmpty() ? label : label + " — " + caption;
        }
        return text;
    }

    /**
     * One background pass over forum messages, CR notices and polls.
     * First pass per kind primes silently. Own items never notify.
     * More than three new forum messages collapse into one summary.
     */
    /** Returns how many of the three feeds answered (-1 = skipped:
     *  notifications off or permission missing). */
    static int checkForMessages(Context context) {
        if (!anyNotificationsEnabled(context)
                || !permissionGranted(context)) {
            return -1;
        }
        int answered = 0;
        boolean bn = bangla(context);
        String myId = prefs(context).getString(KEY_STUDENT_ID, "");
        if (myId == null) {
            myId = "";
        }
        boolean isCr = prefs(context).getBoolean(KEY_IS_CR, false);

        // Forum messages -------------------------------------------------
        try {
            String body = httpGet(SUPABASE_URL
                    + "/rest/v1/forum_messages"
                    + "?select=id,name,message,student_id,created_at"
                    + "&order=created_at.desc&limit=20", true);
            if (body != null) {
                answered++;
                JSONArray rows = new JSONArray(body);
                List<JSONObject> fresh = collectFresh(context, KIND_FORUM,
                        rows);
                List<JSONObject> others = new ArrayList<>();
                for (JSONObject row : fresh) {
                    String sender = row.optString("student_id", "");
                    if (myId.isEmpty() || !myId.equals(sender)) {
                        others.add(row);
                    } else {
                        markSeen(context, KIND_FORUM, row.optString("id"));
                    }
                }
                if (others.size() > 3) {
                    JSONObject latest = others.get(0);
                    String count = String.valueOf(others.size());
                    notifyMessage(context, KIND_FORUM,
                            "summary-" + latest.optString("id"),
                            bn ? "ডিসকাশন ফোরাম" : "Discussion forum",
                            bn ? bengaliNumerals(count)
                                    + "টি নতুন ফোরাম মেসেজ"
                                    : count + " new forum messages");
                    for (JSONObject row : others) {
                        markSeen(context, KIND_FORUM, row.optString("id"));
                    }
                } else {
                    // Oldest first so the shade order reads naturally.
                    for (int i = others.size() - 1; i >= 0; i--) {
                        JSONObject row = others.get(i);
                        String sender = row.optString("name", "");
                        if (sender.isEmpty()) {
                            sender = row.optString("student_id", "");
                        }
                        notifyMessage(context, KIND_FORUM,
                                row.optString("id"),
                                bn ? "ডিসকাশন ফোরাম" : "Discussion forum",
                                sender + ": " + forumPreview(context,
                                        row.optString("message", "")));
                    }
                }
            }
        } catch (Throwable ignored) {
            // Next check retries.
        }

        // CR notices ------------------------------------------------------
        if (!isCr) {
            try {
                String body = httpGet(SUPABASE_URL
                        + "/rest/v1/notifications"
                        + "?select=id,kind,message_en,message_bn,created_at"
                        + "&order=created_at.desc&limit=20", true);
                if (body != null) {
                    answered++;
                    List<JSONObject> fresh = collectFresh(context,
                            KIND_NOTICE, new JSONArray(body));
                    for (int i = fresh.size() - 1; i >= 0; i--) {
                        JSONObject row = fresh.get(i);
                        notifyMessage(context, KIND_NOTICE,
                                row.optString("id"),
                                bn ? "UU ClassBondhu নোটিশ"
                                        : "UU ClassBondhu notice",
                                row.optString(bn ? "message_bn"
                                        : "message_en", ""));
                    }
                }
            } catch (Throwable ignored) {
                // Next check retries.
            }
        } else {
            // Still prime/mark so leaving CR mode never floods.
            try {
                String body = httpGet(SUPABASE_URL
                        + "/rest/v1/notifications?select=id"
                        + "&order=created_at.desc&limit=20", true);
                if (body != null) {
                    answered++;
                    collectFresh(context, KIND_NOTICE, new JSONArray(body));
                }
            } catch (Throwable ignored) {
                // Next check retries.
            }
        }

        // Polls -----------------------------------------------------------
        try {
            String body = httpGet(SUPABASE_URL
                    + "/rest/v1/polls"
                    + "?select=id,location,question,created_by,created_at"
                    + "&order=created_at.desc&limit=20", true);
            if (body != null) {
                answered++;
                List<JSONObject> fresh = collectFresh(context, KIND_POLL,
                        new JSONArray(body));
                for (int i = fresh.size() - 1; i >= 0; i--) {
                    JSONObject row = fresh.get(i);
                    String creator = row.optString("created_by", "");
                    if (!myId.isEmpty() && myId.equals(creator)) {
                        markSeen(context, KIND_POLL, row.optString("id"));
                        continue;
                    }
                    if (isCr && "home".equals(row.optString("location"))) {
                        markSeen(context, KIND_POLL, row.optString("id"));
                        continue;
                    }
                    notifyMessage(context, KIND_POLL, row.optString("id"),
                            bn ? "নতুন পোল" : "New poll",
                            row.optString("question", ""));
                }
            }
        } catch (Throwable ignored) {
            // Next check retries.
        }
        return answered;
    }

    /**
     * Newest-first rows in, genuinely-new rows out (newest first).
     * Marks everything seen; the first pass only primes. Items are
     * NOT marked here when they will be announced individually —
     * notifyMessage marks them — except primed/history items, which
     * are marked so they never alert later.
     */
    private static synchronized List<JSONObject> collectFresh(
            Context context, String kind, JSONArray rows) throws Exception {
        Set<String> seen = seenIds(context, kind);
        boolean primed = prefs(context).getBoolean(primedKey(kind), false);
        List<JSONObject> fresh = new ArrayList<>();
        for (int i = 0; i < rows.length(); i++) {
            JSONObject row = rows.getJSONObject(i);
            String id = row.optString("id", "");
            if (id.isEmpty()) {
                continue;
            }
            if (!seen.contains(id)) {
                fresh.add(row);
            }
        }
        if (!primed) {
            for (JSONObject row : fresh) {
                seen.add(row.optString("id"));
            }
            saveSeenIds(context, kind, seen);
            prefs(context).edit().putBoolean(primedKey(kind), true).apply();
            return new ArrayList<>();
        }
        return fresh;
    }

    /** Full background pass: messages/notices/polls + version.
     *  uu-notify-reliable-v1: brief partial wake lock so MIUI cannot
     *  freeze the check mid-flight, and the outcome is recorded for
     *  the ⋮ status panel (last check time + result). */
    static void checkAll(Context context, boolean includeVersion) {
        checkAll(context, includeVersion, "background");
    }

    static void checkAll(Context context, boolean includeVersion,
                         String source) {
      try {
        if (context == null) {
            return;
        }
        if (!anyNotificationsEnabled(context)) {
            recordCheck(context, source, "disabled");
            return;
        }
        if (!permissionGranted(context)) {
            recordCheck(context, source, "no-permission");
            return;
        }
        PowerManager.WakeLock wakeLock = null;
        try {
            PowerManager power = (PowerManager) context.getSystemService(
                    Context.POWER_SERVICE);
            if (power != null) {
                wakeLock = power.newWakeLock(
                        PowerManager.PARTIAL_WAKE_LOCK,
                        "uu-classbondhu:notification-check");
                wakeLock.setReferenceCounted(false);
                wakeLock.acquire(60000L); // hard cap, released below
            }
        } catch (Throwable ignored) {
            wakeLock = null; // check still runs without it
        }
        try {
            int answered = checkForMessages(context);
            boolean versionOk = !includeVersion
                    || checkForUpdate(context);
            recordCheck(context, source,
                    answered > 0 || versionOk ? "ok" : "no-network");
        } catch (Throwable ignored) {
            recordCheck(context, source, "error");
        } finally {
            try {
                if (wakeLock != null && wakeLock.isHeld()) {
                    wakeLock.release();
                }
            } catch (Throwable ignored) {
                // Timeout cap releases it anyway.
            }
        }
      } catch (Throwable ignored) {
        // A background check must never crash the process.
      }
    }
}
