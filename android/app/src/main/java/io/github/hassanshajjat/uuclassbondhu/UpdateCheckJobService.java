package io.github.hassanshajjat.uuclassbondhu;

import android.app.job.JobParameters;
import android.app.job.JobService;

/**
 * Persisted periodic background check (uu-apk-notification-v1 version
 * check; uu-forum-notify-v1 forum messages + CR notices + polls too).
 * Runs about every 15 minutes (Android's minimum periodic
 * interval) whenever notifications are enabled — uu-notify-reliable-v1
 * dropped the old 6-hour update-only interval. This job is also the
 * always-on backup if MIUI kills the instant foreground service.
 * Survives reboot (persisted job + RECEIVE_BOOT_COMPLETED); the
 * instant foreground service covers near-instant delivery while the
 * student has it enabled.
 */
public class UpdateCheckJobService extends JobService {

    private volatile boolean cancelled;

    @Override
    public boolean onStartJob(JobParameters params) {
        cancelled = false;
        // uu-notify-reliable-v1: if MIUI killed the instant service,
        // the job revives it (job execution is FGS-start exempt).
        if (UpdateNotifications.isInstantEnabled(this)
                && !UpdateNotifications.serviceRunning(this)) {
            InstantNotificationService.start(this);
        }
        new Thread(() -> {
            try {
                UpdateNotifications.checkAll(this, true, "job");
            } catch (Exception ignored) {
                // Offline or server hiccup: the periodic job runs again
                // on its next window, so no immediate retry is needed.
            }
            if (!cancelled) {
                jobFinished(params, false);
            }
        }, "uu-notification-check").start();
        return true; // work continues on the background thread
    }

    @Override
    public boolean onStopJob(JobParameters params) {
        cancelled = true;
        return true; // reschedule when constraints allow again
    }
}
