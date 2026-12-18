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
        // uu-crash-fix-v1: never crash, and never start a foreground
        // service from a background job (Android 12+ FGS launch
        // restrictions can throw/crash on HyperOS). This job's own
        // check IS the background delivery; the instant service is
        // restarted only from foreground user action.
        try {
            cancelled = false;
            new Thread(() -> {
                try {
                    UpdateNotifications.checkAll(this, true, "job");
                } catch (Throwable ignored) {
                    // Next periodic window retries.
                }
                try {
                    if (!cancelled) {
                        jobFinished(params, false);
                    }
                } catch (Throwable ignored) {
                    // Already finished/stopped by the system.
                }
            }, "uu-notification-check").start();
            return true; // work continues on the background thread
        } catch (Throwable ignored) {
            return false;
        }
    }

    @Override
    public boolean onStopJob(JobParameters params) {
        try {
            cancelled = true;
        } catch (Throwable ignored) {
            // Nothing to clean up.
        }
        return true; // reschedule when constraints allow again
    }
}
