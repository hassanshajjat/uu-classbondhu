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
        if (!UpdateNotifications.anyNotificationsEnabled(context)) {
            return;
        }
        UpdateNotifications.ensureBackground(context);
        // Catch up right away on whatever arrived while we were dead.
        final Context appContext = context.getApplicationContext();
        new Thread(() -> UpdateNotifications.checkAll(
                appContext, true, "restart"),
                "uu-notification-check-restart").start();
    }
}
