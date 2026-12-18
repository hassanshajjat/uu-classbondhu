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
 *    periodic interval) when instant mode is on, every 6 hours when
 *    only update notifications are on;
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
    private static final long CHECK_INTERVAL_INSTANT_MS = 15L * 60L * 1000L;
    private static final long CHECK_INTERVAL_UPDATE_ONLY_MS =
            6L * 60L * 60L * 1000L;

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

    static boolean isEnabled(Context context) {
        return prefs(context).getBoolean(KEY_ENABLED, false);
    }

    static boolean isInstantEnabled(Context context) {
        return prefs(context).getBoolean(KEY_INSTANT_ENABLED, false);
    }

    /** Either toggle on = consent for message/notice/poll alerts. */
    static boolean anyNotificationsEnabled(Context context) {
        return isEnabled(context) || isInstantEnabled(context);
    }

    static boolean permissionGranted(Context context) {
        if (Build.VERSION.SDK_INT < 33) {
            return true; // POST_NOTIFICATIONS runtime permission is API 33+
        }
        return context.checkSelfPermission(
                android.Manifest.permission.POST_NOTIFICATIONS)
                == PackageManager.PERMISSION_GRANTED;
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
    }

    static void setInstantEnabled(Context context, boolean enabled) {
        SharedPreferences.Editor editor = prefs(context).edit()
                .putBoolean(KEY_INSTANT_ENABLED, enabled);
        if (enabled) {
            // Instant implies update notifications too.
            editor.putBoolean(KEY_ENABLED, true);
        }
        editor.apply();
        if (enabled) {
            InstantNotificationService.start(context);
        } else {
            InstantNotificationService.stop(context);
        }
        reschedule(context);
    }

    /** Remember which release this install is already running, so the
     *  background check only notifies about genuinely newer ones. */
    static void setKnownVersion(Context context, String version) {
        if (version == null || version.isEmpty()) {
            return;
        }
        prefs(context).edit().putString(KEY_KNOWN_VERSION, version).apply();
    }

    /** Identity from the web app: skip own messages/polls, skip CR
     *  notices on the CR's own device, notify in the chosen language. */
    static void setIdentity(Context context, String studentId, String lang,
                            boolean isCr) {
        prefs(context).edit()
                .putString(KEY_STUDENT_ID, studentId == null ? "" : studentId)
                .putString(KEY_LANG, "en".equals(lang) ? "en" : "bn")
                .putBoolean(KEY_IS_CR, isCr)
                .apply();
    }

    private static boolean bangla(Context context) {
        return !"en".equals(prefs(context).getString(KEY_LANG, "bn"));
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
        JobScheduler scheduler = (JobScheduler) context.getSystemService(
                Context.JOB_SCHEDULER_SERVICE);
        if (scheduler == null) {
            return;
        }
        long interval = isInstantEnabled(context)
                ? CHECK_INTERVAL_INSTANT_MS
                : CHECK_INTERVAL_UPDATE_ONLY_MS;
        JobInfo job = new JobInfo.Builder(JOB_ID,
                new ComponentName(context, UpdateCheckJobService.class))
                .setPeriodic(interval)
                .setPersisted(true)
                .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
                .build();
        scheduler.schedule(job);
    }

    static void cancel(Context context) {
        JobScheduler scheduler = (JobScheduler) context.getSystemService(
                Context.JOB_SCHEDULER_SERVICE);
        if (scheduler != null) {
            scheduler.cancel(JOB_ID);
        }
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
        NotificationChannel channel =
                new NotificationChannel(id, name, importance);
        channel.setDescription(description);
        manager.createNotificationChannel(channel);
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
        Set<String> stored = prefs(context)
                .getStringSet(seenKey(kind), null);
        return stored == null ? new HashSet<>() : new HashSet<>(stored);
    }

    private static synchronized void saveSeenIds(Context context,
                                                 String kind,
                                                 Set<String> ids) {
        Set<String> capped = ids;
        if (ids.size() > 300) {
            capped = new HashSet<>(new ArrayList<>(ids)
                    .subList(ids.size() - 300, ids.size()));
        }
        prefs(context).edit().putStringSet(seenKey(kind), capped).apply();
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
        if (version == null || version.isEmpty()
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
    }

    /**
     * Post one forum/notice/poll phone notification. Called by the
     * background checks and by the web bridge (open app). Deduped by
     * (kind, id) in the persisted seen-set.
     */
    static boolean notifyMessage(Context context, String kind, String id,
                                 String title, String body) {
        if (!anyNotificationsEnabled(context)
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

    /** Version check (job, instant service, app open). */
    static void checkForUpdate(Context context) {
        if (!anyNotificationsEnabled(context)) {
            return;
        }
        try {
            String body = httpGet(
                    VERSION_URL + "?t=" + System.currentTimeMillis(), false);
            if (body == null) {
                return;
            }
            Matcher matcher = VERSION_PATTERN.matcher(body);
            if (!matcher.find()) {
                return;
            }
            String remoteVersion = matcher.group(1);
            String knownVersion = prefs(context)
                    .getString(KEY_KNOWN_VERSION, null);
            if (knownVersion == null) {
                setKnownVersion(context, remoteVersion);
                return;
            }
            if (!remoteVersion.equals(knownVersion)) {
                notifyUpdateAvailable(context, remoteVersion);
            }
        } catch (Exception ignored) {
            // Offline/server hiccup: next scheduled check retries.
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
    static void checkForMessages(Context context) {
        if (!anyNotificationsEnabled(context)
                || !permissionGranted(context)) {
            return;
        }
        boolean bn = bangla(context);
        String myId = prefs(context).getString(KEY_STUDENT_ID, "");
        boolean isCr = prefs(context).getBoolean(KEY_IS_CR, false);

        // Forum messages -------------------------------------------------
        try {
            String body = httpGet(SUPABASE_URL
                    + "/rest/v1/forum_messages"
                    + "?select=id,name,message,student_id,created_at"
                    + "&order=created_at.desc&limit=20", true);
            if (body != null) {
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
        } catch (Exception ignored) {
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
            } catch (Exception ignored) {
                // Next check retries.
            }
        } else {
            // Still prime/mark so leaving CR mode never floods.
            try {
                String body = httpGet(SUPABASE_URL
                        + "/rest/v1/notifications?select=id"
                        + "&order=created_at.desc&limit=20", true);
                if (body != null) {
                    collectFresh(context, KIND_NOTICE, new JSONArray(body));
                }
            } catch (Exception ignored) {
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
        } catch (Exception ignored) {
            // Next check retries.
        }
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

    /** Full background pass: messages/notices/polls + version. */
    static void checkAll(Context context, boolean includeVersion) {
        checkForMessages(context);
        if (includeVersion) {
            checkForUpdate(context);
        }
    }
}
