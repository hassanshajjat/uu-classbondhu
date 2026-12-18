# UU ClassBondhu 🎓

**উত্তরা ইউনিভার্সিটির স্টুডেন্টদের জন্য নোটিশ বোর্ড — হোম পেজে সবকিছু নোটিশর মতো: ক্লাস রুটিন, অ্যাসাইনমেন্ট, ল্যাব রিপোর্ট ও প্রেজেন্টেশন, কাউন্টডাউনসহ। নোটিশগুলো সেকশনের CR দ্বারা প্রকাশিত; স্টুডেন্টরা প্রতিটি আপডেটের নোটিশ পাবেন। ইংরেজি ও বাংলা দুই ভাষাতেই।**

A notice board for **Uttara University** students: the **Home** page shows
everything as notices — today's class routine, assignment, lab-report and
presentation deadline notices with countdowns, special notices and CR
alerts. **Notices are published by the section CR**, and students receive
a notification whenever an update is published — in
**English and বাংলা**, with a language switch. No Banglish in the UI.

🌐 **Live app:** https://hassanshajjat.github.io/uu-classbondhu/

<p align="center">
  <a href="https://github.com/hassanshajjat/uu-classbondhu/releases/download/app-latest/UU-ClassBondhu.apk">
    <img src="https://img.shields.io/badge/%E2%AC%87%EF%B8%8F_DOWNLOAD_APK-Android_App-0a5c47?style=for-the-badge&logo=android&logoColor=white" alt="Download UU ClassBondhu APK" width="420">
  </a>
</p>

<p align="center"><b>📲 ফোনে অ্যাপটি ইনস্টল করতে উপরের বোতামটি নির্বাচন করুন — Tap the button above to download the Android app</b></p>

## 📲 Download the app

- **Android APK (direct download):**
  https://github.com/hassanshajjat/uu-classbondhu/releases/download/app-latest/UU-ClassBondhu.apk
  — download the APK, open it, and if Android asks, allow installs from
  **unknown apps** (for your browser/Files app). The APK is a small
  native shell around the live web app, so it always stays up to date.
  Since **uu-inapp-update-v1** every APK is signed with one stable
  key, so updates install **over** the old app — never uninstall to
  update. (Builds before that used a random CI debug key each time,
  which is why updating used to demand an uninstall; moving from one
  of those old builds to the first stable-key build is the one last
  time Android may show a signature error and need an uninstall.)
  (APK ডাউনলোড করে খুলুন; Android জিজ্ঞেস করলে "unknown apps" থেকে
  ইনস্টলের অনুমতি দিন।)
- **Install from the browser (PWA, no APK):** open the live link in
  Chrome on Android and tap **⋮ → Install app** (or the install banner) —
  it is added to the home screen and opens fullscreen, with
  automatic updates. On iPhone/iPad: **Share → Add to Home Screen**.
- **🔄 Updates happen inside the app (uu-inapp-update-v1) — never
  uninstall to update.** Web updates apply **automatically**: installed
  apps (APK and PWA) check `version.json` when opened, every 5 minutes,
  and when brought back to the foreground; on a newer release the app
  shows "আপডেট হচ্ছে…" and reloads itself into the new version (login
  and data are kept; deferred only while typing in the forum/a form,
  with the "নতুন সংস্করণ উপলব্ধ / A new version is available" card as
  the manual fallback, loop-guarded so it can never reload forever).
  When the **Android app itself** has a newer version,
  **⋮ → অ্যাপ আপডেট চেক করুন / Check for app updates** (also in
  About & help, and where update-notification taps land) downloads the
  new APK from the GitHub `app-latest` release inside the app with
  progress and opens the installer over the old install; Android may
  ask once for the per-app "install unknown apps" grant, after which
  the update continues by itself. Only a signature error — possible
  once, when moving from a pre-uu-inapp-update-v1 build — needs an
  uninstall. The app version is shown in **⋮ → About & help**.
  - **🔔 Update notifications (opt-in):** turn on
    **⋮ → আপডেটের নোটিফিকেশন / Update notifications** and allow the
    permission to also receive a **phone notification** when a new
    version is available (at most once per release; tapping it opens
    the app). This works in the Android app (uu-apk-notification-v1:
    the native shell checks in the background about every 15 minutes —
    uu-notify-reliable-v1 dropped the old 6-hour interval), the
    installed web app (PWA) and supported browsers.
    Permission is only ever requested when the toggle is tapped, never
    on load. **Since uu-forum-notify-v1 this same consent also covers
    forum-message, CR-notice and poll phone notifications** — see
    "Phone notifications" under Features for the honest delay in each
    mode, including the opt-in **⚡ তাৎক্ষণিক নোটিফিকেশন / Instant
    notifications** toggle (Android app: checks about every 45 seconds
    via a foreground service with a small persistent shade note and a
    little extra battery use; default off).
  - *Maintainers (uu-force-update-v1):* on **every push** that changes
    the app, bump `APP_VERSION` in `app.js`, `"version"` in
    `version.json`, and `CACHE_NAME` in `sw.js` to the same new value —
    installed apps only auto-update when `version.json` differs from
    their built-in `APP_VERSION`, so a forgotten bump means no
    auto-update. APK signing must stay on the stable key in
    `android/app/build.gradle` (uu-inapp-update-v1) or over-install
    updates break again.
