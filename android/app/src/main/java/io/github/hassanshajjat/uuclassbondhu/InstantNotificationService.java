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
        } catch (Exception ignored) {
            // The persisted 15-minute job is still the fallback.
        }
    }

    static void start(Context context) {
        if (!UpdateNotifications.isInstantEnabled(context)
                || !UpdateNotifications.permissionGranted(context)) {
            return;
        }
        Intent intent = new Intent(context, InstantNotificationService.class);
        try {
            if (Build.VERSION.SDK_INT >= 26) {
                context.startForegroundService(intent);
            } else {
                context.startService(intent);
            }
        } catch (Exception ignored) {
            // Background-start restrictions: the periodic job still runs.
        }
    }

    static void stop(Context context) {
        try {
            context.stopService(
                    new Intent(context, InstantNotificationService.class));
        } catch (Exception ignored) {
            // Already stopped.
        }
    }

    @Override
    public void onCreate() {
        super.onCreate();
        thread = new HandlerThread("uu-instant-notifications");
        thread.start();
        handler = new Handler(thread.getLooper());
        UpdateNotifications.setServiceRunning(this, true);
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
                    long now = System.currentTimeMillis();
                    if (now - lastNetworkCheckAt < 20000L
                            || handler == null) {
                        return;
                    }
                    lastNetworkCheckAt = now;
                    handler.post(() -> UpdateNotifications.checkAll(
                            InstantNotificationService.this, false,
                            "network"));
                }
            };
            connectivity.registerDefaultNetworkCallback(networkCallback);
        } catch (Exception ignored) {
            networkCallback = null; // the 45s loop still covers it
        }
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (!UpdateNotifications.isInstantEnabled(this)
                || !UpdateNotifications.permissionGranted(this)) {
            stopSelf();
            return START_NOT_STICKY;
        }
        showPersistentNotification();
        handler.removeCallbacksAndMessages(null);
        handler.post(checkLoop);
        return START_STICKY;
    }

    private final Runnable checkLoop = new Runnable() {
        @Override
        public void run() {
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
            handler.postDelayed(this, CHECK_INTERVAL_MS);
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
        UpdateNotifications.setServiceRunning(this, false);
        scheduleRestart(this);
        super.onTaskRemoved(rootIntent);
    }

    @Override
    public void onDestroy() {
        boolean stillWanted =
                UpdateNotifications.isInstantEnabled(this);
        UpdateNotifications.setServiceRunning(this, false);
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
            } catch (Exception ignored) {
                // Already unregistered.
            }
            networkCallback = null;
        }
        if (handler != null) {
            handler.removeCallbacksAndMessages(null);
        }
        if (thread != null) {
            thread.quitSafely();
        }
        if (stillWanted) {
            // Killed, not switched off: come back via the alarm.
            scheduleRestart(this);
        }
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
