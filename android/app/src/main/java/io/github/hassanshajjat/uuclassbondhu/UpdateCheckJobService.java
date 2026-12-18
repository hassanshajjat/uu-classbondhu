package io.github.hassanshajjat.uuclassbondhu;

import android.app.job.JobParameters;
import android.app.job.JobService;

/**
 * Persisted periodic background check (uu-apk-notification-v1 version
 * check; uu-forum-notify-v1 forum messages + CR notices + polls too).
 * Runs about every 15 minutes in instant mode (Android's minimum
 * periodic interval) or every 6 hours with update notifications only.
 * Survives reboot (persisted job + RECEIVE_BOOT_COMPLETED); the
 * instant foreground service covers near-instant delivery while the
 * student has it enabled.
 */
public class UpdateCheckJobService extends JobService {

    private volatile boolean cancelled;

    @Override
    public boolean onStartJob(JobParameters params) {
        cancelled = false;
        new Thread(() -> {
            try {
                UpdateNotifications.checkAll(this, true);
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
