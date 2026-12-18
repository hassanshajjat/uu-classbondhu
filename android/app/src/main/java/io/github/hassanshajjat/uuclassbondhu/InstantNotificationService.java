package io.github.hassanshajjat.uuclassbondhu;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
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
 */
public class InstantNotificationService extends Service {

    static final long CHECK_INTERVAL_MS = 45L * 1000L;
    private static final int NOTIFICATION_ID = 2003;
    private static final String CHANNEL_INSTANT = "uu_instant";

    private HandlerThread thread;
    private Handler handler;
    private int ticks;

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
            // Version check every ~10 minutes is plenty.
            UpdateNotifications.checkAll(
                    InstantNotificationService.this, ticks % 13 == 1);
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

    @Override
    public void onDestroy() {
        if (handler != null) {
            handler.removeCallbacksAndMessages(null);
        }
        if (thread != null) {
            thread.quitSafely();
        }
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
