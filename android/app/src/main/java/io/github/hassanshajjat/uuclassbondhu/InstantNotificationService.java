package io.github.hassanshajjat.uuclassbondhu;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.net.ConnectivityManager;
import android.net.Network;
import android.os.Build;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.IBinder;

/**
 * uu-forum-notify-v1 "instant notifications" foreground service.
 *
 * There is no FCM/server push (no private key may live in the client),
 * so near-instant closed-app alerts need the device itself to check.
 * When the student opts in via the ⋮ toggle, this service stays alive
 * with a small persistent low-priority shade note and checks forum
 * messages / CR notices / polls about every 45 seconds — alerts land
 * within about a minute. Trade-off, stated in the app: a little extra
 * battery use. Default OFF; the persisted 15-minute job remains the
 * fallback when instant mode is off or the system stops this service.
 *
 * Manifest declares foregroundServiceType="dataSync" with the
 * FOREGROUND_SERVICE + FOREGROUND_SERVICE_DATA_SYNC permissions
 * (required on targetSdk 34).
 *
 * uu-notify-reliable-v1 (Redmi/MIUI kills background work hard):
 * START_STICKY, a heartbeat the ⋮ status panel reads, a restart
 * alarm when the app is swiped away or the service is destroyed
 * while still enabled, and an immediate check when connectivity
 * returns. Boot/update restarts live in {@link BootReceiver}.
 */
public class InstantNotificationService extends Service {

    static final long CHECK_INTERVAL_MS = 45L * 1000L;
    private static final int NOTIFICATION_ID = 2003;
    private static final String CHANNEL_INSTANT = "uu_instant";

    private HandlerThread thread;
    private Handler handler;
    private int ticks;
    private ConnectivityManager.NetworkCallback networkCallback;
    private volatile long lastNetworkCheckAt;

    /** Ask BootReceiver to bring us back in a few seconds. Used
     *  after swipe-kill/destroy; a no-op there if disabled since. */
    static void scheduleRestart(Context context) {
        if (!UpdateNotifications.isInstantEnabled(context)) {
            return;
        }
        try {
            AlarmManager alarms = (AlarmManager) context.getSystemService(
                    Context.ALARM_SERVICE);
            if (alarms == null) {
                return;
            }
            Intent intent = new Intent(context, BootReceiver.class);
            intent.setAction(BootReceiver.ACTION_RESTART);
            int flags = PendingIntent.FLAG_UPDATE_CURRENT;
            if (Build.VERSION.SDK_INT >= 23) {
                flags |= PendingIntent.FLAG_IMMUTABLE;
            }
            PendingIntent pending = PendingIntent.getBroadcast(
                    context, 2004, intent, flags);
            long at = System.currentTimeMillis() + 5000L;
            if (Build.VERSION.SDK_INT >= 23) {
                alarms.setAndAllowWhileIdle(
                        AlarmManager.RTC_WAKEUP, at, pending);
            } else {
                alarms.set(AlarmManager.RTC_WAKEUP, at, pending);
            }
        } catch (Throwable ignored) {
            // Inexact alarm only (no exact-alarm permission); the
            // persisted 15-minute job is still the fallback.
        }
    }

    /** Background-safe entry: NEVER starts a foreground service from
     *  the background (boot/job/alarm/receiver). Android 12+ FGS
     *  launch restrictions + HyperOS turned that into a crash loop
     *  (uu-crash-fix-v1). The persisted job delivers instead. */
    static void start(Context context) {
        try {
            UpdateNotifications.schedule(context);
        } catch (Throwable ignored) {
            // Job scheduling is best-effort.
        }
    }

    /** Foreground-only start: app open / resume / toggle tap, where
     *  FGS launch is allowed. Skips if already alive (heartbeat), so
     *  repeated resumes cannot churn/crash the service. */
    static void startFromForeground(Context context) {
        try {
            if (context == null
                    || !UpdateNotifications.isInstantEnabled(context)
                    || !UpdateNotifications.permissionGranted(context)
                    || UpdateNotifications.serviceRunning(context)) {
                return;
            }
            Intent intent = new Intent(
                    context, InstantNotificationService.class);
            if (Build.VERSION.SDK_INT >= 26) {
                context.startForegroundService(intent);
            } else {
                context.startService(intent);
            }
        } catch (Throwable ignored) {
            // The periodic job still delivers (<=15 min).
        }
    }

