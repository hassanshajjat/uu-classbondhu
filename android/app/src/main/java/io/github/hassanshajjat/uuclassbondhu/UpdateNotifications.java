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

/**
 * uu-apk-notification-v1: native phone notification when a new web
 * release is published, for students using the Android APK (the WebView
 * shell has no web Notification API, so the PWA path cannot reach them).
 *
 * Opt-in only: the student turns on ⋮ → "আপডেটের নোটিফিকেশন" in the web
 * app, which calls the JavaScript bridge in MainActivity. A persisted
 * periodic job then checks version.json about every 6 hours and posts
 * at most one notification per release version. Tapping it opens the
 * app, where the in-app update card applies the update.
 */
final class UpdateNotifications {

    static final String PREFS = "uu_update_notifications";
    static final String KEY_ENABLED = "enabled";
    static final String KEY_KNOWN_VERSION = "known_version";
    static final String KEY_LAST_NOTIFIED = "last_notified_version";

    private static final int JOB_ID = 1002;
    private static final int NOTIFICATION_ID = 2002;
    private static final String CHANNEL_ID = "uu_updates";
    private static final long CHECK_INTERVAL_MS = 6L * 60L * 60L * 1000L;

    private UpdateNotifications() {
    }

    static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    static boolean isEnabled(Context context) {
        return prefs(context).getBoolean(KEY_ENABLED, false);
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

    static void setEnabled(Context context, boolean enabled) {
        prefs(context).edit().putBoolean(KEY_ENABLED, enabled).apply();
        if (enabled) {
            schedule(context);
        } else {
            cancel(context);
        }
    }

    /** Remember which release this install is already running, so the
     *  background check only notifies about genuinely newer ones. */
    static void setKnownVersion(Context context, String version) {
        if (version == null || version.isEmpty()) {
            return;
        }
        prefs(context).edit().putString(KEY_KNOWN_VERSION, version).apply();
    }

    static void schedule(Context context) {
        JobScheduler scheduler = (JobScheduler) context.getSystemService(
                Context.JOB_SCHEDULER_SERVICE);
        if (scheduler == null) {
            return;
        }
        JobInfo job = new JobInfo.Builder(JOB_ID,
                new ComponentName(context, UpdateCheckJobService.class))
                .setPeriodic(CHECK_INTERVAL_MS)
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

    /**
     * Post the "update available" notification for {@code version}, at
     * most once per version and only when opted in with permission.
     * Returns true when a notification was posted.
     */
    static boolean notifyUpdateAvailable(Context context, String version) {
        if (version == null || version.isEmpty() || !isEnabled(context)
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
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel channel = new NotificationChannel(
                    CHANNEL_ID,
                    "অ্যাপ আপডেট / App updates",
                    NotificationManager.IMPORTANCE_DEFAULT);
            channel.setDescription(
                    "নতুন সংস্করণ উপলব্ধ হলে জানানো হবে / "
                            + "Notified when a new version is available");
            manager.createNotificationChannel(channel);
        }
        Intent open = new Intent(context, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK
                | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) {
            flags |= PendingIntent.FLAG_IMMUTABLE;
        }
        PendingIntent pending = PendingIntent.getActivity(
                context, 0, open, flags);
        Notification.Builder builder = Build.VERSION.SDK_INT >= 26
                ? new Notification.Builder(context, CHANNEL_ID)
                : new Notification.Builder(context);
        Notification notification = builder
                .setSmallIcon(R.mipmap.ic_launcher)
                .setContentTitle("UU ClassBondhu-এর আপডেট উপলব্ধ")
                .setContentText("নতুন সংস্করণ উপলব্ধ। অ্যাপ খুলে আপডেট করুন।")
                .setStyle(new Notification.BigTextStyle().bigText(
                        "UU ClassBondhu-এর নতুন সংস্করণ উপলব্ধ। "
                                + "অ্যাপ খুলে “আপডেট করুন” নির্বাচন করুন। "
                                + "আপনার লগইন ও তথ্য অপরিবর্তিত থাকবে।"))
                .setContentIntent(pending)
                .setAutoCancel(true)
                .build();
        manager.notify(NOTIFICATION_ID, notification);
        prefs.edit().putString(KEY_LAST_NOTIFIED, version).apply();
        return true;
    }
}
