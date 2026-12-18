package io.github.hassanshajjat.uuclassbondhu;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/**
 * uu-notify-reliable-v1: bring background notifications back after
 * the moments that silently kill them — phone reboot, app update,
 * and the restart alarm set when the student swipes the app away
 * (MIUI/HyperOS on Redmi kills the foreground service then).
 *
 * BOOT_COMPLETED / MY_PACKAGE_REPLACED are exempt from Android 12+
 * foreground-service background-start restrictions, so instant mode
 * can restart itself here. Everything is a no-op unless the student
 * has notifications enabled; seen-ids/primed flags in prefs are
 * untouched, so nothing old re-alerts.
 */
public class BootReceiver extends BroadcastReceiver {

    /** Restart-alarm action (swipe-kill / service destroyed). */
    static final String ACTION_RESTART =
            "io.github.hassanshajjat.uuclassbondhu.RESTART_NOTIFICATIONS";

    @Override
    public void onReceive(Context context, Intent intent) {
        // uu-crash-fix-v1: a receiver must NEVER crash the process.
        // Background FGS starts are also banned here (Android 12+
        // restrictions / HyperOS): schedule the persisted job and do
        // one catch-up check; the instant service restarts only from
        // a foreground user action (app open / toggle).
        try {
            if (context == null || intent == null) {
                return;
            }
            String action = intent.getAction();
            boolean known = Intent.ACTION_BOOT_COMPLETED.equals(action)
                    || Intent.ACTION_MY_PACKAGE_REPLACED.equals(action)
                    || "android.intent.action.QUICKBOOT_POWERON"
                            .equals(action)
                    || ACTION_RESTART.equals(action);
            if (!known
                    || !UpdateNotifications
                            .anyNotificationsEnabled(context)) {
                return;
            }
            UpdateNotifications.ensureBackground(context);
            final Context appContext = context.getApplicationContext();
            new Thread(() -> {
                try {
                    UpdateNotifications.checkAll(
                            appContext, true, "restart");
                } catch (Throwable ignored) {
                    // Next job window retries.
                }
            }, "uu-notification-check-restart").start();
        } catch (Throwable ignored) {
            // Notification housekeeping never takes the app down.
        }
    }
}