    static void stop(Context context) {
        try {
            if (context != null) {
                context.stopService(new Intent(
                        context, InstantNotificationService.class));
            }
        } catch (Throwable ignored) {
            // Already stopped.
        }
    }

    @Override
    public void onCreate() {
        // uu-crash-fix-v1: service creation must never crash the app.
        try {
            super.onCreate();
        } catch (Throwable ignored) {
            // Continue; onStartCommand still promotes to foreground.
        }
        try {
            thread = new HandlerThread("uu-instant-notifications");
            thread.start();
            handler = new Handler(thread.getLooper());
        } catch (Throwable ignored) {
            handler = null; // onStartCommand recreates or stops safely
        }
        try {
            UpdateNotifications.setServiceRunning(this, true);
        } catch (Throwable ignored) {
            // Heartbeat is diagnostic only.
        }
        registerNetworkCallback();
    }

    /** Connectivity back = check now instead of waiting out the
     *  45-second tick (throttled so flapping Wi-Fi cannot spin). */
    private void registerNetworkCallback() {
        if (Build.VERSION.SDK_INT < 24) {
            return;
        }
        try {
            ConnectivityManager connectivity = (ConnectivityManager)
                    getSystemService(Context.CONNECTIVITY_SERVICE);
            if (connectivity == null) {
                return;
            }
            networkCallback = new ConnectivityManager.NetworkCallback() {
                @Override
                public void onAvailable(Network network) {
                    try {
                        long now = System.currentTimeMillis();
                        if (now - lastNetworkCheckAt < 20000L
                                || handler == null) {
                            return;
                        }
                        lastNetworkCheckAt = now;
                        handler.post(() -> {
                            try {
                                UpdateNotifications.checkAll(
                                        InstantNotificationService.this,
                                        false, "network");
                            } catch (Throwable ignored) {
                                // 45s loop retries.
                            }
                        });
                    } catch (Throwable ignored) {
                        // Connectivity callback never crashes us.
                    }
                }
            };
            connectivity.registerDefaultNetworkCallback(networkCallback);
        } catch (Throwable ignored) {
            networkCallback = null; // the 45s loop still covers it
        }
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        // uu-crash-fix-v1: promote to foreground FIRST (a started FGS
        // that never calls startForeground crashes the process with
        // ForegroundServiceDidNotStartInTimeException), and guard
        // every step so notification trouble can never kill the app.
        try {
            showPersistentNotification();
        } catch (Throwable ignored) {
            try {
                stopSelf();
            } catch (Throwable ignored2) {
                // System will reap us.
            }
            return START_NOT_STICKY;
        }
        try {
            if (!UpdateNotifications.isInstantEnabled(this)
                    || !UpdateNotifications.permissionGranted(this)) {
                stopSelf();
                return START_NOT_STICKY;
            }
            if (handler == null) {
                thread = new HandlerThread("uu-instant-notifications");
                thread.start();
                handler = new Handler(thread.getLooper());
            }
            handler.removeCallbacksAndMessages(null);
            handler.post(checkLoop);
        } catch (Throwable ignored) {
            try {
                stopSelf();
            } catch (Throwable ignored2) {
                // System will reap us.
            }
            return START_NOT_STICKY;
        }
        return START_STICKY;
    }

    /** Android 15 dataSync FGS time limit: stop cleanly instead of
     *  being killed (the 15-min job keeps delivering). No @Override:
     *  compileSdk is 34, the runtime dispatches by signature. */
    public void onTimeout(int startId) {
        try {
            stopSelf();
        } catch (Throwable ignored) {
            // System will reap us.
        }
    }

    private final Runnable checkLoop = new Runnable() {
        @Override
        public void run() {
            try {
                if (!UpdateNotifications.isInstantEnabled(
                        InstantNotificationService.this)) {
                    stopSelf();
                    return;
                }
                ticks++;
                UpdateNotifications.recordServiceHeartbeat(
                        InstantNotificationService.this);
                // Version check every ~10 minutes is plenty.
                UpdateNotifications.checkAll(
                        InstantNotificationService.this, ticks % 13 == 1,
                        "instant");
            } catch (Throwable ignored) {
                // One bad tick never kills the loop or the app.
            }
            try {
                if (handler != null) {
                    handler.postDelayed(this, CHECK_INTERVAL_MS);
                }
            } catch (Throwable ignored) {
                // Service is going away; job fallback remains.
            }
        }
    };