- **🌙 Theme:** Light / Dark / Auto (follows the phone) from the app's
  **⋮ menu**; the choice is remembered on the device.

> Student-developed application. Not an official Uttara University service.
> It complements (does not replace) the university's My UU portal and LMS:
> the gap it fills is the *live, section-level* information that usually gets
> lost in Messenger/Facebook groups — class cancellations, room changes,
> and deadlines.

## ✨ Features

- **Home = notice board** (first tab, default landing view) — everything as
  notice-style cards: running/next class, special notices, CR alerts, a box
  with **today's class routine** (classes, times, rooms), and below it the
  **assignment, lab-report and presentation deadline notices** with
  countdowns. Notes stay in their own tab, off the front page
- **View-only notices for students** — nobody except the CR can add, edit
  or delete any notice, routine, deadline or note. Students log in with
  their **university ID** (below) only to chat, vote and set a profile
  photo. Notes are view-only too; the CR uploads note pictures from the
  panel
- **Student login with university ID + profile photo** — the CR uploads
  the section's 40–45 university IDs from the panel (paste one per line,
  `ID, Name`, or a .txt/.csv file). A student logs in with that ID; at
  first login they write their name and set an **app-only PIN** (4–8
  digits, stored hashed — never the My UU password). Everyone can set a
  **profile photo** (square-cropped in the browser, stored in the
  `profile-photos` bucket) and edit their name. The CR can reset a PIN
  or remove an ID. This is a prototype-grade identity layer: it proves
  section membership only as well as each PIN is kept secret
- **Polls (home + forum, uu-poll-highlight-v1)** — the poll **question is
  shown big, bold and highlighted** (accent strip) on the home page and
  in forum chat bubbles, with creator/time smaller below; notice, alert,
  deadline and class titles use the same clear headline hierarchy. The
  CR creates **home-page polls** (question,
  2–6 options) and chooses at creation whether **who voted where is
  shown or hidden** (counts only); publishing a home poll also sends a
  notification. Logged-in students vote once (the vote is final and cannot be changed) with live
  result bars and percentages. The **discussion forum has polls too**:
  any logged-in student can create one there, with the same show/hide
  voters choice. The CR can close or delete any poll
- **Discussion forum (WhatsApp-like, uu-forum-notify-v1 + uu-forum-ui-v2)** — a small
  floating chat button at the bottom opens the section forum: chat
  wallpaper, date separators (আজ / গতকাল / date), tailed bubbles with
  per-student coloured names, time + ✓ sent tick inside the bubble,
  profile-photo avatars, grouped bubbles, optimistic sending (the
  bubble appears instantly and the composer clears at once), Enter to
  send, a scroll-to-bottom button with an unread count, and smooth
  scrolling that only auto-scrolls when you are near the bottom. The
  **📎 attachment button** left of the message box opens a sheet with
  **📷 ছবি / Photo** (compressed, inline bubble, tap for full screen),
  **📄 PDF/ফাইল / PDF or file** (up to 10 MB, file card with name and
  size, tap to open) and **📊 পোল / Poll**; a caption is optional.
  Attachments upload to the `profile-photos` bucket under `forum/` and
  ride in the message body as a `[[uu-attach:...]]` marker — no schema
  change, old clients still show the caption. Reading is open; posting
  needs the student login above. Messages are shared through Supabase
  (`forum_messages`), pushed over Realtime while the app is open with
  ~3-second polling as fallback, with an unread dot on the chat
  button. Messages, photos, files and **polls share one chat stream**
  (a poll is a bigger chat bubble at its creation time, newest at the
  bottom; sending never jumps to old messages — the view stays pinned
  to the bottom, and reading history shows a ↓ unread pill instead).
  The CR can **pin one message or poll** at the top of the forum
  (📌 button, tap the pinned bar to jump to it; needs schema
  section 11 run once in the Supabase dashboard — until then pin
  buttons stay hidden). Only the logged-in CR sees pin/delete
  buttons (moderation)