    private void showPersistentNotification() {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager manager = (NotificationManager)
                    getSystemService(Context.NOTIFICATION_SERVICE);
            if (manager != null) {
                NotificationChannel channel = new NotificationChannel(
                        CHANNEL_INSTANT,
                        "তাৎক্ষণিক নোটিফিকেশন / Instant notifications",
                        NotificationManager.IMPORTANCE_LOW);
                channel.setDescription(
                        "ফোরাম ও নোটিশের তাৎক্ষণিক সতর্কতা সক্রিয় / "
                                + "Instant forum and notice alerts are on");
                manager.createNotificationChannel(channel);
            }
        }
        boolean bangla = !"en".equals(UpdateNotifications.prefs(this)
                .getString(UpdateNotifications.KEY_LANG, "bn"));
        Intent open = new Intent(this, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK
                | Intent.FLAG_ACTIVITY_CLEAR_TOP
                | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) {
            flags |= PendingIntent.FLAG_IMMUTABLE;
        }
        PendingIntent contentIntent =
                PendingIntent.getActivity(this, 0, open, flags);
        Notification.Builder builder = Build.VERSION.SDK_INT >= 26
                ? new Notification.Builder(this, CHANNEL_INSTANT)
                : new Notification.Builder(this);
        Notification notification = builder
                .setSmallIcon(R.mipmap.ic_launcher)
                .setContentTitle(bangla
                        ? "UU ClassBondhu তাৎক্ষণিক নোটিফিকেশন সক্রিয়"
                        : "UU ClassBondhu instant notifications on")
                .setContentText(bangla
                        ? "ফোরামের মেসেজ ও CR-এর নোটিশ প্রায় সঙ্গে সঙ্গে পৌঁছাবে।"
                        : "Forum messages and CR notices arrive almost "
                                + "instantly.")
                .setContentIntent(contentIntent)
                .setOngoing(true)
                .build();
        if (Build.VERSION.SDK_INT >= 29) {
            startForeground(NOTIFICATION_ID, notification,
                    ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC);
        } else {
            startForeground(NOTIFICATION_ID, notification);
        }
    }

    /** Swipe-kill from recents: MIUI stops the service here even
     *  though the student never turned instant mode off. */
    @Override
    public void onTaskRemoved(Intent rootIntent) {
        try {
            UpdateNotifications.setServiceRunning(this, false);
            scheduleRestart(this);
        } catch (Throwable ignored) {
            // Job fallback remains.
        }
        try {
            super.onTaskRemoved(rootIntent);
        } catch (Throwable ignored) {
            // Nothing else to do.
        }
    }

    @Override
    public void onDestroy() {
        boolean stillWanted = false;
        try {
            stillWanted = UpdateNotifications.isInstantEnabled(this);
            UpdateNotifications.setServiceRunning(this, false);
        } catch (Throwable ignored) {
            // Destroy must complete regardless.
        }
        if (networkCallback != null
                && Build.VERSION.SDK_INT >= 24) {
            try {
                ConnectivityManager connectivity =
                        (ConnectivityManager) getSystemService(
                                Context.CONNECTIVITY_SERVICE);
                if (connectivity != null) {
                    connectivity.unregisterNetworkCallback(
                            networkCallback);
                }
            } catch (Throwable ignored) {
                // Already unregistered.
            }
            networkCallback = null;
        }
        try {
            if (handler != null) {
                handler.removeCallbacksAndMessages(null);
            }
        } catch (Throwable ignored) {
            // Already gone.
        }
        try {
            if (thread != null) {
                thread.quitSafely();
            }
        } catch (Throwable ignored) {
            // Already gone.
        }
        if (stillWanted) {
            // Killed, not switched off: job + inexact alarm catch-up
            // (no background FGS start — uu-crash-fix-v1).
            scheduleRestart(this);
        }
        try {
            super.onDestroy();
        } catch (Throwable ignored) {
            // Nothing else to do.
        }
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