- **Phone notifications (uu-forum-notify-v1)** — new forum messages, CR
  notices and polls raise real phone notifications (separate channels:
  ডিসকাশন ফোরাম / নোটিশ / পোল / অ্যাপ আপডেট; tapping opens the forum or
  the notifications tab; your own messages/polls never notify you).
  There is no FCM/server push — no private key may live in the client —
  so the honest delays are: **app open** ≈ instant (Realtime, polling
  fallback 3–10 s); **Android app, ⚡ Instant notifications on** ≈
  within about a minute even when closed (foreground service checking
  ~every 45 s, small persistent shade note, a little extra battery,
  default off); **Android app, ⚡ off but update notifications on** =
  background check about every 15 minutes (Android's minimum), so
  alerts land within ~15 minutes; **permission off** = no phone
  notifications at all; **installed web app (PWA) closed**
  cannot receive alerts (that needs a push server) — install the APK
  and enable instant notifications for reliable delivery. Turn
  notifications on from **⋮ → আপডেটের নোটিফিকেশন** and/or
  **⋮ → ⚡ তাৎক্ষণিক নোটিফিকেশন**; permission is requested only on tap.
  ফোরামের মেসেজ, CR-এর নোটিশ ও পোলের নোটিফিকেশন পেতে Android অ্যাপে
  তাৎক্ষণিক নোটিফিকেশন চালু রাখুন।
  **Reliability (uu-notify-reliable-v1):** if alerts only arrive when
  the app is opened — classic Redmi/MIUI battery killing — open
  **⋮ → নোটিফিকেশনের অবস্থা / Notification status**: permission,
  ⚡ instant, battery unrestricted, background service and last
  background check, each ✕ with a fix button. Turning ⚡ on walks
  permission → battery exemption → service start. On Redmi/Xiaomi
  also set **Settings → Apps → UU ClassBondhu → Battery →
  No restrictions** and **Settings → Apps → Permissions →
  Autostart → UU ClassBondhu on**. The service is sticky, restarts
  after reboot/app-update/swipe-kill, checks immediately when
  connectivity returns, and the 15-minute job keeps delivering if
  it is killed. **Crash fix (uu-crash-fix-v1):** background paths
  (boot/job/alarm) never start a foreground service, the in-app
  installer never relaunches on resume, auto web updates apply at
  most once per version per hour, and every native entry point is
  guarded — notification trouble can never crash or eject the app.
  Install the fixed APK **over** the old one; do not uninstall.
  অ্যাপ খুললেই শুধু নোটিফিকেশন এলে ⋮ মেনুর “নোটিফিকেশনের অবস্থা”
  দেখুন — কোনটা বন্ধ আছে সেখানে ঠিক করার বাটনসহ দেখা যাবে।
- **Premium design + ⋮ menu** — gradient header/hero, soft-shadow rounded
  cards, countdown chips, polished tabs and an icon bottom navigation
  (icon + short label per tab, never truncated), dark mode via
  `prefers-color-scheme`, no external fonts/CDNs. The header **⋮ menu**
  (fixed-position, always above the header) holds the language switch
  (English/বাংলা), theme, CR panel, notifications, discussion forum,
  update check, update-notification toggle and about/help
- **Two CR accounts in Supabase** — exactly two authenticated users exist
  (`cr@uu.app`, user ID `cr`, and `cr2@uu.app`, user ID `cr2`), created in
  the Supabase dashboard and **given only to the two CRs, nobody else**.
  Public sign-ups are disabled, so nobody else can become a writer. Each
  CR logs in from the panel with their user ID + password (Supabase Auth);
  students use the
  separate university-ID + PIN login above, which cannot touch notices
- **Shared board + change notifications (Supabase)** — the board lives in
  Supabase (`board_state`), so every student on every device sees the same
  notices. Every CR change (routine import/edit, room set,
  assignment/lab-report/presentation/quiz/exam add-edit-delete, special
  notice, CR alert, note-picture upload, section changes) also inserts a
  notification row saying what changed and when; students see it in the
  **Notifications** tab with an unread badge and mark-all-read. The app
  subscribes to Supabase Realtime and polls every ~10 seconds (and on
  tab focus) as fallback, so changes arrive without refreshing — and
  with notification consent they also raise phone notifications (see
  "Phone notifications" above)
- **Today's class board** — running class / next class with a live countdown,
  time and room, computed automatically from the weekly routine for each day
- **Routine PDF import** — the CR uploads the university routine PDF once;
  the app reads its text in the browser (dependency-free, including
  FlateDecode streams), shows an editable review table, and saving updates
  the section's weekly routine. The PDF name and import date are recorded.
  Scanned/image PDFs cannot be read this way — the review table then starts
  blank for manual entry
- **CR-set classrooms** — rooms are not fixed, so the CR sets the room for
  each class in the routine and can quickly override today's room from the
  board; until then the board says the room will be announced by the CR
- **CR alerts** — class cancelled, room change, time change, information;
  the latest alert is pinned as a banner on the board
- **Tomorrow / special notices** — the CR posts a dated special announcement
  (defaults to tomorrow); it appears on the Home notice board and in its own
  tab with an unread indicator
- **Deadline notices with countdown** — assignments, **lab reports**,
  quizzes, exams and presentations are shown like notices with days-left
  countdown badges, grouped by type on the Home page and in the Deadlines
  tab. They are **published by the CR** from the CR panel, with **no
  limit** — e.g. three assignments from three subjects can all be added one
  after another (the form stays ready for the next entry), and the same
  goes for lab reports. **Presentations** carry a **topic and presentation
  date** (plus subject/course) and can also be added without limit.
  Students only view the notices — there is no add/edit/delete button for
  them; the CR adds, edits, marks done and deletes in the panel
- **Notes, previous questions & class-note pictures** — searchable by course
  code (e.g. `CSE 317`); the CR can upload a picture of the class notes for
  students who missed the class, tagged by course and class date. Pictures
  are resized/compressed in the browser with a size guard before storage,
  and students can view them enlarged or download them. New pictures are
  uploaded to the Supabase Storage bucket `class-notes` (public read,
  CR-only write) and the board stores the public URL; older pictures kept
  as data URLs still render
- **CR entry panel** — create a department–semester–section, import the
  routine PDF, and add/edit/delete routine classes, alerts, special notices,
  deadlines and notes (with pictures); remove all sample content in one
  click once official data is entered
- **🧹 Clean test data (uu-cleanup-v1)** — in the CR panel, the CR can
  delete test junk in one go with checkboxes and a confirmation step
  showing live counts: forum messages, polls (votes cascade),
  notifications, and this section's special notices / CR alerts /
  deadlines. Class notes are opt-in (off by default). Routine/classes,
  section info and student IDs/PINs/photos are never touched, and the
  individual delete buttons elsewhere still work. টেস্ট ডেটা পরিষ্কার:
  সিআর প্যানেল থেকে ফোরামের মেসেজ, পোল, নোটিফিকেশন ও বোর্ডের টেস্ট
  আইটেম একবারে মোছা যায়; রুটিন ও স্টুডেন্ট আইডি মোছা হয় না।
- **CR login** — the board is open for everyone to view, but the entry panel
  stays locked until the CR user ID + password are entered (Supabase Auth;
  see the security note below)
- **English / বাংলা toggle** — every screen, form and label is translated;
  Bangla is the default, the choice is remembered, and the Bangla version uses
  Bengali numerals and day names
- **Mobile-first** — bottom navigation and floating forum button on small
  screens, accessible labels and focus states, no CDNs or web fonts; the last fetched board is cached in
  `localStorage` for instant first paint and offline viewing (clearly
  labelled, and superseded by the shared board when reachable)

## 🚀 Run it locally

No build step and no dependencies — it is plain HTML, CSS and JavaScript.

```bash
# Option 1: just open the file
open index.html        # or double-click it

# Option 2: serve it (recommended, so WebCrypto login hashing is available)
python3 -m http.server 8000
# then visit http://localhost:8000
```

Until the CR saves for the first time, the app shows **clearly labelled
sample content** for illustration; that first CR save
seeds the shared Supabase board. Anonymous visitors can never write.

## 🌐 GitHub Pages

This repository is ready for GitHub Pages as-is: enable **Settings → Pages →
Deploy from a branch → `main` / root**, and `index.html` will be served.
The app talks to Supabase over HTTPS from the browser; the publishable
(anon) key in `app.js` is public by design and Row Level Security does
the real enforcement (see below).

## 🔐 Security note (please read)

- **Students cannot change notices — enforced by the database. Student
  writes are only: forum messages (login required in the app), forum
  polls, poll votes, and their own profile row/photo.** Supabase Row Level
  Security (`supabase/schema.sql`) allows public `SELECT` on the board,
  notifications and note pictures, and allows `UPDATE`/`INSERT`/uploads
  only to an **authenticated** user. There are exactly two such users —
  the CR accounts (`cr@uu.app` and `cr2@uu.app`) — and **public sign-ups are
  disabled** in the dashboard, so nobody else can register and write.
- **Give the CR user ID and password only to the CR.** To rotate the
  password, change it in Supabase (**Authentication → Users**) and give
  the new one only to the CR. Never commit a secret/service key or any
  password to this repository; the publishable key in `app.js` is public
  by design and cannot write on its own.
- A failed save is never shown as saved: the change stays on the CR's
  device with a retry banner until it really reaches Supabase.
- University data should only ever be integrated with official permission
  from the university IT office — never by sharing My UU credentials or
  scraping the portal.

## 🗄 Supabase setup

The live project is the free-tier `uu-classbondhu` project (Singapore
region). To recreate it from scratch:

1. Create a free Supabase project.
2. Run [`supabase/schema.sql`](supabase/schema.sql) in the SQL Editor
   (board + notifications + forum + students + polls/poll_votes tables,
   RLS policies, realtime publication, `class-notes` and
   `profile-photos` storage buckets). On an existing project, run
   **section 10** of that file once so forum messages and polls stream
   over Realtime (uu-forum-notify-v1); until then tight polling covers
   delivery a few seconds slower. Forum attachments need no schema
   change.
3. In **Authentication → Users**, create the two CR users
   `cr@uu.app` and `cr2@uu.app`, each with a strong password, and give
   each user ID (`cr` / `cr2`) and password **only to that CR**.
4. In **Authentication → Providers → Email**, turn **off** "Allow new
   users to sign up".
5. Put the project URL and publishable (anon) key in the config block at
   the top of `app.js`.

Free-tier note: a free project **pauses after about a week of
inactivity** (e.g. a semester break) and has no automatic backups.
Resuming from the dashboard restores it without data loss; while paused,
the app shows the last cached board with an offline notice. For 40
students the free limits (500 MB database, 1 GB storage, 5 GB egress)
are far more than this notice board needs.

## 🗂 Project structure

```
index.html   Page skeleton and header
styles.css   Mobile-first styles, bottom navigation on small screens
app.js       Translations, demo seed, notice-board views, notifications,
             CR panel, PDF routine import, Supabase sync/auth/storage
supabase/    schema.sql — tables, RLS policies, storage bucket
```

## 🛣 Roadmap

- [x] Backend/database (Supabase): shared board, one CR account, change
      notifications and note-picture storage for every student
- [ ] True server push (FCM/Web Push) — needs a server holding the
      private key; until then uu-forum-notify-v1 phone notifications
      (Realtime + instant-mode foreground service + background job)
      cover forum/notice/poll alerts
      anything (routine, room, deadlines, special notices, alerts)
- [x] Student university-ID login, profile photos, forum + home polls
- [ ] Per-section CR accounts if more sections join (today: one CR account)
- [ ] Teacher consultation hours (removed from the UI for now; the data
      model is kept dormant so it can be re-added later)
- [ ] Lost & found, club events and project-team finder
- [ ] Official read-only integration with university systems (with permission)
- [ ] Android app (PWA install prompt first)

## 📄 License

[MIT](LICENSE) — free to use, learn from and build on.
