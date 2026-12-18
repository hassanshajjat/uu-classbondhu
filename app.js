/* UU ClassBondhu — Uttara University class board.
   Dependency-free static app backed by Supabase: the notice board and
   change notifications are shared by every student, students read without
   logging in, and only the CR (Supabase Auth) can write. A localStorage
   cache gives instant first paint and an offline view. English / বাংলা. */

"use strict";

/* ------------------------------------------------------------------ */
/* Supabase configuration                                              */
/*                                                                     */
/* The publishable (anon) key is PUBLIC by design — it only identifies */
/* the project. Row Level Security in supabase/schema.sql enforces     */
/* the real rules: everyone can read the board/notifications/note      */
/* pictures, and only the authenticated CR account can write. Never    */
/* put a secret key or any password in this file.                      */
/* ------------------------------------------------------------------ */

const SUPABASE_URL = "https://khemcrppvyzvdjbsksbe.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_zFBwvVJfIosrnvUn-ce-ng_dItusr3-";
const SUPABASE_CR_EMAIL_DOMAIN = "uu.app"; // CR user IDs "cr"/"cr2" -> cr@uu.app / cr2@uu.app (uu-cr-login-v1)
const SUPABASE_NOTES_BUCKET = "class-notes";
const SUPABASE_PHOTOS_BUCKET = "profile-photos";
const FEATURE_MARKER = "uu-students-polls-v1"; // student login + profile + polls
const COUNTDOWN_MARKER = "uu-countdown-seconds-v1"; // live HH:MM:SS deadline countdowns
const CHAT_CLEAR_MARKER = "uu-chat-clear-v2"; // sent forum text never stays in the box
const POLL_FINAL_MARKER = "uu-poll-final-v1"; // a cast vote can never be changed
const PWA_MARKER = "uu-pwa-app-v1"; // installable app + Android APK download
const MOBILE_THEME_UPDATE_MARKER = "uu-mobile-theme-update-v1"; // phone fit + theme choice + update banner
const FORCE_UPDATE_MARKER = "uu-force-update-v1"; // installed apps self-detect new releases
const PROFESSIONAL_POLISH_MARKER = "uu-professional-polish-v1"; // menu layering + professional copy
const MENU_NAV_UPDATE_MARKER = "uu-menu-nav-update-v1"; // fixed menu + nav icons + update notification
const COLOR_COPY_MARKER = "uu-color-copy-v1"; // per-section colors + natural Bangla + calm info banner
const APK_NOTIFICATION_MARKER = "uu-apk-notification-v1"; // native APK update notification bridge
const CLEANUP_MARKER = "uu-cleanup-v1"; // CR one-tap test-data cleanup
const FORUM_NOTIFY_MARKER = "uu-forum-notify-v1"; // WhatsApp-like forum + attachments + instant notifications
const FORUM_UI_MARKER = "uu-forum-ui-v2"; // bottom-pinned scroll, inline poll bubbles, CR pin
const POLL_HIGHLIGHT_MARKER = "uu-poll-highlight-v1"; // poll question + main titles big/bold/highlighted
const INAPP_UPDATE_MARKER = "uu-inapp-update-v1"; // auto web update + in-app APK updater, no reinstall
const NOTIFY_RELIABLE_MARKER = "uu-notify-reliable-v1"; // background notification status + guided Redmi setup
const CRASH_FIX_MARKER = "uu-crash-fix-v1"; // no installer/FGS/reload crash loops
/* RELEASE CHECKLIST (uu-force-update-v1): on EVERY push that changes the
   app, bump APP_VERSION here AND "version" in version.json to the same
   new value, and bump the SW CACHE_NAME in sw.js to match. Installed
   apps poll version.json (no-store) and AUTO-APPLY the update when it
   differs from APP_VERSION (uu-inapp-update-v1), so a forgotten bump
   means no auto-update. */
const APP_VERSION = "uu-cr-login-v1"; // uu-cr-login-v1: CR login domain uu.app
const APP_RELEASE_DATE = "2026-12-18";
/* uu-forum-notify-v1: board/notification/poll fallback poll when the
   Realtime websocket is unavailable (10s; forum itself polls at 3s
   while open and its latest message is checked every 10s while the
   app is open, so alerts still arrive promptly without Realtime). */
const SYNC_POLL_MS = 10000;

/* ------------------------------------------------------------------ */
/* Translations                                                        */
/* ------------------------------------------------------------------ */

const STRINGS = {
  en: {
    skip: "Skip to content",
    subtitle: "Uttara University class board",
    section: "Section",
    semester: "Semester",
    sectionWord: "Section",
    panel: "CR panel",
    demoBadge: "Sample content",
    demoNotice:
      "The board is currently displaying sample content for illustration. " +
      "Once the section CR publishes the official routine, the sample content can be removed from the CR panel.",
    footer:
      "UU ClassBondhu is a student-developed application and is not an official Uttara University service. " +
      "Notices are published by the section CR.",
    tabs: {
      home: "Home",
      today: "Today",
      alerts: "CR alerts",
      notices: "Special notices",
      deadlines: "Deadlines",
      notes: "Notes",
      notifications: "Notifications",
      panel: "CR panel",
    },
    navTabs: {
      home: "Home",
      today: "Today",
      notices: "Special",
      alerts: "Alerts",
      deadlines: "Due",
      notes: "Notes",
      notifications: "Updates",
      panel: "CR",
    },
    todayTitle: "Today's classes",
    nowRunning: "Running now",
    nextClass: "Next class",
    noClassToday: "No classes are scheduled for today.",
    noUpcoming: "No upcoming classes in the routine yet.",
    upcomingDeadlines: "Upcoming deadlines",
    room: "Room",
    startsIn: "starts in",
    endsIn: "ends in",
    minutes: "min",
    hours: "h",
    daysWord: "days",
    latestAlert: "Latest CR alert",
    noAlerts: "No CR alerts for this section yet.",
    alertTypes: {
      cancel: "Class cancelled",
      room: "Room change",
      time: "Time change",
      info: "Information",
    },
    deadlineTypes: {
      assignment: "Assignment",
      lab: "Lab report",
      quiz: "Quiz",
      exam: "Exam",
      presentation: "Presentation",
    },
    resourceTypes: {
      note: "Notes",
      question: "Previous question",
      slides: "Slides",
    },
    due: "Due",
    daysLeft: "days left",
    dayLeft: "day left",
    dayWord: "day",
    timeLeft: "left",
    dueToday: "Due today",
    overdue: "overdue",
    done: "Done",
    addDeadline: "Add a deadline",
    deadlineNoticeNote:
      "Published by the section CR. Countdowns update in real time.",
    deadlinePanelHelp:
      "Assignments, lab reports and presentations are published here by the CR " +
      "and appear on the Home page and in the Deadlines tab with a live " +
      "countdown. Multiple entries can be added in sequence; the form " +
      "remains ready for the next entry. For a presentation, enter the " +
      "topic as the title.",
    noDeadlines: "No deadlines for this section yet.",
    assignments: "Assignments",
    labReports: "Lab reports",
    presentations: "Presentations",
    otherDeadlines: "Other deadlines",
    noDeadlineTypes: {
      assignment: "No assignments yet.",
      lab: "No lab reports yet.",
      quiz: "No quizzes yet.",
      exam: "No exams yet.",
      presentation: "No presentations yet.",
    },
    topic: "Presentation topic",
    presentationDate: "Presentation date",
    titleOrTopic: "Title / presentation topic",
    searchLabel: "Search by course code or title",
    searchPlaceholder: "e.g. CSE 317",
    noNotes: "No notes or previous questions match your search.",
    openLink: "Open link",
    consultation: "Consultation hours",
    noTeachers: "No teacher consultation hours added yet.",
    noSection:
      "No section exists yet. The CR can create the first section from the CR panel.",
    // Forms
    title: "Title",
    courseCode: "Course code",
    type: "Type",
    dueDate: "Due date",
    date: "Date",
    day: "Day",
    startTime: "Start time",
    endTime: "End time",
    teacher: "Teacher",
    message: "Message",
    link: "Link (optional)",
    note: "Note (optional)",
    department: "Department",
    add: "Add",
    save: "Save changes",
    cancel: "Cancel",
    edit: "Edit",
    delete: "Delete",
    saved: "Saved.",
    deleted: "Deleted.",
    confirmDelete: "Delete this entry?",
    invalidTime: "End time must be after start time.",
    invalidLink: "Please enter a valid http(s) link, or leave it empty.",
    sectionExists: "That department, semester and section already exists.",
    // CR panel + login
    panelTitle: "CR entry panel",
    panelIntro:
      "The notice board is publicly viewable. Content is published and " +
      "maintained by the section CR through this panel.",
    loginTitle: "CR login",
    loginHelp:
      "Sign in with the CR credentials issued for this section. " +
      "Access to this panel is restricted to the CR.",
    password: "Password",
    confirmPassword: "Confirm password",
    currentPassword: "Current password",
    newPassword: "New password",
    setPassword: "Set password and unlock",
    login: "Unlock panel",
    lock: "Lock panel",
    changePassword: "Change password",
    passwordTooShort: "Password must be at least 6 characters.",
    passwordMismatch: "The two passwords do not match.",
    wrongPassword: "Wrong password. Please try again.",
    passwordSet: "CR password set. The panel is unlocked.",
    passwordChanged: "Password changed.",
    authUnavailable:
      "Secure password hashing is not available in this browser context. " +
      "Open the app over HTTPS or on localhost and try again.",
    securityNote:
      "Students can view the board without signing in. Publishing access is " +
      "restricted to the authenticated CR account, and public registration " +
      "is disabled. CR credentials must not be shared.",
    createSection: "Create a section",
    create: "Create section",
    deleteSection: "Delete this section",
    confirmDeleteSection:
      "Delete this section and all of its classes, alerts, deadlines and notes?",
    manageClasses: "Routine classes",
    manageAlerts: "CR alerts",
    manageDeadlines: "Deadlines",
    manageNotes: "Notes and previous questions",
    manageTeachers: "Teacher consultation hours",
    addClass: "Add a class",
    addAlert: "Post an alert",
    addResource: "Add notes / question",
    addTeacher: "Add a teacher",
    clearDemo: "Remove sample content",
    clearDemoHelp:
      "Removes all sample entries and the sample-content label. Entries you " +
      "published yourself are kept, and sample content will not return.",
    confirmClearDemo: "Remove all sample content now?",
    demoCleared: "Sample content removed. The board now shows published entries only.",
    // Routine PDF, special notices, forum, student login, note pictures
    tomorrowSpecial: "Tomorrow / special notice",
    noSpecial: "No special notice for tomorrow or later yet.",
    specialFor: "For",
    unread: "unread",
    markAllRead: "Mark all as read",
    notificationsNote:
      "Updates published by the CR appear here automatically for all " +
      "students. Turn on ⋮ → “Instant notifications” to also receive " +
      "them on your phone right away.",
    manageNotices: "Tomorrow / special notices",
    addNotice: "Post a special notice",
    noticeDateHelp: "Defaults to tomorrow. It appears as a banner and in the notifications list.",
    routinePdf: "Import routine from university PDF",
    routinePdfHelp:
      "Upload the routine PDF once. The app reads the text in this browser and shows an editable review table — check every row, set each classroom, then save. Saving updates this section's weekly routine and the board then shows each day automatically.",
    pdfFile: "Routine PDF file",
    readPdf: "Read PDF",
    pdfReading: "Reading the PDF…",
    pdfNoFile: "Choose a routine PDF first.",
    pdfParseFailed:
      "No routine rows could be read from this PDF. It may be a scanned image. Add the rows manually in the review table below, or enter classes one by one.",
    pdfRowsFound: "routine rows found. Please review and correct them before saving.",
    reviewRoutine: "Review imported routine",
    replaceRoutine: "Replace this section's current routine",
    addRow: "Add a row",
    removeRow: "Remove",
    saveRoutine: "Save routine",
    routineSaved: "Routine saved. The board now shows each day automatically.",
    routinePdfRecord: "Last routine PDF",
    roomHelp: "Classrooms are not fixed, so the CR sets the room for each class.",
    quickRoom: "Set today's room",
    roomUpdated: "Room updated for today.",
    roomTba: "Room to be announced by the CR",
    forumTitle: "Section discussion forum",
    forumIntro:
      "Sign in with your university ID to participate in your section discussion.",
    studentLogin: "Student login",
    studentRegister: "Create student account",
    universityId: "University ID",
    yourName: "Your name",
    appPassword: "App password",
    neverMyUu:
      "Use a separate password for this app only. Never use your My UU password here.",
    createAccount: "Create account",
    studentLoginButton: "Log in",
    logout: "Log out",
    loggedInAs: "Logged in as",
    idExists: "An account with this university ID already exists. Please log in.",
    idInvalid: "Enter a valid university ID (letters, numbers and hyphens).",
    wrongStudentLogin: "Wrong university ID or password.",
    accountCreated: "Student account created. Welcome to your section forum.",
    writeMessage: "Write a message",
    postMessage: "Post",
    reply: "Reply",
    replyingTo: "Replying to",
    cancelReply: "Cancel reply",
    noMessages: "No messages yet. Start the discussion.",
    pinned: "Pinned",
    pin: "Pin",
    unpin: "Unpin",
    crBadge: "CR",
    forumModeration: "As CR you can pin or delete forum messages here.",
    notePicture: "Class note picture (optional)",
    notePictureHelp:
      "For students who missed the class: upload a photo of the class notes. The picture is resized in this browser, then uploaded to shared storage so every student can see it.",
    viewPicture: "View picture",
    downloadPicture: "Download picture",
    close: "Close",
    removePicture: "Remove current picture",
    imageTooLarge: "That picture is too large. Please choose a smaller image.",
    imageInvalid: "Please choose an image file.",
    storageFull: "Browser storage is full. Delete some note pictures or old entries and try again.",
    classDate: "Class date",
    noticeBoard: "Notice board",
    viewOnlyNote:
      "Notices are published by the section CR.",
    notificationsTitle: "Notifications",
    noNotifications: "No notifications yet. New updates from the CR will appear here.",
    crCredential: "CR account",
    crUserId: "CR user ID",
    loginHelpNew: "Enter the CR user ID and password to unlock the panel.",
    wrongCredential: "Wrong CR user ID or password. Please try again.",
    crLoggedInAs: "Logged in to Supabase as",
    crAccountNote:
      "A single CR account is issued for this section. To change the " +
      "password, update it in Supabase (Authentication → Users) and share " +
      "the new credentials with the CR only.",
    offlineBanner:
      "The notice board cannot be reached at the moment. The last saved " +
      "copy on this device is shown; publishing is unavailable until the " +
      "connection returns.",
    retryConnection: "Try again",
    saveFailed:
      "The update could not be published. It is saved on this device only — " +
      "please check the connection and try again.",
    retrySave: "Retry saving",
    savedShared: "Published successfully. Students have been notified.",
    sessionExpired: "The CR session expired. Please log in again.",
    loginNetworkError:
      "Could not reach Supabase to log in. Check the connection and try again.",
    uploadFailed:
      "The note picture could not be uploaded, so nothing was saved. " +
      "Check the connection and try again.",
    menu: "More options",
    menuLanguage: "Language",
    installApp: "Install app",
    installBannerText: "Install UU ClassBondhu on your home screen for quick access.",
    installBannerButton: "Install",
    installDismiss: "Dismiss",
    installHelp:
      "📲 Install the app: on Android/Chrome tap ⋮ → “Install app” (or the " +
      "install banner). On iPhone/iPad tap Share → “Add to Home Screen”. " +
      "You can also download the Android APK from the GitHub release: " +
      "github.com/hassanshajjat/uu-classbondhu/releases",
    menuTheme: "🌙 Theme",
    themeLight: "Light",
    themeDark: "Dark",
    themeAuto: "Auto",
    checkUpdates: "Check for app updates",
    updateAvailable: "A new version is available",
    updateAvailableBody:
      "Update now to get the latest improvements. Your login and data will be kept.",
    updateRefresh: "Update now",
    updateDismiss: "Dismiss update notice",
    updateLater: "Later",
    upToDate: "You already have the latest version.",
    updateNotifications: "Update notifications",
    updateNotificationsOn: "On",
    updateNotificationsOff: "Off",
    updateNotificationsDenied: "Blocked",
    updateNotificationsUnsupported: "Unavailable",
    updateNotificationsEnabled:
      "Update notifications are on. You will be notified on this device when a new version is available.",
    updateNotificationsDisabled: "Update notifications are off.",
    updateNotificationsBlocked:
      "Notifications are blocked for this app. Please allow notifications in your browser or device settings, then try again.",
    updateNotificationsNotSupported:
      "Phone notifications are not supported in this app. When an update arrives, a banner will show inside the app.",
    updateNotificationTitle: "UU ClassBondhu update available",
    updateNotificationBody:
      "A new version of UU ClassBondhu is available. Tap to open the app and update.",
    updatingNow: "Updating… the app will reload in a moment.",
    apkChecking: "Checking for an app update…",
    apkDownloading: "Downloading the new app version…",
    apkInstallerOpened:
      "The installer is open — tap Install/Update there. It installs " +
      "over the old app; do not uninstall first. Only if Android shows " +
      "a signature error, uninstall the old app once and install again.",
    apkUpToDate: "The app itself is already up to date.",
    apkUpdateFailed:
      "The app update could not be downloaded. Check the connection " +
      "and try again from ⋮ → “Check for app updates”.",
    apkUnknownApps:
      "Allow “install unknown apps” for UU ClassBondhu in the settings " +
      "screen that opened, then come back — the update will continue.",
    updateHelp:
      "🔄 Updates happen inside the app — never uninstall to update. " +
      "Web updates apply automatically when a new version is published " +
      "(the app reloads itself; your login and data are kept). If the " +
      "Android app itself has a newer version, ⋮ → “Check for app " +
      "updates” downloads it inside the app and opens the installer; " +
      "it installs over the old app. Only if Android ever shows a " +
      "signature error should the old app be uninstalled once. Turn " +
      "on ⋮ → “Update notifications” to be notified on this device " +
      "when a new version is available; tapping that notification " +
      "opens the in-app updater.",
    appVersion: "App version",
    discussionForum: "Discussion forum",
    about: "About & help",
    aboutTitle: "About UU ClassBondhu",
    aboutBody:
      "UU ClassBondhu is the notice board for your section: class routine, " +
      "CR alerts, assignment, lab-report and presentation deadlines, special " +
      "notices and class notes — all in one place. Notices are published by " +
      "the section CR, and every update notifies students within the app. " +
      "Use the chat button to join the section discussion. Language can be " +
      "switched between English and বাংলা at any time. This is a " +
      "student-developed application, not an official Uttara University service.",
    close: "Close",
    forumOpen: "Open discussion forum",
    forumName: "Your name",
    forumNamePlaceholder: "e.g. Rafi",
    forumMessage: "Message",
    forumMessagePlaceholder: "Write a message…",
    forumSend: "Send",
    forumEmpty: "No messages yet. Start the discussion.",
    forumLoading: "Loading messages…",
    forumError: "Could not load the discussion. Check the connection and try again.",
    forumSendFailed: "Message could not be sent. Check the connection and try again.",
    forumNameRequired: "Please write your name first.",
    forumMessageRequired: "Please write a message first.",
    forumTooLong: "Name must be 40 characters or less and message 500 or less.",
    forumDeleteMessage: "Delete message",
    emptyList: "Nothing here yet.",
    // Student login, profile, polls (uu-students-polls-v1)
    studentLoginTitle: "Student login",
    studentLoginHelp:
      "Log in with your university ID. Your ID must be in the section list " +
      "uploaded by the CR. The PIN is only for this app — never use your " +
      "My UU / university password here.",
    studentPin: "App PIN (4–8 digits)",
    studentPinSetupTitle: "First login — set your PIN",
    studentPinSetupHelp:
      "This is your first login. Write your name and choose a PIN for this " +
      "app only. Never use your My UU / university password as the PIN.",
    confirmPin: "Confirm PIN",
    setPinAndLogin: "Set PIN and log in",
    idNotInList:
      "This ID is not in the section list. Ask the CR to add your university ID.",
    wrongPin: "Wrong PIN. Please try again, or ask the CR to reset it.",
    pinInvalid: "PIN must be 4–8 digits.",
    pinMismatch: "The two PINs do not match.",
    nameRequired: "Please write your name.",
    loginFailed: "Could not log in. Check the connection and try again.",
    welcomeStudent: "Welcome! You are logged in.",
    profile: "My profile",
    profilePhoto: "Profile photo",
    changePhoto: "Change photo",
    photoUpdated: "Profile photo updated.",
    photoUploadFailed: "Photo could not be uploaded. Check the connection and try again.",
    nameUpdated: "Name updated.",
    saveName: "Save name",
    studentIdLabel: "University ID",
    loginToPost: "Log in with your university ID to join the discussion.",
    loginToVote: "Log in with your university ID to vote.",
    manageStudents: "Section students",
    studentsHelp:
      "Upload the university IDs of your section (40–45 students). Paste one " +
      "ID per line, or “ID, Name” per line, or choose a .txt/.csv file. " +
      "Students then log in with their ID and set their own app PIN.",
    studentsBulkLabel: "University IDs (one per line)",
    studentsBulkPlaceholder: "221-15-0001, Student Name\n221-15-0002",
    studentsFile: "Or choose a .txt / .csv file",
    studentsPreview: "students ready to upload",
    uploadStudents: "Upload IDs",
    studentsUploaded: "student IDs uploaded.",
    studentsUploadFailed: "IDs could not be uploaded. Check the connection and try again.",
    studentsEmpty: "No student IDs uploaded yet.",
    studentsLoading: "Loading students…",
    pinSet: "PIN set",
    pinNotSet: "No PIN yet",
    resetPin: "Reset PIN",
    confirmResetPin: "Reset this student's PIN? They will set a new one at next login.",
    pinResetDone: "PIN reset. The student can set a new PIN at next login.",
    confirmDeleteStudent: "Remove this student ID from the section list?",
    pollsTitle: "Polls",
    createPoll: "Create poll",
    pollQuestion: "Poll question",
    pollQuestionPlaceholder: "e.g. When should the extra class be?",
    pollOption: "Option",
    addOption: "Add option",
    removeOption: "Remove option",
    pollVisibility: "Who voted where",
    pollShowVoters: "Show voters",
    pollHideVoters: "Hide voters (counts only)",
    pollShowVotersHelp: "Everyone can see who chose each option.",
    pollHideVotersHelp: "Only the vote counts are shown, not who voted.",
    publishPoll: "Publish poll",
    pollCreated: "Poll published.",
    pollCreateFailed: "Poll could not be published. Check the connection and try again.",
    pollInvalid: "Write a question and at least two options.",
    pollVotesWord: "votes",
    pollVoteWord: "vote",
    pollClosed: "Closed",
    closePoll: "Close poll",
    confirmClosePoll: "Close this poll? Voting will stop.",
    confirmDeletePoll: "Delete this poll and its votes?",
    pollBy: "by",
    pollYourVote: "Your vote",
    pollVoteFinal: "You've voted — votes can't be changed",
    forumPollsTitle: "Forum polls",
    noPolls: "No polls yet.",
    homePollsHelp: "Sign in with your university ID to vote. Each vote is final.",
    pollNotification: "New poll on the home page",
    cleanupTitle: "🧹 Clean test data",
    cleanupHelp:
      "Remove test messages, polls and board items in one go. " +
      "Routine/classes, section info and student IDs/PINs/photos are " +
      "never touched. Individual delete buttons elsewhere still work.",
    cleanupForum: "Forum messages",
    cleanupPolls: "Polls and their votes",
    cleanupNotifications: "Notifications",
    cleanupNotices: "Special notices (this section)",
    cleanupAlerts: "CR alerts (this section)",
    cleanupDeadlines:
      "Deadlines — assignment/lab report/presentation/quiz/exam (this section)",
    cleanupNotes: "Class notes (this section) — off by default",
    cleanupCountLoading: "Counting…",
    cleanupItems: "items",
    cleanupButton: "Clean selected",
    cleanupConfirmTitle: "Are you sure?",
    cleanupConfirmHelp:
      "These will be deleted permanently and cannot be undone:",
    cleanupConfirmButton: "Yes, delete permanently",
    cleanupNone: "Select at least one item to clean.",
    cleanupDone: "Cleanup finished.",
    cleanupPartial:
      "Some items could not be deleted. Check the connection and try " +
      "again — items already deleted stay deleted.",
    cleanupResultOk: "deleted",
    cleanupResultFail: "could not be deleted",
    cleanupSafeNote:
      "Safe: routine/classes, section, student IDs, PINs and profile " +
      "photos will not be deleted.",
    // Instant notifications + forum attachments (uu-forum-notify-v1)
    instantNotifications: "Instant notifications",
    instantNotificationsEnabled:
      "Instant notifications are on. Forum messages, CR notices and " +
      "polls will alert you on this phone within about a minute, even " +
      "when the app is closed. This uses a little extra battery.",
    instantNotificationsEnabledWeb:
      "Instant notifications are on. While the app is open, forum " +
      "messages, CR notices and polls alert you immediately. For " +
      "alerts when the app is closed, use the Android app with " +
      "instant notifications turned on.",
    instantNotificationsDisabled: "Instant notifications are off.",
    instantNotificationsBlocked:
      "Notifications are blocked for this app. Please allow " +
      "notifications in your device settings, then try again.",
    instantNotificationsNotSupported:
      "Phone notifications are not supported in this browser. " +
      "Alerts will still appear inside the app, and the Android app " +
      "can send instant phone notifications.",
    notificationsHelp:
      "🔔 Notifications: turn on ⋮ → “Instant notifications” and allow " +
      "the permission, and forum messages, CR notices and new polls " +
      "will reach your phone like Messenger/WhatsApp — within about " +
      "a minute in the Android app, even when it is closed (it checks " +
      "in the background; this uses a little extra battery, and a " +
      "small “instant notifications on” note stays in the notification " +
      "shade). With only “Update notifications” on, the Android app " +
      "checks about every 15 minutes. In the installed web app (PWA), " +
      "alerts arrive immediately while the app is open; a fully " +
      "closed web app cannot receive them, so the Android app is the " +
      "reliable choice for class alerts. Your own messages never " +
      "notify you. If alerts only arrive when you open the app, open " +
      "the ⋮ menu: “Notification status” shows exactly what is off " +
      "(permission, ⚡ instant, battery, background service) with a " +
      "fix button for each — on Redmi/Xiaomi the battery must be " +
      "“No restrictions” and Autostart on.",
    // Notification reliability status (uu-notify-reliable-v1)
    notifyStatusTitle: "Notification status",
    notifyStatusPermission: "Notification permission",
    notifyStatusInstant: "⚡ Instant on (~1 minute)",
    notifyStatusBattery: "Battery unrestricted",
    notifyStatusService: "Background service running",
    notifyStatusLastCheck: "Last background check",
    notifyStatusNever: "not yet",
    notifyResultOk: "worked",
    notifyResultNoNetwork: "no network",
    notifyResultNoPermission: "no permission",
    notifyResultDisabled: "off",
    notifyResultError: "error",
    notifyFixAllow: "Allow",
    notifyFixTurnOn: "Turn on",
    notifyFixRestart: "Restart",
    notifyTimingNote:
      "⚡ on ≈ 1 minute · ⚡ off ≈ up to 15 minutes · " +
      "permission off = no phone notifications.",
    notifyBatteryHelp:
      "Redmi/Xiaomi phones stop background apps to save battery, so " +
      "alerts only arrive when the app is opened. Allow “unrestricted” " +
      "battery for UU ClassBondhu in the screen that opens " +
      "(or Settings → Apps → UU ClassBondhu → Battery → No restrictions).",
    notifyAutostart: "Redmi/Xiaomi autostart",
    notifyAutostartHelp:
      "On Redmi/Xiaomi, also turn on Autostart for UU ClassBondhu " +
      "(Settings → Apps → Permissions → Autostart), or the phone may " +
      "not restart notifications after a reboot.",
    notifyPromptText:
      "🔔 Turn on notifications so class cancellations and forum " +
      "messages reach you even when the app is closed.",
    notifyPromptButton: "Turn on notifications",
    notifyPromptLater: "Later",
    notifyRestarted:
      "Background notifications restarted. The status in the ⋮ menu " +
      "shows whether everything is working.",
    forumNotificationTitle: "Discussion forum",
    noticeNotificationTitle: "UU ClassBondhu notice",
    pollNotificationTitle: "New poll",
    forumNewMessagesSummary: "new forum messages",
    forumAttach: "Attach photo, file or poll",
    attachPhoto: "Photo",
    attachFile: "PDF / file",
    attachPoll: "Poll",
    attachCaptionPlaceholder: "Add a caption…",
    attachRemove: "Remove attachment",
    attachSending: "Sending…",
    attachFailed:
      "The attachment could not be sent. Check the connection and " +
      "try again — it is kept here so you can resend.",
    attachTooLarge: "That file is too large. Please choose a file under 10 MB.",
    attachInvalidType:
      "This file type cannot be attached. Please choose a PDF or " +
      "document file (for photos, use the Photo option).",
    attachCaptionTooLong:
      "The caption is too long with this attachment. Please shorten it.",
    forumPhotoMessage: "📷 Photo",
    forumFileMessage: "📄 File",
    forumViewPhoto: "View photo",
    forumOpenFile: "Open file",
    forumToday: "Today",
    forumYesterday: "Yesterday",
    forumScrollBottom: "Scroll to latest messages",
    forumSent: "Sent",
    forumSending: "Sending",
    // Forum UI v2 (uu-forum-ui-v2): inline poll bubbles + CR pin
    forumPin: "Pin",
    forumUnpin: "Unpin",
    forumPinnedMessage: "Pinned message",
    forumPinnedPoll: "Pinned poll",
    forumJumpPinned: "Go to pinned message",
    forumPinNotReady: "Pinning is not ready yet. Please try again later.",
    forumPinFailed: "Could not pin. Check the connection and try again.",
    forumMembersWord: "students",
    forumHelp:
      "💬 Discussion forum: messages, photos, files and polls all appear " +
      "in one chat stream, newest at the bottom. The CR can pin one " +
      "important message or poll at the top of the forum.",
    // Poll highlight (uu-poll-highlight-v1): main words stand out
    headlineHelp:
      "📌 Poll questions and notice, alert and deadline titles are shown " +
      "big and bold so the main point is clear at a glance.",
  },
  bn: {
    skip: "মূল অংশে যান",
    subtitle: "উত্তরা ইউনিভার্সিটির ক্লাস বোর্ড",
    section: "সেকশন",
    semester: "সেমিস্টার",
    sectionWord: "সেকশন",
    panel: "সিআর প্যানেল",
    demoBadge: "নমুনা তথ্য",
    demoNotice:
      "বোর্ডে বর্তমানে উদাহরণ হিসেবে নমুনা তথ্য দেখানো হচ্ছে। সেকশনের CR " +
      "আনুষ্ঠানিক রুটিন প্রকাশের পর সিআর প্যানেল থেকে নমুনা তথ্য সরিয়ে ফেলা যাবে।",
    footer:
      "ইউইউ ক্লাসবন্ধু স্টুডেন্টদের তৈরি একটি অ্যাপ্লিকেশন; এটি উত্তরা ইউনিভার্সিটির " +
      "অফিসিয়াল সেবা নয়। নোটিশগুলো সেকশনের CR দ্বারা প্রকাশিত।",
    tabs: {
      home: "হোম",
      today: "আজকে",
      alerts: "সিআর অ্যালার্ট",
      notices: "বিশেষ নোটিশ",
      deadlines: "ডেডলাইন",
      notes: "নোট",
      notifications: "নোটিশ",
      panel: "সিআর প্যানেল",
    },
    navTabs: {
      home: "হোম",
      today: "আজ",
      notices: "বিশেষ",
      alerts: "অ্যালার্ট",
      deadlines: "ডেডলাইন",
      notes: "নোট",
      notifications: "নোটিশ",
      panel: "সিআর",
    },
    todayTitle: "আজকের ক্লাস",
    nowRunning: "এখন চলছে",
    nextClass: "পরের ক্লাস",
    noClassToday: "আজ কোনো ক্লাস নির্ধারিত নেই।",
    noUpcoming: "রুটিনে এখনো কোনো আসন্ন ক্লাস নেই।",
    upcomingDeadlines: "আসন্ন ডেডলাইন",
    room: "রুম",
    startsIn: "শুরু হতে বাকি",
    endsIn: "শেষ হতে বাকি",
    minutes: "মিনিট",
    hours: "ঘণ্টা",
    daysWord: "দিন",
    latestAlert: "সর্বশেষ সিআর অ্যালার্ট",
    noAlerts: "এই সেকশনের জন্য এখনো কোনো সিআর অ্যালার্ট নেই।",
    alertTypes: {
      cancel: "ক্লাস বাতিল",
      room: "রুম পরিবর্তন",
      time: "সময় পরিবর্তন",
      info: "তথ্য",
    },
    deadlineTypes: {
      assignment: "অ্যাসাইনমেন্ট",
      lab: "ল্যাব রিপোর্ট",
      quiz: "কুইজ",
      exam: "পরীক্ষা",
      presentation: "প্রেজেন্টেশন",
    },
    resourceTypes: {
      note: "নোট",
      question: "বিগত প্রশ্ন",
      slides: "স্লাইড",
    },
    due: "জমা দেওয়ার তারিখ",
    daysLeft: "দিন বাকি",
    dayLeft: "দিন বাকি",
    dayWord: "দিন",
    timeLeft: "বাকি",
    dueToday: "আজকেই জমা দিতে হবে",
    overdue: "সময় পেরিয়ে গেছে",
    done: "ডান",
    addDeadline: "ডেডলাইন যোগ করুন",
    deadlineNoticeNote:
      "সেকশনের CR দ্বারা প্রকাশিত। কাউন্টডাউন সরাসরি আপডেট হয়।",
    deadlinePanelHelp:
      "অ্যাসাইনমেন্ট, ল্যাব রিপোর্ট ও প্রেজেন্টেশনর ডেডলাইন এখান থেকে প্রকাশ করা হয় " +
      "এবং হোম পেজ ও ডেডলাইন ট্যাবে সরাসরি কাউন্টডাউনসহ দেখা যায়। একাধিক " +
      "তথ্য পরপর যোগ করা যাবে; ফর্মটি পরবর্তী তথ্যের জন্য প্রস্তুত থাকবে। " +
      "প্রেজেন্টেশনর ক্ষেত্রে টাইটেলে প্রেজেন্টেশনর বিষয় উল্লেখ করুন।",
    noDeadlines: "এই সেকশনের জন্য এখনো কোনো ডেডলাইন নেই।",
    assignments: "অ্যাসাইনমেন্ট",
    labReports: "ল্যাব রিপোর্ট",
    presentations: "প্রেজেন্টেশন",
    otherDeadlines: "অন্যান্য ডেডলাইন",
    noDeadlineTypes: {
      assignment: "এখনো কোনো অ্যাসাইনমেন্ট নেই।",
      lab: "এখনো কোনো ল্যাব রিপোর্ট নেই।",
      quiz: "এখনো কোনো কুইজ নেই।",
      exam: "এখনো কোনো পরীক্ষা নেই।",
      presentation: "এখনো কোনো প্রেজেন্টেশন নেই।",
    },
    topic: "প্রেজেন্টেশনর বিষয়",
    presentationDate: "প্রেজেন্টেশনর তারিখ",
    titleOrTopic: "টাইটেল / প্রেজেন্টেশনর বিষয়",
    searchLabel: "কোর্স কোড বা টাইটেল দিয়ে খুঁজুন",
    searchPlaceholder: "যেমন CSE 317",
    noNotes: "আপনার খোঁজের সঙ্গে মিলে এমন কোনো নোট বা বিগত প্রশ্ন নেই।",
    openLink: "লিংক খুলুন",
    consultation: "কনসালটেশন টাইম",
    noTeachers: "এখনো কোনো টিচারের কনসালটেশন টাইম যোগ করা হয়নি।",
    noSection:
      "এখনো কোনো সেকশন নেই। সিআর প্যানেল থেকে সিআর প্রথম সেকশন তৈরি করতে পারবেন।",
    title: "টাইটেল",
    courseCode: "কোর্স কোড",
    type: "ধরন",
    dueDate: "জমা দেওয়ার তারিখ",
    date: "তারিখ",
    day: "বার",
    startTime: "শুরুর সময়",
    endTime: "শেষের সময়",
    teacher: "টিচার",
    message: "মেসেজ",
    link: "লিংক (ঐচ্ছিক)",
    note: "মন্তব্য (ঐচ্ছিক)",
    department: "ডিপার্টমেন্ট",
    add: "যোগ করুন",
    save: "পরিবর্তন সেভ করুন",
    cancel: "বাতিল",
    edit: "এডিট",
    delete: "মুছুন",
    saved: "সেভ হয়েছে।",
    deleted: "মুছে ফেলা হয়েছে।",
    confirmDelete: "এই তথ্যটি মুছে ফেলবেন?",
    invalidTime: "শেষের সময় শুরুর সময়ের পরে হতে হবে।",
    invalidLink: "সঠিক http(s) লিংক দিন, অথবা খালি রাখুন।",
    sectionExists: "এই ডিপার্টমেন্ট, সেমিস্টার ও সেকশন ইতিমধ্যে আছে।",
    panelTitle: "সিআর তথ্য যোগের প্যানেল",
    panelIntro:
      "নোটিশ বোর্ডটি সবার জন্য উন্মুক্ত। বিষয়বস্তু এই প্যানেলের মাধ্যমে " +
      "সেকশনের CR দ্বারা প্রকাশ ও পরিচালিত হয়।",
    loginTitle: "সিআর লগইন",
    loginHelp:
      "এই সেকশনের জন্য প্রদত্ত CR লগইন তথ্য দিয়ে প্রবেশ করুন। এই প্যানেলে " +
      "প্রবেশাধিকার শুধু CR-এর জন্য সংরক্ষিত।",
    password: "পাসওয়ার্ড",
    confirmPassword: "পাসওয়ার্ড আবার দিন",
    currentPassword: "বর্তমান পাসওয়ার্ড",
    newPassword: "নতুন পাসওয়ার্ড",
    setPassword: "পাসওয়ার্ড নির্ধারণ করে খুলুন",
    login: "প্যানেল খুলুন",
    lock: "প্যানেল বন্ধ করুন",
    changePassword: "পাসওয়ার্ড পরিবর্তন করুন",
    passwordTooShort: "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।",
    passwordMismatch: "দুটি পাসওয়ার্ড মিলছে না।",
    wrongPassword: "ভুল পাসওয়ার্ড। আবার চেষ্টা করুন।",
    passwordSet: "সিআরের পাসওয়ার্ড নির্ধারণ হয়েছে। প্যানেল খোলা হয়েছে।",
    passwordChanged: "পাসওয়ার্ড পরিবর্তন হয়েছে।",
    authUnavailable:
      "এই ব্রাউজার পরিবেশে নিরাপদ পাসওয়ার্ড হ্যাশিং পাওয়া যাচ্ছে না। " +
      "HTTPS অথবা localhost-এ অ্যাপটি খুলে আবার চেষ্টা করুন।",
    securityNote:
      "স্টুডেন্টেরা লগইন ছাড়াই বোর্ড দেখতে পারবেন। প্রকাশের অধিকার শুধু প্রমাণিত " +
      "CR অ্যাকাউন্টের জন্য সংরক্ষিত এবং সাধারণ নিবন্ধন বন্ধ রয়েছে। CR-এর লগইন " +
      "তথ্য কারো সঙ্গে ভাগ করা যাবে না।",
    createSection: "সেকশন তৈরি করুন",
    create: "সেকশন তৈরি করুন",
    deleteSection: "এই সেকশন মুছুন",
    confirmDeleteSection:
      "এই সেকশন এবং এর সব ক্লাস, অ্যালার্ট, ডেডলাইন ও নোট মুছে ফেলবেন?",
    manageClasses: "রুটিনের ক্লাস",
    manageAlerts: "সিআর অ্যালার্ট",
    manageDeadlines: "ডেডলাইন",
    manageNotes: "নোট ও বিগত প্রশ্ন",
    manageTeachers: "টিচারের কনসালটেশন টাইম",
    addClass: "ক্লাস যোগ করুন",
    addAlert: "অ্যালার্ট প্রকাশ করুন",
    addResource: "নোট / প্রশ্ন যোগ করুন",
    addTeacher: "টিচার যোগ করুন",
    clearDemo: "নমুনা তথ্য সরিয়ে ফেলুন",
    clearDemoHelp:
      "সব নমুনা তথ্য ও নমুনা-তথ্যের চিহ্ন সরিয়ে ফেলা হবে। নিজের প্রকাশিত তথ্য " +
      "থেকে যাবে এবং নমুনা তথ্য আর ফিরে আসবে না।",
    confirmClearDemo: "এখনই সব নমুনা তথ্য সরিয়ে ফেলবেন?",
    demoCleared: "নমুনা তথ্য সরিয়ে ফেলা হয়েছে। বোর্ডে এখন শুধু প্রকাশিত তথ্য দেখাবে।",
    tomorrowSpecial: "আগামীকাল / বিশেষ নোটিশ",
    noSpecial: "আগামীকাল বা পরের জন্য এখনো কোনো বিশেষ নোটিশ নেই।",
    specialFor: "তারিখ",
    unread: "নতুন",
    markAllRead: "সব রিড মার্ক করুন",
    notificationsNote:
      "CR-এর প্রকাশিত প্রতিটি আপডেট স্বয়ংক্রিয়ভাবে এখানে সব স্টুডেন্টের " +
      "জন্য দেখা যায়। ফোনেও সঙ্গে সঙ্গে পেতে ⋮ → “তাৎক্ষণিক নোটিফিকেশন” " +
      "চালু করুন।",
    manageNotices: "আগামীকাল / বিশেষ নোটিশ",
    addNotice: "বিশেষ নোটিশ প্রকাশ করুন",
    noticeDateHelp: "তারিখ হিসেবে আগামীকাল ধরা হয়েছে। এটি ব্যানার ও নোটিশের তালিকায় দেখা যাবে।",
    routinePdf: "বিশ্ববিদ্যালয়ের PDF থেকে রুটিন যোগ করুন",
    routinePdfHelp:
      "রুটিনের PDF একবার আপলোড করুন। অ্যাপটি এই ব্রাউজারেই লেখা পড়ে এডিটযোগ্য যাচাইয়ের টেবিল দেখাবে — প্রতিটি সারি দেখে ঠিক করুন, প্রতিটি ক্লাসের রুম নির্ধারণ করুন, তারপর সেভ করুন। সেভ করলে এই সেকশনের সাপ্তাহিক রুটিন আপডেট হবে এবং বোর্ডে প্রতিদিনের রুটিন নিজে থেকেই দেখা যাবে।",
    pdfFile: "রুটিনের PDF ফাইল",
    readPdf: "PDF পড়ুন",
    pdfReading: "PDF পড়া হচ্ছে…",
    pdfNoFile: "প্রথমে রুটিনের একটি PDF বেছে নিন।",
    pdfParseFailed:
      "এই PDF থেকে রুটিনের কোনো সারি পড়া যায়নি। এটি স্ক্যান করা ছবি হতে পারে। নিচের যাচাইয়ের টেবিলে নিজে সারি যোগ করুন, অথবা একে একে ক্লাস যোগ করুন।",
    pdfRowsFound: "টি রুটিনের সারি পাওয়া গেছে। সেভের আগে দেখে ঠিক করে নিন।",
    reviewRoutine: "যোগ করা রুটিন যাচাই করুন",
    replaceRoutine: "এই সেকশনের বর্তমান রুটিন বদলে ফেলুন",
    addRow: "সারি যোগ করুন",
    removeRow: "সরান",
    saveRoutine: "রুটিন সেভ করুন",
    routineSaved: "রুটিন সেভ হয়েছে। বোর্ডে এখন প্রতিদিনের রুটিন নিজে থেকেই দেখা যাবে।",
    routinePdfRecord: "সর্বশেষ রুটিন PDF",
    roomHelp: "ক্লাসের রুম নির্দিষ্ট নয়, তাই প্রতিটি ক্লাসের রুম সিআর নির্ধারণ করবেন।",
    quickRoom: "আজকের রুম নির্ধারণ করুন",
    roomUpdated: "আজকের জন্য রুম আপডেট হয়েছে।",
    roomTba: "রুম সিআর জানিয়ে দেবেন",
    forumTitle: "সেকশনের ডিসকাশন ফোরাম",
    forumIntro:
      "সেকশনের ডিসকাশনয় অংশ নিতে বিশ্ববিদ্যালয়ের আইডি দিয়ে লগইন করুন।",
    studentLogin: "স্টুডেন্ট লগইন",
    studentRegister: "স্টুডেন্টের অ্যাকাউন্ট তৈরি করুন",
    universityId: "বিশ্ববিদ্যালয়ের আইডি",
    yourName: "আপনার নাম",
    appPassword: "অ্যাপের পাসওয়ার্ড",
    neverMyUu:
      "শুধু এই অ্যাপের জন্য আলাদা পাসওয়ার্ড ব্যবহার করুন। এখানে কখনোই My UU-এর পাসওয়ার্ড ব্যবহার করবেন না।",
    createAccount: "অ্যাকাউন্ট তৈরি করুন",
    studentLoginButton: "লগইন করুন",
    logout: "লগআউট করুন",
    loggedInAs: "লগইন করেছেন",
    idExists: "এই বিশ্ববিদ্যালয় আইডি দিয়ে ইতিমধ্যে অ্যাকাউন্ট আছে। অনুগ্রহ করে লগইন করুন।",
    idInvalid: "সঠিক বিশ্ববিদ্যালয় আইডি দিন (অক্ষর, সংখ্যা ও হাইফেন)।",
    wrongStudentLogin: "ভুল বিশ্ববিদ্যালয় আইডি অথবা পাসওয়ার্ড।",
    accountCreated: "স্টুডেন্টের অ্যাকাউন্ট তৈরি হয়েছে। আপনার সেকশনের ফোরামে স্বাগতম।",
    writeMessage: "মেসেজ লিখুন",
    postMessage: "প্রকাশ করুন",
    reply: "উত্তর দিন",
    replyingTo: "উত্তর দিচ্ছেন",
    cancelReply: "উত্তর বাতিল করুন",
    noMessages: "এখনো কোনো মেসেজ নেই। ডিসকাশন শুরু করুন।",
    pinned: "পিন করা",
    pin: "পিন করুন",
    unpin: "পিন সরান",
    crBadge: "সিআর",
    forumModeration: "সিআর হিসেবে আপনি এখানে ফোরামের মেসেজ পিন বা মুছে ফেলতে পারবেন।",
    notePicture: "ক্লাস নোটের ছবি (ঐচ্ছিক)",
    notePictureHelp:
      "যারা ক্লাসে আসতে পারেননি তাদের জন্য ক্লাস নোটের ছবি আপলোড করুন। ছবিটি এই ব্রাউজারে ছোট করে তারপর সবার জন্য স্টোরেজে আপলোড করা হবে, যাতে সব স্টুডেন্ট দেখতে পারেন।",
    viewPicture: "ছবি দেখুন",
    downloadPicture: "ছবি ডাউনলোড করুন",
    close: "বন্ধ করুন",
    removePicture: "বর্তমান ছবি সরান",
    imageTooLarge: "এই ছবিটি খুব বড়। ছোট একটি ছবি বেছে নিন।",
    imageInvalid: "অনুগ্রহ করে একটি ছবির ফাইল বেছে নিন।",
    storageFull: "ব্রাউজারের স্টোরেজ ফুল হয়ে গেছে। কিছু নোটের ছবি বা পুরোনো তথ্য মুছে আবার চেষ্টা করুন।",
    classDate: "ক্লাসের তারিখ",
    noticeBoard: "নোটিশ বোর্ড",
    viewOnlyNote:
      "নোটিশগুলো সেকশনের CR দ্বারা প্রকাশিত।",
    notificationsTitle: "নোটিশ",
    noNotifications: "এখনো কোনো নোটিশ নেই। CR-এর নতুন আপডেট এখানে দেখাবে।",
    crCredential: "সিআর অ্যাকাউন্ট",
    crUserId: "সিআরের ইউজার আইডি",
    loginHelpNew: "প্যানেল খুলতে সিআরের ইউজার আইডি ও পাসওয়ার্ড দিন।",
    wrongCredential: "ভুল সিআর ইউজার আইডি অথবা পাসওয়ার্ড। আবার চেষ্টা করুন।",
    crLoggedInAs: "Supabase-এ লগইন করেছেন",
    crAccountNote:
      "এই সেকশনের জন্য একটি মাত্র CR অ্যাকাউন্ট প্রদান করা হয়েছে। পাসওয়ার্ড " +
      "পরিবর্তন করতে Supabase-এ (Authentication → Users) আপডেট করে নতুন তথ্য " +
      "শুধু CR-কেই জানান।",
    offlineBanner:
      "এখন সবার বোর্ডের সঙ্গে যোগাযোগ করা যাচ্ছে না। এই ডিভাইসে সংরক্ষিত সর্বশেষ " +
      "কপি দেখানো হচ্ছে — সংযোগ ফিরে না আসা পর্যন্ত কিছু পরিবর্তন করা যাবে না।",
    retryConnection: "আবার চেষ্টা করুন",
    saveFailed:
      "সবার বোর্ডে সেভ করা যায়নি। আপনার পরিবর্তন এই ডিভাইসে রাখা আছে, কিন্তু " +
      "এখনো সবার কাছে পৌঁছায়নি — সংযোগ দেখে আবার চেষ্টা করুন।",
    retrySave: "আবার সেভ করুন",
    savedShared: "সবার বোর্ডে সেভ হয়েছে। স্টুডেন্টদের নোটিশ দেওয়া হয়েছে।",
    sessionExpired: "সিআর সেশন শেষ হয়ে গেছে। আবার লগইন করুন।",
    loginNetworkError:
      "লগইন করতে Supabase-এর সঙ্গে যোগাযোগ করা যায়নি। সংযোগ দেখে আবার চেষ্টা করুন।",
    uploadFailed:
      "নোটের ছবি আপলোড করা যায়নি, তাই কিছুই সংরক্ষিত হয়নি। সংযোগ দেখে আবার চেষ্টা করুন।",
    menu: "আরও অপশন",
    menuLanguage: "ভাষা",
    installApp: "অ্যাপ ইনস্টল করুন",
    installBannerText: "দ্রুত প্রবেশের জন্য UU ClassBondhu হোম স্ক্রিনে ইনস্টল করুন।",
    installBannerButton: "ইনস্টল করুন",
    installDismiss: "বন্ধ করুন",
    installHelp:
      "📲 অ্যাপটি ইনস্টল করুন: Android/Chrome-এ ⋮ → “অ্যাপ ইনস্টল করুন” " +
      "নির্বাচন করুন (অথবা ইনস্টল ব্যানার ব্যবহার করুন)। iPhone/iPad-এ Share → " +
      "“Add to Home Screen” নির্বাচন করুন। Android APK GitHub release থেকেও " +
      "ডাউনলোড করা যাবে: " +
      "github.com/hassanshajjat/uu-classbondhu/releases",
    menuTheme: "🌙 থিম",
    themeLight: "হালকা",
    themeDark: "গাঢ়",
    themeAuto: "অটো",
    checkUpdates: "অ্যাপ আপডেট চেক করুন",
    updateAvailable: "নতুন সংস্করণ উপলব্ধ",
    updateAvailableBody:
      "সর্বশেষ উন্নতিসমূহ পেতে এখনই আপডেট করুন। আপনার লগইন ও তথ্য অপরিবর্তিত থাকবে।",
    updateRefresh: "আপডেট করুন",
    updateDismiss: "আপডেটের মেসেজ বন্ধ করুন",
    updateLater: "পরে",
    upToDate: "আপনি সর্বশেষ সংস্করণ ব্যবহার করছেন।",
    updateNotifications: "আপডেটের নোটিফিকেশন",
    updateNotificationsOn: "চালু",
    updateNotificationsOff: "বন্ধ",
    updateNotificationsDenied: "অনুমতি নেই",
    updateNotificationsUnsupported: "সমর্থিত নয়",
    updateNotificationsEnabled:
      "আপডেটের নোটিফিকেশন চালু হয়েছে। নতুন সংস্করণ উপলব্ধ হলে এই ডিভাইসে আপনাকে জানানো হবে।",
    updateNotificationsDisabled: "আপডেটের নোটিফিকেশন বন্ধ করা হয়েছে।",
    updateNotificationsBlocked:
      "এই অ্যাপের জন্য নোটিফিকেশন বন্ধ রাখা হয়েছে। অনুগ্রহ করে ব্রাউজার বা ডিভাইসের সেটিংস থেকে নোটিফিকেশনের অনুমতি দিয়ে আবার চেষ্টা করুন।",
    updateNotificationsNotSupported:
      "এই অ্যাপে ফোন নোটিফিকেশন সাপোর্ট করে না। নতুন আপডেট এলে অ্যাপের ভেতরেই ব্যানার দেখাবে।",
    updateNotificationTitle: "UU ClassBondhu-এর আপডেট উপলব্ধ",
    updateNotificationBody:
      "UU ClassBondhu-এর নতুন সংস্করণ উপলব্ধ। অ্যাপ খুলে আপডেট করতে নির্বাচন করুন।",
    updatingNow: "আপডেট হচ্ছে… একটু পরেই অ্যাপটা আবার লোড হবে।",
    apkChecking: "অ্যাপ আপডেট আছে কিনা চেক করা হচ্ছে…",
    apkDownloading: "নতুন অ্যাপ সংস্করণ ডাউনলোড হচ্ছে…",
    apkInstallerOpened:
      "ইনস্টলার খুলেছে — ওখানে Install/Update চাপুন। পুরোনো অ্যাপের " +
      "উপরেই ইনস্টল হবে, আগে আনইনস্টল করবেন না। শুধু Android " +
      "signature error দেখালে একবার পুরোনো অ্যাপ আনইনস্টল করে " +
      "আবার ইনস্টল করুন।",
    apkUpToDate: "অ্যাপটা ইতিমধ্যেই সর্বশেষ সংস্করণে আছে।",
    apkUpdateFailed:
      "অ্যাপ আপডেট ডাউনলোড করা যায়নি। সংযোগ দেখে ⋮ → “অ্যাপ " +
      "আপডেট চেক করুন” থেকে আবার চেষ্টা করুন।",
    apkUnknownApps:
      "খোলা সেটিংস স্ক্রিনে UU ClassBondhu-এর জন্য “install " +
      "unknown apps” অনুমতি দিন, তারপর ফিরে আসুন — আপডেট নিজে " +
      "থেকেই এগিয়ে যাবে।",
    updateHelp:
      "🔄 আপডেট অ্যাপের ভেতরেই হয় — আপডেটের জন্য কখনো আনইনস্টল " +
      "করবেন না। নতুন সংস্করণ এলেই ওয়েব আপডেট নিজে থেকে হয়ে যায় " +
      "(অ্যাপ নিজে আবার লোড হয়; লগইন ও তথ্য ঠিক থাকে)। Android " +
      "অ্যাপটারই নতুন সংস্করণ এলে ⋮ → “অ্যাপ আপডেট চেক করুন” চাপলেই " +
      "অ্যাপের ভেতরে ডাউনলোড হয়ে ইনস্টলার খুলবে; পুরোনো অ্যাপের " +
      "উপরেই ইনস্টল হবে। শুধু Android signature error দেখালে একবার " +
      "পুরোনো অ্যাপ আনইনস্টল করতে হবে। নতুন সংস্করণ এলে এই ডিভাইসে " +
      "নোটিফিকেশন পেতে ⋮ → “আপডেটের নোটিফিকেশন” চালু করুন; ওই " +
      "নোটিফিকেশনে চাপ দিলে অ্যাপের ভেতরের আপডেটার খুলবে।",
    appVersion: "অ্যাপের সংস্করণ",
    discussionForum: "ডিসকাশন ফোরাম",
    about: "সম্পর্কে ও সাহায্য",
    aboutTitle: "ইউইউ ক্লাসবন্ধু সম্পর্কে",
    aboutBody:
      "ইউইউ ক্লাসবন্ধু আপনার সেকশনের নোটিশ বোর্ড: ক্লাস রুটিন, CR অ্যালার্ট, " +
      "অ্যাসাইনমেন্ট, ল্যাব রিপোর্ট ও প্রেজেন্টেশনর ডেডলাইন, বিশেষ নোটিশ এবং " +
      "ক্লাস নোট — সব এক জায়গায়। নোটিশগুলো সেকশনের CR দ্বারা প্রকাশিত এবং " +
      "প্রতিটি আপডেটে স্টুডেন্টেরা অ্যাপের ভেতরে নোটিশ পান। চ্যাট বোতামের " +
      "মাধ্যমে সেকশনের ডিসকাশনয় অংশ নিন। যেকোনো সময় English ও বাংলা ভাষার " +
      "মধ্যে পরিবর্তন করা যাবে। এটি স্টুডেন্টদের তৈরি একটি অ্যাপ্লিকেশন; উত্তরা " +
      "ইউনিভার্সিটির অফিসিয়াল সেবা নয়।",
    close: "বন্ধ করুন",
    forumOpen: "ডিসকাশন ফোরাম খুলুন",
    forumName: "আপনার নাম",
    forumNamePlaceholder: "যেমন: রাফি",
    forumMessage: "মেসেজ",
    forumMessagePlaceholder: "মেসেজ লিখুন…",
    forumSend: "পাঠান",
    forumEmpty: "এখনো কোনো মেসেজ নেই। ডিসকাশন শুরু করুন।",
    forumLoading: "মেসেজ আসছে…",
    forumError: "ডিসকাশন আনা যায়নি। সংযোগ দেখে আবার চেষ্টা করুন।",
    forumSendFailed: "মেসেজ পাঠানো যায়নি। সংযোগ দেখে আবার চেষ্টা করুন।",
    forumNameRequired: "অনুগ্রহ করে আপনার নাম লিখুন।",
    forumMessageRequired: "অনুগ্রহ করে একটি মেসেজ লিখুন।",
    forumTooLong: "নাম সর্বোচ্চ ৪০ অক্ষর ও মেসেজ সর্বোচ্চ ৫০০ অক্ষর হতে পারবে।",
    forumDeleteMessage: "মেসেজ মুছুন",
    emptyList: "এখানে এখনো কিছু নেই।",
    // Student login, profile, polls (uu-students-polls-v1)
    studentLoginTitle: "স্টুডেন্ট লগইন",
    studentLoginHelp:
      "আপনার বিশ্ববিদ্যালয় আইডি দিয়ে লগইন করুন। আইডিটি CR-এর আপলোড করা " +
      "সেকশনের তালিকায় থাকতে হবে। PIN শুধু এই অ্যাপের জন্য — এখানে কখনোই " +
      "My UU / বিশ্ববিদ্যালয়ের পাসওয়ার্ড ব্যবহার করবেন না।",
    studentPin: "অ্যাপের পিন (৪–৮ সংখ্যা)",
    studentPinSetupTitle: "প্রথম লগইন — PIN নির্ধারণ করুন",
    studentPinSetupHelp:
      "এটি আপনার প্রথম লগইন। আপনার নাম লিখুন এবং শুধু এই অ্যাপের জন্য একটি " +
      "PIN নির্ধারণ করুন। PIN হিসেবে কখনোই My UU / বিশ্ববিদ্যালয়ের পাসওয়ার্ড ব্যবহার করবেন না।",
    confirmPin: "PIN পুনরায় লিখুন",
    setPinAndLogin: "PIN নির্ধারণ করে লগইন করুন",
    idNotInList:
      "এই আইডি সেকশনের তালিকায় নেই। আপনার বিশ্ববিদ্যালয় আইডি যোগ করতে CR-এর সঙ্গে যোগাযোগ করুন।",
    wrongPin: "ভুল PIN। আবার চেষ্টা করুন, অথবা PIN রিসেটের জন্য CR-এর সঙ্গে যোগাযোগ করুন।",
    pinInvalid: "পিন ৪–৮টি সংখ্যার হতে হবে।",
    pinMismatch: "দুটি পিন মিলছে না।",
    nameRequired: "অনুগ্রহ করে আপনার নাম লিখুন।",
    loginFailed: "লগইন করা যায়নি। সংযোগ যাচাই করে আবার চেষ্টা করুন।",
    welcomeStudent: "স্বাগতম! আপনি সফলভাবে লগইন করেছেন।",
    profile: "আমার প্রোফাইল",
    profilePhoto: "প্রোফাইলের ছবি",
    changePhoto: "ছবি পরিবর্তন করুন",
    photoUpdated: "প্রোফাইলের ছবি আপডেট হয়েছে।",
    photoUploadFailed: "ছবি আপলোড করা যায়নি। সংযোগ যাচাই করে আবার চেষ্টা করুন।",
    nameUpdated: "নাম আপডেট হয়েছে।",
    saveName: "নাম সেভ করুন",
    studentIdLabel: "বিশ্ববিদ্যালয় আইডি",
    loginToPost: "ডিসকাশনয় অংশ নিতে বিশ্ববিদ্যালয় আইডি দিয়ে লগইন করুন।",
    loginToVote: "ভোট দিতে বিশ্ববিদ্যালয় আইডি দিয়ে লগইন করুন।",
    manageStudents: "সেকশনের স্টুডেন্ট",
    studentsHelp:
      "আপনার সেকশনের বিশ্ববিদ্যালয় আইডিগুলো আপলোড করুন (৪০–৪৫ জন)। প্রতি " +
      "লাইনে একটি আইডি, অথবা “আইডি, নাম” আকারে লিখুন, অথবা .txt/.csv ফাইল " +
      "নির্বাচন করুন। এরপর স্টুডেন্টেরা নিজের আইডি দিয়ে লগইন করে অ্যাপের PIN নির্ধারণ করবেন।",
    studentsBulkLabel: "বিশ্ববিদ্যালয় আইডি (প্রতি লাইনে একটি)",
    studentsBulkPlaceholder: "221-15-0001, স্টুডেন্টের নাম\n221-15-0002",
    studentsFile: "অথবা .txt / .csv ফাইল নির্বাচন করুন",
    studentsPreview: "জন স্টুডেন্ট আপলোডের জন্য তৈরি",
    uploadStudents: "আইডি আপলোড করুন",
    studentsUploaded: "টি স্টুডেন্টের আইডি আপলোড হয়েছে।",
    studentsUploadFailed: "আইডি আপলোড করা যায়নি। সংযোগ যাচাই করে আবার চেষ্টা করুন।",
    studentsEmpty: "এখনো কোনো স্টুডেন্টের আইডি আপলোড হয়নি।",
    studentsLoading: "স্টুডেন্টদের তালিকা আসছে…",
    pinSet: "পিন ঠিক করা আছে",
    pinNotSet: "এখনো পিন নেই",
    resetPin: "PIN রিসেট করুন",
    confirmResetPin: "এই স্টুডেন্টের PIN রিসেট করবেন? পরবর্তী লগইনে তিনি নতুন PIN নির্ধারণ করবেন।",
    pinResetDone: "PIN রিসেট হয়েছে। পরবর্তী লগইনে স্টুডেন্ট নতুন PIN নির্ধারণ করতে পারবেন।",
    confirmDeleteStudent: "সেকশনের তালিকা থেকে এই স্টুডেন্টের আইডি সরিয়ে ফেলবেন?",
    pollsTitle: "পোল",
    createPoll: "পোল তৈরি করুন",
    pollQuestion: "পোলের প্রশ্ন",
    pollQuestionPlaceholder: "যেমন: অতিরিক্ত ক্লাস কখন হবে?",
    pollOption: "অপশন",
    addOption: "অপশন যোগ করুন",
    removeOption: "অপশন সরান",
    pollVisibility: "কে কোথায় ভোট দিল",
    pollShowVoters: "ভোটারদের প্রদর্শন করুন",
    pollHideVoters: "ভোটারদের গোপন রাখুন (শুধু সংখ্যা)",
    pollShowVotersHelp: "কে কোন অপশন নির্বাচন করেছেন তা সবাই দেখতে পাবেন।",
    pollHideVotersHelp: "শুধু ভোটের সংখ্যা দেখা যাবে, কে ভোট দিল তা নয়।",
    publishPoll: "পোল প্রকাশ করুন",
    pollCreated: "পোল প্রকাশিত হয়েছে।",
    pollCreateFailed: "পোল প্রকাশ করা যায়নি। সংযোগ যাচাই করে আবার চেষ্টা করুন।",
    pollInvalid: "একটি প্রশ্ন ও অন্তত দুটি অপশন লিখুন।",
    pollVotesWord: "ভোট",
    pollVoteWord: "ভোট",
    pollClosed: "বন্ধ",
    closePoll: "পোল বন্ধ করুন",
    confirmClosePoll: "এই পোল বন্ধ করবেন? এরপর আর ভোট দেওয়া যাবে না।",
    confirmDeletePoll: "এই পোল ও এর সব ভোট মুছে ফেলবেন?",
    pollBy: "দিয়েছেন",
    pollYourVote: "আপনার ভোট",
    pollVoteFinal: "আপনার ভোট গৃহীত হয়েছে — এটি পরিবর্তন করা যাবে না",
    forumPollsTitle: "ফোরামের পোল",
    noPolls: "এখনো কোনো পোল নেই।",
    homePollsHelp: "ভোট দিতে বিশ্ববিদ্যালয় আইডি দিয়ে লগইন করুন। প্রতিটি ভোট চূড়ান্ত।",
    pollNotification: "হোম পেজে নতুন পোল",
    cleanupTitle: "🧹 টেস্ট ডেটা পরিষ্কার",
    cleanupHelp:
      "টেস্ট মেসেজ, পোল আর বোর্ডের আইটেম একবারে মুছে ফেলুন। " +
      "রুটিন/ক্লাস, সেকশনের তথ্য আর স্টুডেন্ট আইডি/PIN/ছবি কখনোই " +
      "মোছা হবে না। আলাদা আলাদা ডিলিট বাটনগুলো আগের মতোই কাজ করবে।",
    cleanupForum: "ফোরামের মেসেজ",
    cleanupPolls: "পোল ও তার ভোট",
    cleanupNotifications: "নোটিফিকেশন",
    cleanupNotices: "বিশেষ নোটিশ (এই সেকশন)",
    cleanupAlerts: "CR অ্যালার্ট (এই সেকশন)",
    cleanupDeadlines:
      "ডেডলাইন — অ্যাসাইনমেন্ট/ল্যাব রিপোর্ট/প্রেজেন্টেশন/কুইজ/পরীক্ষা (এই সেকশন)",
    cleanupNotes: "ক্লাস নোট (এই সেকশন) — ডিফল্টে বন্ধ",
    cleanupCountLoading: "গুনছি…",
    cleanupItems: "টি",
    cleanupButton: "সিলেক্ট করা আইটেম পরিষ্কার করুন",
    cleanupConfirmTitle: "আপনি কি নিশ্চিত?",
    cleanupConfirmHelp:
      "নিচের আইটেমগুলো স্থায়ীভাবে মুছে যাবে, ফেরত আনা যাবে না:",
    cleanupConfirmButton: "হ্যাঁ, স্থায়ীভাবে মুছুন",
    cleanupNone: "পরিষ্কার করতে অন্তত একটি আইটেম সিলেক্ট করুন।",
    cleanupDone: "পরিষ্কার সম্পন্ন হয়েছে।",
    cleanupPartial:
      "কিছু আইটেম মোছা যায়নি। সংযোগ যাচাই করে আবার চেষ্টা করুন — " +
      "যেগুলো মুছেছে সেগুলো মুছেই থাকবে।",
    cleanupResultOk: "মোছা হয়েছে",
    cleanupResultFail: "মোছা যায়নি",
    cleanupSafeNote:
      "নিরাপদ: রুটিন/ক্লাস, সেকশন, স্টুডেন্ট আইডি, PIN আর প্রোফাইল " +
      "ছবি মোছা হবে না।",
    // তাৎক্ষণিক নোটিফিকেশন + ফোরাম অ্যাটাচমেন্ট (uu-forum-notify-v1)
    instantNotifications: "তাৎক্ষণিক নোটিফিকেশন",
    instantNotificationsEnabled:
      "তাৎক্ষণিক নোটিফিকেশন চালু হয়েছে। অ্যাপ বন্ধ থাকলেও ফোরামের " +
      "মেসেজ, CR-এর নোটিশ ও পোলের খবর প্রায় এক মিনিটের মধ্যে এই " +
      "ফোনে পৌঁছে যাবে। এতে সামান্য বাড়তি ব্যাটারি খরচ হবে।",
    instantNotificationsEnabledWeb:
      "তাৎক্ষণিক নোটিফিকেশন চালু হয়েছে। অ্যাপ খোলা থাকলে ফোরামের " +
      "মেসেজ, CR-এর নোটিশ ও পোলের খবর সঙ্গে সঙ্গে পাবেন। অ্যাপ বন্ধ " +
      "থাকলেও পেতে Android অ্যাপে তাৎক্ষণিক নোটিফিকেশন চালু করুন।",
    instantNotificationsDisabled: "তাৎক্ষণিক নোটিফিকেশন বন্ধ করা হয়েছে।",
    instantNotificationsBlocked:
      "এই অ্যাপের জন্য নোটিফিকেশন বন্ধ রাখা হয়েছে। অনুগ্রহ করে " +
      "ডিভাইসের সেটিংস থেকে নোটিফিকেশনের অনুমতি দিয়ে আবার চেষ্টা করুন।",
    instantNotificationsNotSupported:
      "এই ব্রাউজারে ফোন নোটিফিকেশন সাপোর্ট করে না। অ্যাপের ভেতরে " +
      "খবর পাবেনই, আর Android অ্যাপে তাৎক্ষণিক ফোন নোটিফিকেশন পাওয়া যাবে।",
    notificationsHelp:
      "🔔 নোটিফিকেশন: ⋮ → “তাৎক্ষণিক নোটিফিকেশন” চালু করে অনুমতি দিলে " +
      "ফোরামের মেসেজ, CR-এর নোটিশ ও নতুন পোলের খবর Messenger/WhatsApp-এর " +
      "মতো ফোনে পৌঁছে যাবে — Android অ্যাপে প্রায় এক মিনিটের মধ্যে, অ্যাপ " +
      "বন্ধ থাকলেও (পেছনে যাচাই চলে; এতে সামান্য বাড়তি ব্যাটারি খরচ হয় " +
      "এবং নোটিফিকেশন প্যানেলে ছোট একটি “তাৎক্ষণিক নোটিফিকেশন চালু আছে” " +
      "বার্তা থাকে)। শুধু “আপডেটের নোটিফিকেশন” চালু থাকলে Android অ্যাপ " +
      "প্রায় ১৫ মিনিট অন্তর যাচাই করে। ইনস্টল করা ওয়েব অ্যাপে (PWA) অ্যাপ " +
      "খোলা থাকলে খবর সঙ্গে সঙ্গে আসে; পুরোপুরি বন্ধ ওয়েব অ্যাপে আসে " +
      "না, তাই ক্লাসের খবরের জন্য Android অ্যাপই নির্ভরযোগ্য। নিজের পাঠানো " +
      "মেসেজের নোটিফিকেশন আপনি পাবেন না। অ্যাপ খুললেই শুধু নোটিফিকেশন " +
      "এলে ⋮ মেনু খুলুন: “নোটিফিকেশনের অবস্থা” দেখিয়ে দেবে ঠিক কোনটা " +
      "বন্ধ আছে (অনুমতি, ⚡ তাৎক্ষণিক, ব্যাটারি, ব্যাকগ্রাউন্ড সার্ভিস) " +
      "আর প্রতিটার ঠিক করার বাটন থাকবে — Redmi/Xiaomi ফোনে ব্যাটারি " +
      "“No restrictions” আর Autostart চালু রাখতে হবে।",
    // নোটিফিকেশন নির্ভরযোগ্যতা স্ট্যাটাস (uu-notify-reliable-v1)
    notifyStatusTitle: "নোটিফিকেশনের অবস্থা",
    notifyStatusPermission: "নোটিফিকেশনের অনুমতি",
    notifyStatusInstant: "⚡ তাৎক্ষণিক চালু (প্রায় ১ মিনিট)",
    notifyStatusBattery: "ব্যাটারি সীমাহীন (No restrictions)",
    notifyStatusService: "ব্যাকগ্রাউন্ড সার্ভিস চলছে",
    notifyStatusLastCheck: "শেষ ব্যাকগ্রাউন্ড যাচাই",
    notifyStatusNever: "এখনো হয়নি",
    notifyResultOk: "ঠিকমতো হয়েছে",
    notifyResultNoNetwork: "নেটওয়ার্ক ছিল না",
    notifyResultNoPermission: "অনুমতি নেই",
    notifyResultDisabled: "বন্ধ ছিল",
    notifyResultError: "সমস্যা হয়েছে",
    notifyFixAllow: "অনুমতি দিন",
    notifyFixTurnOn: "চালু করুন",
    notifyFixRestart: "আবার চালু করুন",
    notifyTimingNote:
      "⚡ চালু ≈ ১ মিনিট · ⚡ বন্ধ ≈ সর্বোচ্চ ১৫ মিনিট · " +
      "অনুমতি বন্ধ = ফোনে নোটিফিকেশন আসবে না।",
    notifyBatteryHelp:
      "Redmi/Xiaomi ফোন ব্যাটারি বাঁচাতে ব্যাকগ্রাউন্ড অ্যাপ বন্ধ করে দেয়, " +
      "তাই অ্যাপ খুললেই শুধু নোটিফিকেশন আসে। যে স্ক্রিন খুলবে সেখানে " +
      "UU ClassBondhu-এর ব্যাটারি “No restrictions” করে দিন " +
      "(অথবা Settings → Apps → UU ClassBondhu → Battery → No restrictions)।",
    notifyAutostart: "Redmi/Xiaomi Autostart",
    notifyAutostartHelp:
      "Redmi/Xiaomi ফোনে UU ClassBondhu-এর Autostart-ও চালু রাখুন " +
      "(Settings → Apps → Permissions → Autostart), নাহলে ফোন রিস্টার্টের " +
      "পর নোটিফিকেশন নিজে থেকে চালু নাও হতে পারে।",
    notifyPromptText:
      "🔔 নোটিফিকেশন চালু করুন, তাহলে অ্যাপ বন্ধ থাকলেও ক্লাস বাতিল " +
      "আর ফোরামের মেসেজের খবর পৌঁছে যাবে।",
    notifyPromptButton: "নোটিফিকেশন চালু করুন",
    notifyPromptLater: "পরে",
    notifyRestarted:
      "ব্যাকগ্রাউন্ড নোটিফিকেশন আবার চালু করা হয়েছে। সব ঠিক আছে কিনা " +
      "⋮ মেনুর অবস্থা দেখে বুঝতে পারবেন।",
    forumNotificationTitle: "ডিসকাশন ফোরাম",
    noticeNotificationTitle: "UU ClassBondhu নোটিশ",
    pollNotificationTitle: "নতুন পোল",
    forumNewMessagesSummary: "টি নতুন ফোরাম মেসেজ",
    forumAttach: "ছবি, ফাইল বা পোল অ্যাটাচ করুন",
    attachPhoto: "ছবি",
    attachFile: "PDF / ফাইল",
    attachPoll: "পোল",
    attachCaptionPlaceholder: "ক্যাপশন লিখুন…",
    attachRemove: "অ্যাটাচমেন্ট সরান",
    attachSending: "পাঠানো হচ্ছে…",
    attachFailed:
      "অ্যাটাচমেন্ট পাঠানো যায়নি। সংযোগ যাচাই করে আবার চেষ্টা করুন — " +
      "আবার পাঠানোর জন্য এটি এখানেই রাখা হয়েছে।",
    attachTooLarge: "ফাইলটি খুব বড়। অনুগ্রহ করে ১০ MB-এর ছোট ফাইল বেছে নিন।",
    attachInvalidType:
      "এই ধরনের ফাইল অ্যাটাচ করা যাবে না। অনুগ্রহ করে PDF বা ডকুমেন্ট " +
      "ফাইল বেছে নিন (ছবির জন্য ছবি অপশন ব্যবহার করুন)।",
    attachCaptionTooLong:
      "এই অ্যাটাচমেন্টের সঙ্গে ক্যাপশনটি খুব লম্বা হয়ে গেছে। অনুগ্রহ করে ছোট করুন।",
    forumPhotoMessage: "📷 ছবি",
    forumFileMessage: "📄 ফাইল",
    forumViewPhoto: "ছবি দেখুন",
    forumOpenFile: "ফাইল খুলুন",
    forumToday: "আজ",
    forumYesterday: "গতকাল",
    forumScrollBottom: "সর্বশেষ মেসেজে যান",
    forumSent: "পাঠানো হয়েছে",
    forumSending: "পাঠানো হচ্ছে",
    // ফোরাম UI v2 (uu-forum-ui-v2): চ্যাটে পোল বাবল + CR পিন
    forumPin: "পিন করুন",
    forumUnpin: "পিন সরান",
    forumPinnedMessage: "পিন করা মেসেজ",
    forumPinnedPoll: "পিন করা পোল",
    forumJumpPinned: "পিন করা মেসেজে যান",
    forumPinNotReady: "পিন এখনো চালু হয়নি। পরে আবার চেষ্টা করুন।",
    forumPinFailed: "পিন করা যায়নি। কানেকশন চেক করে আবার চেষ্টা করুন।",
    forumMembersWord: "জন স্টুডেন্ট",
    forumHelp:
      "💬 ডিসকাশন ফোরাম: মেসেজ, ছবি, ফাইল আর পোল — সব একই চ্যাটে আসে, " +
      "সবশেষটা নিচে থাকে। গুরুত্বপূর্ণ মেসেজ বা পোল CR ফোরামের উপরে পিন করে রাখতে পারেন।",
    // পোল হাইলাইট (uu-poll-highlight-v1): মূল কথাগুলো বড় করে
    headlineHelp:
      "📌 পোলের প্রশ্ন আর নোটিশ, অ্যালার্ট ও ডেডলাইনের টাইটেল বড় ও বোল্ড করে " +
      "দেখানো হয়, যাতে মূল কথাটা এক নজরেই বোঝা যায়।",
  },
};

const DAY_NAMES = {
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  bn: ["রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার", "শুক্রবার", "শনিবার"],
};

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

/* ------------------------------------------------------------------ */
/* Storage                                                             */
/* ------------------------------------------------------------------ */

const DATA_KEY = "uu-classbondhu-data-v1"; // local cache of the shared board
const LANG_KEY = "uu-classbondhu-lang-v1";
const CR_SESSION_KEY = "uu-classbondhu-cr-session-v1"; // Supabase Auth session
const STUDENT_SESSION_KEY = "uu-classbondhu-student-session-v1";
const READ_NOTICES_KEY = "uu-classbondhu-read-notices-v1";
const LAST_SEEN_NOTIFICATION_KEY = "uu-classbondhu-last-seen-notification-v1";
const FORUM_NAME_KEY = "uu-classbondhu-forum-name-v1";
const FORUM_SEEN_KEY = "uu-classbondhu-forum-seen-v1";
const FORUM_POLL_MS = 3000;
const FORUM_NAME_MAX = 40;
const FORUM_MESSAGE_MAX = 500;
const MAX_NOTE_IMAGE_CHARS = 750000; // ~0.75 MB guard before upload/cache

let lang = localStorage.getItem(LANG_KEY) === "en" ? "en" : "bn"; // Bangla default
let view = "home";
let flash = null; // { kind: "success" | "info" | "error", text } (uu-color-copy-v1)
let searchQuery = "";
const editing = { classes: null, alerts: null, deadlines: null, resources: null, teachers: null, notices: null };
let pdfReviewRows = null; // editable rows parsed from an uploaded routine PDF
let pdfFileMeta = null; // { name } of the PDF being reviewed
let replyToId = null;
let lightboxResourceId = null;
let lastDeadlineType = "assignment"; // CR panel remembers the last type for adding several in a row
/* Supabase sync state: "loading" until the first fetch settles, then
   "online" (shared board reachable) or "offline" (cached/demo view only). */
let syncState = "loading";
let serverSeeded = false; // board_state already holds a real board
let serverNotifications = null; // null = not fetched yet (use local fallback)
let pendingSync = null; // { kind, action, detail } CR change not yet shared
let lastBoardUpdatedAt = null;
let menuOpen = false;
let aboutOpen = false;

/* uu-mobile-theme-update-v1: theme choice Light / Dark / Auto from the
   ⋮ menu, persisted in localStorage. data-theme on <html> overrides
   prefers-color-scheme both ways; Auto removes the attribute so the
   phone's system theme decides. The inline script in index.html applies
   the saved choice before first paint (no flash). */
const THEME_KEY = "uu-classbondhu-theme-v1";
let themeChoice = "auto";
try {
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme === "light" || savedTheme === "dark") themeChoice = savedTheme;
} catch (err) { /* private mode: Auto it is */ }

function systemPrefersDark() {
  try {
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  } catch (err) { return false; }
}

function effectiveTheme() {
  return themeChoice === "auto"
    ? (systemPrefersDark() ? "dark" : "light")
    : themeChoice;
}

function applyTheme(choice) {
  if (choice !== "light" && choice !== "dark") choice = "auto";
  themeChoice = choice;
  try {
    if (choice === "auto") localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, choice);
  } catch (err) { /* preference only */ }
  const root = document.documentElement;
  if (choice === "auto") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", choice);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute("content",
      effectiveTheme() === "dark" ? "#052a20" : "#0a5c47");
  }
  return themeChoice;
}

try {
  const schemeQuery = window.matchMedia("(prefers-color-scheme: dark)");
  const onSchemeChange = () => { if (themeChoice === "auto") applyTheme("auto"); };
  if (schemeQuery.addEventListener) schemeQuery.addEventListener("change", onSchemeChange);
  else if (schemeQuery.addListener) schemeQuery.addListener(onSchemeChange);
} catch (err) { /* older browser: theme still applies on load */ }
applyTheme(themeChoice);

/* uu-pwa-app-v1: installable app. Chrome/Edge fire beforeinstallprompt
   when the PWA criteria are met; we keep the event so the ⋮ menu and the
   banner can offer a real install. iOS has no such event — the About
   dialog explains Share → Add to Home Screen there. */
let installPromptEvent = null;
const INSTALL_DISMISSED_KEY = "uu-classbondhu-install-dismissed-v1";

function isStandaloneApp() {
  try {
    return window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true;
  } catch (err) { return false; }
}

function installBannerDismissed() {
  try { return localStorage.getItem(INSTALL_DISMISSED_KEY) === "1"; }
  catch (err) { return false; }
}

function renderInstallBanner() {
  let banner = document.getElementById("installBanner");
  /* uu-menu-nav-update-v1: never stack the install card under the
     professional update card — the update takes priority. */
  const show = !!installPromptEvent && !isStandaloneApp() &&
    !installBannerDismissed() && !updatePending();
  if (!show) { if (banner) banner.remove(); return; }
  if (!banner) {
    banner = document.createElement("div");
    banner.id = "installBanner";
    banner.className = "install-banner";
    banner.setAttribute("role", "region");
    document.body.appendChild(banner);
  }
  banner.innerHTML =
    '<span class="install-banner-text">📲 ' + esc(t("installBannerText")) + "</span>" +
    '<button type="button" class="btn btn-small" data-action="install-banner">' +
    esc(t("installBannerButton")) + "</button>" +
    '<button type="button" class="icon-btn" data-action="install-dismiss" aria-label="' +
    esc(t("installDismiss")) + '">✕</button>';
}

function dismissInstallBanner() {
  try { localStorage.setItem(INSTALL_DISMISSED_KEY, "1"); } catch (err) { /* ignore */ }
  renderInstallBanner();
}

async function promptInstallApp() {
  if (!installPromptEvent) return;
  const event = installPromptEvent;
  installPromptEvent = null; // a prompt event can only be used once
  renderInstallBanner();
  if (menuOpen) renderMenu();
  try {
    await event.prompt();
    await event.userChoice;
  } catch (err) { /* user dismissed the native prompt */ }
}

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installPromptEvent = event;
  renderInstallBanner();
  if (menuOpen) renderMenu();
});
window.addEventListener("appinstalled", () => {
  installPromptEvent = null;
  renderInstallBanner();
  if (menuOpen) renderMenu();
});

/* Register the service worker (app shell only; Supabase is never cached).
   Guarded to secure contexts so file:// and plain http previews skip it.

   uu-mobile-theme-update-v1 update flow: a new worker installs and
   WAITS (sw.js no longer skipWaiting()s on install). We show a banner;
   tapping Refresh posts SKIP_WAITING and the page reloads once the new
   worker takes control. The ⋮ menu can also check on demand. The APK
   needs none of this — it loads the live site, so it is always current. */
let swRegistration = null;
let updateBannerDismissed = false;
let updateReloadPending = false;
/* uu-force-update-v1: true when version.json on the server names a
   different release than this running copy — the installed app is stale
   even if no service worker is waiting (WebView/HTTP cache can pin an
   old shell so the new worker is never even discovered). */
let remoteVersionMismatch = false;
let remoteVersion = null; // version named by version.json when it differs
/* uu-menu-nav-update-v1: phone notification when an update arrives.
   Opt-in only (⋮ menu), permission requested only on that tap, and at
   most one notification per release version. */
const UPDATE_NOTIFICATIONS_KEY = "uu-classbondhu-update-notifications-v1";
const UPDATE_NOTIFIED_VERSION_KEY = "uu-classbondhu-update-notified-version-v1";
const updateNotificationInFlight = new Set();

function updatePending() {
  return !!((swRegistration && swRegistration.waiting) ||
    remoteVersionMismatch);
}

function pendingUpdateVersion() {
  if (remoteVersionMismatch && remoteVersion) return remoteVersion;
  if (swRegistration && swRegistration.waiting) {
    return "sw-waiting-after-" + APP_VERSION;
  }
  return null;
}

/* uu-apk-notification-v1: inside the Android APK, the native shell
   exposes window.UUAndroidNotifications (the WebView has no web
   Notification API). It owns the permission, the opt-in preference
   and a periodic background check of version.json, so APK students
   get a real phone notification when a new version is published. */
function androidNotificationBridge() {
  try {
    if (typeof window !== "undefined" && window.UUAndroidNotifications &&
        typeof window.UUAndroidNotifications.getState === "function") {
      return window.UUAndroidNotifications;
    }
  } catch (err) { /* fall through to the web API */ }
  return null;
}

function notificationApi() {
  try {
    if (typeof window !== "undefined" && window.Notification) {
      return window.Notification;
    }
  } catch (err) { /* fall through */ }
  return typeof Notification !== "undefined" ? Notification : null;
}

function updateNotificationsPreference() {
  try { return localStorage.getItem(UPDATE_NOTIFICATIONS_KEY) === "1"; }
  catch (err) { return false; }
}

function setUpdateNotificationsPreference(on) {
  try {
    localStorage.setItem(UPDATE_NOTIFICATIONS_KEY, on ? "1" : "0");
  } catch (err) { /* preference only */ }
}

/* "unsupported" | "denied" | "on" | "off" — what the ⋮ menu shows. */
function updateNotificationsState() {
  const bridge = androidNotificationBridge();
  if (bridge) {
    try {
      const state = bridge.getState();
      if (state === "on" || state === "off" || state === "denied") {
        return state;
      }
    } catch (err) { /* fall through to the web API */ }
  }
  const api = notificationApi();
  if (!api || typeof api.requestPermission !== "function") {
    return "unsupported";
  }
  if (api.permission === "denied") return "denied";
  return updateNotificationsPreference() && api.permission === "granted"
    ? "on" : "off";
}

/* Show one system notification for this release, if the student opted
   in and permission is granted. Prefers the service-worker registration
   (works in the installed PWA; click handled in sw.js), falls back to
   the Notification constructor. In the Android APK the native bridge
   posts it instead (uu-apk-notification-v1). Returns true only when a
   notification was shown. */
async function maybeNotifyUpdateAvailable(version) {
  const release = version || pendingUpdateVersion();
  if (!release) return false;
  if (updateNotificationsState() !== "on") return false;
  try {
    if (localStorage.getItem(UPDATE_NOTIFIED_VERSION_KEY) === release) {
      return false; // already notified for this release
    }
  } catch (err) { /* storage unavailable: in-flight guard still applies */ }
  if (updateNotificationInFlight.has(release)) return false;
  const bridge = androidNotificationBridge();
  if (bridge && typeof bridge.notifyUpdate === "function") {
    try {
      bridge.notifyUpdate(release);
      try {
        localStorage.setItem(UPDATE_NOTIFIED_VERSION_KEY, release);
      } catch (err) { /* ignore */ }
      return true;
    } catch (err) { /* fall through to the web API */ }
  }
  updateNotificationInFlight.add(release);
  const title = t("updateNotificationTitle");
  const options = {
    body: t("updateNotificationBody"),
    icon: "icons/icon-192.png",
    badge: "icons/icon-192.png",
    tag: "uu-classbondhu-update-" + release,
    data: { url: "./" },
  };
  try {
    if (swRegistration &&
        typeof swRegistration.showNotification === "function") {
      await swRegistration.showNotification(title, options);
    } else {
      const api = notificationApi();
      const notification = new api(title, options);
      notification.onclick = () => {
        try { window.focus(); } catch (err) { /* ignore */ }
        try { notification.close(); } catch (err) { /* ignore */ }
      };
    }
    try {
      localStorage.setItem(UPDATE_NOTIFIED_VERSION_KEY, release);
    } catch (err) { /* ignore */ }
    return true;
  } catch (err) {
    updateNotificationInFlight.delete(release); // allow a later retry
    return false;
  }
}

/* ⋮ menu toggle. Permission is requested ONLY here, on the student's
   tap — never on load. Turning off only clears our preference (the
   browser permission itself can be revoked in device settings). */
async function toggleUpdateNotifications() {
  const bridge = androidNotificationBridge();
  if (bridge && typeof bridge.setEnabled === "function") {
    if (updateNotificationsState() === "on") {
      try { bridge.setEnabled(false); } catch (err) { /* ignore */ }
      setUpdateNotificationsPreference(false);
      return "off";
    }
    pendingNotificationToggle = "update";
    try { bridge.setEnabled(true); } catch (err) { return "denied"; }
    setUpdateNotificationsPreference(true);
    /* Android may still be showing the permission dialog; the native
       shell calls __uuUpdateNotificationPermissionResult with the
       outcome, which flashes the result and re-renders the menu. */
    return updateNotificationsState() === "on" ? "on" : "pending";
  }
  const api = notificationApi();
  if (!api || typeof api.requestPermission !== "function") {
    return "unsupported";
  }
  if (updateNotificationsState() === "on") {
    setUpdateNotificationsPreference(false);
    return "off";
  }
  if (api.permission === "denied") return "denied";
  let permission = api.permission;
  if (permission !== "granted") {
    try { permission = await api.requestPermission(); }
    catch (err) { return "denied"; }
  }
  if (permission !== "granted") {
    setUpdateNotificationsPreference(false);
    return "denied";
  }
  setUpdateNotificationsPreference(true);
  /* If an update is already waiting, tell them about it right away. */
  maybeNotifyUpdateAvailable();
  return "on";
}

/* Called by the Android shell after the POST_NOTIFICATIONS dialog.
   uu-forum-notify-v1: one dialog serves both toggles; whichever the
   student just tapped is remembered so the right confirmation shows. */
let pendingNotificationToggle = null; // "update" | "instant"
if (typeof window !== "undefined") {
  window.__uuUpdateNotificationPermissionResult = (granted) => {
    const which = pendingNotificationToggle;
    pendingNotificationToggle = null;
    if (granted) {
      setUpdateNotificationsPreference(true);
      if (which === "instant") {
        setInstantNotificationsPreference(true);
        setFlash("success", t("instantNotificationsEnabled"));
        guidedBatteryStep(); // uu-notify-reliable-v1: Redmi battery next
      } else {
        setFlash("success", t("updateNotificationsEnabled"));
      }
      maybeNotifyUpdateAvailable();
    } else {
      setUpdateNotificationsPreference(false);
      setInstantNotificationsPreference(false);
      setFlash("info", t(which === "instant"
        ? "instantNotificationsBlocked" : "updateNotificationsBlocked"));
    }
    render();
  };
}

/* ------------------------------------------------------------------ */
/* uu-forum-notify-v1: phone notifications for forum messages, CR     */
/* notices and polls — Messenger/WhatsApp-style, as instant as each   */
/* platform honestly allows (no FCM/VAPID server push: no private     */
/* key may live in this client).                                      */
/*                                                                    */
/* Delivery paths, fastest first:                                     */
/*  1. App open (any platform): Supabase Realtime websocket pushes    */
/*     new rows in ~a second; tight polling is the fallback (forum    */
/*     3s while open, latest-message check 10s, board/notices/polls   */
/*     10s). System notification + in-app flash + badges.             */
/*  2. Android APK, app closed, instant notifications ON: a native    */
/*     foreground service checks about every 45 seconds and posts a   */
/*     real phone notification (small persistent shade note, a       */
/*     little extra battery).                                         */
/*  3. Android APK, app closed, only update notifications ON: a       */
/*     persisted JobScheduler job checks about every 15 minutes.      */
/*  4. Installed PWA fully closed: cannot be woken without a push     */
/*     server — the About text says so honestly and points to the     */
/*     Android app for class alerts.                                  */
/* Own messages/polls and the CR's own notices never notify. The      */
/* first fetch on a device primes the seen-set silently, so old       */
/* messages never flood a fresh install.                              */
/* ------------------------------------------------------------------ */

const INSTANT_NOTIFICATIONS_KEY = "uu-classbondhu-instant-notifications-v1";
const NOTIFIED_IDS_KEY = "uu-classbondhu-notified-ids-v1";
const NOTIFY_KIND_FORUM = "forum";
const NOTIFY_KIND_NOTICE = "notice";
const NOTIFY_KIND_POLL = "poll";

function instantNotificationsPreference() {
  try { return localStorage.getItem(INSTANT_NOTIFICATIONS_KEY) === "1"; }
  catch (err) { return false; }
}

function setInstantNotificationsPreference(on) {
  try {
    localStorage.setItem(INSTANT_NOTIFICATIONS_KEY, on ? "1" : "0");
  } catch (err) { /* preference only */ }
}

/* "unsupported" | "denied" | "on" | "off" — what the ⋮ menu shows. */
function instantNotificationsState() {
  const bridge = androidNotificationBridge();
  if (bridge && typeof bridge.getInstantState === "function") {
    try {
      const state = bridge.getInstantState();
      if (state === "on" || state === "off" || state === "denied") {
        return state;
      }
    } catch (err) { /* fall through to the web API */ }
  }
  const api = notificationApi();
  if (!api || typeof api.requestPermission !== "function") {
    return "unsupported";
  }
  if (api.permission === "denied") return "denied";
  return instantNotificationsPreference() && api.permission === "granted"
    ? "on" : "off";
}

/* Master consent for phone alerts about messages/notices/polls:
   either notification toggle on (instant implies update, turning
   update off turns instant off too — mirrored in the native shell). */
function phoneNotificationsConsented() {
  return updateNotificationsState() === "on" ||
    instantNotificationsState() === "on";
}

/* ⋮ menu instant toggle. Permission is requested ONLY here, on the
   student's tap — never on load. Default is OFF until enabled. */
async function toggleInstantNotifications() {
  const bridge = androidNotificationBridge();
  if (bridge && typeof bridge.setInstantEnabled === "function") {
    if (instantNotificationsState() === "on") {
      try { bridge.setInstantEnabled(false); } catch (err) { /* ignore */ }
      setInstantNotificationsPreference(false);
      return "off";
    }
    pendingNotificationToggle = "instant";
    try { bridge.setInstantEnabled(true); } catch (err) { return "denied"; }
    setInstantNotificationsPreference(true);
    setUpdateNotificationsPreference(true); // instant implies update
    if (instantNotificationsState() === "on") {
      pendingNotificationToggle = null;
      guidedBatteryStep(); // uu-notify-reliable-v1: permission already ok
      return "on";
    }
    return "pending";
  }
  const api = notificationApi();
  if (!api || typeof api.requestPermission !== "function") {
    return "unsupported";
  }
  if (instantNotificationsState() === "on") {
    setInstantNotificationsPreference(false);
    return "off";
  }
  if (api.permission === "denied") return "denied";
  let permission = api.permission;
  if (permission !== "granted") {
    try { permission = await api.requestPermission(); }
    catch (err) { return "denied"; }
  }
  if (permission !== "granted") {
    setInstantNotificationsPreference(false);
    return "denied";
  }
  setInstantNotificationsPreference(true);
  return "on-web";
}


/* ------------------------------------------------------------------ */
/* uu-notify-reliable-v1: background-notification self-diagnosis.     */
/* "Notifications only arrive when I open the app" (Redmi/MIUI       */
/* especially) is almost always one of: permission off, ⚡ instant   */
/* off, battery optimization killing background checks, or the       */
/* foreground service dead after swipe-kill/reboot. The ⋮ menu now   */
/* shows each check ✓/✕ with a fix button, turning ⚡ on walks       */
/* permission → battery exemption → service start, and a one-time    */
/* gentle prompt offers setup on first open. Native side: 15-min     */
/* job whenever enabled, boot/update/swipe-kill restart, heartbeat.  */
/* ------------------------------------------------------------------ */

const NOTIFY_PROMPT_DISMISSED_KEY =
  "uu-classbondhu-notify-prompt-dismissed-v1";

/* Parsed native status, or null outside the Android APK. */
function notificationStatus() {
  const bridge = androidNotificationBridge();
  if (!bridge || typeof bridge.getNotificationStatus !== "function") {
    return null;
  }
  try {
    const parsed = JSON.parse(bridge.getNotificationStatus());
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch (err) { return null; }
}

function notificationsSetUp(status) {
  return !!(status && status.permission && status.instantEnabled &&
    status.batteryExempt && status.serviceRunning);
}

function notifyResultLabel(result) {
  const key = {
    "ok": "notifyResultOk",
    "no-network": "notifyResultNoNetwork",
    "no-permission": "notifyResultNoPermission",
    "disabled": "notifyResultDisabled",
    "error": "notifyResultError",
  }[result];
  return key ? t(key) : (result || "");
}

/* Rows for the status panel: {key, ok, label, detail, fix, fixLabel}.
   Pure given a status object, so it is smoke-testable. */
function notifyStatusRows(status) {
  if (!status) return [];
  const lastCheck = Number(status.lastCheckAt) > 0
    ? new Date(Number(status.lastCheckAt)).toLocaleString(
        lang === "bn" ? "bn-BD" : "en-GB",
        { day: "numeric", month: "short", hour: "numeric",
          minute: "2-digit" }) +
      (status.lastCheckResult
        ? " · " + notifyResultLabel(status.lastCheckResult) : "")
    : t("notifyStatusNever");
  return [
    { key: "permission", ok: !!status.permission,
      label: t("notifyStatusPermission"),
      fix: "notify-fix-permission", fixLabel: t("notifyFixAllow") },
    { key: "instant", ok: !!status.instantEnabled,
      label: t("notifyStatusInstant"),
      fix: "notify-fix-instant", fixLabel: t("notifyFixTurnOn") },
    { key: "battery", ok: !!status.batteryExempt,
      label: t("notifyStatusBattery"),
      fix: "notify-fix-battery", fixLabel: t("notifyFixAllow") },
    { key: "service", ok: !!status.serviceRunning,
      label: t("notifyStatusService"),
      fix: "notify-fix-service", fixLabel: t("notifyFixRestart") },
    { key: "lastCheck", ok: Number(status.lastCheckAt) > 0 &&
        status.lastCheckResult === "ok",
      label: t("notifyStatusLastCheck"), detail: lastCheck,
      fix: "notify-fix-service", fixLabel: t("notifyFixRestart") },
  ];
}

/* ⋮ menu panel (Android APK only; the web/PWA has no background
   service to diagnose). Each ✕ row carries its fix button. */
function notificationStatusHtml() {
  let status = null;
  try { status = notificationStatus(); } catch (err) { status = null; }
  if (!status) return ""; // bridge missing/old: app works normally
  const rows = notifyStatusRows(status).map((row) =>
    '<div class="notify-status-row' + (row.ok ? " is-ok" : " is-bad") +
    '"><span class="notify-status-mark" aria-hidden="true">' +
    (row.ok ? "✓" : "✕") + '</span><span class="notify-status-label">' +
    esc(row.label) +
    (row.detail
      ? '<span class="notify-status-detail">' + esc(row.detail) +
        "</span>"
      : "") +
    "</span>" +
    (row.ok ? ""
      : '<button type="button" class="btn btn-small notify-fix-btn" ' +
        'data-action="' + row.fix + '">' + esc(row.fixLabel) +
        "</button>") +
    "</div>").join("");
  return '<div class="notify-status" role="group" aria-label="' +
    esc(t("notifyStatusTitle")) + '">' +
    '<div class="notify-status-title">🔔 ' +
    esc(t("notifyStatusTitle")) + "</div>" + rows +
    '<div class="notify-status-row">' +
    '<span class="notify-status-mark" aria-hidden="true">•</span>' +
    '<span class="notify-status-label">' + esc(t("notifyAutostart")) +
    '<span class="notify-status-detail">' +
    esc(t("notifyAutostartHelp")) + "</span></span>" +
    '<button type="button" class="btn btn-small notify-fix-btn" ' +
    'data-action="notify-fix-autostart">' + esc(t("notifyFixAllow")) +
    "</button></div>" +
    '<p class="notify-status-note">' + esc(t("notifyTimingNote")) +
    "</p></div>";
}

/* Guided setup step after ⚡ turns on: Redmi/MIUI battery exemption.
   Explains first (flash), then opens the system request. No-op when
   already exempt or outside the APK. */
function guidedBatteryStep() {
  const bridge = androidNotificationBridge();
  const status = notificationStatus();
  if (!bridge || !status || status.batteryExempt ||
      typeof bridge.openBatterySettings !== "function") {
    return false;
  }
  setFlash("info", t("notifyBatteryHelp"));
  try { bridge.openBatterySettings(); } catch (err) { return false; }
  return true;
}

function notifyPromptDismissed() {
  try { return localStorage.getItem(NOTIFY_PROMPT_DISMISSED_KEY) === "1"; }
  catch (err) { return false; }
}

function dismissNotifyPrompt() {
  try { localStorage.setItem(NOTIFY_PROMPT_DISMISSED_KEY, "1"); }
  catch (err) { /* ignore */ }
  renderNotifyPromptBanner();
}

/* One-time gentle first-open prompt (APK only, dismissible, never
   nags again): notifications not set up → offer the guided flow. */
function renderNotifyPromptBanner() {
  let banner = null;
  let status = null;
  try {
    banner = document.getElementById("notifyPromptBanner");
    status = notificationStatus();
  } catch (err) { return; } // prompt is optional, never break render
  const show = !!status && !notificationsSetUp(status) &&
    !notifyPromptDismissed() && !updatePending();
  if (!show) { if (banner) banner.remove(); return; }
  if (!banner) {
    banner = document.createElement("div");
    banner.id = "notifyPromptBanner";
    banner.className = "install-banner notify-prompt-banner";
    banner.setAttribute("role", "region");
    document.body.appendChild(banner);
  }
  banner.innerHTML =
    '<span class="install-banner-text">' + esc(t("notifyPromptText")) +
    "</span>" +
    '<button type="button" class="btn btn-small" ' +
    'data-action="notify-prompt-enable">' +
    esc(t("notifyPromptButton")) + "</button>" +
    '<button type="button" class="icon-btn" ' +
    'data-action="notify-prompt-dismiss" aria-label="' +
    esc(t("notifyPromptLater")) + '">✕</button>';
}

/* Native shell calls this on resume (back from battery/autostart
   settings): refresh the panel + prompt with the new state. */
if (typeof window !== "undefined") {
  window.__uuNotificationStatusRefresh = () => {
    try {
      if (menuOpen) renderMenu();
      renderNotifyPromptBanner();
    } catch (err) { /* refresh is best-effort */ }
  };
}

/* Seen-id store: { primed:{forum,notice,poll}, forum:[ids], ... }.
   Persisted so a restart never re-notifies; capped per kind. */
function loadNotifiedIds() {
  try {
    const parsed = JSON.parse(localStorage.getItem(NOTIFIED_IDS_KEY) || "null");
    if (parsed && typeof parsed === "object") {
      parsed.primed = parsed.primed || {};
      [NOTIFY_KIND_FORUM, NOTIFY_KIND_NOTICE, NOTIFY_KIND_POLL]
        .forEach((kind) => {
          if (!Array.isArray(parsed[kind])) parsed[kind] = [];
        });
      return parsed;
    }
  } catch (err) { /* fall through to a fresh store */ }
  return { primed: {}, forum: [], notice: [], poll: [] };
}

function saveNotifiedIds(store) {
  try { localStorage.setItem(NOTIFIED_IDS_KEY, JSON.stringify(store)); }
  catch (err) { /* storage full/blocked: in-memory dedupe still applies */ }
}

let notifiedIdsStore = loadNotifiedIds();
const APP_BOOT_AT = Date.now();

/* Returns the genuinely-new items of one kind and marks everything
   seen. The very first batch on a device only primes (no alerts for
   history). Items older than a day never alert either. */
function collectNewNotifyItems(kind, items) {
  const store = notifiedIdsStore;
  const seen = new Set(store[kind]);
  const fresh = (items || []).filter((item) =>
    item && item.id && !seen.has(String(item.id)));
  (items || []).forEach((item) => {
    if (item && item.id) seen.add(String(item.id));
  });
  store[kind] = Array.from(seen).slice(-300);
  const primed = !!store.primed[kind];
  store.primed[kind] = true;
  saveNotifiedIds(store);
  if (!primed) {
    /* History primes silently, but anything created after this app
       opened is genuinely new and must still alert. */
    return fresh.filter((item) =>
      new Date(item.created_at).getTime() > APP_BOOT_AT);
  }
  const dayAgo = Date.now() - 24 * 60 * 60 * 1000;
  return fresh.filter((item) => {
    const at = new Date(item.created_at).getTime();
    return !Number.isFinite(at) || at > dayAgo;
  });
}

/* Post one system (phone) notification. In the APK the native bridge
   posts it and records the id in its own seen-set, so the background
   job/service never repeats what the open app already announced (and
   vice versa: the bridge suppresses ids it already announced). */
async function showPhoneNotification(kind, id, title, body, url) {
  if (!phoneNotificationsConsented()) return false;
  const bridge = androidNotificationBridge();
  if (bridge && typeof bridge.notifyMessage === "function") {
    try {
      return !!bridge.notifyMessage(kind, String(id || ""), title, body);
    } catch (err) { /* fall through to the web API */ }
  }
  const api = notificationApi();
  if (!api || api.permission !== "granted") return false;
  const options = {
    body,
    icon: "icons/icon-192.png",
    badge: "icons/icon-192.png",
    tag: "uu-classbondhu-" + kind + "-" + (id || "latest"),
    data: { url: url || "./" },
  };
  try {
    if (swRegistration &&
        typeof swRegistration.showNotification === "function") {
      await swRegistration.showNotification(title, options);
    } else {
      const notification = new api(title, options);
      notification.onclick = () => {
        try { window.focus(); } catch (err) { /* ignore */ }
        if (url && url.indexOf("#forum") !== -1) openForum();
        else if (url && url.indexOf("#notifications") !== -1) {
          view = "notifications"; render();
        }
        try { notification.close(); } catch (err) { /* ignore */ }
      };
    }
    return true;
  } catch (err) {
    return false;
  }
}

function buzzPhone() {
  try {
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate(30);
    }
  } catch (err) { /* vibration is a nicety only */ }
}

/* Short preview of a forum message for notifications/flashes,
   attachment-aware (uu-forum-notify-v1 marker encoding). */
function forumMessagePreview(msg) {
  const parsed = parseForumAttachment(msg && msg.message);
  if (parsed) {
    const label = parsed.kind === "image"
      ? t("forumPhotoMessage")
      : t("forumFileMessage") + (parsed.name ? ": " + parsed.name : "");
    return parsed.caption ? label + " — " + parsed.caption : label;
  }
  return String((msg && msg.message) || "").trim();
}

/* New forum messages (realtime insert, poll, or unread check). */
function handleNewForumMessages(messages) {
  const fresh = collectNewNotifyItems(NOTIFY_KIND_FORUM, messages);
  if (!fresh.length) return [];
  const session = studentSession();
  const others = fresh.filter((msg) =>
    !(session && msg.student_id && msg.student_id === session.student_id));
  if (!others.length) return fresh;
  const dot = document.getElementById("forumFabDot");
  if (dot && !forumOpen) dot.hidden = false;
  if (forumOpen && !document.hidden) return fresh; // already looking at it
  buzzPhone();
  const latest = others[others.length - 1];
  const sender = latest.name || latest.student_id || t("forumNotificationTitle");
  const body = others.length > 3
    ? num(others.length) + " " + (lang === "bn"
        ? t("forumNewMessagesSummary")
        : t("forumNewMessagesSummary"))
    : sender + ": " + forumMessagePreview(latest);
  if (!forumOpen) {
    setFlash("info", "💬 " + body);
    render();
  }
  showPhoneNotification(NOTIFY_KIND_FORUM,
    others.length > 3 ? "summary-" + latest.id : latest.id,
    t("forumNotificationTitle"), body, "./#forum");
  return fresh;
}

/* New CR change-notifications. The CR's own changes never alert the
   CR's own device. */
function handleNewNoticeNotifications(notifications) {
  const fresh = collectNewNotifyItems(NOTIFY_KIND_NOTICE, notifications);
  if (!fresh.length || isUnlocked()) return fresh;
  buzzPhone();
  const latest = fresh[fresh.length - 1];
  const body = lang === "bn" ? latest.message_bn : latest.message_en;
  if (view !== "notifications" || document.hidden) {
    setFlash("info", "🔔 " + body);
    render();
  }
  showPhoneNotification(NOTIFY_KIND_NOTICE, latest.id,
    t("noticeNotificationTitle"), body, "./#notifications");
  return fresh;
}

/* New polls (home = CR, forum = student). Own polls never alert. */
function handleNewPolls(polls) {
  const fresh = collectNewNotifyItems(NOTIFY_KIND_POLL, polls);
  if (!fresh.length) return fresh;
  const session = studentSession();
  const others = fresh.filter((poll) =>
    !(session && poll.created_by === session.student_id) &&
    !(poll.location === "home" && isUnlocked()));
  if (!others.length) return fresh;
  buzzPhone();
  const latest = others[others.length - 1];
  const body = String(latest.question || "");
  setFlash("info", "📊 " + t("pollNotificationTitle") + ": " + body);
  render();
  showPhoneNotification(NOTIFY_KIND_POLL, latest.id,
    t("pollNotificationTitle"), body,
    latest.location === "forum" ? "./#forum" : "./");
  return fresh;
}

/* Tell the native shell who is using the app, so its background
   checks skip the student's own messages (and the CR's own notices)
   and write notifications in the chosen language. */
let lastBridgeIdentity = "";
function syncIdentityToBridge() {
  const bridge = androidNotificationBridge();
  if (!bridge || typeof bridge.setIdentity !== "function") return;
  const session = studentSession();
  const identity = [
    session ? session.student_id : "", lang, isUnlocked() ? "cr" : "",
  ].join("|");
  if (identity === lastBridgeIdentity) return;
  lastBridgeIdentity = identity;
  try {
    bridge.setIdentity(session ? session.student_id : "", lang,
      isUnlocked());
  } catch (err) { /* identity sync is best-effort */ }
}

/* ------------------------------------------------------------------ */
/* Supabase Realtime (uu-forum-notify-v1): hand-rolled Phoenix         */
/* websocket, dependency-free. One channel per table so a table that  */
/* is not in the realtime publication yet (forum_messages / polls /   */
/* poll_votes need the SQL in supabase/schema.sql section 10) only    */
/* loses its own channel — board + notifications keep streaming and   */
/* tight polling covers the rest. Reconnects with backoff.            */
/* ------------------------------------------------------------------ */

const REALTIME_TABLES = [
  "forum_messages", "notifications", "polls", "poll_votes", "board_state",
];
let realtimeSocket = null;
let realtimeRef = 0;
let realtimeHeartbeatTimer = null;
let realtimeReconnectTimer = null;
let realtimeBackoffMs = 1000;
const realtimeJoinedTables = new Set();
const realtimeUnavailableTables = new Set();
let realtimeSyncDebounce = null;

function realtimeSend(topic, event, payload) {
  if (!realtimeSocket || realtimeSocket.readyState !== 1) return false;
  realtimeRef += 1;
  try {
    realtimeSocket.send(JSON.stringify(
      { topic, event, payload, ref: String(realtimeRef) }));
    return true;
  } catch (err) { return false; }
}

function realtimeJoinTable(table) {
  realtimeSend("realtime:uu-" + table, "phx_join", {
    config: {
      broadcast: { ack: false, self: false },
      presence: { key: "" },
      postgres_changes: [{ event: "*", schema: "public", table }],
      private: false,
    },
    access_token: SUPABASE_PUBLISHABLE_KEY,
  });
}

function scheduleRealtimeSync() {
  if (realtimeSyncDebounce) clearTimeout(realtimeSyncDebounce);
  realtimeSyncDebounce = setTimeout(() => {
    realtimeSyncDebounce = null;
    syncFromServer().then((result) => { if (result.changed) render(); });
  }, 400);
}

function handleRealtimeChange(table, type, record, oldRecord) {
  if (table === "forum_messages") {
    if (type === "INSERT" && record) {
      if (forumMessagesServer &&
          !forumMessagesServer.some((m) => m.id === record.id)) {
        const pendingIndex = forumMessagesServer.findIndex((m) =>
          m.pending && m.student_id === record.student_id &&
          m.message === record.message);
        if (pendingIndex !== -1) {
          forumMessagesServer[pendingIndex] =
            Object.assign({}, record, { pending: false });
        } else {
          forumMessagesServer = forumMessagesServer.concat([record]);
        }
      }
      handleNewForumMessages([record]);
      if (forumOpen) {
        /* uu-forum-ui-v2: only count unread while reading history;
           stuck to the bottom, the new message just appears. */
        const session = studentSession();
        if (!forumStickToBottom &&
            !(session && record.student_id === session.student_id)) {
          forumUnreadWhileScrolled += 1;
        }
        renderForum();
      }
    } else if (type === "UPDATE" && record && forumMessagesServer) {
      forumMessagesServer = forumMessagesServer.map((m) =>
        m.id === record.id ? Object.assign({}, m, record) : m);
      if (forumOpen) renderForum();
    } else if (type === "DELETE" && oldRecord && forumMessagesServer) {
      forumMessagesServer = forumMessagesServer
        .filter((m) => m.id !== oldRecord.id);
      if (forumOpen) renderForum();
    }
    return;
  }
  if (table === "notifications") {
    if (type === "INSERT" && record) {
      if (serverNotifications &&
          !serverNotifications.some((n) => n.id === record.id)) {
        serverNotifications = [record].concat(serverNotifications);
      }
      handleNewNoticeNotifications([record]);
      render();
    }
    return;
  }
  if (table === "polls") {
    if (type === "INSERT" && record) {
      handleNewPolls([record]);
      /* uu-forum-ui-v2: a new forum poll is a chat message — if the
         student is at the bottom it scrolls in like one. */
      if (forumOpen && record.location === "forum" && forumStickToBottom) {
        forumScrollForce = true;
      }
    }
    scheduleRealtimeSync(); // refresh polls + votes + board together
    return;
  }
  if (table === "poll_votes" || table === "board_state") {
    scheduleRealtimeSync();
  }
}

function handleRealtimeMessage(raw) {
  let frame;
  try { frame = JSON.parse(raw); } catch (err) { return; }
  if (!frame || !frame.topic) return;
  const table = frame.topic.replace("realtime:uu-", "");
  if (frame.event === "phx_reply") {
    const status = frame.payload && frame.payload.status;
    if (status === "ok" && REALTIME_TABLES.includes(table)) {
      realtimeJoinedTables.add(table);
      realtimeBackoffMs = 1000;
    } else if (status === "error" && REALTIME_TABLES.includes(table)) {
      /* Table not in the realtime publication yet: polling covers it
         until supabase/schema.sql section 10 is run in the dashboard. */
      realtimeUnavailableTables.add(table);
    }
    return;
  }
  if (frame.event === "postgres_changes" && frame.payload &&
      frame.payload.data) {
    const data = frame.payload.data;
    handleRealtimeChange(data.table || table, data.type,
      data.record, data.old_record);
  }
}

function startRealtime() {
  if (typeof WebSocket === "undefined") return false;
  if (realtimeSocket &&
      (realtimeSocket.readyState === 0 || realtimeSocket.readyState === 1)) {
    return true;
  }
  const url = SUPABASE_URL.replace(/^https:/, "wss:") +
    "/realtime/v1/websocket?apikey=" +
    encodeURIComponent(SUPABASE_PUBLISHABLE_KEY) + "&vsn=1.0.0";
  let socket;
  try { socket = new WebSocket(url); } catch (err) { return false; }
  realtimeSocket = socket;
  socket.onopen = () => {
    realtimeBackoffMs = 1000;
    REALTIME_TABLES.forEach(realtimeJoinTable);
    if (realtimeHeartbeatTimer) clearInterval(realtimeHeartbeatTimer);
    realtimeHeartbeatTimer = setInterval(() => {
      realtimeSend("phoenix", "heartbeat", {});
    }, 25000);
  };
  socket.onmessage = (event) => handleRealtimeMessage(event.data);
  const onDown = () => {
    if (realtimeSocket === socket) realtimeSocket = null;
    realtimeJoinedTables.clear();
    if (realtimeHeartbeatTimer) {
      clearInterval(realtimeHeartbeatTimer);
      realtimeHeartbeatTimer = null;
    }
    if (realtimeReconnectTimer) return;
    realtimeReconnectTimer = setTimeout(() => {
      realtimeReconnectTimer = null;
      startRealtime();
    }, realtimeBackoffMs);
    realtimeBackoffMs = Math.min(realtimeBackoffMs * 2, 30000);
  };
  socket.onclose = onDown;
  socket.onerror = () => {
    try { socket.close(); } catch (err) { /* onclose will retry */ }
  };
  return true;
}


/* ------------------------------------------------------------------ */
/* uu-inapp-update-v1: updates apply INSIDE the app — nobody should   */
/* ever uninstall/reinstall to update.                                */
/*                                                                    */
/* Why reinstalling kept happening: (1) the web update needed a tap   */
/* on a dismissible banner, easy to miss/dismiss, so the stale shell  */
/* stayed; (2) every CI-built APK was signed with a fresh random      */
/* debug key, so Android refused to install it over the old app       */
/* (signature mismatch) and uninstall was the only way. The APK now   */
/* uses one stable signing key (android/app/build.gradle) and can     */
/* download + install its own update; web updates auto-apply below.   */
/* ------------------------------------------------------------------ */
const AUTO_UPDATE_ATTEMPT_KEY = "uu-classbondhu-auto-update-attempt-v1";
let autoUpdateInFlight = false;
let autoUpdateDeferredVersion = null;

/* Never yank the app away mid-typing: a forum draft, a staged
   attachment, an open poll form, or a focused field with text all
   defer the auto-reload (banner shows instead; retry on focus-out,
   foreground and the 5-minute check). */
function userIsTypingOrDirty() {
  try {
    if (typeof forumDraft !== "undefined" && forumDraft &&
        forumDraft.message && forumDraft.message.trim()) return true;
    if (typeof pendingAttachment !== "undefined" && pendingAttachment) {
      return true;
    }
    if (typeof pollCreateOpen !== "undefined" && pollCreateOpen) {
      return true;
    }
    const active = document.activeElement;
    if (active && /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName || "") &&
        String(active.value || "").trim()) return true;
  } catch (err) { /* when in doubt, do not block the update */ }
  return false;
}

function showUpdatingToast() {
  try {
    let toast = document.getElementById("updateToast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "updateToast";
      toast.className = "update-banner";
      toast.setAttribute("role", "status");
      document.body.appendChild(toast);
    }
    toast.innerHTML =
      '<span class="update-banner-icon" aria-hidden="true">🔄</span>' +
      '<span class="update-banner-text"><strong>' +
      esc(t("updatingNow")) + "</strong></span>";
  } catch (err) { /* toast is a nicety; reload proceeds anyway */ }
}

/* Auto-apply a detected update at most once per version per hour:
   clear caches + drop the service worker + reload with a cache-bust.
   Loop guard (uu-crash-fix-v1): the attempt {version, at} is kept in
   localStorage — sessionStorage resets on every WebView launch, so
   a shell that stayed mismatched reloaded forever and looked like
   the app kicking the student out. Within the hour, only the
   manual banner shows. Login is never touched. */
function autoUpdateAttemptedRecently(target) {
  try {
    const raw = localStorage.getItem(AUTO_UPDATE_ATTEMPT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.version === target &&
          Date.now() - Number(parsed.at || 0) < 60 * 60 * 1000) {
        return true;
      }
    }
  } catch (err) { /* fall through to session guard */ }
  try {
    return sessionStorage.getItem(AUTO_UPDATE_ATTEMPT_KEY) === target;
  } catch (err) { return false; }
}

async function maybeAutoApplyUpdate(version) {
  const target = version || pendingUpdateVersion();
  if (!target || autoUpdateInFlight) return false;
  if (autoUpdateAttemptedRecently(target)) {
    updateBannerDismissed = false;
    renderUpdateBanner(); // manual path; never loop
    return false;
  }
  if (userIsTypingOrDirty()) {
    autoUpdateDeferredVersion = target;
    updateBannerDismissed = false;
    renderUpdateBanner();
    return false;
  }
  autoUpdateInFlight = true;
  autoUpdateDeferredVersion = null;
  try {
    localStorage.setItem(AUTO_UPDATE_ATTEMPT_KEY,
      JSON.stringify({ version: target, at: Date.now() }));
  } catch (err) { /* ignore */ }
  try { sessionStorage.setItem(AUTO_UPDATE_ATTEMPT_KEY, target); }
  catch (err) { /* ignore */ }
  showUpdatingToast();
  await new Promise((resolve) => setTimeout(resolve, 700));
  await forceRefreshApp(target);
  autoUpdateInFlight = false; // page normally reloads; attempt key guards repeats
  return true;
}

/* Retry a deferred auto-update once the student stops typing. */
document.addEventListener("focusout", () => {
  if (!autoUpdateDeferredVersion) return;
  setTimeout(() => {
    if (autoUpdateDeferredVersion && !userIsTypingOrDirty()) {
      maybeAutoApplyUpdate(autoUpdateDeferredVersion);
    }
  }, 800);
});

/* Native APK self-update bridge (uu-inapp-update-v1): the Android
   shell downloads the newest APK from the GitHub app-latest release
   inside the app and opens the package installer over the old app. */
function androidUpdateBridge() {
  try {
    if (typeof window !== "undefined" && window.UUAndroidUpdate &&
        typeof window.UUAndroidUpdate.checkForApkUpdate === "function") {
      return window.UUAndroidUpdate;
    }
  } catch (err) { /* fall through */ }
  return null;
}

if (typeof window !== "undefined") {
  /* Called by the Android shell during an in-app APK update:
     "downloading" (+percent) | "installer" | "up-to-date" |
     "unknown-apps" | "failed". */
  window.__uuApkUpdateResult = (status, detail) => {
    if (status === "downloading") {
      const pct = detail ? " " + detail + "%" : "";
      setFlash("info", "⬇️ " + t("apkDownloading") + pct);
    } else if (status === "installer") {
      setFlash("success", t("apkInstallerOpened"));
    } else if (status === "up-to-date") {
      setFlash("success", t("apkUpToDate"));
    } else if (status === "unknown-apps") {
      setFlash("info", t("apkUnknownApps"));
    } else if (status === "failed") {
      setFlash("info", t("apkUpdateFailed"));
    }
    render();
  };
}

/* ⋮ → “অ্যাপ আপডেট চেক করুন / Check for app updates”: web update
   first (auto-applies), then the native APK update in the Android
   app, then the service-worker check in the PWA. */
async function checkForAppUpdates() {
  const remote = await checkRemoteVersion();
  if (remote === "update-ready") return "update-ready";
  const bridge = androidUpdateBridge();
  if (bridge) {
    try {
      bridge.checkForApkUpdate(lang);
      return "apk-checking";
    } catch (err) { /* fall through to the web check */ }
  }
  return checkForUpdates();
}

function renderUpdateBanner() {
  let banner = document.getElementById("updateBanner");
  const show = updatePending() && !updateBannerDismissed;
  if (!show) { if (banner) banner.remove(); return; }
  /* One phone notification per release (opt-in only), even if the
     banner itself was dismissed earlier in this session. */
  maybeNotifyUpdateAvailable();
  const install = document.getElementById("installBanner");
  if (install) install.remove();
  if (!banner) {
    banner = document.createElement("div");
    banner.id = "updateBanner";
    banner.className = "update-banner";
    banner.setAttribute("role", "status");
    document.body.appendChild(banner);
  }
  banner.setAttribute("aria-label", t("updateAvailable"));
  banner.innerHTML =
    '<span class="update-banner-icon" aria-hidden="true">🔄</span>' +
    '<span class="update-banner-text"><strong>' +
    esc(t("updateAvailable")) + "</strong><small>" +
    esc(t("updateAvailableBody")) + "</small></span>" +
    '<span class="update-banner-actions">' +
    '<button type="button" class="btn btn-small update-banner-button" ' +
    'data-action="update-refresh">' + esc(t("updateRefresh")) + "</button>" +
    '<button type="button" class="icon-btn" data-action="update-dismiss" ' +
    'aria-label="' + esc(t("updateDismiss")) + '" title="' +
    esc(t("updateLater")) + '">✕</button></span>';
}

/* uu-force-update-v1: nuclear refresh for a stale installed app —
   delete every Cache Storage cache, drop the service worker, then
   reload so the shell is fetched fresh from the network. Login/session
   live in localStorage and are NOT touched. */
async function forceRefreshApp(version) {
  try {
    if (window.caches && caches.keys) {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
    }
  } catch (err) { /* cache clear is best-effort; reload anyway */ }
  try {
    if ("serviceWorker" in navigator &&
        navigator.serviceWorker.getRegistrations) {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(registrations.map(async (registration) => {
        try { await registration.update(); } catch (err) { /* ignore */ }
        try { await registration.unregister(); } catch (err) { /* ignore */ }
      }));
    }
  } catch (err) { /* ignore */ }
  /* Reload with a cache-busting query so even a stubborn WebView/HTTP
     cache must fetch the new shell (hash/deep link preserved). */
  try {
    const url = new URL(window.location.href);
    url.searchParams.set("uu-update", version || String(Date.now()));
    window.location.replace(url.href);
  } catch (err) {
    window.location.reload();
  }
  return true;
}

function applyWaitingUpdate() {
  /* A version mismatch means this copy is stale regardless of worker
     state: clear everything and reload fresh (uu-force-update-v1). */
  if (remoteVersionMismatch) {
    forceRefreshApp();
    return true;
  }
  const waiting = swRegistration && swRegistration.waiting;
  if (!waiting) return false;
  updateReloadPending = true;
  waiting.postMessage({ type: "SKIP_WAITING" });
  return true;
}

/* uu-force-update-v1: ask the server which release is current.
   version.json is fetched no-store with a timestamp so no cache layer
   (HTTP, service worker, WebView) can answer with a stale copy.
   Offline/errors stay silent — the banner only appears on a definite
   mismatch. Returns "update-ready" | "up-to-date" | null (unknown). */
async function checkRemoteVersion() {
  try {
    if (typeof fetch !== "function") return null;
    const response = await fetch(
      "version.json?t=" + Date.now(), { cache: "no-store" });
    if (!response || !response.ok) return null;
    const data = await response.json();
    if (!data || typeof data.version !== "string" || !data.version) {
      return null;
    }
    const bridge = androidNotificationBridge();
    if (bridge && typeof bridge.setCurrentVersion === "function") {
      try { bridge.setCurrentVersion(APP_VERSION); } catch (err) { /* ignore */ }
    }
    if (data.version !== APP_VERSION) {
      if (!remoteVersionMismatch) updateBannerDismissed = false;
      remoteVersionMismatch = true;
      remoteVersion = data.version;
      renderUpdateBanner();
      maybeNotifyUpdateAvailable(data.version);
      /* uu-inapp-update-v1: apply it ourselves, no banner tap needed
         (deferred only while typing; loop-guarded). */
      maybeAutoApplyUpdate(data.version);
      return "update-ready";
    }
    remoteVersionMismatch = false;
    remoteVersion = null;
    renderUpdateBanner();
    return "up-to-date";
  } catch (err) {
    return null; // offline or file:// preview: never nag
  }
}

async function checkForUpdates() {
  /* Version check first: it works even where service workers don't
     (Android WebView shell, plain browser tab). */
  const remote = await checkRemoteVersion();
  if (remote === "update-ready") return "update-ready";
  if (!swRegistration) return remote === "up-to-date" ? "up-to-date" : "unsupported";
  try { await swRegistration.update(); } catch (err) { return "unsupported"; }
  if (swRegistration.waiting) {
    updateBannerDismissed = false;
    renderUpdateBanner();
    return "update-ready";
  }
  if (swRegistration.installing) return "installing";
  return "up-to-date";
}

/* Self-detect new releases: on load, every 5 minutes, and whenever the
   app comes back to the foreground (uu-force-update-v1). */
checkRemoteVersion();
setInterval(checkRemoteVersion, 5 * 60 * 1000);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) checkRemoteVersion();
});

function watchServiceWorker(registration) {
  swRegistration = registration;
  if (registration.waiting && navigator.serviceWorker.controller) {
    renderUpdateBanner();
    maybeNotifyUpdateAvailable();
    checkRemoteVersion();
    maybeAutoApplyUpdate(pendingUpdateVersion());
  }
  registration.addEventListener("updatefound", () => {
    const installing = registration.installing;
    if (!installing) return;
    installing.addEventListener("statechange", () => {
      if (installing.state === "installed" &&
          navigator.serviceWorker.controller) {
        updateBannerDismissed = false;
        renderUpdateBanner();
        maybeNotifyUpdateAvailable();
        checkRemoteVersion();
        maybeAutoApplyUpdate(pendingUpdateVersion());
      }
    });
  });
}

if ("serviceWorker" in navigator &&
    (window.location.protocol === "https:" ||
     window.location.hostname === "localhost" ||
     window.location.hostname === "127.0.0.1")) {
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (updateReloadPending) {
      updateReloadPending = false;
      window.location.reload();
    }
  });
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js")
      .then(watchServiceWorker)
      .catch(() => { /* offline shell is a bonus */ });
  });
}
let forumOpen = false;
let forumMessagesServer = null; // null = not loaded yet
let forumLoadError = false;
let forumNotice = null; // { kind, text } shown inside the forum sheet
let forumPollTimer = null;
let forumDraft = { name: "", message: "" };
let forumSuppressDraftCapture = false; // set on send/failure so renderForum
// does not resurrect the just-sent text from the old textarea into the draft
/* uu-chat-clear-v2: remember the last sent message so a stale copy left
   in the textarea/draft by any re-render path can be recognised and
   cleared — unless the student has genuinely typed since sending. */
let lastSentForumMessage = "";
let lastSentForumAt = 0;
let forumTypedSinceSend = false; // input event in the box after a send
let forumSendSeq = 0; // guards overlapping sends from clearing each other
let forumScrollForce = false;
/* uu-forum-notify-v1: WhatsApp-style attachments + scroll state.
   pendingAttachment = { kind:"image"|"file", file, name, size,
   previewUrl } chosen but not sent yet; the caption lives in the
   message box. forumAttachOpen shows the 📎 sheet. */
let forumAttachOpen = false;
let pendingAttachment = null;
let forumAttachmentSending = false;
let forumPhotoLightboxUrl = null;
let forumUnreadWhileScrolled = 0; // new msgs arrived while reading up
/* uu-forum-ui-v2: stick-to-bottom is explicit state, updated by the
   student's own scrolling — never guessed from a half-laid-out
   re-render. While true, every re-render (send, realtime echo, poll
   refresh, attachment, keyboard resize) re-pins instantly to the
   newest message; while false, the reading position is anchored to
   the message on screen and new arrivals only bump the ↓ pill. */
let forumStickToBottom = true;
let forumPinSupported = null; // forum_messages.pinned column (null=unknown)
let pollPinSupported = null; // polls.pinned column (null=unknown)
let authOpen = false;
let authMode = "login"; // login | setup | profile
let authNotice = null;
let pendingStudentRow = null;
let studentsList = null; // CR panel list (null = not loaded)
let studentsLoading = false;
let studentsBulkCount = 0;
let pollsServer = null; // null = not loaded yet
let pollVotesServer = [];
let studentsDirectory = {}; // student_id -> {name, photo_url}
let pollCreateOpen = false;
let pollCreateState = { location: "home", options: ["", ""] };
let pollNotice = null;
/* uu-cleanup-v1: CR test-data cleanup state. Notes default OFF;
   routine/classes, sections and students are never offered. */
const CLEANUP_DEFAULTS = {
  forum: true, polls: true, notifications: true,
  notices: true, alerts: true, deadlines: true, notes: false,
};
let cleanupSelection = Object.assign({}, CLEANUP_DEFAULTS);
let cleanupCounts = null; // { forum, polls, notifications } live counts
let cleanupCountsLoading = false;
let cleanupConfirmOpen = false;
let cleanupBusy = false;
let cleanupResults = null; // [{ key, ok }] per-item outcome

function uid() {
  if (window.crypto && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return "id-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
}

function localISODate(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
}

function daysFromNow(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return localISODate(d);
}

/* Demo seed: clearly labelled, bilingual, removed permanently on clear. */
function seedDemoData() {
  const sectionId = uid();
  const mkClass = (day, start, end, code, titleEn, titleBn, teacherEn, teacherBn, room) => ({
    id: uid(), sectionId, day, start, end, code, titleEn, titleBn, teacherEn, teacherBn, room, demo: true,
  });
  const classes = [
    mkClass(0, "09:00", "10:30", "CSE 313", "Operating Systems", "অপারেটিং সিস্টেম", "Dr. Farhana Rahman", "ড. ফারহানা রহমান", "604"),
    mkClass(0, "10:45", "12:15", "CSE 315", "Database Systems", "ডেটাবেস সিস্টেম", "Mr. Tanvir Hasan", "জনাব তানভীর হাসান", "604"),
    mkClass(1, "09:00", "10:30", "CSE 317", "Computer Networks", "কম্পিউটার নেটওয়ার্ক", "Dr. Arif Chowdhury", "ড. আরিফ চৌধুরী", "507"),
    mkClass(1, "12:30", "14:00", "CSE 319", "Software Engineering", "সফটওয়্যার ইঞ্জিনিয়ারিং", "Ms. Nusrat Jahan", "মিস নুসরাত জাহান", "507"),
    mkClass(2, "10:45", "12:15", "CSE 313", "Operating Systems", "অপারেটিং সিস্টেম", "Dr. Farhana Rahman", "ড. ফারহানা রহমান", "Lab 3"),
    mkClass(2, "12:30", "14:00", "CSE 321", "Artificial Intelligence", "কৃত্রিম বুদ্ধিমত্তা", "Dr. Kamrul Islam", "ড. কামরুল ইসলাম", "608"),
    mkClass(3, "09:00", "10:30", "CSE 315", "Database Systems", "ডেটাবেস সিস্টেম", "Mr. Tanvir Hasan", "জনাব তানভীর হাসান", "Lab 2"),
    mkClass(3, "10:45", "12:15", "CSE 317", "Computer Networks", "কম্পিউটার নেটওয়ার্ক", "Dr. Arif Chowdhury", "ড. আরিফ চৌধুরী", "507"),
    mkClass(4, "09:00", "10:30", "CSE 319", "Software Engineering", "সফটওয়্যার ইঞ্জিনিয়ারিং", "Ms. Nusrat Jahan", "মিস নুসরাত জাহান", "604"),
    mkClass(4, "10:45", "12:15", "CSE 321", "Artificial Intelligence", "কৃত্রিম বুদ্ধিমত্তা", "Dr. Kamrul Islam", "ড. কামরুল ইসলাম", "608"),
  ];
  return {
    version: 1,
    demo: true,
    demoCleared: false,
    selectedSectionId: sectionId,
    sections: [{ id: sectionId, department: "CSE", semester: "5", section: "A", demo: true }],
    classes,
    alerts: [
      {
        id: uid(), sectionId, type: "room", date: daysFromNow(0), demo: true,
        titleEn: "Room change: CSE 313", titleBn: "রুম পরিবর্তন: CSE 313",
        bodyEn: "Tomorrow's Operating Systems class will be held in room 608 instead of 604.",
        bodyBn: "আগামীকালের অপারেটিং সিস্টেম ক্লাস ৬০৪-এর বদলে ৬০৮ নম্বর রুমে হবে।",
        createdAt: Date.now(),
      },
      {
        id: uid(), sectionId, type: "info", date: daysFromNow(-1), demo: true,
        titleEn: "Assignment submission reminder", titleBn: "অ্যাসাইনমেন্ট জমা দেওয়ার স্মরণিকা",
        bodyEn: "Please submit the Database Systems assignment before the deadline.",
        bodyBn: "ডেডলাইনের আগেই ডেটাবেস সিস্টেমের অ্যাসাইনমেন্ট জমা দিন।",
        createdAt: Date.now() - 86400000,
      },
    ],
    deadlines: [
      { id: uid(), sectionId, type: "assignment", course: "CSE 315", due: daysFromNow(2), done: false, demo: true,
        titleEn: "Database design assignment", titleBn: "ডেটাবেস নকশার অ্যাসাইনমেন্ট" },
      { id: uid(), sectionId, type: "assignment", course: "CSE 317", due: daysFromNow(5), done: false, demo: true,
        titleEn: "Subnetting assignment", titleBn: "সাবনেটিংয়ের অ্যাসাইনমেন্ট" },
      { id: uid(), sectionId, type: "assignment", course: "CSE 321", due: daysFromNow(6), done: false, demo: true,
        titleEn: "Search algorithms assignment", titleBn: "সার্চ অ্যালগরিদমের অ্যাসাইনমেন্ট" },
      { id: uid(), sectionId, type: "lab", course: "CSE 316", due: daysFromNow(3), done: false, demo: true,
        titleEn: "Database lab report", titleBn: "ডেটাবেস ল্যাব রিপোর্ট" },
      { id: uid(), sectionId, type: "lab", course: "CSE 318", due: daysFromNow(8), done: false, demo: true,
        titleEn: "Socket programming lab report", titleBn: "সকেট প্রোগ্রামিংয়ের ল্যাব রিপোর্ট" },
      { id: uid(), sectionId, type: "quiz", course: "CSE 317", due: daysFromNow(4), done: false, demo: true,
        titleEn: "Quiz on routing protocols", titleBn: "রাউটিং প্রোটোকলের উপর কুইজ" },
      { id: uid(), sectionId, type: "presentation", course: "CSE 319", due: daysFromNow(7), done: false, demo: true,
        titleEn: "Project proposal presentation", titleBn: "প্রকল্প প্রস্তাবনার প্রেজেন্টেশন" },
      { id: uid(), sectionId, type: "presentation", course: "CSE 321", due: daysFromNow(10), done: false, demo: true,
        titleEn: "Neural networks in everyday apps", titleBn: "দৈনন্দিন অ্যাপে নিউরাল নেটওয়ার্ক" },
      { id: uid(), sectionId, type: "exam", course: "CSE 313", due: daysFromNow(12), done: false, demo: true,
        titleEn: "Midterm examination", titleBn: "মধ্যবর্তী পরীক্ষা" },
    ],
    resources: [
      { id: uid(), sectionId, type: "note", course: "CSE 313", link: "", demo: true,
        titleEn: "Process scheduling hand note", titleBn: "প্রসেস শিডিউলিংয়ের হাতে লেখা নোট" },
      { id: uid(), sectionId, type: "question", course: "CSE 313", link: "", demo: true,
        titleEn: "Previous midterm questions", titleBn: "বিগত মধ্যবর্তী পরীক্ষার প্রশ্ন" },
      { id: uid(), sectionId, type: "slides", course: "CSE 317", link: "", demo: true,
        titleEn: "Network layer lecture slides", titleBn: "নেটওয়ার্ক স্তরের লেকচার স্লাইড" },
      { id: uid(), sectionId, type: "note", course: "CSE 315", link: "", demo: true,
        titleEn: "Normalization explained with examples", titleBn: "উদাহরণসহ নরমালাইজেশন ব্যাখ্যা" },
    ],
    notices: [
      { id: uid(), sectionId, date: daysFromNow(1), demo: true, createdAt: Date.now(),
        titleEn: "Special: bring lab report draft tomorrow",
        titleBn: "বিশেষ: আগামীকাল ল্যাব রিপোর্টের খসড়া আনুন",
        bodyEn: "Tomorrow the teacher will check the draft of the database lab report in class.",
        bodyBn: "আগামীকাল টিচার ক্লাসে ডেটাবেস ল্যাব রিপোর্টের খসড়া দেখবেন।" },
    ],
    forumMessages: [
      { id: uid(), sectionId, authorName: "Demo Student", authorId: "DEMO-001", demo: true,
        body: "Assalamu alaikum everyone. Does anyone have today's class note?",
        bodyBn: "আসসালামু আলাইকুম সবাইকে। আজকের ক্লাস নোট কারো কাছে আছে কি?",
        parentId: null, pinned: false, createdAt: Date.now() - 3600000 },
    ],
    students: [],
    notifications: [],
    teachers: [
      { id: uid(), sectionId, day: 0, start: "12:30", end: "13:30", room: "712", demo: true,
        nameEn: "Dr. Farhana Rahman", nameBn: "ড. ফারহানা রহমান",
        noteEn: "Operating Systems", noteBn: "অপারেটিং সিস্টেম" },
      { id: uid(), sectionId, day: 1, start: "14:15", end: "15:15", room: "714", demo: true,
        nameEn: "Dr. Arif Chowdhury", nameBn: "ড. আরিফ চৌধুরী",
        noteEn: "Computer Networks", noteBn: "কম্পিউটার নেটওয়ার্ক" },
      { id: uid(), sectionId, day: 3, start: "12:30", end: "13:30", room: "710", demo: true,
        nameEn: "Mr. Tanvir Hasan", nameBn: "জনাব তানভীর হাসান",
        noteEn: "Database Systems", noteBn: "ডেটাবেস সিস্টেম" },
    ],
  };
}

function loadData() {
  try {
    const raw = localStorage.getItem(DATA_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.sections)) return normalizeData(parsed);
    }
  } catch (err) { /* fall through to seed */ }
  const seeded = seedDemoData();
  localStorage.setItem(DATA_KEY, JSON.stringify(seeded));
  return seeded;
}

let data = loadData();

function normalizeData(parsed) {
  ["sections", "classes", "alerts", "deadlines", "resources", "teachers",
   "notices", "forumMessages", "students", "notifications"].forEach((key) => {
    if (!Array.isArray(parsed[key])) parsed[key] = [];
  });
  return parsed;
}

function saveData() {
  try {
    localStorage.setItem(DATA_KEY, JSON.stringify(data));
    return true;
  } catch (err) {
    return false;
  }
}

/* ------------------------------------------------------------------ */
/* Supabase: shared board, CR auth, notifications, note pictures      */
/*                                                                     */
/* Students read board_state + notifications anonymously (RLS public   */
/* SELECT). Only the authenticated CR account can UPDATE the board,    */
/* INSERT notifications and upload note pictures (RLS authenticated    */
/* policies; public sign-ups disabled in the dashboard). The local     */
/* cache above is only for instant first paint / offline viewing and   */
/* is always superseded by the server state when reachable.            */
/* ------------------------------------------------------------------ */

function crSession() {
  try {
    const raw = localStorage.getItem(CR_SESSION_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed && parsed.access_token ? parsed : null;
  } catch (err) { return null; }
}

function storeCrSession(session) {
  if (!session) { localStorage.removeItem(CR_SESSION_KEY); return; }
  localStorage.setItem(CR_SESSION_KEY, JSON.stringify(session));
}

function isUnlocked() {
  const session = crSession();
  if (!session) return false;
  // A refresh token keeps the CR signed in across access-token expiry.
  return !!session.refresh_token || (session.expires_at || 0) * 1000 > Date.now();
}

function sbHeaders(authenticated) {
  const headers = {
    apikey: SUPABASE_PUBLISHABLE_KEY,
    "Content-Type": "application/json",
  };
  const session = authenticated ? crSession() : null;
  headers.Authorization = "Bearer " +
    (session ? session.access_token : SUPABASE_PUBLISHABLE_KEY);
  return headers;
}

async function sbFetch(path, options) {
  const opts = options || {};
  const response = await fetch(SUPABASE_URL + path, {
    method: opts.method || "GET",
    headers: Object.assign(sbHeaders(opts.authenticated), opts.headers || {}),
    body: opts.body,
  });
  return response;
}

/* Board state as stored on the server: never upload dormant student
   accounts (they hold password hashes) or local-only notifications. */
function boardStateForServer() {
  const copy = JSON.parse(JSON.stringify(data));
  delete copy.students;
  delete copy.forumMessages;
  delete copy.notifications;
  return copy;
}

function adoptServerBoard(state, updatedAt) {
  const localSelection = data.selectedSectionId;
  const dormant = { students: data.students || [], forumMessages: data.forumMessages || [] };
  data = normalizeData(state);
  data.students = dormant.students;
  data.forumMessages = dormant.forumMessages;
  if (localSelection && data.sections.some((sec) => sec.id === localSelection)) {
    data.selectedSectionId = localSelection; // section choice is per-device
  }
  lastBoardUpdatedAt = updatedAt || null;
  saveData(); // refresh the offline cache
}

async function fetchBoard() {
  const response = await sbFetch(
    "/rest/v1/board_state?id=eq.1&select=state,updated_at");
  if (!response.ok) throw new Error("board fetch " + response.status);
  const rows = await response.json();
  return rows && rows[0] ? rows[0] : null;
}

async function fetchNotifications() {
  const response = await sbFetch(
    "/rest/v1/notifications?select=id,kind,message_en,message_bn,created_at" +
    "&order=created_at.desc&limit=100");
  if (!response.ok) throw new Error("notifications fetch " + response.status);
  return response.json();
}

/* Pull the shared board + notifications. Returns true when reachable.
   An empty board_state ({}) means the CR has not saved yet: keep showing
   the local demo/cache and let the first CR save seed the server. */
async function syncFromServer() {
  try {
    const [board, notifications] = await Promise.all([
      fetchBoard(), fetchNotifications(),
    ]);
    let pollsChanged = false;
    try { pollsChanged = await fetchPolls(); } catch (err) { /* polls optional */ }
    const wasOffline = syncState === "offline";
    const previousNewest = serverNotifications && serverNotifications[0]
      ? serverNotifications[0].id : null;
    syncState = "online";
    serverNotifications = notifications;
    /* uu-forum-notify-v1: alert on genuinely new CR notices (the
       first fetch only primes; realtime inserts alert separately). */
    handleNewNoticeNotifications(notifications);
    let changed = wasOffline || pollsChanged ||
      (notifications[0] ? notifications[0].id : null) !== previousNewest;
    if (board && board.state && Object.keys(board.state).length > 0) {
      serverSeeded = true;
      const boardChanged = board.updated_at !== lastBoardUpdatedAt;
      // Never clobber the CR's own in-progress panel work with a poll.
      const crWorking = (isUnlocked() && view === "panel") || !!pendingSync;
      if (boardChanged && !crWorking) {
        adoptServerBoard(board.state, board.updated_at);
        changed = true;
      } else if (boardChanged) {
        lastBoardUpdatedAt = board.updated_at;
      }
    }
    if (pendingSync && isUnlocked()) {
      await flushPendingSync();
      changed = true;
    }
    return { online: true, changed };
  } catch (err) {
    const wasOnline = syncState !== "offline";
    syncState = "offline";
    return { online: false, changed: wasOnline };
  }
}

function crEmailFor(userId) {
  const id = String(userId || "").trim().toLowerCase();
  return id.includes("@") ? id : id + "@" + SUPABASE_CR_EMAIL_DOMAIN;
}

async function crLogin(userId, password) {
  const response = await sbFetch("/auth/v1/token?grant_type=password", {
    method: "POST",
    body: JSON.stringify({ email: crEmailFor(userId), password }),
  });
  if (!response.ok) return false; // wrong ID/password
  const session = await response.json();
  storeCrSession({
    access_token: session.access_token,
    refresh_token: session.refresh_token,
    expires_at: session.expires_at ||
      Math.floor(Date.now() / 1000) + (session.expires_in || 3600),
    email: session.user && session.user.email,
  });
  return true;
}

async function refreshCrSession() {
  const session = crSession();
  if (!session || !session.refresh_token) return false;
  try {
    const response = await sbFetch("/auth/v1/token?grant_type=refresh_token", {
      method: "POST",
      body: JSON.stringify({ refresh_token: session.refresh_token }),
    });
    if (!response.ok) { storeCrSession(null); return false; }
    const next = await response.json();
    storeCrSession({
      access_token: next.access_token,
      refresh_token: next.refresh_token || session.refresh_token,
      expires_at: next.expires_at ||
        Math.floor(Date.now() / 1000) + (next.expires_in || 3600),
      email: (next.user && next.user.email) || session.email,
    });
    return true;
  } catch (err) { return false; }
}

async function ensureFreshCrToken() {
  const session = crSession();
  if (!session) return false;
  if ((session.expires_at || 0) * 1000 > Date.now() + 60000) return true;
  return refreshCrSession();
}

async function crLogout() {
  const session = crSession();
  storeCrSession(null);
  if (session) {
    try {
      await fetch(SUPABASE_URL + "/auth/v1/logout", {
        method: "POST",
        headers: {
          apikey: SUPABASE_PUBLISHABLE_KEY,
          Authorization: "Bearer " + session.access_token,
        },
      });
    } catch (err) { /* local logout already done */ }
  }
}

/* Push the current board to Supabase and post the change notification.
   Returns true only when the shared board really was updated. */
/* Push only the board, no notification (uu-cleanup-v1: cleaning test
   data must not create a fresh notification of its own). */
async function pushBoardOnly() {
  if (!(await ensureFreshCrToken())) throw new Error("session-expired");
  const updatedAt = new Date().toISOString();
  const boardResponse = await sbFetch("/rest/v1/board_state?id=eq.1", {
    method: "PATCH",
    authenticated: true,
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify({ state: boardStateForServer(), updated_at: updatedAt }),
  });
  if (!boardResponse.ok) throw new Error("board save " + boardResponse.status);
  serverSeeded = true;
  lastBoardUpdatedAt = updatedAt;
  return true;
}

async function pushBoardAndNotify(kind, action, detail) {
  await pushBoardOnly();

  const messages = notificationMessages(kind, action, detail);
  const notifyResponse = await sbFetch("/rest/v1/notifications", {
    method: "POST",
    authenticated: true,
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({
      kind, message_en: messages.en, message_bn: messages.bn,
    }),
  });
  if (!notifyResponse.ok) throw new Error("notify " + notifyResponse.status);
  const inserted = await notifyResponse.json();
  if (Array.isArray(inserted) && inserted[0]) {
    serverNotifications = [inserted[0]].concat(serverNotifications || []);
  }
  return true;
}

async function flushPendingSync() {
  if (!pendingSync) return true;
  const pending = pendingSync;
  try {
    await pushBoardAndNotify(pending.kind, pending.action, pending.detail);
    pendingSync = null;
    setFlash("success", t("savedShared"));
    render();
    return true;
  } catch (err) {
    return false; // banner keeps offering retry; never claim it saved
  }
}

/* The one path every CR change goes through: cache locally, then share.
   Offline or failed saves stay pending with a retry banner instead of
   pretending students can see them. */
async function commitChange(kind, action, detail) {
  saveData();
  if (syncState !== "online") {
    pendingSync = { kind, action, detail };
    setFlash("error", t("saveFailed"));
    return false;
  }
  try {
    await pushBoardAndNotify(kind, action, detail);
    pendingSync = null;
    return true;
  } catch (err) {
    if (err && err.message === "session-expired") {
      storeCrSession(null);
      setFlash("error", t("sessionExpired"));
    } else {
      pendingSync = { kind, action, detail };
      setFlash("error", t("saveFailed"));
    }
    return false;
  }
}

/* Upload a compressed note picture to shared Storage; returns its
   public URL. Throws on failure so the caller saves nothing. */
async function uploadNotePicture(dataUrl) {
  if (!(await ensureFreshCrToken())) throw new Error("session-expired");
  const blob = await (await fetch(dataUrl)).blob();
  const path = new Date().toISOString().slice(0, 10) + "/" + uid() + ".jpg";
  const session = crSession();
  const response = await fetch(
    SUPABASE_URL + "/storage/v1/object/" + SUPABASE_NOTES_BUCKET + "/" + path, {
      method: "POST",
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        Authorization: "Bearer " + session.access_token,
        "Content-Type": "image/jpeg",
        "x-upsert": "true",
      },
      body: blob,
    });
  if (!response.ok) throw new Error("upload " + response.status);
  return SUPABASE_URL + "/storage/v1/object/public/" +
    SUPABASE_NOTES_BUCKET + "/" + path;
}

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */

function t(key) { return STRINGS[lang][key]; }

function esc(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/* Pick a bilingual field: titleEn/titleBn for demo, plain title for user entries. */
function pick(item, base) {
  const localized = item[base + (lang === "bn" ? "Bn" : "En")];
  if (localized) return localized;
  return item[base] || item[base + "En"] || item[base + "Bn"] || "";
}

function num(value) {
  const s = String(value);
  return lang === "bn" ? s.replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]) : s;
}

function fmtTime(hhmm) {
  const parts = String(hhmm || "").split(":");
  if (parts.length !== 2) return num(hhmm || "");
  const d = new Date();
  d.setHours(Number(parts[0]), Number(parts[1]), 0, 0);
  return d.toLocaleTimeString(lang === "bn" ? "bn-BD" : "en-US",
    { hour: "numeric", minute: "2-digit" });
}

function fmtDate(iso) {
  const d = new Date(iso + "T00:00:00");
  if (isNaN(d.getTime())) return num(iso || "");
  return d.toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB",
    { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}

function fmtDuration(totalMinutes) {
  const mins = Math.max(0, Math.round(totalMinutes));
  if (mins < 60) return num(mins) + " " + t("minutes");
  const days = Math.floor(mins / 1440);
  const h = Math.floor((mins % 1440) / 60);
  const m = mins % 60;
  const parts = [];
  if (days) parts.push(num(days) + " " + t("daysWord"));
  if (h) parts.push(num(h) + " " + t("hours"));
  if (m && !days) parts.push(num(m) + " " + t("minutes"));
  return parts.join(" ");
}

function currentSection() {
  return data.sections.find((s) => s.id === data.selectedSectionId) || data.sections[0] || null;
}

function sectionLabel(sec) {
  if (!sec) return "—";
  return sec.department + " · " + t("semester") + " " + num(sec.semester) +
    " · " + t("sectionWord") + " " + num(sec.section);
}

function itemsFor(collection) {
  const sec = currentSection();
  if (!sec) return [];
  return data[collection].filter((item) => item.sectionId === sec.id);
}

function minutesOf(hhmm) {
  const parts = String(hhmm || "0:0").split(":");
  return Number(parts[0]) * 60 + Number(parts[1]);
}

function daysUntil(iso) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const due = new Date(iso + "T00:00:00");
  return Math.round((due - today) / 86400000);
}


/* ------------------------------------------------------------------ */
/* Rooms, special notices, student accounts                            */
/* ------------------------------------------------------------------ */

/* Rooms are not fixed: the CR sets a base room in the routine and can
   override it for today only from the board. */
function effectiveRoom(cls, date) {
  const today = localISODate(date || new Date());
  if (cls.roomOverride && cls.roomOverride.date === today && cls.roomOverride.room) {
    return cls.roomOverride.room;
  }
  return cls.room || "";
}

function sortedNotices() {
  return itemsFor("notices").slice().sort((a, b) =>
    a.date.localeCompare(b.date) || (b.createdAt || 0) - (a.createdAt || 0));
}

function readNoticeIds() {
  try {
    const raw = localStorage.getItem(READ_NOTICES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) { return []; }
}

function unreadNotices() {
  const read = readNoticeIds();
  const today = localISODate(new Date());
  return sortedNotices().filter((n) => n.date >= today && !read.includes(n.id));
}

function markNoticesRead(ids) {
  const merged = Array.from(new Set(readNoticeIds().concat(ids)));
  try { localStorage.setItem(READ_NOTICES_KEY, JSON.stringify(merged)); } catch (err) { /* ignore */ }
}

function tomorrowNotice() {
  const tomorrow = daysFromNow(1);
  const upcoming = sortedNotices().filter((n) => n.date >= localISODate(new Date()));
  return upcoming.find((n) => n.date === tomorrow) || upcoming[0] || null;
}

function noticeItemHtml(notice, unread) {
  return '<li class="list-item"><div class="grow">' +
    '<div class="title">' + esc(pick(notice, "title")) +
    (unread ? ' <span class="badge badge-room">' + esc(t("unread")) + "</span>" : "") + "</div>" +
    (pick(notice, "body") ? '<div class="item-body">' + esc(pick(notice, "body")) + "</div>" : "") +
    '<div class="meta">' + esc(t("specialFor")) + ": " + esc(fmtDate(notice.date)) +
    "</div></div></li>";
}

/* ------------------------------------------------------------------ */
/* Change notifications: every CR change inserts a Supabase            */
/* notification row that all students see (unread badge + list).       */
/* In-app only — not phone push.                                       */
/* ------------------------------------------------------------------ */

const NOTIFY_KINDS = {
  classes: ["routine class", "রুটিনের ক্লাস"],
  alerts: ["CR alert", "সিআর অ্যালার্ট"],
  deadlines: ["deadline notice", "ডেডলাইনের নোটিশ"],
  resources: ["note", "নোট"],
  notices: ["special notice", "বিশেষ নোটিশ"],
  teachers: ["teacher entry", "টিচারের তথ্য"],
  routine: ["class routine", "ক্লাস রুটিন"],
  room: ["classroom", "ক্লাসের রুম"],
  section: ["section", "সেকশন"],
  demo: ["sample content", "নমুনা তথ্য"],
  poll: ["poll", "পোল"],
};

function notificationMessages(kind, action, detail) {
  const labels = NOTIFY_KINDS[kind] || [kind, kind];
  const verbs = {
    added: ["added", "যোগ করা হয়েছে"],
    updated: ["updated", "আপডেট করা হয়েছে"],
    deleted: ["deleted", "মুছে ফেলা হয়েছে"],
    changed: ["changed", "পরিবর্তন করা হয়েছে"],
  };
  const verb = verbs[action] || verbs.changed;
  const suffix = detail ? ": " + detail : "";
  return {
    en: "CR " + verb[0] + " a " + labels[0] + suffix,
    bn: "সিআর " + labels[1] + " " + verb[1] + suffix,
  };
}

/* Unified notification list: server rows when fetched, otherwise the
   local fallback entries kept in the cached board (offline view). */
function sortedNotifications() {
  if (serverNotifications) {
    return serverNotifications.slice()
      .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
  }
  return (data.notifications || []).map((n) => ({
    id: n.id, kind: n.kind,
    message_en: n.textEn, message_bn: n.textBn,
    created_at: new Date(n.createdAt).toISOString(),
  })).sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
}

function lastSeenNotificationAt() {
  const raw = Number(localStorage.getItem(LAST_SEEN_NOTIFICATION_KEY));
  return Number.isFinite(raw) && raw > 0 ? raw : 0;
}

function unreadNotifications() {
  const lastSeen = lastSeenNotificationAt();
  return sortedNotifications()
    .filter((n) => new Date(n.created_at).getTime() > lastSeen);
}

function markAllNotificationsRead() {
  const items = sortedNotifications();
  const newest = items.length ? new Date(items[0].created_at).getTime() : Date.now();
  try {
    localStorage.setItem(LAST_SEEN_NOTIFICATION_KEY, String(Math.max(newest, Date.now())));
  } catch (err) { /* ignore */ }
}

function viewNotifications() {
  const items = sortedNotifications();
  const unread = unreadNotifications();
  const unreadIds = unread.map((n) => n.id);
  return '<div class="card sec-notifications"><div class="toolbar"><h2 style="margin:0">🔔 ' +
    esc(t("notificationsTitle")) + "</h2>" +
    (unread.length
      ? '<span class="badge badge-room">' + esc(num(unread.length)) + " " + esc(t("unread")) +
        '</span><span class="spacer"></span>' +
        '<button type="button" class="btn btn-secondary btn-small" data-action="mark-notifications-read">' +
        esc(t("markAllRead")) + "</button>"
      : "") +
    "</div>" +
    (items.length
      ? '<ul class="list">' + items.map((n) =>
          '<li class="list-item"><div class="grow"><div class="title">' +
          esc(lang === "bn" ? n.message_bn : n.message_en) +
          (unreadIds.includes(n.id)
            ? ' <span class="badge badge-room">' + esc(t("unread")) + "</span>" : "") +
          '</div><div class="meta">' + esc(fmtDateTime(new Date(n.created_at).getTime())) +
          "</div></div></li>").join("") + "</ul>"
      : '<div class="empty">' + esc(t("noNotifications")) + "</div>") +
    '<p class="meta">' + esc(t("notificationsNote")) + "</p></div>";
}

function viewNotices() {
  if (!currentSection()) return '<div class="card empty">' + esc(t("noSection")) + "</div>";
  const notices = sortedNotices();
  const unread = unreadNotices();
  const unreadIds = unread.map((n) => n.id);
  return '<div class="card sec-special"><div class="toolbar"><h2 style="margin:0">' +
    esc(t("tomorrowSpecial")) + "</h2>" +
    (unread.length
      ? '<span class="badge badge-room">' + esc(num(unread.length)) + " " + esc(t("unread")) +
        '</span><span class="spacer"></span>' +
        '<button type="button" class="btn btn-secondary btn-small" data-action="mark-notices-read">' +
        esc(t("markAllRead")) + "</button>"
      : "") +
    "</div>" +
    (notices.length
      ? '<ul class="list">' + notices.map((n) => noticeItemHtml(n, unreadIds.includes(n.id))).join("") + "</ul>"
      : '<div class="empty">' + esc(t("noSpecial")) + "</div>") +
    '<p class="meta">' + esc(t("notificationsNote")) + "</p></div>";
}

function currentStudent() {
  const id = sessionStorage.getItem(STUDENT_SESSION_KEY);
  if (!id) return null;
  return data.students.find((st) => st.universityId === id) || null;
}

function normalizeUniversityId(value) {
  return String(value || "").trim().toUpperCase();
}

function validUniversityId(value) {
  return /^[A-Z0-9][A-Z0-9-]{2,31}$/.test(normalizeUniversityId(value));
}

async function hashWithSalt(salt, password) {
  return hashPassword(salt, password);
}

function fmtDateTime(ts) {
  const d = new Date(ts);
  return d.toLocaleString(lang === "bn" ? "bn-BD" : "en-GB",
    { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
}

function forumMessagesForSection() {
  return itemsFor("forumMessages").slice().sort((a, b) =>
    (b.pinned - a.pinned) || (a.createdAt - b.createdAt));
}

function viewForum() {
  const sec = currentSection();
  if (!sec) return '<div class="card empty">' + esc(t("noSection")) + "</div>";
  const student = currentStudent();
  let html = '<div class="card"><h2>' + esc(t("forumTitle")) + " · " + esc(sectionLabel(sec)) +
    "</h2><p>" + esc(t("forumIntro")) + "</p>";

  if (!student) {
    html += '<div class="notice notice-security">' + esc(t("neverMyUu")) + "</div>" +
      '<div class="grid grid-2"><div><h3>' + esc(t("studentLogin")) + "</h3>" +
      '<form id="studentLoginForm">' +
      fieldHtml("slId", t("universityId"), textInput("slId", "universityId", "", 'required maxlength="32" autocomplete="username"')) +
      fieldHtml("slPassword", t("appPassword"),
        '<input id="slPassword" name="password" type="password" required autocomplete="current-password">') +
      '<button type="submit" class="btn">' + esc(t("studentLoginButton")) + "</button></form></div>" +
      "<div><h3>" + esc(t("studentRegister")) + "</h3>" +
      '<form id="studentRegisterForm">' +
      fieldHtml("srName", t("yourName"), textInput("srName", "name", "", 'required maxlength="80" autocomplete="name"')) +
      fieldHtml("srId", t("universityId"), textInput("srId", "universityId", "", 'required maxlength="32" autocomplete="username"')) +
      fieldHtml("srPassword", t("appPassword"),
        '<input id="srPassword" name="password" type="password" required minlength="6" autocomplete="new-password">') +
      fieldHtml("srConfirm", t("confirmPassword"),
        '<input id="srConfirm" name="confirm" type="password" required minlength="6" autocomplete="new-password">') +
      '<button type="submit" class="btn">' + esc(t("createAccount")) + "</button></form></div></div></div>";
    return html;
  }

  const messages = forumMessagesForSection();
  const byId = {};
  messages.forEach((m) => { byId[m.id] = m; });
  const replyTarget = replyToId ? byId[replyToId] : null;
  html += '<div class="toolbar"><span class="meta">' + esc(t("loggedInAs")) + ": <strong>" +
    esc(student.name) + "</strong> (" + esc(num(student.universityId)) + ")</span>" +
    '<span class="spacer"></span>' +
    '<button type="button" class="btn btn-secondary btn-small" data-action="student-logout">' +
    esc(t("logout")) + "</button></div>";
  if (isUnlocked()) html += '<p class="meta">' + esc(t("forumModeration")) + "</p>";

  html += messages.length
    ? '<ul class="list forum-list">' + messages.map((m) => {
        const parent = m.parentId ? byId[m.parentId] : null;
        const body = lang === "bn" && m.bodyBn ? m.bodyBn : m.body;
        const canDelete = isUnlocked() || m.authorId === student.universityId;
        return '<li class="list-item forum-message' + (m.parentId ? " is-reply" : "") +
          '"><div class="grow">' +
          '<div class="meta"><strong>' + esc(m.authorName) + "</strong> · " +
          esc(num(m.authorId)) + " · " + esc(fmtDateTime(m.createdAt)) +
          (m.pinned ? ' <span class="badge badge-type">📌 ' + esc(t("pinned")) + "</span>" : "") +
          "</div>" +
          (parent
            ? '<div class="quote">' + esc(parent.authorName) + ": " +
              esc((lang === "bn" && parent.bodyBn ? parent.bodyBn : parent.body).slice(0, 120)) + "</div>"
            : "") +
          "<div>" + esc(body) + "</div>" +
          '<div class="row-actions forum-actions">' +
          '<button type="button" class="btn btn-secondary btn-small" data-action="forum-reply" data-id="' +
          esc(m.id) + '">' + esc(t("reply")) + "</button>" +
          (isUnlocked()
            ? '<button type="button" class="btn btn-secondary btn-small" data-action="forum-pin" data-id="' +
              esc(m.id) + '">' + esc(m.pinned ? t("unpin") : t("pin")) + "</button>"
            : "") +
          (canDelete
            ? '<button type="button" class="btn btn-danger btn-small" data-action="forum-delete" data-id="' +
              esc(m.id) + '">' + esc(t("delete")) + "</button>"
            : "") +
          "</div></div></li>";
      }).join("") + "</ul>"
    : '<div class="empty">' + esc(t("noMessages")) + "</div>";

  html += (replyTarget
      ? '<div class="notice notice-security">' + esc(t("replyingTo")) + " " +
        esc(replyTarget.authorName) + ': “' +
        esc((lang === "bn" && replyTarget.bodyBn ? replyTarget.bodyBn : replyTarget.body).slice(0, 120)) +
        '” <button type="button" class="btn btn-secondary btn-small" data-action="forum-cancel-reply">' +
        esc(t("cancelReply")) + "</button></div>"
      : "") +
    '<form id="forumPostForm"><div class="field"><label for="forumBody">' +
    esc(t("writeMessage")) + '</label><textarea id="forumBody" name="body" required maxlength="1000"></textarea></div>' +
    '<button type="submit" class="btn">' + esc(t("postMessage")) + "</button></form></div>";
  return html;
}

/* ------------------------------------------------------------------ */
/* Routine PDF import (dependency-free, best effort)                   */
/*                                                                     */
/* Reads text-showing operators from PDF content streams, inflating    */
/* FlateDecode streams with DecompressionStream when available.        */
/* Scanned/image PDFs yield no text; the CR then uses the editable     */
/* review table manually. No external library or CDN is used.          */
/* ------------------------------------------------------------------ */

function decodePdfString(raw) {
  let out = "";
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (ch === "\\" && i + 1 < raw.length) {
      const next = raw[++i];
      if (next === "n") out += "\n";
      else if (next === "r") out += "\r";
      else if (next === "t") out += "\t";
      else if (next >= "0" && next <= "7") {
        let oct = next;
        while (oct.length < 3 && raw[i + 1] >= "0" && raw[i + 1] <= "7") oct += raw[++i];
        out += String.fromCharCode(parseInt(oct, 8));
      } else out += next;
    } else out += ch;
  }
  return out;
}

function decodePdfHex(hex) {
  const clean = hex.replace(/\s+/g, "");
  const bytes = [];
  for (let i = 0; i + 1 < clean.length; i += 2) bytes.push(parseInt(clean.substr(i, 2), 16));
  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    let out = "";
    for (let i = 2; i + 1 < bytes.length; i += 2) out += String.fromCharCode((bytes[i] << 8) | bytes[i + 1]);
    return out;
  }
  return bytes.map((b) => String.fromCharCode(b)).join("");
}

function extractTextFromContentStream(content) {
  const pieces = [];
  const tokenRe = /\((?:\\.|[^\\()])*\)\s*Tj|\[(?:[^\]]|\](?!\s*TJ))*\]\s*TJ|<([0-9A-Fa-f\s]+)>\s*Tj|T\*|[-0-9.]+\s+[-0-9.]+\s+T[dD]/g;
  let match;
  while ((match = tokenRe.exec(content)) !== null) {
    const token = match[0];
    if (token.endsWith("Tj") && token.startsWith("(")) {
      pieces.push(decodePdfString(token.slice(1, token.lastIndexOf(")"))));
      pieces.push("\n");
    } else if (token.endsWith("TJ")) {
      const inner = token.slice(1, token.lastIndexOf("]"));
      const parts = [];
      const partRe = /\((?:\\.|[^\\()])*\)|<([0-9A-Fa-f\s]+)>|(-?\d+(?:\.\d+)?)/g;
      let part;
      while ((part = partRe.exec(inner)) !== null) {
        if (part[0].startsWith("(")) parts.push(decodePdfString(part[0].slice(1, -1)));
        else if (part[1]) parts.push(decodePdfHex(part[1]));
        else if (part[2] && Number(part[2]) < -120) parts.push(" ");
      }
      pieces.push(parts.join(""));
      pieces.push("\n");
    } else if (match[1]) {
      pieces.push(decodePdfHex(match[1]));
      pieces.push("\n");
    } else {
      pieces.push("\n");
    }
  }
  return pieces.join("");
}

async function inflatePdfStream(bytes) {
  if (typeof DecompressionStream === "undefined") return null;
  for (const format of ["deflate", "deflate-raw"]) {
    try {
      const stream = new Blob([bytes]).stream()
        .pipeThrough(new DecompressionStream(format));
      const buffer = await new Response(stream).arrayBuffer();
      return new Uint8Array(buffer);
    } catch (err) { /* try next format */ }
  }
  return null;
}

function bytesToLatin1(bytes) {
  let out = "";
  const chunk = 8192;
  for (let i = 0; i < bytes.length; i += chunk) {
    out += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return out;
}

async function extractPdfText(arrayBuffer) {
  const bytes = new Uint8Array(arrayBuffer);
  const raw = bytesToLatin1(bytes);
  const texts = [];
  const streamRe = /stream\r?\n/g;
  let match;
  while ((match = streamRe.exec(raw)) !== null) {
    const start = match.index + match[0].length;
    const end = raw.indexOf("endstream", start);
    if (end === -1) break;
    let slice = bytes.subarray(start, end);
    // Trim trailing newline before endstream.
    while (slice.length && (slice[slice.length - 1] === 10 || slice[slice.length - 1] === 13)) {
      slice = slice.subarray(0, slice.length - 1);
    }
    const inflated = await inflatePdfStream(slice);
    const content = bytesToLatin1(inflated || slice);
    if (content.includes("Tj") || content.includes("TJ")) {
      texts.push(extractTextFromContentStream(content));
    }
    streamRe.lastIndex = end + 9;
  }
  return texts.join("\n");
}

const DAY_ALIASES = [
  [0, ["sunday", "sun", "রবিবার"]],
  [1, ["monday", "mon", "সোমবার"]],
  [2, ["tuesday", "tue", "tues", "মঙ্গলবার"]],
  [3, ["wednesday", "wed", "বুধবার"]],
  [4, ["thursday", "thu", "thur", "thurs", "বৃহস্পতিবার"]],
  [5, ["friday", "fri", "শুক্রবার"]],
  [6, ["saturday", "sat", "শনিবার"]],
];

function findDayInText(text) {
  const lower = " " + String(text).toLowerCase() + " ";
  for (const [day, aliases] of DAY_ALIASES) {
    for (const alias of aliases) {
      if (lower.includes(" " + alias + " ") || lower.includes(" " + alias + ":") ||
          lower.includes(" " + alias + ",") || lower.includes(alias)) {
        if (alias.length > 3 || new RegExp("\\b" + alias + "\\b").test(lower)) return day;
      }
    }
  }
  return null;
}

function normalizePdfTime(value) {
  const m = String(value).trim().match(/^(\d{1,2})[:.](\d{2})\s*(am|pm)?$/i);
  if (!m) return "";
  let hour = Number(m[1]);
  const minute = m[2];
  const suffix = (m[3] || "").toLowerCase();
  if (suffix === "pm" && hour < 12) hour += 12;
  if (suffix === "am" && hour === 12) hour = 0;
  if (!suffix && hour >= 1 && hour <= 6) hour += 12; // class routines: 1:00 means 13:00
  return String(hour).padStart(2, "0") + ":" + minute;
}

/* Best-effort routine parser: one row per course code, inheriting the
   most recently seen day and time range. The CR reviews every row. */
function parseRoutineText(text) {
  const rows = [];
  let currentDay = null;
  let currentStart = "";
  let currentEnd = "";
  const timeRangeRe = /(\d{1,2}[:.]\d{2}\s*(?:am|pm)?)\s*(?:-|–|—|to)\s*(\d{1,2}[:.]\d{2}\s*(?:am|pm)?)/i;
  const codeRe = /\b([A-Za-z]{2,4})\s*-?\s*(\d{3,4}[A-Za-z]?)\b/g;

  String(text || "").split(/\r?\n/).forEach((rawLine) => {
    const line = rawLine.replace(/\s+/g, " ").trim();
    if (!line) return;
    const day = findDayInText(line);
    if (day !== null) currentDay = day;
    const timeMatch = line.match(timeRangeRe);
    if (timeMatch) {
      currentStart = normalizePdfTime(timeMatch[1]);
      currentEnd = normalizePdfTime(timeMatch[2]);
    }
    let codeMatch;
    codeRe.lastIndex = 0;
    let foundInLine = false;
    while ((codeMatch = codeRe.exec(line)) !== null) {
      // Skip room-like or year-like matches without a plausible course prefix.
      const prefix = codeMatch[1].toUpperCase();
      if (["ROOM", "TIME", "DATE", "YEAR"].includes(prefix)) continue;
      foundInLine = true;
      const code = prefix + " " + codeMatch[2].toUpperCase();
      let rest = line.slice(codeMatch.index + codeMatch[0].length);
      let room = "";
      const roomMatch = rest.match(/\b(?:room|rm|lab)\s*[:#-]?\s*([A-Za-z0-9-]{1,12})/i) ||
        line.match(/\b(?:room|rm)\s*[:#-]?\s*([A-Za-z0-9-]{1,12})/i);
      if (roomMatch) {
        room = (/lab/i.test(roomMatch[0]) && !/^\d/.test(roomMatch[1]) ? "Lab " : "") + roomMatch[1];
        rest = rest.replace(roomMatch[0], " ");
      }
      rest = rest.replace(timeRangeRe, " ").replace(/\s+/g, " ").trim();
      let teacher = "";
      const teacherMatch = rest.match(/\b((?:Dr|Mr|Ms|Mrs|Prof)\.?\s+[A-Za-z][A-Za-z .'-]{2,60})$/);
      if (teacherMatch) {
        teacher = teacherMatch[1].trim();
        rest = rest.slice(0, teacherMatch.index).trim();
      }
      rows.push({
        day: currentDay != null ? currentDay : 0,
        start: currentStart || "09:00",
        end: currentEnd || "10:30",
        code,
        title: rest.replace(/^[-–—:|,]+/, "").trim(),
        teacher,
        room,
      });
    }
    void foundInLine;
  });
  // De-duplicate identical rows (headers/footers repeat course codes).
  const seen = new Set();
  return rows.filter((row) => {
    const key = [row.day, row.start, row.end, row.code, row.room].join("|");
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/* Resize/compress a note picture before localStorage; size-guarded. */
function processNoteImage(file) {
  return new Promise((resolve, reject) => {
    if (!file || !/^image\//.test(file.type || "")) { reject(new Error("invalid")); return; }
    if (file.size > 12 * 1024 * 1024) { reject(new Error("too-large")); return; }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      let maxDim = 1400;
      let quality = 0.78;
      for (let attempt = 0; attempt < 6; attempt++) {
        const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg", quality);
        if (dataUrl.length <= MAX_NOTE_IMAGE_CHARS) { resolve(dataUrl); return; }
        maxDim = Math.round(maxDim * 0.75);
        quality = Math.max(0.45, quality - 0.12);
      }
      reject(new Error("too-large"));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("invalid")); };
    img.src = url;
  });
}

function noteImageFits(dataUrl) {
  return typeof dataUrl === "string" && dataUrl.length <= MAX_NOTE_IMAGE_CHARS;
}

/* ------------------------------------------------------------------ */
/* Board views                                                         */
/* ------------------------------------------------------------------ */

function classItemHtml(cls, showDay, quickRoom) {
  const dayText = showDay ? DAY_NAMES[lang][cls.day] + " · " : "";
  const room = effectiveRoom(cls);
  const roomText = room ? " · " + esc(t("room")) + " " + esc(num(room))
    : " · " + esc(t("roomTba"));
  const quick = quickRoom && isUnlocked()
    ? '<form class="quick-room" data-class-id="' + esc(cls.id) + '">' +
      '<label class="sr-only" for="qr-' + esc(cls.id) + '">' + esc(t("quickRoom")) + "</label>" +
      '<input id="qr-' + esc(cls.id) + '" name="room" value="' + esc(room) +
      '" maxlength="24" placeholder="' + esc(t("room")) + '">' +
      '<button type="submit" class="btn btn-secondary btn-small">' + esc(t("quickRoom")) +
      "</button></form>"
    : "";
  return '<li class="list-item">' +
    '<div class="time-chip">' + esc(fmtTime(cls.start)) + "<br>" + esc(fmtTime(cls.end)) + "</div>" +
    '<div class="grow"><div class="title">' + esc(num(cls.code)) + " — " + esc(pick(cls, "title")) + "</div>" +
    '<div class="meta">' + esc(dayText) + esc(pick(cls, "teacher")) + roomText + "</div>" +
    quick + "</div></li>";
}

function nextClassInfo(now) {
  const classes = itemsFor("classes");
  let running = null;
  let upcoming = null;
  for (let offset = 0; offset < 8; offset++) {
    const day = (now.getDay() + offset) % 7;
    classes.filter((c) => c.day === day).forEach((cls) => {
      const start = new Date(now); start.setDate(now.getDate() + offset);
      start.setHours(Math.floor(minutesOf(cls.start) / 60), minutesOf(cls.start) % 60, 0, 0);
      const end = new Date(now); end.setDate(now.getDate() + offset);
      end.setHours(Math.floor(minutesOf(cls.end) / 60), minutesOf(cls.end) % 60, 0, 0);
      if (offset === 0 && start <= now && now < end) running = { cls, start, end };
      if (start > now && (!upcoming || start < upcoming.start)) upcoming = { cls, start, end };
    });
  }
  return { running, upcoming };
}

/* Live countdown (uu-countdown-seconds-v1): more than 24 hours left
   shows whole days ("৩ দিন বাকি" / "3 days left"); under 24 hours it
   switches to HH:MM:SS ticking down every second. Deadlines are dates,
   so the target is the end of the due day (23:59:59 local). Overdue
   mirrors the same rule counting up. One shared 1s interval updates
   only the [data-countdown-target] chips — no full re-render. */
function deadlineTargetMs(iso) {
  const d = new Date(iso + "T23:59:59");
  return isNaN(d.getTime()) ? NaN : d.getTime();
}

function formatCountdown(targetMs, nowMs) {
  const pad = (n) => String(n).padStart(2, "0");
  const hms = (totalSec) => num(
    pad(Math.floor(totalSec / 3600)) + ":" +
    pad(Math.floor((totalSec % 3600) / 60)) + ":" +
    pad(totalSec % 60));
  const diff = targetMs - (nowMs === undefined ? Date.now() : nowMs);
  if (diff >= 86400000) {
    const days = Math.floor(diff / 86400000);
    return {
      state: "days",
      text: num(days) + " " + (days === 1 ? t("dayLeft") : t("daysLeft")),
    };
  }
  if (diff > 0) {
    return {
      state: "ticking",
      text: hms(Math.floor(diff / 1000)) + " " + t("timeLeft"),
    };
  }
  const elapsed = -diff;
  if (elapsed >= 86400000) {
    const days = Math.floor(elapsed / 86400000);
    return {
      state: "overdue",
      text: num(days) + " " + (days === 1 ? t("dayWord") : t("daysWord")) +
        " " + t("overdue"),
    };
  }
  return {
    state: "overdue",
    text: hms(Math.floor(elapsed / 1000)) + " " + t("overdue"),
  };
}

function countdownBadgeClass(state) {
  return "badge countdown-chip " + (state === "overdue" ? "badge-cancel"
    : state === "ticking" ? "badge-room" : "badge-type");
}

function updateCountdowns(nowMs) {
  if (typeof document === "undefined" || !document.querySelectorAll) return;
  document.querySelectorAll("[data-countdown-target]").forEach((el) => {
    const target = Number(el.getAttribute("data-countdown-target"));
    if (!target) return;
    const formatted = formatCountdown(target, nowMs);
    if (el.textContent !== formatted.text) el.textContent = formatted.text;
    const cls = countdownBadgeClass(formatted.state);
    if (el.className !== cls) el.className = cls;
  });
}

function deadlineStatus(dl) {
  if (dl.done) return '<span class="badge badge-done">' + esc(t("done")) + "</span>";
  const target = deadlineTargetMs(dl.due);
  if (!target) return "";
  const formatted = formatCountdown(target);
  return '<span class="' + countdownBadgeClass(formatted.state) +
    '" data-countdown-target="' + target + '">' +
    esc(formatted.text) + "</span>";
}

/* Notice-style deadline card: title/topic, subject, date and countdown.
   No add/edit/delete/done controls — only the CR manages deadlines,
   from the unlocked CR panel. */
function deadlineItemHtml(dl) {
  const titleClass = dl.done ? "title done-text" : "title";
  const isPresentation = dl.type === "presentation";
  const titleText = isPresentation
    ? t("topic") + ": " + pick(dl, "title") : pick(dl, "title");
  const dateLabel = isPresentation ? t("presentationDate") : t("due");
  return '<li class="list-item"><div class="grow">' +
    '<div class="' + titleClass + '">' + esc(titleText) + "</div>" +
    '<div class="meta"><span class="badge badge-type">' + esc(t("deadlineTypes")[dl.type] || dl.type) +
    "</span> " + esc(num(dl.course)) + " · " + esc(dateLabel) + ": " + esc(fmtDate(dl.due)) +
    " " + deadlineStatus(dl) + "</div></div></li>";
}

function sortedDeadlines() {
  return itemsFor("deadlines").slice().sort((a, b) =>
    (a.done - b.done) || a.due.localeCompare(b.due));
}

function deadlinesOfType(type) {
  return sortedDeadlines().filter((d) => d.type === type);
}

function deadlineGroupTitle(type) {
  const titles = {
    assignment: t("assignments"), lab: t("labReports"),
    presentation: t("presentations"),
    quiz: t("deadlineTypes").quiz, exam: t("deadlineTypes").exam,
  };
  return titles[type] || t("deadlineTypes")[type] || type;
}

/* One deadline type (assignment / lab report / presentation / ...) shown
   as notices with countdowns. Adding is CR-only, in the CR panel; there
   is deliberately no "+ Add ..." button or form here for students. */
function deadlineGroupHtml(type, context, asCard) {
  const items = deadlinesOfType(type);
  const inner = '<div class="toolbar deadline-group-head"><' + (asCard ? "h2" : "h3") +
    ' style="margin:0">' + esc(deadlineGroupTitle(type)) + "</" + (asCard ? "h2" : "h3") + "></div>" +
    (items.length
      ? '<ul class="list">' + items.map((d) => deadlineItemHtml(d)).join("") + "</ul>"
      : '<div class="empty">' + esc(t("noDeadlineTypes")[type]) + "</div>");
  return asCard
    ? '<div class="card sec-dl-' + esc(type) + '">' + inner + "</div>"
    : '<div class="deadline-group sec-dl-' + esc(type) + '">' + inner + "</div>";
}

function heroHtml(now) {
  const info = nextClassInfo(now);
  if (info.running) {
    const cls = info.running.cls;
    return '<div class="card hero-card sec-hero"><div class="meta">' + esc(t("nowRunning")) +
      " · " + esc(t("endsIn")) + " " + esc(fmtDuration((info.running.end - now) / 60000)) + "</div>" +
      '<div class="big">' + esc(num(cls.code)) + " — " + esc(pick(cls, "title")) + "</div>" +
      '<div class="meta">' + esc(fmtTime(cls.start)) + " – " + esc(fmtTime(cls.end)) +
      (effectiveRoom(cls) ? " · " + esc(t("room")) + " " + esc(num(effectiveRoom(cls))) : " · " + esc(t("roomTba"))) +
      " · " + esc(pick(cls, "teacher")) + "</div></div>";
  }
  if (info.upcoming) {
    const cls = info.upcoming.cls;
    const dayLabel = info.upcoming.start.toDateString() === now.toDateString()
      ? "" : DAY_NAMES[lang][cls.day] + " · ";
    return '<div class="card hero-card sec-hero"><div class="meta">' + esc(t("nextClass")) +
      " · " + esc(t("startsIn")) + " " + esc(fmtDuration((info.upcoming.start - now) / 60000)) + "</div>" +
      '<div class="big">' + esc(num(cls.code)) + " — " + esc(pick(cls, "title")) + "</div>" +
      '<div class="meta">' + esc(dayLabel) + esc(fmtTime(cls.start)) + " – " + esc(fmtTime(cls.end)) +
      (effectiveRoom(cls) ? " · " + esc(t("room")) + " " + esc(num(effectiveRoom(cls))) : " · " + esc(t("roomTba"))) +
      " · " + esc(pick(cls, "teacher")) + "</div></div>";
  }
  return '<div class="card empty">' + esc(t("noUpcoming")) + "</div>";
}

function todayClassesCardHtml(now) {
  const todays = itemsFor("classes")
    .filter((c) => c.day === now.getDay())
    .sort((a, b) => minutesOf(a.start) - minutesOf(b.start));
  const todayHtml = todays.length
    ? '<ul class="list">' + todays.map((c) => classItemHtml(c, false, true)).join("") + "</ul>"
    : '<div class="empty">' + esc(t("noClassToday")) + "</div>";
  return '<div class="card sec-today"><h2>' + esc(t("todayTitle")) + " · " +
    esc(now.toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB",
      { weekday: "long", day: "numeric", month: "long" })) + "</h2>" + todayHtml + "</div>";
}

function specialCardHtml() {
  const special = tomorrowNotice();
  if (!special) return "";
  return '<div class="card special-card sec-special"><h2>🔔 ' + esc(t("tomorrowSpecial")) + "</h2>" +
    '<ul class="list">' +
    noticeItemHtml(special, unreadNotices().some((n) => n.id === special.id)) +
    "</ul></div>";
}

/* Front page = notice board: special notices, CR alerts, today's class
   routine and assignment / lab-report / presentation deadline notices
   with countdowns — everything notice-style, view-only for students.
   Notes deliberately do not appear here. */
function viewHome() {
  if (!currentSection()) return '<div class="card empty">' + esc(t("noSection")) + "</div>";
  const now = new Date();
  const other = sortedDeadlines().filter((d) => d.type === "quiz" || d.type === "exam");
  const otherHtml = other.length
    ? '<div class="deadline-group"><h3>' + esc(t("otherDeadlines")) + "</h3>" +
      '<ul class="list">' + other.map((d) => deadlineItemHtml(d)).join("") + "</ul></div>"
    : "";
  const alerts = sortedAlerts().slice(0, 3);
  const alertsHtml = '<div class="card sec-alerts"><h2>' + esc(t("tabs").alerts) + "</h2>" +
    (alerts.length
      ? '<ul class="list">' + alerts.map(alertItemHtml).join("") + "</ul>"
      : '<div class="empty">' + esc(t("noAlerts")) + "</div>") + "</div>";
  return '<div class="card sec-board"><h2 style="margin:0">📌 ' + esc(t("noticeBoard")) + "</h2>" +
    '<p class="meta">' + esc(t("viewOnlyNote")) + "</p></div>" +
    heroHtml(now) + specialCardHtml() + homePollsHtml() + alertsHtml + todayClassesCardHtml(now) +
    '<div class="card sec-deadlines"><h2>' + esc(t("tabs").deadlines) + "</h2>" +
    '<p class="meta">' + esc(t("deadlineNoticeNote")) + "</p>" +
    deadlineGroupHtml("assignment", "home", false) +
    deadlineGroupHtml("lab", "home", false) +
    deadlineGroupHtml("presentation", "home", false) +
    otherHtml + "</div>";
}

function viewToday() {
  if (!currentSection()) return '<div class="card empty">' + esc(t("noSection")) + "</div>";
  const now = new Date();
  const upcoming = sortedDeadlines().filter((d) => !d.done).slice(0, 3);
  const deadlinesHtml = upcoming.length
    ? '<ul class="list">' + upcoming.map((d) => deadlineItemHtml(d)).join("") + "</ul>"
    : '<div class="empty">' + esc(t("noDeadlines")) + "</div>";
  return heroHtml(now) + specialCardHtml() +
    '<div class="grid grid-2">' + todayClassesCardHtml(now) +
    '<div class="card sec-deadlines"><h2>' + esc(t("upcomingDeadlines")) + "</h2>" + deadlinesHtml + "</div>" +
    "</div>";
}

function alertItemHtml(alert) {
  return '<li class="list-item"><div class="grow">' +
    '<div class="title"><span class="badge badge-' + esc(alert.type) + '">' +
    esc(t("alertTypes")[alert.type] || alert.type) + "</span> " + esc(pick(alert, "title")) + "</div>" +
    (pick(alert, "body") ? '<div class="item-body">' + esc(pick(alert, "body")) + "</div>" : "") +
    '<div class="meta">' + esc(fmtDate(alert.date)) + "</div></div></li>";
}

function sortedAlerts() {
  return itemsFor("alerts").slice().sort((a, b) =>
    b.date.localeCompare(a.date) || (b.createdAt || 0) - (a.createdAt || 0));
}

function viewAlerts() {
  const alerts = sortedAlerts();
  if (!currentSection()) return '<div class="card empty">' + esc(t("noSection")) + "</div>";
  return '<div class="card sec-alerts"><h2>' + esc(t("tabs").alerts) + "</h2>" +
    (alerts.length
      ? '<ul class="list">' + alerts.map(alertItemHtml).join("") + "</ul>"
      : '<div class="empty">' + esc(t("noAlerts")) + "</div>") + "</div>";
}

function typeOptions(types, selected) {
  return Object.keys(types).map((key) =>
    '<option value="' + esc(key) + '"' + (key === selected ? " selected" : "") + ">" +
    esc(types[key]) + "</option>").join("");
}

function viewDeadlines() {
  if (!currentSection()) return '<div class="card empty">' + esc(t("noSection")) + "</div>";
  return '<div class="card"><p class="meta" style="margin:0">' +
    esc(t("deadlineNoticeNote")) + "</p></div>" +
    ["assignment", "lab", "presentation", "quiz", "exam"]
      .map((type) => deadlineGroupHtml(type, "deadlines", true)).join("");
}

function notesListHtml() {
  const query = searchQuery.trim().toLowerCase();
  const resources = itemsFor("resources").filter((r) => {
    if (!query) return true;
    const haystack = [r.course, r.title, r.titleEn, r.titleBn].join(" ").toLowerCase();
    return haystack.includes(query);
  });
  if (!resources.length) return '<div class="empty">' + esc(t("noNotes")) + "</div>";
  return '<ul class="list">' + resources.map((r) =>
    '<li class="list-item"><div class="grow">' +
    '<div class="title">' + esc(pick(r, "title")) + "</div>" +
    '<div class="meta"><span class="badge badge-type">' +
    esc(t("resourceTypes")[r.type] || r.type) + "</span> " + esc(num(r.course)) +
    (r.date ? " · " + esc(t("classDate")) + ": " + esc(fmtDate(r.date)) : "") + "</div>" +
    (r.image
      ? '<button type="button" class="note-thumb" data-action="view-note-image" data-id="' +
        esc(r.id) + '" aria-label="' + esc(t("viewPicture")) + '">' +
        '<img src="' + esc(r.image) + '" alt="' + esc(pick(r, "title")) + '"></button>'
      : "") +
    "</div>" +
    '<div class="row-actions">' +
    (r.image
      ? '<button type="button" class="btn btn-secondary btn-small" data-action="view-note-image" data-id="' +
        esc(r.id) + '">' + esc(t("viewPicture")) + "</button>" +
        '<a class="btn btn-secondary btn-small" href="' + esc(r.image) +
        '" download="class-note.jpg">' + esc(t("downloadPicture")) + "</a>"
      : "") +
    (r.link
      ? '<a class="btn btn-secondary btn-small" href="' + esc(r.link) +
        '" target="_blank" rel="noopener noreferrer">' + esc(t("openLink")) + "</a>"
      : "") +
    "</div></li>").join("") + "</ul>";
}

function viewNotes() {
  if (!currentSection()) return '<div class="card empty">' + esc(t("noSection")) + "</div>";
  return '<div class="card sec-notes"><h2>' + esc(t("tabs").notes) + "</h2>" +
    '<div class="search-box"><label for="notesSearch">' + esc(t("searchLabel")) + "</label>" +
    '<input id="notesSearch" type="search" value="' + esc(searchQuery) +
    '" placeholder="' + esc(t("searchPlaceholder")) + '"></div>' +
    '<div id="notesResults">' + notesListHtml() + "</div></div>" + lightboxHtml();
}

function lightboxHtml() {
  if (!lightboxResourceId) return "";
  const r = data.resources.find((item) => item.id === lightboxResourceId);
  if (!r || !r.image) return "";
  return '<div class="lightbox" role="dialog" aria-modal="true" aria-label="' +
    esc(pick(r, "title")) + '"><div class="lightbox-inner">' +
    '<div class="toolbar"><strong>' + esc(pick(r, "title")) + "</strong>" +
    '<span class="spacer"></span>' +
    '<a class="btn btn-secondary btn-small" href="' + esc(r.image) +
    '" download="class-note.jpg">' + esc(t("downloadPicture")) + "</a>" +
    '<button type="button" class="btn btn-secondary btn-small" data-action="close-lightbox">' +
    esc(t("close")) + "</button></div>" +
    '<img src="' + esc(r.image) + '" alt="' + esc(pick(r, "title")) + '"></div></div>';
}

function viewTeachers() {
  if (!currentSection()) return '<div class="card empty">' + esc(t("noSection")) + "</div>";
  const teachers = itemsFor("teachers").slice()
    .sort((a, b) => (a.day - b.day) || (minutesOf(a.start) - minutesOf(b.start)));
  return '<div class="card"><h2>' + esc(t("consultation")) + "</h2>" +
    (teachers.length
      ? '<ul class="list">' + teachers.map((teacher) =>
          '<li class="list-item"><div class="grow">' +
          '<div class="title">' + esc(pick(teacher, "name")) + "</div>" +
          '<div class="meta">' + esc(DAY_NAMES[lang][teacher.day]) + " · " +
          esc(fmtTime(teacher.start)) + " – " + esc(fmtTime(teacher.end)) +
          (teacher.room ? " · " + esc(t("room")) + " " + esc(num(teacher.room)) : "") +
          (pick(teacher, "note") ? " · " + esc(pick(teacher, "note")) : "") +
          "</div></div></li>").join("") + "</ul>"
      : '<div class="empty">' + esc(t("noTeachers")) + "</div>") + "</div>";
}

/* ------------------------------------------------------------------ */
/* CR login: Supabase Auth (see the Supabase layer above). Two CR      */
/* accounts exist (cr@uu.app and cr2@uu.app), created in the Supabase  */
/* dashboard and given only to the two CRs; public sign-ups disabled.  */
/* The helpers below only serve the dormant forum code.                */
/* ------------------------------------------------------------------ */

function randomSaltHex() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

async function hashPassword(salt, password) {
  const encoded = new TextEncoder().encode(salt + ":" + password);
  const digest = await crypto.subtle.digest("SHA-256", encoded);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

function cryptoAvailable() {
  return !!(window.crypto && crypto.subtle && typeof crypto.subtle.digest === "function");
}

/* ------------------------------------------------------------------ */
/* CR entry panel                                                      */
/* ------------------------------------------------------------------ */

function fieldHtml(id, label, inputHtml, full) {
  return '<div class="field' + (full ? " full" : "") + '"><label for="' + esc(id) + '">' +
    esc(label) + "</label>" + inputHtml + "</div>";
}

function textInput(id, name, value, attrs) {
  return '<input id="' + esc(id) + '" name="' + esc(name) + '" value="' + esc(value || "") +
    '" ' + (attrs || "") + ">";
}

function dayOptions(selected) {
  return DAY_NAMES[lang].map((name, i) =>
    '<option value="' + i + '"' + (i === selected ? " selected" : "") + ">" +
    esc(name) + "</option>").join("");
}

function formButtons(collection) {
  const isEditing = !!editing[collection];
  return '<div class="row-actions"><button type="submit" class="btn">' +
    esc(isEditing ? t("save") : t("add")) + "</button>" +
    (isEditing
      ? '<button type="button" class="btn btn-secondary" data-action="cancel-edit" data-collection="' +
        esc(collection) + '">' + esc(t("cancel")) + "</button>"
      : "") + "</div>";
}

function panelListHtml(collection, summaryFn) {
  const items = itemsFor(collection);
  if (!items.length) return '<div class="empty">' + esc(t("emptyList")) + "</div>";
  return '<ul class="list">' + items.map((item) => {
    const summary = summaryFn(item);
    return '<li class="list-item"><div class="grow">' +
      '<div class="title">' + esc(summary.title) + "</div>" +
      '<div class="meta">' + esc(summary.meta) + "</div></div>" +
      '<div class="row-actions">' +
      '<button type="button" class="btn btn-secondary btn-small" data-action="edit" data-collection="' +
      esc(collection) + '" data-id="' + esc(item.id) + '">' + esc(t("edit")) + "</button>" +
      '<button type="button" class="btn btn-danger btn-small" data-action="delete" data-collection="' +
      esc(collection) + '" data-id="' + esc(item.id) + '">' + esc(t("delete")) + "</button>" +
      "</div></li>";
  }).join("") + "</ul>";
}

function editingItem(collection) {
  if (!editing[collection]) return null;
  return data[collection].find((item) => item.id === editing[collection]) || null;
}

function classFormHtml() {
  const item = editingItem("classes") || {};
  return '<form id="classForm"><div class="form-grid">' +
    fieldHtml("cfCode", t("courseCode"), textInput("cfCode", "code", item.code, 'required maxlength="24" placeholder="CSE 317"')) +
    fieldHtml("cfTitle", t("title"), textInput("cfTitle", "title", pick(item, "title"), 'required maxlength="160"')) +
    fieldHtml("cfTeacher", t("teacher"), textInput("cfTeacher", "teacher", pick(item, "teacher"), 'maxlength="120"')) +
    fieldHtml("cfRoom", t("room"), textInput("cfRoom", "room", item.room, 'maxlength="24"')) +
    fieldHtml("cfDay", t("day"), '<select id="cfDay" name="day">' + dayOptions(item.day != null ? item.day : 0) + "</select>") +
    fieldHtml("cfStart", t("startTime"), textInput("cfStart", "start", item.start || "09:00", 'type="time" required')) +
    fieldHtml("cfEnd", t("endTime"), textInput("cfEnd", "end", item.end || "10:30", 'type="time" required')) +
    "</div>" + formButtons("classes") + "</form>";
}

function alertFormHtml() {
  const item = editingItem("alerts") || {};
  return '<form id="alertForm"><div class="form-grid">' +
    fieldHtml("afType", t("type"),
      '<select id="afType" name="type">' + typeOptions(t("alertTypes"), item.type || "info") + "</select>") +
    fieldHtml("afDate", t("date"),
      textInput("afDate", "date", item.date || localISODate(new Date()), 'type="date" required')) +
    fieldHtml("afTitle", t("title"), textInput("afTitle", "title", pick(item, "title"), 'required maxlength="160"'), true) +
    fieldHtml("afBody", t("message"),
      '<textarea id="afBody" name="body" maxlength="600">' + esc(pick(item, "body")) + "</textarea>", true) +
    "</div>" + formButtons("alerts") + "</form>";
}

function deadlineFormHtml() {
  const item = editingItem("deadlines") || {};
  return '<form id="deadlineForm"><div class="form-grid">' +
    fieldHtml("dfTitle", t("titleOrTopic"), textInput("dfTitle", "title", pick(item, "title"), 'required maxlength="160"'), true) +
    fieldHtml("dfCourse", t("courseCode"), textInput("dfCourse", "course", item.course, 'required maxlength="24" placeholder="CSE 317"')) +
    fieldHtml("dfType", t("type"),
      '<select id="dfType" name="type">' + typeOptions(t("deadlineTypes"), item.type || lastDeadlineType) + "</select>") +
    fieldHtml("dfDue", t("dueDate"),
      textInput("dfDue", "due", item.due || daysFromNow(3), 'type="date" required')) +
    '<div class="field"><label class="checkbox-row"><input type="checkbox" name="done" value="1"' +
    (item.done ? " checked" : "") + "> " + esc(t("done")) + "</label></div>" +
    "</div>" + formButtons("deadlines") + "</form>";
}

function resourceFormHtml() {
  const item = editingItem("resources") || {};
  return '<form id="resourceForm"><div class="form-grid">' +
    fieldHtml("rfTitle", t("title"), textInput("rfTitle", "title", pick(item, "title"), 'required maxlength="160"'), true) +
    fieldHtml("rfCourse", t("courseCode"), textInput("rfCourse", "course", item.course, 'required maxlength="24" placeholder="CSE 317"')) +
    fieldHtml("rfType", t("type"),
      '<select id="rfType" name="type">' + typeOptions(t("resourceTypes"), item.type || "note") + "</select>") +
    fieldHtml("rfDate", t("classDate"),
      textInput("rfDate", "date", item.date || localISODate(new Date()), 'type="date"')) +
    fieldHtml("rfLink", t("link"), textInput("rfLink", "link", item.link, 'type="url" maxlength="500" placeholder="https://…"'), true) +
    '<div class="field full"><label for="rfImage">' + esc(t("notePicture")) + "</label>" +
    '<input id="rfImage" name="image" type="file" accept="image/*">' +
    '<div class="meta">' + esc(t("notePictureHelp")) + "</div>" +
    (item.image
      ? '<img class="note-thumb-img" src="' + esc(item.image) + '" alt="">' +
        '<label class="checkbox-row"><input type="checkbox" name="removeImage" value="1"> ' +
        esc(t("removePicture")) + "</label>"
      : "") +
    "</div>" +
    "</div>" + formButtons("resources") + "</form>";
}

function teacherFormHtml() {
  const item = editingItem("teachers") || {};
  return '<form id="teacherForm"><div class="form-grid">' +
    fieldHtml("tfName", t("teacher"), textInput("tfName", "name", pick(item, "name"), 'required maxlength="120"')) +
    fieldHtml("tfRoom", t("room"), textInput("tfRoom", "room", item.room, 'maxlength="24"')) +
    fieldHtml("tfDay", t("day"), '<select id="tfDay" name="day">' + dayOptions(item.day != null ? item.day : 0) + "</select>") +
    fieldHtml("tfStart", t("startTime"), textInput("tfStart", "start", item.start || "12:30", 'type="time" required')) +
    fieldHtml("tfEnd", t("endTime"), textInput("tfEnd", "end", item.end || "13:30", 'type="time" required')) +
    fieldHtml("tfNote", t("note"), textInput("tfNote", "note", pick(item, "note"), 'maxlength="160"'), true) +
    "</div>" + formButtons("teachers") + "</form>";
}


function noticeFormHtml() {
  const item = editingItem("notices") || {};
  return '<form id="noticeForm"><div class="form-grid">' +
    fieldHtml("nfDate", t("date"),
      textInput("nfDate", "date", item.date || daysFromNow(1), 'type="date" required')) +
    fieldHtml("nfTitle", t("title"), textInput("nfTitle", "title", pick(item, "title"), 'required maxlength="160"'), true) +
    fieldHtml("nfBody", t("message"),
      '<textarea id="nfBody" name="body" maxlength="600">' + esc(pick(item, "body")) + "</textarea>", true) +
    "</div>" + formButtons("notices") + "</form>";
}

function pdfReviewHtml() {
  if (!pdfReviewRows) return "";
  const rows = pdfReviewRows.map((row, i) =>
    '<div class="pdf-row" data-row="' + i + '">' +
    '<label>' + esc(t("day")) + '<select name="day">' + dayOptions(row.day) + "</select></label>" +
    '<label>' + esc(t("courseCode")) + '<input name="code" value="' + esc(row.code) + '" maxlength="24"></label>' +
    '<label>' + esc(t("title")) + '<input name="title" value="' + esc(row.title) + '" maxlength="160"></label>' +
    '<label>' + esc(t("teacher")) + '<input name="teacher" value="' + esc(row.teacher) + '" maxlength="120"></label>' +
    '<label>' + esc(t("startTime")) + '<input name="start" type="time" value="' + esc(row.start) + '"></label>' +
    '<label>' + esc(t("endTime")) + '<input name="end" type="time" value="' + esc(row.end) + '"></label>' +
    '<label>' + esc(t("room")) + '<input name="room" value="' + esc(row.room) + '" maxlength="24"></label>' +
    '<button type="button" class="btn btn-danger btn-small" data-action="pdf-remove-row" data-index="' +
    i + '">' + esc(t("removeRow")) + "</button></div>").join("");
  return '<form id="pdfReviewForm"><h3>' + esc(t("reviewRoutine")) + "</h3>" +
    '<p class="meta">' + esc(t("roomHelp")) + "</p>" + rows +
    '<div class="row-actions">' +
    '<button type="button" class="btn btn-secondary" data-action="pdf-add-row">' +
    esc(t("addRow")) + "</button></div>" +
    '<label class="checkbox-row"><input type="checkbox" name="replace" value="1" checked> ' +
    esc(t("replaceRoutine")) + "</label>" +
    '<div class="row-actions"><button type="submit" class="btn">' +
    esc(t("saveRoutine")) + "</button></div></form>";
}

function routinePdfHtml(sec) {
  const record = sec && sec.routinePdfName
    ? '<p class="meta">' + esc(t("routinePdfRecord")) + ": " + esc(sec.routinePdfName) +
      (sec.routinePdfDate ? " · " + esc(fmtDate(sec.routinePdfDate)) : "") + "</p>"
    : "";
  return '<div class="panel-section card"><h2>' + esc(t("routinePdf")) + "</h2>" +
    "<p>" + esc(t("routinePdfHelp")) + "</p>" + record +
    '<form id="pdfImportForm"><div class="field"><label for="pdfFile">' +
    esc(t("pdfFile")) + '</label><input id="pdfFile" name="pdf" type="file" accept="application/pdf,.pdf"></div>' +
    '<button type="submit" class="btn">' + esc(t("readPdf")) + "</button></form>" +
    pdfReviewHtml() + "</div>";
}


/* ------------------------------------------------------------------ */
/* Test-data cleanup (uu-cleanup-v1)                                   */
/*                                                                     */
/* One-tap removal of test junk from the CR panel: forum messages,    */
/* polls (+votes cascade), notifications, and this section's special  */
/* notices / CR alerts / deadlines. Class notes are opt-in (default   */
/* off). Routine/classes, section info and students (IDs/PINs/photos) */
/* are NEVER touched. Deletes use the authenticated CR session; RLS   */
/* only allows the CR to delete these rows.                           */
/* ------------------------------------------------------------------ */

const CLEANUP_BOARD_COLLECTIONS = {
  notices: "notices", alerts: "alerts",
  deadlines: "deadlines", notes: "resources",
};
const CLEANUP_TABLES = {
  forum: "forum_messages", polls: "polls", notifications: "notifications",
};

function cleanupBoardCount(key) {
  const sec = currentSection();
  const collection = CLEANUP_BOARD_COLLECTIONS[key];
  if (!sec || !collection) return 0;
  return (data[collection] || [])
    .filter((item) => item.sectionId === sec.id).length;
}

function cleanupCountFor(key) {
  if (CLEANUP_TABLES[key]) {
    return cleanupCounts ? cleanupCounts[key] : null;
  }
  return cleanupBoardCount(key);
}

async function fetchTableCount(table) {
  const response = await sbFetch("/rest/v1/" + table + "?select=id", {
    headers: { Prefer: "count=exact", Range: "0-0" },
  });
  if (!response.ok) throw new Error("count " + table + " " + response.status);
  const range = response.headers && response.headers.get
    ? response.headers.get("content-range") : null;
  const total = range ? Number(String(range).split("/")[1]) : NaN;
  if (Number.isFinite(total)) return total;
  const rows = await response.json().catch(() => []);
  return Array.isArray(rows) ? rows.length : 0;
}

async function refreshCleanupCounts() {
  if (cleanupCountsLoading || !isUnlocked()) return;
  cleanupCountsLoading = true;
  try {
    const [forum, polls, notifications] = await Promise.all([
      fetchTableCount("forum_messages"),
      fetchTableCount("polls"),
      fetchTableCount("notifications"),
    ]);
    cleanupCounts = { forum, polls, notifications };
  } catch (err) {
    cleanupCounts = cleanupCounts || { forum: null, polls: null, notifications: null };
  }
  cleanupCountsLoading = false;
  if (view === "panel" && isUnlocked()) render();
}

function cleanupSelectedKeys() {
  return Object.keys(CLEANUP_DEFAULTS)
    .filter((key) => cleanupSelection[key]);
}

function cleanupLabel(key) {
  return t("cleanup" + key.charAt(0).toUpperCase() + key.slice(1));
}

function cleanupCountText(key) {
  const count = cleanupCountFor(key);
  if (count === null || count === undefined) return t("cleanupCountLoading");
  return num(count) + " " + t("cleanupItems");
}

function cleanupPanelHtml() {
  if (cleanupCounts === null && !cleanupCountsLoading) refreshCleanupCounts();
  let html = '<div class="panel-section card cleanup-card"><h2>' +
    esc(t("cleanupTitle")) + "</h2>" +
    "<p>" + esc(t("cleanupHelp")) + "</p>" +
    '<div class="notice notice-info">' + esc(t("cleanupSafeNote")) + "</div>";
  Object.keys(CLEANUP_DEFAULTS).forEach((key) => {
    html += '<label class="checkbox-row cleanup-row">' +
      '<input type="checkbox" data-cleanup-key="' + key + '"' +
      (cleanupSelection[key] ? " checked" : "") +
      (cleanupBusy ? " disabled" : "") + "> " +
      "<span>" + esc(cleanupLabel(key)) + "</span>" +
      '<span class="meta cleanup-count">' + esc(cleanupCountText(key)) +
      "</span></label>";
  });
  if (cleanupResults && cleanupResults.length) {
    html += '<ul class="list cleanup-results">' + cleanupResults.map((r) =>
      '<li class="list-item"><span class="grow">' + esc(cleanupLabel(r.key)) +
      '</span><span class="badge ' + (r.ok ? "badge-type" : "badge-fail") +
      '">' + esc(r.ok ? t("cleanupResultOk") : t("cleanupResultFail")) +
      "</span></li>").join("") + "</ul>";
  }
  if (cleanupConfirmOpen) {
    const keys = cleanupSelectedKeys();
    html += '<div class="notice notice-warning cleanup-confirm" role="alertdialog">' +
      "<strong>" + esc(t("cleanupConfirmTitle")) + "</strong>" +
      "<p>" + esc(t("cleanupConfirmHelp")) + "</p><ul>" +
      keys.map((key) => "<li>" + esc(cleanupLabel(key)) + " — " +
        esc(cleanupCountText(key)) + "</li>").join("") + "</ul>" +
      '<button type="button" class="btn btn-danger" data-action="cleanup-confirm"' +
      (cleanupBusy ? " disabled" : "") + ">" +
      esc(t("cleanupConfirmButton")) + "</button> " +
      '<button type="button" class="btn btn-secondary" data-action="cleanup-cancel"' +
      (cleanupBusy ? " disabled" : "") + ">" + esc(t("cancel")) +
      "</button></div>";
  } else {
    html += '<button type="button" class="btn btn-danger" data-action="cleanup-open"' +
      (cleanupBusy ? " disabled" : "") + ">" + esc(t("cleanupButton")) +
      "</button>";
  }
  return html + "</div>";
}

/* Authenticated delete-all for one table. PostgREST needs a filter;
   id=not.is.null matches every row. Returns true only on success. */
async function cleanupDeleteTable(table) {
  if (!(await ensureFreshCrToken())) return false;
  let response = await sbFetch("/rest/v1/" + table + "?id=not.is.null", {
    method: "DELETE", authenticated: true,
    headers: { Prefer: "return=minimal" },
  });
  if (response.status === 401 && await refreshCrSession()) {
    response = await sbFetch("/rest/v1/" + table + "?id=not.is.null", {
      method: "DELETE", authenticated: true,
      headers: { Prefer: "return=minimal" },
    });
  }
  return response.ok;
}

/* Run the confirmed cleanup. Each selected item is attempted and
   reported separately; a failure never blocks or hides the rest. */
async function runCleanup() {
  if (!isUnlocked() || cleanupBusy) return [];
  const keys = cleanupSelectedKeys();
  if (!keys.length) return [];
  cleanupBusy = true;
  cleanupResults = [];
  render();
  const sec = currentSection();
  const boardKeys = keys.filter((key) => CLEANUP_BOARD_COLLECTIONS[key]);
  // Snapshot board collections so a failed save restores them locally.
  const snapshot = {};
  boardKeys.forEach((key) => {
    const collection = CLEANUP_BOARD_COLLECTIONS[key];
    snapshot[collection] = data[collection];
    if (sec) {
      data[collection] = data[collection]
        .filter((item) => item.sectionId !== sec.id);
    }
  });
  let boardOk = true;
  if (boardKeys.length) {
    saveData();
    try {
      await pushBoardOnly();
    } catch (err) {
      boardOk = false;
      boardKeys.forEach((key) => {
        data[CLEANUP_BOARD_COLLECTIONS[key]] =
          snapshot[CLEANUP_BOARD_COLLECTIONS[key]];
      });
      saveData();
    }
  }
  for (const key of keys) {
    let ok;
    if (CLEANUP_TABLES[key]) {
      try { ok = await cleanupDeleteTable(CLEANUP_TABLES[key]); }
      catch (err) { ok = false; }
      if (ok && key === "forum") forumMessagesServer = [];
      if (ok && key === "polls") {
        pollsServer = []; pollVotesServer = [];
        fetchPolls._signature = null;
      }
      if (ok && key === "notifications") serverNotifications = [];
    } else {
      ok = boardOk;
    }
    cleanupResults.push({ key, ok });
  }
  cleanupBusy = false;
  cleanupConfirmOpen = false;
  cleanupCounts = null; // recount live after deletion
  const allOk = cleanupResults.every((r) => r.ok);
  setFlash(allOk ? "success" : "error",
    allOk ? t("cleanupDone") : t("cleanupPartial"));
  // Refresh everything the cleanup may have emptied.
  try { await syncFromServer(); } catch (err) { /* flash already honest */ }
  if (forumOpen) { try { await refreshForum(); } catch (err) { /* ignore */ } }
  render();
  if (forumOpen) renderForum();
  return cleanupResults;
}

function lockedPanelHtml() {
  return '<div class="card"><h2>' + esc(t("loginTitle")) + "</h2>" +
    "<p>" + esc(t("loginHelp")) + "</p>" +
    (syncState === "offline"
      ? '<div class="notice notice-error">' + esc(t("offlineBanner")) + "</div>"
      : "") +
    '<form id="authCredentialLoginForm">' +
    '<div class="field"><label for="loginUserId">' + esc(t("crUserId")) +
    '</label><input id="loginUserId" name="userId" required autocomplete="username" placeholder="cr"></div>' +
    '<div class="field"><label for="loginPassword">' + esc(t("password")) +
    '</label><input id="loginPassword" name="password" type="password" required autocomplete="current-password"></div>' +
    '<button type="submit" class="btn">' + esc(t("login")) + "</button></form></div>" +
    '<div class="notice notice-security">' + esc(t("securityNote")) + "</div>";
}

function viewPanel() {
  if (!isUnlocked()) return lockedPanelHtml();
  const sec = currentSection();
  let html = '<div class="toolbar"><h2 style="margin:0">' + esc(t("panelTitle")) + "</h2>" +
    '<span class="spacer"></span>' +
    '<button type="button" class="btn btn-secondary" data-action="lock">' + esc(t("lock")) +
    "</button></div>" +
    "<p>" + esc(t("panelIntro")) + "</p>" +
    '<div class="notice notice-security">' + esc(t("securityNote")) + "</div>";

  // Section management
  html += '<div class="panel-section card"><h2>' + esc(t("createSection")) + "</h2>" +
    '<form id="sectionForm"><div class="form-grid">' +
    fieldHtml("sfDept", t("department"), textInput("sfDept", "department", "", 'required maxlength="40" placeholder="CSE"')) +
    fieldHtml("sfSemester", t("semester"), textInput("sfSemester", "semester", "", 'required maxlength="12"')) +
    fieldHtml("sfSection", t("sectionWord"), textInput("sfSection", "section", "", 'required maxlength="12"')) +
    "</div>" +
    '<button type="submit" class="btn">' + esc(t("create")) + "</button></form>" +
    (sec
      ? '<p class="meta">' + esc(sectionLabel(sec)) + '</p>' +
        '<button type="button" class="btn btn-danger btn-small" data-action="delete-section">' +
        esc(t("deleteSection")) + "</button>"
      : "") +
    "</div>";

  if (!sec) return html + '<div class="card empty">' + esc(t("noSection")) + "</div>";

  html += routinePdfHtml(sec);
  html += studentsPanelHtml();
  if (studentsList === null && !studentsLoading) refreshStudentsList();
  html += '<div class="panel-section card"><h2>📊 ' + esc(t("pollsTitle")) +
    '</h2><p class="meta">' + esc(t("homePollsHelp")) + "</p>" +
    '<button type="button" class="btn" data-action="poll-create-open" ' +
    'data-location="home">' + esc(t("createPoll")) + "</button>" +
    (pollsServer || []).filter((p) => p.location === "home")
      .map(pollCardHtml).join("") + "</div>";

  html += '<div class="panel-section card"><h2>' + esc(t("manageNotices")) + "</h2>" +
    "<p class=\"meta\">" + esc(t("noticeDateHelp")) + "</p>" +
    "<h3>" + esc(t("addNotice")) + "</h3>" + noticeFormHtml() +
    panelListHtml("notices", (n) => ({
      title: pick(n, "title"),
      meta: fmtDate(n.date),
    })) + "</div>";

  html += '<div class="panel-section card"><h2>' + esc(t("manageClasses")) + "</h2>" +
    "<h3>" + esc(t("addClass")) + "</h3>" + classFormHtml() +
    panelListHtml("classes", (c) => ({
      title: num(c.code) + " — " + pick(c, "title"),
      meta: DAY_NAMES[lang][c.day] + " · " + fmtTime(c.start) + " – " + fmtTime(c.end) +
        (c.room ? " · " + t("room") + " " + num(c.room) : ""),
    })) + "</div>";

  html += '<div class="panel-section card"><h2>' + esc(t("manageAlerts")) + "</h2>" +
    "<h3>" + esc(t("addAlert")) + "</h3>" + alertFormHtml() +
    panelListHtml("alerts", (a) => ({
      title: pick(a, "title"),
      meta: (t("alertTypes")[a.type] || a.type) + " · " + fmtDate(a.date),
    })) + "</div>";

  html += '<div class="panel-section card"><h2>' + esc(t("manageDeadlines")) + "</h2>" +
    "<p class=\"meta\">" + esc(t("deadlinePanelHelp")) + "</p>" +
    "<h3>" + esc(t("addDeadline")) + "</h3>" + deadlineFormHtml() +
    panelListHtml("deadlines", (d) => ({
      title: pick(d, "title"),
      meta: num(d.course) + " · " + (t("deadlineTypes")[d.type] || d.type) + " · " + fmtDate(d.due),
    })) + "</div>";

  html += '<div class="panel-section card"><h2>' + esc(t("manageNotes")) + "</h2>" +
    "<h3>" + esc(t("addResource")) + "</h3>" + resourceFormHtml() +
    panelListHtml("resources", (r) => ({
      title: pick(r, "title"),
      meta: num(r.course) + " · " + (t("resourceTypes")[r.type] || r.type),
    })) + "</div>";

  html += cleanupPanelHtml();

  if (data.demo) {
    html += '<div class="panel-section card"><h2>' + esc(t("clearDemo")) + "</h2>" +
      "<p>" + esc(t("clearDemoHelp")) + "</p>" +
      '<button type="button" class="btn btn-danger" data-action="clear-demo">' +
      esc(t("clearDemo")) + "</button></div>";
  }

  const session = crSession();
  html += '<div class="panel-section card"><h2>' + esc(t("crCredential")) + "</h2>" +
    (session && session.email
      ? '<p class="meta">' + esc(t("crLoggedInAs")) + ": <code>" +
        esc(session.email) + "</code></p>"
      : "") +
    "<p>" + esc(t("crAccountNote")) + "</p>" +
    '<button type="button" class="btn btn-secondary" data-action="lock">' +
    esc(t("lock")) + "</button></div>";

  return html;
}



/* ------------------------------------------------------------------ */
/* Students, profile photos and polls (uu-students-polls-v1)           */
/*                                                                     */
/* The CR uploads the section's university IDs into public.students;   */
/* students log in with that ID + an app-only PIN they set themselves  */
/* (SHA-256(student_id:pin), never the My UU password). This is a      */
/* prototype-grade identity layer: RLS lets a student row be updated    */
/* publicly so PIN/name/photo can be set without an account, so it     */
/* proves section membership only as well as the PIN is kept secret.   */
/* Polls: CR creates home polls, logged-in students create forum       */
/* polls; one FINAL vote per student (uu-poll-final-v1); creator picks */
/* creation whether voter names are shown or only counts.              */
/* ------------------------------------------------------------------ */

function studentSession() {
  try {
    const raw = localStorage.getItem(STUDENT_SESSION_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed && parsed.student_id ? parsed : null;
  } catch (err) { return null; }
}

function storeStudentSession(session) {
  if (!session) { localStorage.removeItem(STUDENT_SESSION_KEY); return; }
  localStorage.setItem(STUDENT_SESSION_KEY, JSON.stringify(session));
}

async function sha256Hex(text) {
  const digest = await crypto.subtle.digest(
    "SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest),
    (b) => b.toString(16).padStart(2, "0")).join("");
}

function pinHashFor(studentId, pin) {
  return sha256Hex(String(studentId) + ":" + String(pin));
}

function validPin(pin) { return /^\d{4,8}$/.test(String(pin || "")); }

function safePhotoUrl(url) {
  const value = String(url || "");
  return /^https:\/\//.test(value) || /^data:image\//.test(value) ? value : "";
}

function avatarHtml(name, photoUrl, cls) {
  const photo = safePhotoUrl(photoUrl);
  const initial = esc(String(name || "?").trim().charAt(0).toUpperCase() || "?");
  if (photo) {
    return '<img class="avatar ' + (cls || "") + '" src="' + esc(photo) +
      '" alt="" loading="lazy">';
  }
  return '<span class="avatar avatar-initial ' + (cls || "") +
    '" aria-hidden="true">' + initial + "</span>";
}

async function fetchStudent(studentId) {
  const response = await sbFetch(
    "/rest/v1/students?student_id=eq." + encodeURIComponent(studentId) +
    "&select=student_id,name,pin_hash,photo_url&limit=1");
  if (!response.ok) throw new Error("student fetch " + response.status);
  const rows = await response.json();
  return rows && rows[0] ? rows[0] : null;
}

async function updateStudentRow(studentId, patch) {
  const response = await sbFetch(
    "/rest/v1/students?student_id=eq." + encodeURIComponent(studentId), {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify(patch),
    });
  if (!response.ok) throw new Error("student update " + response.status);
  const rows = await response.json();
  return rows && rows[0] ? rows[0] : null;
}

/* Core student login. setup = { name, pin, confirm } on first login.
   Returns { status } where status is one of: ok, setup-complete,
   setup-needed (row attached), not-found, wrong-pin, invalid-pin,
   pin-mismatch, name-required. Throws on network/server failure. */
async function studentLogin(studentId, pin, setup) {
  const id = String(studentId || "").trim();
  if (!id) return { status: "not-found" };
  const row = await fetchStudent(id);
  if (!row) return { status: "not-found" };
  if (!row.pin_hash) {
    if (!setup) return { status: "setup-needed", row };
    const name = String(setup.name || "").trim();
    if (!name) return { status: "name-required", row };
    if (!validPin(setup.pin)) return { status: "invalid-pin", row };
    if (setup.pin !== setup.confirm) return { status: "pin-mismatch", row };
    const updated = await updateStudentRow(id, {
      name, pin_hash: await pinHashFor(id, setup.pin),
    });
    const session = {
      student_id: id,
      name: (updated && updated.name) || name,
      photo_url: (updated && updated.photo_url) || row.photo_url || "",
    };
    storeStudentSession(session);
    return { status: "setup-complete", session };
  }
  if (!validPin(pin)) return { status: "invalid-pin", row };
  if ((await pinHashFor(id, pin)) !== row.pin_hash) {
    return { status: "wrong-pin", row };
  }
  const session = {
    student_id: id, name: row.name || id, photo_url: row.photo_url || "",
  };
  storeStudentSession(session);
  return { status: "ok", session };
}

function studentLogout() {
  storeStudentSession(null);
}

/* Square-crop + compress a profile photo to ~256px JPEG data URL. */
function processProfileImage(file) {
  return new Promise((resolve, reject) => {
    if (!file || !/^image\//.test(file.type || "")) { reject(new Error("invalid")); return; }
    if (file.size > 12 * 1024 * 1024) { reject(new Error("too-large")); return; }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const side = Math.min(img.naturalWidth, img.naturalHeight);
      const canvas = document.createElement("canvas");
      canvas.width = 256; canvas.height = 256;
      canvas.getContext("2d").drawImage(img,
        (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2,
        side, side, 0, 0, 256, 256);
      resolve(canvas.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("invalid")); };
    img.src = url;
  });
}

/* Upload to profile-photos/<student_id>.jpg (public insert/update by
   RLS), then save the public URL on the student row + session. */
async function uploadProfilePhoto(dataUrl) {
  const session = studentSession();
  if (!session) throw new Error("not-logged-in");
  const blob = await (await fetch(dataUrl)).blob();
  const path = encodeURIComponent(session.student_id) + ".jpg";
  const response = await fetch(
    SUPABASE_URL + "/storage/v1/object/" + SUPABASE_PHOTOS_BUCKET + "/" + path, {
      method: "POST",
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        Authorization: "Bearer " + SUPABASE_PUBLISHABLE_KEY,
        "Content-Type": "image/jpeg",
        "x-upsert": "true",
      },
      body: blob,
    });
  if (!response.ok) throw new Error("photo upload " + response.status);
  const photoUrl = SUPABASE_URL + "/storage/v1/object/public/" +
    SUPABASE_PHOTOS_BUCKET + "/" + path + "?v=" + Date.now();
  await updateStudentRow(session.student_id, { photo_url: photoUrl });
  session.photo_url = photoUrl;
  storeStudentSession(session);
  return photoUrl;
}

/* Parse CR-pasted IDs: one per line, "ID, Name" / tab / semicolon
   separated, optional header line. Returns deduped [{student_id,name}]. */
function parseStudentList(text) {
  const seen = new Set();
  const rows = [];
  String(text || "").split(/\r?\n/).forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    const parts = trimmed.split(/[,;\t]/).map((p) => p.trim());
    const id = parts[0].replace(/\s+/g, "");
    if (!id) return;
    if (/^(id|student.?id|university.?id)$/i.test(id)) return; // header
    if (seen.has(id)) return;
    seen.add(id);
    rows.push({ student_id: id, name: parts.slice(1).join(" ").trim() || null });
  });
  return rows;
}

async function crUploadStudents(rows) {
  if (!isUnlocked()) throw new Error("not-cr");
  if (!(await ensureFreshCrToken())) throw new Error("session-expired");
  const response = await sbFetch("/rest/v1/students", {
    method: "POST",
    authenticated: true,
    headers: { Prefer: "resolution=ignore-duplicates,return=representation" },
    body: JSON.stringify(rows),
  });
  if (!response.ok) throw new Error("students upload " + response.status);
  const inserted = await response.json();
  return Array.isArray(inserted) ? inserted.length : rows.length;
}

async function fetchStudentsList() {
  const response = await sbFetch(
    "/rest/v1/students?select=student_id,name,pin_hash,photo_url" +
    "&order=student_id.asc&limit=500",
    { authenticated: isUnlocked() });
  if (!response.ok) throw new Error("students fetch " + response.status);
  return response.json();
}

async function refreshStudentsList() {
  if (studentsLoading) return;
  studentsLoading = true;
  try {
    studentsList = await fetchStudentsList();
  } catch (err) {
    studentsList = studentsList || [];
  } finally {
    studentsLoading = false;
  }
  if (view === "panel" && isUnlocked()) render();
}

async function crDeleteStudent(studentId) {
  if (!isUnlocked()) return false;
  if (!(await ensureFreshCrToken())) return false;
  const response = await sbFetch(
    "/rest/v1/students?student_id=eq." + encodeURIComponent(studentId),
    { method: "DELETE", authenticated: true });
  return response.ok;
}

async function crResetStudentPin(studentId) {
  if (!isUnlocked()) return false;
  if (!(await ensureFreshCrToken())) return false;
  const response = await sbFetch(
    "/rest/v1/students?student_id=eq." + encodeURIComponent(studentId), {
      method: "PATCH",
      authenticated: true,
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({ pin_hash: null }),
    });
  return response.ok;
}

function studentsPanelHtml() {
  let listHtml;
  if (studentsList === null) {
    listHtml = '<div class="empty">' + esc(t("studentsLoading")) + "</div>";
  } else if (!studentsList.length) {
    listHtml = '<div class="empty">' + esc(t("studentsEmpty")) + "</div>";
  } else {
    listHtml = '<ul class="list student-list">' + studentsList.map((st) =>
      '<li class="list-item"><div class="student-row">' +
      avatarHtml(st.name || st.student_id, st.photo_url, "avatar-sm") +
      '<div class="grow"><div class="title">' +
      esc(st.name || st.student_id) + "</div>" +
      '<div class="meta">' + esc(num(st.student_id)) + " · " +
      esc(st.pin_hash ? t("pinSet") : t("pinNotSet")) + "</div></div></div>" +
      '<div class="row-actions">' +
      (st.pin_hash
        ? '<button type="button" class="btn btn-secondary btn-small" ' +
          'data-action="student-reset-pin" data-id="' + esc(st.student_id) + '">' +
          esc(t("resetPin")) + "</button>"
        : "") +
      '<button type="button" class="btn btn-danger btn-small" ' +
      'data-action="student-delete" data-id="' + esc(st.student_id) + '">' +
      esc(t("delete")) + "</button></div></li>").join("") + "</ul>";
  }
  return '<div class="panel-section card"><h2>🎓 ' + esc(t("manageStudents")) +
    (studentsList ? " (" + esc(num(studentsList.length)) + ")" : "") + "</h2>" +
    '<p class="meta">' + esc(t("studentsHelp")) + "</p>" +
    '<form id="studentsUploadForm">' +
    '<div class="field"><label for="studentsBulk">' +
    esc(t("studentsBulkLabel")) + "</label>" +
    '<textarea id="studentsBulk" name="bulk" rows="5" placeholder="' +
    esc(t("studentsBulkPlaceholder")) + '"></textarea></div>' +
    '<div class="field"><label for="studentsFile">' + esc(t("studentsFile")) +
    '</label><input id="studentsFile" type="file" accept=".txt,.csv,text/plain,text/csv"></div>' +
    '<p class="meta" id="studentsPreview">' +
    (studentsBulkCount
      ? esc(num(studentsBulkCount)) + " " + esc(t("studentsPreview")) : "") +
    "</p>" +
    '<button type="submit" class="btn">' + esc(t("uploadStudents")) +
    "</button></form>" + listHtml + "</div>";
}

/* ---------------- Polls ---------------- */

async function fetchPolls() {
  /* uu-forum-ui-v2: pinned column arrives with schema section 11;
     until it runs, fall back to the old select and hide pin UI. */
  let pollsRes = await sbFetch(
    "/rest/v1/polls?select=id,location,question,options,show_voters," +
    "created_by,active,created_at,pinned&order=created_at.desc&limit=50");
  if (pollsRes.ok) {
    pollPinSupported = true;
  } else {
    pollPinSupported = false;
    pollsRes = await sbFetch(
      "/rest/v1/polls?select=id,location,question,options,show_voters," +
      "created_by,active,created_at&order=created_at.desc&limit=50");
  }
  const [votesRes, dirRes] = await Promise.all([
    sbFetch("/rest/v1/poll_votes?select=poll_id,student_id,option_index,created_at" +
      "&limit=5000"),
    sbFetch("/rest/v1/students?select=student_id,name,photo_url&limit=500"),
  ]);
  if (!pollsRes.ok) throw new Error("polls fetch " + pollsRes.status);
  if (!votesRes.ok) throw new Error("votes fetch " + votesRes.status);
  const polls = await pollsRes.json();
  const votes = await votesRes.json();
  if (dirRes.ok) {
    const dir = await dirRes.json();
    studentsDirectory = {};
    (dir || []).forEach((st) => { studentsDirectory[st.student_id] = st; });
  }
  const signature = JSON.stringify([polls, votes]);
  const changed = signature !== fetchPolls._signature;
  fetchPolls._signature = signature;
  pollsServer = polls || [];
  pollVotesServer = votes || [];
  /* uu-forum-notify-v1: alert on genuinely new polls. */
  handleNewPolls(pollsServer);
  return changed;
}

function pollVotesFor(pollId) {
  return pollVotesServer.filter((v) => v.poll_id === pollId);
}

function pollResults(poll) {
  const options = Array.isArray(poll.options) ? poll.options : [];
  const votes = pollVotesFor(poll.id);
  const counts = options.map((_, i) =>
    votes.filter((v) => v.option_index === i).length);
  const total = votes.length;
  const percents = counts.map((c) => (total ? Math.round((c / total) * 100) : 0));
  return { options, votes, counts, total, percents };
}

/* uu-forum-ui-v2: in the forum a poll is a (bigger) chat bubble in
   the message stream; on the home page it stays a card. Same voting,
   final-vote lock and show/hide-voters behaviour either way. */
function pollCardHtml(poll, opts) {
  const chat = !!(opts && opts.chat);
  const session = studentSession();
  const { options, votes, counts, total, percents } = pollResults(poll);
  const myVote = session
    ? votes.find((v) => v.student_id === session.student_id) : null;
  const creator = poll.created_by && studentsDirectory[poll.created_by];
  const creatorLabel = poll.location === "home"
    ? t("crBadge")
    : ((creator && creator.name) || poll.created_by || "");
  const optionsHtml = options.map((option, i) => {
    const mine = myVote && myVote.option_index === i;
    const voters = poll.show_voters
      ? votes.filter((v) => v.option_index === i)
      : [];
    const votersHtml = poll.show_voters && voters.length
      ? '<div class="poll-voters">' + voters.map((v) => {
          const st = studentsDirectory[v.student_id] || {};
          return '<span class="poll-voter">' +
            avatarHtml(st.name || v.student_id, st.photo_url, "avatar-xs") +
            esc(st.name || v.student_id) + "</span>";
        }).join("") + "</div>"
      : "";
    // uu-poll-final-v1: once voted, every option locks; choice stays marked.
    return '<button type="button" class="poll-option' + (mine ? " mine" : "") +
      '" data-action="poll-vote" data-poll="' + esc(poll.id) +
      '" data-index="' + i + '" aria-pressed="' + (mine ? "true" : "false") + '"' +
      (poll.active && !myVote ? "" : " disabled") + ">" +
      '<span class="poll-option-fill" style="width:' + percents[i] + '%"></span>' +
      '<span class="poll-option-label">' + esc(option) +
      (mine ? ' <span class="badge badge-type">' + esc(t("pollYourVote")) +
        "</span>" : "") + "</span>" +
      '<span class="poll-option-count">' + esc(num(counts[i])) + " · " +
      esc(num(percents[i])) + "%</span></button>" + votersHtml;
  }).join("");
  const pinAction = chat && isUnlocked() && pollPinSupported !== false
    ? '<button type="button" class="btn btn-secondary btn-small" ' +
      'data-action="forum-pin-toggle" data-kind="poll" data-id="' +
      esc(poll.id) + '" aria-pressed="' + String(!!poll.pinned) + '">' +
      "📌 " + esc(t(poll.pinned ? "forumUnpin" : "forumPin")) + "</button>"
    : "";
  const crActions = isUnlocked()
    ? '<div class="row-actions poll-cr-actions">' + pinAction +
      (poll.active
        ? '<button type="button" class="btn btn-secondary btn-small" ' +
          'data-action="poll-close" data-id="' + esc(poll.id) + '">' +
          esc(t("closePoll")) + "</button>"
        : "") +
      '<button type="button" class="btn btn-danger btn-small" ' +
      'data-action="poll-delete" data-id="' + esc(poll.id) + '">' +
      esc(t("delete")) + "</button></div>"
    : "";
  return '<article class="poll-card' + (chat ? " poll-card-chat" : "") +
    '" data-poll-card="' + esc(poll.id) + '">' +
    '<div class="poll-head"><span class="poll-icon" aria-hidden="true">📊</span>' +
    '<div class="grow"><div class="poll-question">' + esc(poll.question) +
    "</div>" +
    '<div class="meta poll-meta">' + esc(t("pollBy")) + " " + esc(creatorLabel) + " · " +
    esc(fmtDateTime(poll.created_at)) +
    (poll.active ? "" : ' · <span class="badge badge-done">' +
      esc(t("pollClosed")) + "</span>") +
    "</div></div></div>" +
    '<div class="poll-options">' + optionsHtml + "</div>" +
    '<div class="meta poll-total">' + esc(num(total)) + " " +
    esc(total === 1 ? t("pollVoteWord") : t("pollVotesWord")) +
    (myVote ? " · " + esc(t("pollVoteFinal"))
      : session ? "" : " · " + esc(t("loginToVote"))) + "</div>" +
    crActions + "</article>";
}

function homePollsHtml() {
  const polls = (pollsServer || []).filter((p) => p.location === "home");
  if (!polls.length && !isUnlocked()) return "";
  return '<div class="card polls-card sec-poll"><div class="toolbar" style="margin:0">' +
    "<h2 style=\"margin:0\">📊 " + esc(t("pollsTitle")) + "</h2>" +
    '<span class="spacer"></span>' +
    (isUnlocked()
      ? '<button type="button" class="btn btn-secondary btn-small" ' +
        'data-action="poll-create-open" data-location="home">' +
        esc(t("createPoll")) + "</button>"
      : "") +
    "</div>" +
    '<p class="meta">' + esc(t("homePollsHelp")) + "</p>" +
    (polls.length
      ? polls.map(pollCardHtml).join("")
      : '<div class="empty">' + esc(t("noPolls")) + "</div>") +
    "</div>";
}

/* uu-forum-ui-v2: forum polls live IN the chat stream at the time
   they were created (bigger bubble), not in a block on top. */
function forumPollsList() {
  return (pollsServer || []).filter((p) => p.location === "forum");
}

function forumStreamItems() {
  const messages = (forumMessagesServer || []).map((msg) =>
    ({ kind: "message", at: msg.created_at, msg }));
  const polls = forumPollsList().map((poll) =>
    ({ kind: "poll", at: poll.created_at, poll }));
  return messages.concat(polls).sort((a, b) =>
    String(a.at || "") < String(b.at || "") ? -1
      : String(a.at || "") > String(b.at || "") ? 1 : 0);
}

/* One pinned item at a time (message or poll), WhatsApp-style. */
function forumPinnedItem() {
  const msg = (forumMessagesServer || []).find((m) => m.pinned);
  if (msg) return { kind: "message", id: msg.id, msg };
  const poll = forumPollsList().find((p) => p.pinned);
  if (poll) return { kind: "poll", id: poll.id, poll };
  return null;
}

function forumPinnedSnippet(item) {
  if (!item) return "";
  if (item.kind === "poll") return "📊 " + String(item.poll.question || "");
  const attachment = parseForumAttachment(item.msg.message);
  if (attachment) {
    return (attachment.kind === "image"
      ? t("forumPhotoMessage") : t("forumFileMessage")) +
      (attachment.caption ? " · " + attachment.caption : "");
  }
  return String(item.msg.message || "");
}

function forumPinnedBarHtml() {
  const item = forumPinnedItem();
  if (!item) return "";
  const label = t(item.kind === "poll"
    ? "forumPinnedPoll" : "forumPinnedMessage");
  return '<div class="forum-pinned-bar">' +
    '<button type="button" class="forum-pinned-main" ' +
    'data-action="forum-pin-jump" data-kind="' + item.kind +
    '" data-id="' + esc(item.id) + '" aria-label="' +
    esc(t("forumJumpPinned")) + '">' +
    '<span class="forum-pinned-icon" aria-hidden="true">📌</span>' +
    '<span class="forum-pinned-text"><span class="forum-pinned-label">' +
    esc(label) + '</span><span class="forum-pinned-snippet">' +
    esc(forumPinnedSnippet(item)) + "</span></span></button>" +
    (isUnlocked()
      ? '<button type="button" class="icon-btn forum-pinned-unpin" ' +
        'data-action="forum-pin-toggle" data-kind="' + item.kind +
        '" data-id="' + esc(item.id) + '" aria-label="' +
        esc(t("forumUnpin")) + '" title="' + esc(t("forumUnpin")) +
        '">✕</button>'
      : "") +
    "</div>";
}

/* CR-only pin/unpin. Pinning replaces any previous pin (both tables
   cleared first). Before schema section 11 runs, the column is
   missing: fail calmly and hide the pin UI instead of erroring. */
async function setForumPinned(kind, id, pinned) {
  if (!isUnlocked()) return false;
  if (!(await ensureFreshCrToken())) return false;
  const table = kind === "poll" ? "polls" : "forum_messages";
  const patch = (path, body) => sbFetch(path, {
    method: "PATCH",
    authenticated: true,
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify(body),
  });
  try {
    if (pinned) {
      const cleared = await Promise.all([
        patch("/rest/v1/forum_messages?pinned=eq.true", { pinned: false }),
        patch("/rest/v1/polls?pinned=eq.true", { pinned: false }),
      ]);
      if (cleared.some((r) => !r.ok)) throw new Error("pin clear");
    }
    const response = await patch(
      "/rest/v1/" + table + "?id=eq." + encodeURIComponent(id),
      { pinned: !!pinned });
    if (!response.ok) throw new Error("pin " + response.status);
  } catch (err) {
    if (kind === "poll") pollPinSupported = false;
    else forumPinSupported = false;
    forumNotice = { kind: "info", text: t("forumPinNotReady") };
    if (forumOpen) renderForum();
    return false;
  }
  (forumMessagesServer || []).forEach((m) => { m.pinned = false; });
  (pollsServer || []).forEach((p) => { p.pinned = false; });
  if (pinned) {
    const target = kind === "poll"
      ? (pollsServer || []).find((p) => p.id === id)
      : (forumMessagesServer || []).find((m) => m.id === id);
    if (target) target.pinned = true;
  }
  fetchPolls._signature = null;
  forumNotice = null;
  if (forumOpen) renderForum();
  return true;
}

async function createPoll(location, question, options, showVoters) {
  const cleanOptions = (options || []).map((o) => String(o || "").trim())
    .filter(Boolean).slice(0, 6);
  const cleanQuestion = String(question || "").trim();
  if (!cleanQuestion || cleanOptions.length < 2) {
    return { status: "invalid" };
  }
  const session = studentSession();
  const authenticated = location === "home";
  if (authenticated) {
    if (!isUnlocked()) return { status: "not-cr" };
    if (!(await ensureFreshCrToken())) return { status: "session-expired" };
  } else if (!session) {
    return { status: "login-required" };
  }
  const payload = {
    location,
    question: cleanQuestion,
    options: cleanOptions,
    show_voters: !!showVoters,
    created_by: authenticated ? "cr" : session.student_id,
    active: true,
  };
  const response = await sbFetch("/rest/v1/polls", {
    method: "POST",
    authenticated,
    headers: { Prefer: "return=representation" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) throw new Error("poll create " + response.status);
  const inserted = await response.json();
  const poll = Array.isArray(inserted) ? inserted[0] : inserted;
  if (poll) {
    pollsServer = [poll].concat(pollsServer || []);
    fetchPolls._signature = null;
  }
  if (location === "home") {
    // Notify everyone, like other CR changes. Best-effort: the poll
    // itself is already published.
    try {
      const messages = {
        en: t("pollNotification") + ": " + cleanQuestion,
        bn: "হোম পেজে নতুন পোল: " + cleanQuestion,
      };
      const notifyRes = await sbFetch("/rest/v1/notifications", {
        method: "POST",
        authenticated: true,
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          kind: "poll", message_en: messages.en, message_bn: messages.bn,
        }),
      });
      if (notifyRes.ok) {
        const rows = await notifyRes.json();
        if (Array.isArray(rows) && rows[0]) {
          serverNotifications = [rows[0]].concat(serverNotifications || []);
        }
      }
    } catch (err) { /* poll still published */ }
  }
  return { status: "ok", poll, payload };
}

async function votePoll(pollId, optionIndex) {
  const session = studentSession();
  if (!session) return { status: "login-required" };
  // uu-poll-final-v1: a cast vote is final — refuse any second/change
  // vote client-side, even if this is called directly.
  const existing = pollVotesServer.find((v) => v.poll_id === pollId &&
    v.student_id === session.student_id);
  if (existing) return { status: "already-voted", vote: existing };
  const poll = (pollsServer || []).find((p) => p.id === pollId);
  if (poll && !poll.active) return { status: "closed" };
  const vote = {
    poll_id: pollId,
    student_id: session.student_id,
    option_index: Number(optionIndex),
  };
  // Optimistic local update so the bar moves instantly (and locks).
  const optimistic = Object.assign({}, vote,
    { created_at: new Date().toISOString() });
  pollVotesServer = pollVotesServer.concat([optimistic]);
  fetchPolls._signature = null;
  let response;
  try {
    // Insert-only: no upsert, so the (poll_id, student_id) primary key
    // makes a second vote impossible server-side too.
    response = await sbFetch("/rest/v1/poll_votes", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify(vote),
    });
  } catch (err) {
    pollVotesServer = pollVotesServer.filter((v) => v !== optimistic);
    fetchPolls._signature = null;
    throw err;
  }
  if (response.status === 409) {
    // Already voted (e.g. from another device): refresh to the real
    // final state instead of showing an error.
    try { await fetchPolls(); } catch (err) { /* keep locked locally */ }
    fetchPolls._signature = null;
    const mine = pollVotesServer.find((v) => v.poll_id === pollId &&
      v.student_id === session.student_id);
    return { status: "already-voted", vote: mine || vote };
  }
  if (!response.ok) {
    pollVotesServer = pollVotesServer.filter((v) => v !== optimistic);
    fetchPolls._signature = null;
    throw new Error("vote " + response.status);
  }
  return { status: "ok", vote };
}

async function crClosePoll(pollId) {
  if (!isUnlocked()) return false;
  if (!(await ensureFreshCrToken())) return false;
  const response = await sbFetch(
    "/rest/v1/polls?id=eq." + encodeURIComponent(pollId), {
      method: "PATCH",
      authenticated: true,
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({ active: false }),
    });
  if (response.ok) {
    const poll = (pollsServer || []).find((p) => p.id === pollId);
    if (poll) poll.active = false;
    fetchPolls._signature = null;
  }
  return response.ok;
}

async function crDeletePoll(pollId) {
  if (!isUnlocked()) return false;
  if (!(await ensureFreshCrToken())) return false;
  const response = await sbFetch(
    "/rest/v1/polls?id=eq." + encodeURIComponent(pollId),
    { method: "DELETE", authenticated: true });
  if (response.ok) {
    pollsServer = (pollsServer || []).filter((p) => p.id !== pollId);
    pollVotesServer = pollVotesServer.filter((v) => v.poll_id !== pollId);
    fetchPolls._signature = null;
  }
  return response.ok;
}

function renderPollCreate() {
  const overlay = document.getElementById("pollOverlay");
  const sheet = document.getElementById("pollSheet");
  if (!overlay || !sheet) return;
  overlay.hidden = !pollCreateOpen;
  if (!pollCreateOpen) return;
  const optionsHtml = pollCreateState.options.map((option, i) =>
    '<div class="poll-option-row"><div class="field grow">' +
    '<label for="pollOption' + i + '">' + esc(t("pollOption")) + " " +
    esc(num(i + 1)) + "</label>" +
    '<input id="pollOption' + i + '" name="option" maxlength="120" value="' +
    esc(option) + '"></div>' +
    (pollCreateState.options.length > 2
      ? '<button type="button" class="icon-btn" data-action="poll-option-remove" ' +
        'data-index="' + i + '" aria-label="' + esc(t("removeOption")) +
        '">✕</button>'
      : "") +
    "</div>").join("");
  sheet.innerHTML =
    '<div class="sheet-head"><h2>📊 ' + esc(t("createPoll")) + "</h2>" +
    '<button type="button" class="icon-btn" data-action="poll-create-close" ' +
    'aria-label="' + esc(t("close")) + '">✕</button></div>' +
    (pollNotice
      ? '<div class="notice notice-' + esc(pollNotice.kind) + '" role="status">' +
        esc(pollNotice.text) + "</div>"
      : "") +
    '<form id="pollCreateForm">' +
    '<div class="field"><label for="pollQuestion">' + esc(t("pollQuestion")) +
    '</label><input id="pollQuestion" name="question" required maxlength="200" ' +
    'placeholder="' + esc(t("pollQuestionPlaceholder")) + '" value="' +
    esc(pollCreateState.question || "") + '"></div>' +
    optionsHtml +
    (pollCreateState.options.length < 6
      ? '<button type="button" class="btn btn-secondary btn-small" ' +
        'data-action="poll-option-add">' + esc(t("addOption")) + "</button>"
      : "") +
    '<fieldset class="poll-visibility"><legend>' + esc(t("pollVisibility")) +
    "</legend>" +
    '<label class="radio-row"><input type="radio" name="showVoters" value="show"' +
    (pollCreateState.showVoters ? " checked" : "") + "> <span><strong>" +
    esc(t("pollShowVoters")) + "</strong><br><span class=\"meta\">" +
    esc(t("pollShowVotersHelp")) + "</span></span></label>" +
    '<label class="radio-row"><input type="radio" name="showVoters" value="hide"' +
    (pollCreateState.showVoters ? "" : " checked") + "> <span><strong>" +
    esc(t("pollHideVoters")) + "</strong><br><span class=\"meta\">" +
    esc(t("pollHideVotersHelp")) + "</span></span></label></fieldset>" +
    '<button type="submit" class="btn">' + esc(t("publishPoll")) +
    "</button></form>";
}

function syncPollCreateFromDom() {
  const question = document.getElementById("pollQuestion");
  if (question) pollCreateState.question = question.value;
  const inputs = document.querySelectorAll('#pollCreateForm input[name="option"]');
  if (inputs.length) {
    pollCreateState.options = Array.from(inputs, (input) => input.value);
  }
  const chosen = document.querySelector(
    '#pollCreateForm input[name="showVoters"]:checked');
  if (chosen) pollCreateState.showVoters = chosen.value === "show";
}

function openPollCreate(location) {
  pollCreateState = { location, question: "", options: ["", ""], showVoters: false };
  pollNotice = null;
  pollCreateOpen = true;
  renderPollCreate();
  const q = document.getElementById("pollQuestion");
  if (q) q.focus();
}

function closePollCreate() {
  pollCreateOpen = false;
  renderPollCreate();
}

/* ---------------- Student auth / profile sheet ---------------- */

function renderProfileButton() {
  const btn = document.getElementById("profileButton");
  if (!btn) return;
  const session = studentSession();
  btn.innerHTML = session
    ? avatarHtml(session.name || session.student_id, session.photo_url, "avatar-btn")
    : '<span class="profile-btn-icon" aria-hidden="true">👤</span>';
  btn.setAttribute("aria-label", session ? t("profile") : t("studentLoginTitle"));
  btn.title = session
    ? (session.name || session.student_id)
    : t("studentLoginTitle");
}

function renderAuth() {
  const overlay = document.getElementById("authOverlay");
  const sheet = document.getElementById("authSheet");
  if (!overlay || !sheet) return;
  overlay.hidden = !authOpen;
  renderProfileButton();
  if (!authOpen) return;
  const session = studentSession();
  const noticeHtml = authNotice
    ? '<div class="notice notice-' + esc(authNotice.kind) + '" role="status">' +
      esc(authNotice.text) + "</div>"
    : "";
  const head = (title) =>
    '<div class="sheet-head"><h2>' + esc(title) + "</h2>" +
    '<button type="button" class="icon-btn" data-action="auth-close" ' +
    'aria-label="' + esc(t("close")) + '">✕</button></div>';

  if (authMode === "profile" && session) {
    sheet.innerHTML = head(t("profile")) + noticeHtml +
      '<div class="profile-head">' +
      avatarHtml(session.name || session.student_id, session.photo_url, "avatar-lg") +
      '<div><div class="profile-name">' + esc(session.name || "") + "</div>" +
      '<div class="meta">' + esc(t("studentIdLabel")) + ": " +
      esc(num(session.student_id)) + "</div></div></div>" +
      '<form id="profilePhotoForm"><div class="field"><label for="profilePhoto">' +
      esc(t("profilePhoto")) + '</label>' +
      '<input id="profilePhoto" name="photo" type="file" accept="image/*"></div>' +
      '<button type="submit" class="btn btn-secondary">' +
      esc(t("changePhoto")) + "</button></form>" +
      '<form id="profileNameForm" style="margin-top:1rem">' +
      '<div class="field"><label for="profileName">' + esc(t("yourName")) +
      '</label><input id="profileName" name="name" required maxlength="60" value="' +
      esc(session.name || "") + '"></div>' +
      '<button type="submit" class="btn btn-secondary">' + esc(t("saveName")) +
      "</button></form>" +
      '<button type="button" class="btn btn-danger" data-action="student-logout" ' +
      'style="margin-top:1rem">' + esc(t("logout")) + "</button>";
    return;
  }

  if (authMode === "setup" && pendingStudentRow) {
    sheet.innerHTML = head(t("studentPinSetupTitle")) + noticeHtml +
      "<p>" + esc(t("studentPinSetupHelp")) + "</p>" +
      '<p class="meta">' + esc(t("studentIdLabel")) + ": <code>" +
      esc(pendingStudentRow.student_id) + "</code></p>" +
      '<form id="studentSetupForm">' +
      '<div class="field"><label for="setupName">' + esc(t("yourName")) +
      '</label><input id="setupName" name="name" required maxlength="60" ' +
      'autocomplete="name" value="' + esc(pendingStudentRow.name || "") + '"></div>' +
      '<div class="field"><label for="setupPin">' + esc(t("studentPin")) +
      '</label><input id="setupPin" name="pin" type="password" required ' +
      'inputmode="numeric" autocomplete="new-password" maxlength="8"></div>' +
      '<div class="field"><label for="setupConfirm">' + esc(t("confirmPin")) +
      '</label><input id="setupConfirm" name="confirm" type="password" required ' +
      'inputmode="numeric" autocomplete="new-password" maxlength="8"></div>' +
      '<button type="submit" class="btn">' + esc(t("setPinAndLogin")) +
      "</button></form>";
    return;
  }

  sheet.innerHTML = head(t("studentLoginTitle")) + noticeHtml +
    "<p>" + esc(t("studentLoginHelp")) + "</p>" +
    '<form id="studentLoginForm">' +
    '<div class="field"><label for="studentIdInput">' + esc(t("studentIdLabel")) +
    '</label><input id="studentIdInput" name="studentId" required ' +
    'autocomplete="username" placeholder="221-15-0001"></div>' +
    '<div class="field"><label for="studentPinInput">' + esc(t("studentPin")) +
    '</label><input id="studentPinInput" name="pin" type="password" ' +
    'inputmode="numeric" autocomplete="current-password" maxlength="8"></div>' +
    '<button type="submit" class="btn">' + esc(t("studentLoginButton")) +
    "</button></form>";
}

function openAuth() {
  authOpen = true;
  authNotice = null;
  authMode = studentSession() ? "profile" : "login";
  setMenuOpen(false);
  renderAuth();
}

function closeAuth() {
  authOpen = false;
  pendingStudentRow = null;
  renderAuth();
}

function authErrorFor(status) {
  const map = {
    "not-found": t("idNotInList"),
    "wrong-pin": t("wrongPin"),
    "invalid-pin": t("pinInvalid"),
    "pin-mismatch": t("pinMismatch"),
    "name-required": t("nameRequired"),
  };
  return map[status] || t("loginFailed");
}


/* ------------------------------------------------------------------ */
/* 3-dot menu, about dialog, discussion forum                          */
/*                                                                     */
/* The forum is the one student write: messages go to the shared       */
/* Supabase table public.forum_messages (public read + insert with a   */
/* name, delete only for the authenticated CR). Notices stay CR-only.  */
/* ------------------------------------------------------------------ */

function menuHtml() {
  const unread = unreadNotifications().length;
  const item = (action, icon, label, extra) =>
    '<button type="button" role="menuitem" class="menu-item" data-action="' +
    action + '"' + (extra || "") + '><span class="menu-icon" aria-hidden="true">' +
    icon + "</span><span>" + esc(label) + "</span></button>";
  return '<div class="menu-lang"><span class="menu-lang-label">' +
    esc(t("menuLanguage")) + '</span><div class="menu-lang-toggle" role="group" ' +
    'aria-label="' + esc(t("menuLanguage")) + '">' +
    '<button type="button" data-action="menu-lang" data-lang="en" aria-pressed="' +
    String(lang === "en") + '">English</button>' +
    '<button type="button" data-action="menu-lang" data-lang="bn" aria-pressed="' +
    String(lang === "bn") + '">বাংলা</button></div></div>' +
    '<div class="menu-theme"><span class="menu-theme-label">' +
    esc(t("menuTheme")) + '</span><div class="menu-theme-toggle" role="group" ' +
    'aria-label="' + esc(t("menuTheme")) + '">' +
    ["light", "dark", "auto"].map((choice) =>
      '<button type="button" data-action="menu-theme" data-theme="' + choice +
      '" aria-pressed="' + String(themeChoice === choice) + '">' +
      esc(t("theme" + choice[0].toUpperCase() + choice.slice(1))) +
      "</button>").join("") +
    "</div></div>" +
    item("menu-student", "🎓", studentSession()
      ? t("profile") + " · " + (studentSession().name || studentSession().student_id)
      : t("studentLoginTitle")) +
    item("menu-panel", "🔐", t("panel") + (isUnlocked() ? " 🔓" : "")) +
    item("menu-notifications", "🔔", t("notificationsTitle") +
      (unread ? " (" + num(unread) + ")" : "")) +
    item("menu-forum", "💬", t("discussionForum")) +
    (installPromptEvent && !isStandaloneApp()
      ? item("menu-install", "📲", t("installApp")) : "") +
    item("menu-update", "🔄", t("checkUpdates")) +
    updateNotificationsMenuItem() +
    instantNotificationsMenuItem() +
    notificationStatusHtml() +
    item("menu-about", "ℹ️", t("about"));
}

function updateNotificationsMenuItem() {
  const state = updateNotificationsState();
  const stateLabel = t("updateNotifications" +
    (state === "on" ? "On" :
     state === "denied" ? "Denied" :
     state === "unsupported" ? "Unsupported" : "Off"));
  return '<button type="button" role="menuitemcheckbox" class="menu-item" ' +
    'data-action="menu-update-notifications" aria-checked="' +
    String(state === "on") + '"><span class="menu-icon" aria-hidden="true">' +
    '🔔</span><span class="menu-item-label">' +
    esc(t("updateNotifications")) + '</span>' +
    '<span class="menu-state-pill' + (state === "on" ? " is-on" : "") + '">' +
    esc(stateLabel) + "</span></button>";
}

/* uu-forum-notify-v1: instant-notification state in the ⋮ menu. */
function instantNotificationsMenuItem() {
  const state = instantNotificationsState();
  const stateLabel = t("updateNotifications" +
    (state === "on" ? "On" :
     state === "denied" ? "Denied" :
     state === "unsupported" ? "Unsupported" : "Off"));
  return '<button type="button" role="menuitemcheckbox" class="menu-item" ' +
    'data-action="menu-instant-notifications" aria-checked="' +
    String(state === "on") + '"><span class="menu-icon" aria-hidden="true">' +
    '⚡</span><span class="menu-item-label">' +
    esc(t("instantNotifications")) + '</span>' +
    '<span class="menu-state-pill' + (state === "on" ? " is-on" : "") + '">' +
    esc(stateLabel) + "</span></button>";
}

/* uu-menu-nav-update-v1: the dropdown is position:fixed (styles.css),
   anchored to the ⋮ button here. Fixed positioning takes it out of the
   header entirely, so no header row (section selector, CR panel
   button) can ever paint over it — the previous absolute dropdown
   lived inside the first header row's stacking context, and because
   .header-main's z-index rule lost to the later .header-inner rule,
   both rows shared one z-index and the later section row covered the
   menu's top rows. */
function positionMenu() {
  const btn = document.getElementById("menuButton");
  const drop = document.getElementById("menuDropdown");
  if (!btn || !drop || !menuOpen) return;
  const rect = btn.getBoundingClientRect
    ? btn.getBoundingClientRect() : { bottom: 64, right: 0 };
  const viewportWidth = window.innerWidth || 360;
  const viewportHeight = window.innerHeight || 640;
  const top = Math.max(8, Math.min(rect.bottom + 8, viewportHeight - 120));
  const right = Math.max(12, viewportWidth - rect.right);
  drop.style.top = top + "px";
  drop.style.right = right + "px";
  drop.style.maxHeight = Math.max(180, viewportHeight - top - 12) + "px";
}

function renderMenu() {
  const btn = document.getElementById("menuButton");
  const drop = document.getElementById("menuDropdown");
  if (!btn || !drop) return;
  btn.setAttribute("aria-label", t("menu"));
  btn.setAttribute("aria-expanded", String(menuOpen));
  drop.hidden = !menuOpen;
  drop.innerHTML = menuHtml();
  if (menuOpen) positionMenu();
  const fab = document.getElementById("forumFab");
  if (fab) {
    fab.setAttribute("aria-label", t("forumOpen"));
    fab.title = t("discussionForum");
  }
}

function setMenuOpen(open) {
  menuOpen = open;
  renderMenu();
}

function renderAbout() {
  const overlay = document.getElementById("aboutOverlay");
  if (!overlay) return;
  overlay.hidden = !aboutOpen;
  if (!aboutOpen) return;
  document.getElementById("aboutSheet").innerHTML =
    '<div class="sheet-head"><h2>' + esc(t("aboutTitle")) + "</h2>" +
    '<button type="button" class="icon-btn" data-action="close-about" aria-label="' +
    esc(t("close")) + '">✕</button></div><p>' + esc(t("aboutBody")) + "</p>" +
    '<p>' + esc(t("installHelp")) + "</p>" +
    '<p>' + esc(t("notificationsHelp")) + "</p>" +
    '<p>' + esc(t("forumHelp")) + "</p>" +
    '<p>' + esc(t("headlineHelp")) + "</p>" +
    '<p>' + esc(t("updateHelp")) + "</p>" +
    '<p><button type="button" class="btn btn-small" ' +
    'data-action="menu-update">🔄 ' + esc(t("checkUpdates")) +
    "</button></p>" +
    '<p class="about-version">' + esc(t("appVersion")) + ": " +
    esc(APP_RELEASE_DATE + " · " + APP_VERSION) + "</p>";
}

function forumSavedName() {
  try { return localStorage.getItem(FORUM_NAME_KEY) || ""; } catch (err) { return ""; }
}

async function fetchForumMessages() {
  /* uu-forum-ui-v2: try the pinned column (schema section 11) first;
     before that SQL runs, fall back gracefully and hide pin UI. */
  let response = await sbFetch(
    "/rest/v1/forum_messages?select=id,name,message,student_id,photo_url,created_at,pinned" +
    "&order=created_at.desc&limit=200");
  if (response.ok) {
    forumPinSupported = true;
  } else {
    forumPinSupported = false;
    response = await sbFetch(
      "/rest/v1/forum_messages?select=id,name,message,student_id,photo_url,created_at" +
      "&order=created_at.desc&limit=200");
  }
  if (!response.ok) {
    // Older schema without student_id/photo_url columns.
    response = await sbFetch(
      "/rest/v1/forum_messages?select=id,name,message,created_at" +
      "&order=created_at.desc&limit=200");
  }
  if (!response.ok) throw new Error("forum fetch " + response.status);
  const rows = await response.json();
  return (rows || []).slice().reverse(); // oldest first, chat order
}

function markForumSeen() {
  const latest = forumMessagesServer && forumMessagesServer.length
    ? forumMessagesServer[forumMessagesServer.length - 1].created_at : null;
  if (latest) {
    try { localStorage.setItem(FORUM_SEEN_KEY, latest); } catch (err) { /* ignore */ }
  }
  const dot = document.getElementById("forumFabDot");
  if (dot) dot.hidden = true;
}

/* uu-forum-notify-v1: while the app is open but the forum is closed,
   check the latest messages every 10s (boot wiring) so new forum
   messages alert promptly even before the realtime publication SQL
   is run. Also drives the FAB unread dot. */
async function checkForumUnread() {
  try {
    let response = await sbFetch(
      "/rest/v1/forum_messages?select=id,name,message,student_id,created_at" +
      "&order=created_at.desc&limit=5");
    if (!response.ok) {
      response = await sbFetch(
        "/rest/v1/forum_messages?select=id,name,message,created_at" +
        "&order=created_at.desc&limit=5");
    }
    if (!response.ok) return;
    const rows = (await response.json()) || [];
    if (!forumOpen) handleNewForumMessages(rows.slice().reverse());
    const latest = rows[0] ? rows[0].created_at : null;
    let seen = null;
    try { seen = localStorage.getItem(FORUM_SEEN_KEY); } catch (err) { /* ignore */ }
    const dot = document.getElementById("forumFabDot");
    if (dot) dot.hidden = forumOpen || !(latest && (!seen || latest > seen));
  } catch (err) { /* offline: no dot, no alert */ }
}

/* ------------------------------------------------------------------ */
/* Forum attachments (uu-forum-notify-v1)                              */
/*                                                                     */
/* forum_messages has no attachment columns, and adding them would    */
/* need a dashboard SQL run before anything worked. Instead the       */
/* attachment is encoded as a marker prefix in the message body,      */
/* which every client parses back into a photo/file bubble:           */
/*   [[uu-attach:image:<public-url>]]\n<optional caption>             */
/*   [[uu-attach:file:<public-url>|<encoded-name>|<size>]]\n<caption> */
/* Files live in the profile-photos bucket under forum/ (its RLS       */
/* already allows public insert, unlike CR-only class-notes). The     */
/* parser only accepts URLs from that exact public prefix, so a       */
/* crafted marker cannot inject arbitrary external images. The DB     */
/* 500-character message limit still applies, so captions are         */
/* length-checked against the encoded marker before sending.          */
/* ------------------------------------------------------------------ */

const FORUM_ATTACH_PREFIX = "[[uu-attach:";
const FORUM_FILE_MAX_BYTES = 10 * 1024 * 1024;
const FORUM_FILE_EXTENSIONS = [
  "pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "txt", "zip",
];

function forumAttachmentUrlPrefix() {
  return SUPABASE_URL + "/storage/v1/object/public/" +
    SUPABASE_PHOTOS_BUCKET + "/forum/";
}

function encodeForumAttachment(attachment, caption) {
  const cleanCaption = String(caption || "").trim();
  let marker;
  if (attachment.kind === "image") {
    marker = FORUM_ATTACH_PREFIX + "image:" + attachment.url + "]]";
  } else {
    marker = FORUM_ATTACH_PREFIX + "file:" + attachment.url + "|" +
      encodeURIComponent(attachment.name || "file") + "|" +
      String(attachment.size || 0) + "]]";
  }
  return cleanCaption ? marker + "\n" + cleanCaption : marker;
}

function parseForumAttachment(message) {
  const text = String(message || "");
  if (!text.startsWith(FORUM_ATTACH_PREFIX)) return null;
  const match = text.match(
    /^\[\[uu-attach:(image|file):([^\]|]+)(?:\|([^|\]]*)\|(\d+))?\]\](?:\n([\s\S]*))?$/);
  if (!match) return null;
  const url = match[2];
  if (!url.startsWith(forumAttachmentUrlPrefix())) return null;
  let name = "";
  try { name = decodeURIComponent(match[3] || ""); } catch (err) { name = match[3] || ""; }
  return {
    kind: match[1],
    url,
    name,
    size: Number(match[4] || 0),
    caption: (match[5] || "").trim(),
  };
}

function formatFileSize(bytes) {
  const size = Number(bytes || 0);
  if (!size) return "";
  if (size < 1024) return num(size) + " B";
  if (size < 1024 * 1024) return num(Math.round(size / 1024)) + " KB";
  return num((size / (1024 * 1024)).toFixed(1)) + " MB";
}

function forumFileExtension(name) {
  const match = String(name || "").toLowerCase().match(/\.([a-z0-9]+)$/);
  return match ? match[1] : "";
}

/* Deterministic storage path, so the public URL (and therefore the
   encoded marker + caption length) is known before uploading. */
function forumAttachmentPath(extension) {
  return "forum/" + new Date().toISOString().slice(0, 10) + "-" +
    uid() + "." + extension;
}

async function uploadForumAttachment(blob, path, contentType) {
  const response = await fetch(
    SUPABASE_URL + "/storage/v1/object/" + SUPABASE_PHOTOS_BUCKET +
    "/" + path, {
      method: "POST",
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        Authorization: "Bearer " + SUPABASE_PUBLISHABLE_KEY,
        "Content-Type": contentType || "application/octet-stream",
        "x-upsert": "false",
      },
      body: blob,
    });
  if (!response.ok) throw new Error("attachment upload " + response.status);
  return SUPABASE_URL + "/storage/v1/object/public/" +
    SUPABASE_PHOTOS_BUCKET + "/" + path;
}

/* WhatsApp-style sender name colours: stable per student. */
const FORUM_NAME_COLORS = [
  "#e91e63", "#9c27b0", "#3f51b5", "#009688",
  "#f57c00", "#c2185b", "#1976d2", "#689f38",
];
function forumNameColor(seed) {
  const text = String(seed || "?");
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = ((hash << 5) - hash + text.charCodeAt(i)) | 0;
  }
  return FORUM_NAME_COLORS[Math.abs(hash) % FORUM_NAME_COLORS.length];
}

/* Clock time inside the bubble, WhatsApp-style (Bengali numerals in
   Bangla mode via num()). */
function fmtClock(ts) {
  const d = new Date(ts);
  if (isNaN(d.getTime())) return "";
  let hours = d.getHours();
  const minutes = String(d.getMinutes()).padStart(2, "0");
  const suffix = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  return num(hours + ":" + minutes) + " " + suffix;
}

function forumDateSeparatorLabel(ts) {
  const d = new Date(ts);
  if (isNaN(d.getTime())) return "";
  const today = new Date();
  const startOf = (date) =>
    new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const diffDays = Math.round((startOf(today) - startOf(d)) / 86400000);
  if (diffDays === 0) return t("forumToday");
  if (diffDays === 1) return t("forumYesterday");
  return fmtDate(localISODate(d));
}

/* uu-forum-notify-v1: WhatsApp-style bubble — coloured sender name,
   photo/file attachment cards, clock time + sent tick inside the
   bubble, tail on the first bubble of a group (CSS). */
function forumBubbleHtml(msg, grouped) {
  const session = studentSession();
  const mine = !!(session && msg.student_id &&
    msg.student_id === session.student_id);
  const directoryEntry = msg.student_id ? studentsDirectory[msg.student_id] : null;
  const displayName = msg.name ||
    (directoryEntry && directoryEntry.name) || msg.student_id || "?";
  const photo = msg.photo_url ||
    (directoryEntry && directoryEntry.photo_url) || "";
  const attachment = msg.localAttachment || parseForumAttachment(msg.message);
  const caption = attachment
    ? (attachment.caption || "")
    : String(msg.message || "");
  const tick = mine
    ? ' <span class="chat-tick' + (msg.pending ? " pending" : "") +
      '" role="img" aria-label="' +
      esc(t(msg.pending ? "forumSending" : "forumSent")) + '">' +
      (msg.pending ? "🕐" : "✓") + "</span>"
    : "";
  const timeHtml = '<span class="chat-time">' +
    esc(fmtClock(msg.created_at)) + tick + "</span>";
  let contentHtml;
  if (attachment && attachment.kind === "image") {
    const imgSrc = attachment.previewUrl || attachment.url;
    contentHtml = '<button type="button" class="chat-photo" ' +
      'data-action="forum-view-photo" data-url="' + esc(imgSrc) +
      '" aria-label="' + esc(t("forumViewPhoto")) + '">' +
      '<img src="' + esc(imgSrc) + '" alt="' +
      esc(caption || t("forumPhotoMessage")) + '" loading="lazy">' +
      (caption ? "" : timeHtml) + "</button>" +
      (caption
        ? '<div class="chat-caption">' + esc(caption) + timeHtml + "</div>"
        : "");
  } else if (attachment && attachment.kind === "file") {
    const ext = forumFileExtension(attachment.name).toUpperCase();
    contentHtml = '<a class="chat-file" href="' + esc(attachment.url) +
      '" target="_blank" rel="noopener noreferrer" aria-label="' +
      esc(t("forumOpenFile")) + ": " + esc(attachment.name || "") + '">' +
      '<span class="chat-file-icon" aria-hidden="true">📄</span>' +
      '<span class="chat-file-text"><span class="chat-file-name">' +
      esc(attachment.name || t("forumFileMessage")) + "</span>" +
      '<span class="chat-file-meta">' +
      esc([formatFileSize(attachment.size), ext].filter(Boolean).join(" · ")) +
      "</span></span></a>" +
      '<div class="chat-caption">' +
      (caption ? esc(caption) : "") + timeHtml + "</div>";
  } else {
    contentHtml = '<span class="chat-text">' + esc(caption) + "</span>" +
      timeHtml;
  }
  return '<li class="chat-row' + (mine ? " mine" : "") +
    (grouped ? " grouped" : " first-in-group") +
    (msg.pending ? " pending" : "") +
    '" data-forum-item="message:' + esc(msg.id) + '">' +
    (mine ? "" : (grouped
      ? '<span class="chat-avatar-spacer" aria-hidden="true"></span>'
      : avatarHtml(displayName, photo, "chat-avatar-img"))) +
    '<div class="chat-bubble-wrap">' +
    '<div class="chat-bubble' +
    (attachment ? " has-attachment" : "") + '">' +
    (mine || grouped ? "" :
      '<div class="chat-name" style="color:' +
      forumNameColor(msg.student_id || displayName) + '">' +
      esc(displayName) + "</div>") +
    contentHtml + "</div>" +
    (isUnlocked() && !msg.pending
      ? '<div class="chat-meta">' +
        (forumPinSupported !== false
          ? '<button type="button" class="chat-pin' +
            (msg.pinned ? " pinned" : "") +
            '" data-action="forum-pin-toggle" data-kind="message" data-id="' +
            esc(msg.id) + '" aria-pressed="' + String(!!msg.pinned) +
            '" aria-label="' +
            esc(t(msg.pinned ? "forumUnpin" : "forumPin")) +
            '" title="' + esc(t(msg.pinned ? "forumUnpin" : "forumPin")) +
            '">📌</button>'
          : "") +
        '<button type="button" class="chat-delete" ' +
        'data-action="forum-delete-msg" data-id="' + esc(msg.id) +
        '" aria-label="' + esc(t("forumDeleteMessage")) +
        '" title="' + esc(t("forumDeleteMessage")) + '">🗑</button></div>'
      : "") +
    "</div></li>";
}

/* uu-forum-ui-v2: a forum poll as a bigger chat bubble — sender
   avatar/name, poll card inside, clock time below. */
function forumPollBubbleHtml(poll) {
  const session = studentSession();
  const mine = !!(session && poll.created_by &&
    poll.created_by === session.student_id);
  const creator = poll.created_by && studentsDirectory[poll.created_by];
  const displayName = (creator && creator.name) || poll.created_by || "?";
  const photo = (creator && creator.photo_url) || "";
  return '<li class="chat-row chat-row-poll' + (mine ? " mine" : "") +
    ' first-in-group" data-forum-item="poll:' + esc(poll.id) + '">' +
    (mine ? "" : avatarHtml(displayName, photo, "chat-avatar-img")) +
    '<div class="chat-bubble-wrap chat-poll-wrap">' +
    '<div class="chat-bubble chat-poll-bubble">' +
    (mine ? "" :
      '<div class="chat-name" style="color:' +
      forumNameColor(poll.created_by || displayName) + '">' +
      esc(displayName) + "</div>") +
    pollCardHtml(poll, { chat: true }) +
    '<div class="chat-caption"><span class="chat-time">' +
    esc(fmtClock(poll.created_at)) + "</span></div>" +
    "</div></div></li>";
}

/* uu-forum-ui-v2: ONE stream — messages and forum polls merged by
   created_at, newest at the bottom, date separators across both.
   (Was: poll block pinned on top + messages below.) */
function forumListHtml() {
  const polls = forumPollsList();
  if (forumMessagesServer === null && !forumLoadError && !polls.length) {
    return '<div class="empty">' + esc(t("forumLoading")) + "</div>";
  }
  if (forumLoadError && !forumMessagesServer && !polls.length) {
    return '<div class="notice notice-error" role="status">' + esc(t("forumError")) +
      ' <button type="button" class="btn btn-secondary btn-small" ' +
      'data-action="forum-retry">' + esc(t("retryConnection")) + "</button></div>";
  }
  const items = forumStreamItems();
  if (!items.length) {
    return '<div class="empty">' + esc(t("forumEmpty")) + "</div>";
  }
  let previous = null;
  let previousDay = "";
  const rows = items.map((item) => {
    const day = localISODate(new Date(item.at));
    let separator = "";
    if (day !== previousDay) {
      separator = '<li class="chat-date-separator" aria-hidden="true"><span>' +
        esc(forumDateSeparatorLabel(item.at)) + "</span></li>";
    }
    previousDay = day;
    if (item.kind === "poll") {
      previous = null; // a poll breaks message grouping
      return separator + forumPollBubbleHtml(item.poll);
    }
    const msg = item.msg;
    const sameSender = previous &&
      ((msg.student_id && previous.student_id === msg.student_id) ||
        (!msg.student_id && previous.name === msg.name));
    const closeInTime = previous &&
      Math.abs(new Date(msg.created_at) - new Date(previous.created_at)) < 5 * 60000;
    const grouped = !!(sameSender && closeInTime && !separator);
    previous = msg;
    return separator + forumBubbleHtml(msg, grouped);
  }).join("");
  return '<ul class="chat-list">' + rows + "</ul>";
}

const forumStreamHtml = forumListHtml;

/* uu-chat-clear-v2: is this text just a stale copy of the message that
   was sent moments ago (left behind by a re-render), rather than new
   typing? Only within 10s of sending and only if the student has not
   typed in the box since — genuinely new typing is never erased, even
   if it happens to be the same words typed again. */
function forumTextIsStaleSent(text) {
  return !!lastSentForumMessage && !forumTypedSinceSend &&
    String(text || "").trim() === lastSentForumMessage &&
    Date.now() - lastSentForumAt <= 10000;
}

/* uu-chat-clear-v2, final defence after a successful post: if the live
   box (or the saved draft) still holds exactly the sent message and the
   student has not typed anything new since, clear both. */
function clearForumComposerAfterSend(sentMessage) {
  if (forumTypedSinceSend) return;
  const el = document.getElementById("forumMessage");
  if (el && el.value.trim() === sentMessage) el.value = "";
  if (forumDraft.message.trim() === sentMessage) forumDraft.message = "";
}

/* uu-forum-ui-v2 scroll helpers. Root cause of "sent message jumps
   to old messages": every render replaced the whole sheet HTML, so
   the new scroll box started at scrollTop 0, and CSS
   scroll-behavior:smooth then ANIMATED from the top down to the
   bottom — and any reconcile/realtime re-render mid-animation
   restarted it from the top. Fix: explicit stick-to-bottom state,
   instant (non-smooth) pinning after layout + late image loads, and
   message-anchored restore while reading history. */
function forumNearBottom(el) {
  return !el ||
    el.scrollHeight - el.scrollTop - el.clientHeight < 120;
}

function pinForumToBottom(scroll) {
  if (!scroll) return;
  scroll.scrollTop = scroll.scrollHeight;
}

function renderForum() {
  const overlay = document.getElementById("forumOverlay");
  const sheet = document.getElementById("forumSheet");
  if (!overlay || !sheet) return;
  overlay.hidden = !forumOpen;
  if (!forumOpen) return;
  const session = studentSession();
  // Preserve draft + focus across re-renders (uu-chat-clear-v2).
  const msgInput = document.getElementById("forumMessage");
  const capturedStale = !!(msgInput && !forumSuppressDraftCapture &&
    forumTextIsStaleSent(msgInput.value));
  if (msgInput && !forumSuppressDraftCapture) {
    forumDraft.message = capturedStale ? "" : msgInput.value;
  }
  forumSuppressDraftCapture = false;
  if (forumTextIsStaleSent(forumDraft.message)) forumDraft.message = "";
  const activeId = document.activeElement && document.activeElement.id;
  const selStart = msgInput && activeId === "forumMessage" && !capturedStale
    ? msgInput.selectionStart : null;

  /* Decide BEFORE replacing the DOM: stick to the newest message, or
     anchor to the message currently on screen. */
  const oldScroll = document.getElementById("forumScroll");
  const stick = forumScrollForce || forumStickToBottom ||
    forumNearBottom(oldScroll);
  let anchor = null;
  const oldScrollTop = oldScroll ? oldScroll.scrollTop : 0;
  if (!stick && oldScroll && oldScroll.querySelectorAll) {
    const items = oldScroll.querySelectorAll("[data-forum-item]");
    for (let i = 0; i < items.length; i++) {
      const el = items[i];
      if (el.offsetTop + el.offsetHeight > oldScroll.scrollTop) {
        anchor = {
          key: el.getAttribute("data-forum-item"),
          delta: el.offsetTop - oldScroll.scrollTop,
        };
        break;
      }
    }
  }

  /* uu-forum-notify-v1: WhatsApp-style composer — 📎 attach button
     before the message box opens a sheet (photo / PDF-file / poll);
     a chosen attachment previews above the box with an optional
     caption in the box itself. */
  const attachSheetHtml =
    '<div class="forum-attach-sheet" id="forumAttachSheet"' +
    (forumAttachOpen ? "" : " hidden") + ' role="menu" aria-label="' +
    esc(t("forumAttach")) + '">' +
    '<button type="button" class="forum-attach-option" role="menuitem" ' +
    'data-action="forum-attach-photo">' +
    '<span class="forum-attach-icon attach-photo" aria-hidden="true">📷</span>' +
    "<span>" + esc(t("attachPhoto")) + "</span></button>" +
    '<button type="button" class="forum-attach-option" role="menuitem" ' +
    'data-action="forum-attach-file">' +
    '<span class="forum-attach-icon attach-file" aria-hidden="true">📄</span>' +
    "<span>" + esc(t("attachFile")) + "</span></button>" +
    '<button type="button" class="forum-attach-option" role="menuitem" ' +
    'data-action="poll-create-open" data-location="forum">' +
    '<span class="forum-attach-icon attach-poll" aria-hidden="true">📊</span>' +
    "<span>" + esc(t("attachPoll")) + "</span></button></div>";
  const pendingHtml = pendingAttachment
    ? '<div class="forum-pending-attachment">' +
      (pendingAttachment.kind === "image" && pendingAttachment.previewUrl
        ? '<img class="forum-pending-thumb" src="' +
          esc(pendingAttachment.previewUrl) + '" alt="">'
        : '<span class="chat-file-icon" aria-hidden="true">📄</span>') +
      '<span class="forum-pending-text"><span class="chat-file-name">' +
      esc(pendingAttachment.name || t("forumPhotoMessage")) + "</span>" +
      '<span class="chat-file-meta">' +
      esc(formatFileSize(pendingAttachment.size)) +
      (forumAttachmentSending ? " · " + esc(t("attachSending")) : "") +
      "</span></span>" +
      '<button type="button" class="icon-btn" data-action="forum-attach-remove" ' +
      'aria-label="' + esc(t("attachRemove")) + '"' +
      (forumAttachmentSending ? " disabled" : "") + ">✕</button></div>"
    : "";
  const composerHtml = session
    ? '<form id="forumForm" class="forum-form">' +
      attachSheetHtml + pendingHtml +
      '<div class="forum-send-row">' +
      '<button type="button" class="forum-attach-btn" ' +
      'data-action="forum-attach-toggle" aria-haspopup="menu" ' +
      'aria-expanded="' + String(forumAttachOpen) + '" aria-label="' +
      esc(t("forumAttach")) + '" title="' + esc(t("forumAttach")) + '"' +
      (forumAttachmentSending ? " disabled" : "") + ">📎</button>" +
      '<div class="field grow">' +
      '<label class="sr-only" for="forumMessage">' + esc(t("forumMessage")) +
      "</label>" +
      '<textarea id="forumMessage" name="message" rows="1" maxlength="' +
      FORUM_MESSAGE_MAX + '" placeholder="' +
      esc(pendingAttachment
        ? t("attachCaptionPlaceholder") : t("forumMessagePlaceholder")) +
      '">' + esc(forumDraft.message) + "</textarea></div>" +
      '<input type="file" id="forumPhotoInput" accept="image/*" hidden>' +
      '<input type="file" id="forumFileInput" hidden accept="' +
      '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip,' +
      'application/pdf,application/msword,' +
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document,' +
      'text/plain,application/zip">' +
      '<button type="submit" class="btn forum-send-btn" aria-label="' +
      esc(t("forumSend")) + '"' +
      (forumAttachmentSending ? " disabled" : "") + ">➤</button></div></form>"
    : '<div class="forum-login-prompt"><p class="meta">' +
      esc(t("loginToPost")) + "</p>" +
      '<button type="button" class="btn" data-action="menu-student">🎓 ' +
      esc(t("studentLoginTitle")) + "</button></div>";

  /* uu-forum-ui-v2: slim WhatsApp header — no explanatory notice
     block above the messages. Errors sit above the composer. */
  const memberCount = Object.keys(studentsDirectory || {}).length;
  sheet.innerHTML =
    '<div class="sheet-head forum-head">' +
    '<span class="forum-head-avatar" aria-hidden="true">💬</span>' +
    '<div class="grow"><h2>' + esc(t("discussionForum")) + "</h2>" +
    (memberCount
      ? '<p class="meta">' + esc(num(memberCount)) + " " +
        esc(t("forumMembersWord")) + "</p>"
      : "") +
    "</div>" +
    '<button type="button" class="icon-btn" data-action="forum-close" aria-label="' +
    esc(t("close")) + '">✕</button></div>' +
    forumPinnedBarHtml() +
    '<div class="chat-scroll-wrap">' +
    '<div class="chat-scroll" id="forumScroll">' +
    forumListHtml() + "</div>" +
    '<button type="button" class="chat-scroll-bottom" id="forumScrollBottom" ' +
    'data-action="forum-scroll-bottom" aria-label="' +
    esc(t("forumScrollBottom")) + '" title="' + esc(t("forumScrollBottom")) +
    '" hidden>⌄' +
    (forumUnreadWhileScrolled > 0
      ? '<span class="chat-scroll-badge">' +
        esc(num(forumUnreadWhileScrolled)) + "</span>"
      : "") +
    "</button></div>" +
    (forumNotice
      ? '<div class="notice notice-' + esc(forumNotice.kind) +
        ' forum-notice-inline" role="status">' +
        esc(forumNotice.text) + "</div>"
      : "") +
    composerHtml +
    (forumPhotoLightboxUrl
      ? '<div class="forum-lightbox" role="dialog" aria-modal="true" ' +
        'aria-label="' + esc(t("forumViewPhoto")) + '">' +
        '<button type="button" class="icon-btn forum-lightbox-close" ' +
        'data-action="forum-photo-close" aria-label="' + esc(t("close")) +
        '">✕</button><img src="' + esc(forumPhotoLightboxUrl) +
        '" alt="' + esc(t("forumPhotoMessage")) + '"></div>'
      : "");

  const scroll = document.getElementById("forumScroll");
  if (scroll) {
    const updateScrollButton = () => {
      const btn = document.getElementById("forumScrollBottom");
      if (!btn) return;
      const atBottom = forumNearBottom(scroll);
      if (atBottom) forumUnreadWhileScrolled = 0;
      btn.hidden = atBottom;
      const badge = btn.querySelector(".chat-scroll-badge");
      if (badge) {
        badge.textContent = num(forumUnreadWhileScrolled);
        badge.hidden = forumUnreadWhileScrolled <= 0;
      }
    };
    if (stick) {
      /* Instant pin (no smooth animation from the top), then re-pin
         after layout and as lazy images land — the sent message
         stays at the bottom, never flashes old messages. */
      forumStickToBottom = true;
      forumUnreadWhileScrolled = 0;
      pinForumToBottom(scroll);
      const repin = () => {
        if (forumOpen && forumStickToBottom) {
          pinForumToBottom(document.getElementById("forumScroll"));
          updateScrollButton();
        }
      };
      if (typeof requestAnimationFrame === "function") {
        requestAnimationFrame(repin);
      }
      setTimeout(repin, 60);
      setTimeout(repin, 350);
      if (scroll.querySelectorAll) {
        scroll.querySelectorAll("img").forEach((img) => {
          if (img.addEventListener && !img.complete) {
            img.addEventListener("load", repin);
          }
        });
      }
    } else if (anchor && scroll.querySelector) {
      const el = scroll.querySelector(
        '[data-forum-item="' + anchor.key + '"]');
      scroll.scrollTop = el ? el.offsetTop - anchor.delta : oldScrollTop;
    } else {
      scroll.scrollTop = oldScrollTop;
    }
    if (scroll.addEventListener) {
      scroll.addEventListener("scroll", () => {
        /* The student's own scrolling is the source of truth. */
        forumStickToBottom = forumNearBottom(scroll);
        updateScrollButton();
      });
    }
    updateScrollButton();
  }
  forumScrollForce = false;
  if (activeId === "forumMessage") {
    const el = document.getElementById(activeId);
    if (el) {
      el.focus();
      if (selStart !== null && el.setSelectionRange) {
        try { el.setSelectionRange(selStart, selStart); } catch (err) { /* ignore */ }
      }
      /* Keyboard opening shrinks the sheet: keep the bottom visible. */
      if (forumStickToBottom) {
        setTimeout(() => pinForumToBottom(
          document.getElementById("forumScroll")), 80);
      }
    }
  }
}

async function refreshForum() {
  try {
    const [rows, pollsChanged] = await Promise.all([
      fetchForumMessages(),
      fetchPolls().catch(() => false),
    ]);
    const before = (forumMessagesServer || [])
      .map((m) => m.id + (m.pending ? "p" : "")).join(",");
    const beforeIds = new Set((forumMessagesServer || []).map((m) => m.id));
    const pending = (forumMessagesServer || []).filter((m) => m.pending);
    forumMessagesServer = rows.concat(pending.filter((p) =>
      !rows.some((r) => r.student_id === p.student_id &&
        r.message === p.message &&
        Math.abs(new Date(r.created_at) - new Date(p.created_at)) < 60000)));
    forumLoadError = false;
    /* uu-forum-notify-v1: alert on new messages from other students
       (suppressed while the forum is open and visible). */
    handleNewForumMessages(rows);
    if (forumOpen) {
      markForumSeen();
      /* Count new messages from others while scrolled up reading. */
      const session = studentSession();
      if (!forumStickToBottom) {
        forumUnreadWhileScrolled += rows.filter((m) =>
          !beforeIds.has(m.id) &&
          !(session && m.student_id === session.student_id)).length;
      }
      const after = forumMessagesServer
        .map((m) => m.id + (m.pending ? "p" : "")).join(",");
      if (after !== before || pollsChanged ||
          !document.getElementById("forumScroll")) {
        renderForum();
      }
    }
    return true;
  } catch (err) {
    forumLoadError = true;
    if (forumOpen && !forumMessagesServer) renderForum();
    return false;
  }
}

function openForum() {
  forumOpen = true;
  forumNotice = null;
  forumAttachOpen = false;
  forumPhotoLightboxUrl = null;
  forumUnreadWhileScrolled = 0;
  forumStickToBottom = true; // uu-forum-ui-v2: open at latest message
  forumScrollForce = true;
  setMenuOpen(false);
  renderForum();
  refreshForum().then(() => {
    if (forumOpen) { forumScrollForce = true; renderForum(); }
  });
  if (forumPollTimer) clearInterval(forumPollTimer);
  forumPollTimer = setInterval(() => {
    if (forumOpen && !document.hidden) refreshForum();
  }, FORUM_POLL_MS);
}

function closeForum() {
  forumOpen = false;
  forumAttachOpen = false;
  forumPhotoLightboxUrl = null;
  if (forumPollTimer) { clearInterval(forumPollTimer); forumPollTimer = null; }
  renderForum();
  checkForumUnread();
}

/* Post as the logged-in student. Optimistic: the bubble appears
   instantly, then reconciles with the server row; on failure it is
   removed and the draft restored — never shown as sent. */
async function postForumMessage(message) {
  const session = studentSession();
  if (!session) {
    forumNotice = { kind: "error", text: t("loginToPost") };
    renderForum();
    return false;
  }
  const cleanMessage = String(message || "").trim();
  if (!cleanMessage) {
    forumNotice = { kind: "error", text: t("forumMessageRequired") };
    renderForum();
    return false;
  }
  if (cleanMessage.length > FORUM_MESSAGE_MAX) {
    forumNotice = { kind: "error", text: t("forumTooLong") };
    renderForum();
    return false;
  }
  const payload = {
    name: (session.name || session.student_id).slice(0, FORUM_NAME_MAX),
    message: cleanMessage,
    student_id: session.student_id,
    photo_url: session.photo_url || null,
  };
  const temp = Object.assign({}, payload, {
    id: "tmp-" + uid(), created_at: new Date().toISOString(), pending: true,
  });
  forumMessagesServer = (forumMessagesServer || []).concat([temp]);
  // Messenger/WhatsApp-style: the box clears the moment you hit send.
  // Clear the live textarea too and stop renderForum from capturing the
  // old text back into the draft (that was resurrecting sent messages).
  // uu-chat-clear-v2: also remember what was sent, so any stale copy a
  // later re-render tries to restore can be recognised and dropped.
  const sendSeq = ++forumSendSeq;
  lastSentForumMessage = cleanMessage;
  lastSentForumAt = Date.now();
  forumTypedSinceSend = false;
  forumDraft = { name: payload.name, message: "" };
  forumSuppressDraftCapture = true;
  const liveInput = document.getElementById("forumMessage");
  if (liveInput) liveInput.value = "";
  forumNotice = null;
  forumScrollForce = true;
  renderForum();
  try {
    let response = await sbFetch("/rest/v1/forum_messages", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      // Older schema without identity columns: post name + message.
      response = await sbFetch("/rest/v1/forum_messages", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({ name: payload.name, message: payload.message }),
      });
    }
    if (!response.ok) throw new Error("forum post " + response.status);
    const inserted = await response.json();
    const saved = Array.isArray(inserted) ? inserted[0] : inserted;
    forumMessagesServer = forumMessagesServer.map((m) =>
      m.id === temp.id ? Object.assign({}, temp, saved, { pending: false }) : m);
    markForumSeen();
    renderForum();
    if (sendSeq === forumSendSeq) {
      // uu-chat-clear-v2: restart the stale-copy window from success
      // (the network may have been slow), then sweep the live box and
      // draft one last time in case the sent text is still sitting there.
      lastSentForumAt = Date.now();
      clearForumComposerAfterSend(cleanMessage);
    }
    return true;
  } catch (err) {
    forumMessagesServer = forumMessagesServer.filter((m) => m.id !== temp.id);
    // The message was NOT sent, so it is no longer "last sent": the
    // restored draft below must survive later re-renders (uu-chat-clear-v2).
    if (sendSeq === forumSendSeq) {
      lastSentForumMessage = "";
      lastSentForumAt = 0;
    }
    // Sending failed: put the message back in the box (unless the student
    // already typed something new while it was sending — keep that).
    const currentInput = document.getElementById("forumMessage");
    const currentText = currentInput ? currentInput.value : "";
    forumDraft = {
      name: payload.name,
      message: currentText.trim() && currentText.trim() !== cleanMessage
        ? currentText : cleanMessage,
    };
    forumSuppressDraftCapture = true;
    forumNotice = { kind: "error", text: t("forumSendFailed") };
    renderForum();
    return false;
  }
}

/* uu-forum-notify-v1: validate a picked attachment and stage it in
   the composer (preview + optional caption). Photos are compressed
   with the same pipeline as class-note pictures. */
async function stageForumAttachment(kind, file) {
  if (!studentSession()) {
    forumNotice = { kind: "error", text: t("loginToPost") };
    renderForum();
    return false;
  }
  if (!file) return false;
  forumAttachOpen = false;
  try {
    if (kind === "image") {
      if (!/^image\//.test(file.type || "")) {
        throw new Error("invalid-image");
      }
      const dataUrl = await processNoteImage(file);
      pendingAttachment = {
        kind: "image", file, name: file.name || "photo.jpg",
        size: Math.round(dataUrl.length * 0.75), previewUrl: dataUrl,
        dataUrl,
      };
    } else {
      const ext = forumFileExtension(file.name);
      if (!FORUM_FILE_EXTENSIONS.includes(ext)) {
        throw new Error("invalid-type");
      }
      if (file.size > FORUM_FILE_MAX_BYTES) throw new Error("too-large");
      pendingAttachment = {
        kind: "file", file, name: file.name || ("file." + ext),
        size: file.size, previewUrl: "",
      };
    }
    forumNotice = null;
    renderForum();
    const box = document.getElementById("forumMessage");
    if (box) box.focus();
    return true;
  } catch (err) {
    pendingAttachment = null;
    forumNotice = { kind: "error", text: t(
      err && err.message === "too-large" ? "attachTooLarge" :
      err && err.message === "invalid-type" ? "attachInvalidType" :
      "imageInvalid") };
    renderForum();
    return false;
  }
}

/* Send the staged attachment with the caption from the message box.
   Optimistic bubble with local preview + clock tick; upload, then
   insert the marker-encoded message. On any failure the bubble is
   removed and the attachment + caption are restored for retry —
   never shown as sent. */
async function sendForumAttachment(caption) {
  const session = studentSession();
  const attachment = pendingAttachment;
  if (!session || !attachment || forumAttachmentSending) return false;
  const cleanCaption = String(caption || "").trim();
  const extension = attachment.kind === "image"
    ? "jpg" : forumFileExtension(attachment.name);
  const path = forumAttachmentPath(extension);
  const url = forumAttachmentUrlPrefix() + path.slice("forum/".length);
  const encoded = encodeForumAttachment(
    { kind: attachment.kind, url, name: attachment.name,
      size: attachment.size }, cleanCaption);
  if (encoded.length > FORUM_MESSAGE_MAX) {
    forumNotice = { kind: "error", text: t("attachCaptionTooLong") };
    renderForum();
    return false;
  }
  const payload = {
    name: (session.name || session.student_id).slice(0, FORUM_NAME_MAX),
    message: encoded,
    student_id: session.student_id,
    photo_url: session.photo_url || null,
  };
  const temp = Object.assign({}, payload, {
    id: "tmp-" + uid(), created_at: new Date().toISOString(),
    pending: true,
    localAttachment: {
      kind: attachment.kind, url, name: attachment.name,
      size: attachment.size, caption: cleanCaption,
      previewUrl: attachment.previewUrl || "",
    },
  });
  forumMessagesServer = (forumMessagesServer || []).concat([temp]);
  forumAttachmentSending = true;
  pendingAttachment = null;
  forumAttachOpen = false;
  const sendSeq = ++forumSendSeq;
  lastSentForumMessage = cleanCaption;
  lastSentForumAt = Date.now();
  forumTypedSinceSend = false;
  forumDraft = { name: payload.name, message: "" };
  forumSuppressDraftCapture = true;
  const liveInput = document.getElementById("forumMessage");
  if (liveInput) liveInput.value = "";
  forumNotice = null;
  forumScrollForce = true;
  renderForum();
  try {
    const blob = attachment.kind === "image"
      ? await (await fetch(attachment.dataUrl)).blob()
      : attachment.file;
    const contentType = attachment.kind === "image"
      ? "image/jpeg"
      : (attachment.file.type || "application/octet-stream");
    await uploadForumAttachment(blob, path, contentType);
    let response = await sbFetch("/rest/v1/forum_messages", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      response = await sbFetch("/rest/v1/forum_messages", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({ name: payload.name, message: payload.message }),
      });
    }
    if (!response.ok) throw new Error("forum post " + response.status);
    const inserted = await response.json();
    const saved = Array.isArray(inserted) ? inserted[0] : inserted;
    forumMessagesServer = forumMessagesServer.map((m) =>
      m.id === temp.id
        ? Object.assign({}, temp, saved, { pending: false,
            localAttachment: null })
        : m);
    forumAttachmentSending = false;
    markForumSeen();
    renderForum();
    if (sendSeq === forumSendSeq) {
      lastSentForumAt = Date.now();
      clearForumComposerAfterSend(cleanCaption);
    }
    return true;
  } catch (err) {
    forumMessagesServer = forumMessagesServer.filter((m) => m.id !== temp.id);
    forumAttachmentSending = false;
    if (sendSeq === forumSendSeq) {
      lastSentForumMessage = "";
      lastSentForumAt = 0;
    }
    /* Restore attachment + caption so the student can retry. */
    pendingAttachment = attachment;
    const currentInput = document.getElementById("forumMessage");
    const currentText = currentInput ? currentInput.value : "";
    forumDraft = {
      name: payload.name,
      message: currentText.trim() && currentText.trim() !== cleanCaption
        ? currentText : cleanCaption,
    };
    forumSuppressDraftCapture = true;
    forumNotice = { kind: "error", text: t("attachFailed") };
    renderForum();
    return false;
  }
}

async function deleteForumMessage(id) {
  if (!isUnlocked()) return false; // CR moderation only
  try {
    let response = await sbFetch(
      "/rest/v1/forum_messages?id=eq." + encodeURIComponent(id),
      { method: "DELETE", authenticated: true });
    if (response.status === 401 && await refreshCrSession()) {
      response = await sbFetch(
        "/rest/v1/forum_messages?id=eq." + encodeURIComponent(id),
        { method: "DELETE", authenticated: true });
    }
    if (!response.ok) throw new Error("forum delete " + response.status);
    forumNotice = null;
    await refreshForum();
    renderForum();
    return true;
  } catch (err) {
    forumNotice = { kind: "error", text: t("forumSendFailed") };
    renderForum();
    return false;
  }
}

/* ------------------------------------------------------------------ */
/* Rendering                                                           */
/* ------------------------------------------------------------------ */

const TAB_KEYS = ["home", "today", "notices", "alerts", "deadlines", "notes", "notifications", "panel"];
/* uu-menu-nav-update-v1: every bottom-nav tab gets an icon above a
   short professional label (navTabs), so labels never truncate into
   gibberish on a phone. Desktop pills show icon + full label. */
const TAB_ICONS = {
  home: "🏠",
  today: "📅",
  notices: "📌",
  alerts: "⚠️",
  deadlines: "⏰",
  notes: "📝",
  notifications: "🔔",
  panel: "🔐",
};

function tabNavHtml() {
  return TAB_KEYS.map((key) => {
    const unread = key === "notices" ? unreadNotices().length
      : key === "notifications" ? unreadNotifications().length : 0;
    return '<button type="button" class="tab-button tab-' + key + '" data-action="tab" ' +
      'data-view="' + key + '"' +
      (view === key ? ' aria-current="page"' : "") +
      ' aria-label="' + esc(t("tabs")[key]) +
      (unread ? " (" + esc(num(unread)) + ")" : "") +
      '" title="' + esc(t("tabs")[key]) + '">' +
      '<span class="tab-icon" aria-hidden="true">' + TAB_ICONS[key] +
      (unread
        ? '<span class="tab-badge">' + esc(num(unread)) + "</span>" : "") +
      "</span>" +
      '<span class="tab-label">' + esc(t("navTabs")[key]) + "</span>" +
      '<span class="tab-label-full">' + esc(t("tabs")[key]) +
      (key === "panel" && !isUnlocked() ? " 🔒" : "") + "</span>" +
      "</button>";
  }).join("");
}

function render() {
  syncIdentityToBridge(); // uu-forum-notify-v1: native background checks
  renderInstallBanner(); // uu-pwa-app-v1: keep banner language current
  renderUpdateBanner(); // uu-mobile-theme-update-v1: same for update banner
  renderNotifyPromptBanner(); // uu-notify-reliable-v1: one-time setup offer
  document.documentElement.lang = lang === "bn" ? "bn" : "en";
  document.title = lang === "bn" ? "ইউইউ ক্লাসবন্ধু" : "UU ClassBondhu";
  document.getElementById("skipLink").textContent = t("skip");
  document.getElementById("appTitle").textContent =
    lang === "bn" ? "ইউইউ ক্লাসবন্ধু" : "UU ClassBondhu";
  document.getElementById("appSubtitle").textContent = t("subtitle");
  document.getElementById("sectionLabel").textContent = t("section");
  document.getElementById("langEn").setAttribute("aria-pressed", String(lang === "en"));
  document.getElementById("langBn").setAttribute("aria-pressed", String(lang === "bn"));

  const badge = document.getElementById("demoBadge");
  badge.hidden = !data.demo;
  badge.textContent = t("demoBadge");

  const notice = document.getElementById("demoNotice");
  notice.hidden = !data.demo;
  notice.textContent = t("demoNotice");

  const select = document.getElementById("sectionSelect");
  select.setAttribute("aria-label", t("section"));
  select.innerHTML = data.sections.map((sec) =>
    '<option value="' + esc(sec.id) + '"' +
    (currentSection() && sec.id === currentSection().id ? " selected" : "") + ">" +
    esc(sectionLabel(sec)) + "</option>").join("");
  select.disabled = data.sections.length === 0;

  document.getElementById("panelButton").textContent =
    t("panel") + (isUnlocked() ? " 🔓" : " 🔒");
  renderMenu();
  renderAbout();
  renderAuth();
  renderPollCreate();
  if (forumOpen) renderForum();

  document.getElementById("tabNav").innerHTML = tabNavHtml();

  const banner = document.getElementById("alertBanner");
  const latest = (view === "home" || view === "today") ? sortedAlerts()[0] : null;
  const special = view === "today" ? tomorrowNotice() : null;
  banner.innerHTML =
    (special
      ? '<div class="alert-banner special-banner"><strong>🔔 ' + esc(t("tomorrowSpecial")) +
        ": " + esc(pick(special, "title")) + "</strong>" +
        (pick(special, "body") ? "<div>" + esc(pick(special, "body")) + "</div>" : "") +
        '<div class="meta">' + esc(fmtDate(special.date)) + "</div></div>"
      : "") +
    (latest
      ? '<div class="alert-banner"><strong>' + esc(t("latestAlert")) + ": " +
        esc(pick(latest, "title")) + "</strong>" +
        (pick(latest, "body") ? "<div>" + esc(pick(latest, "body")) + "</div>" : "") +
        '<div class="meta">' + esc(t("alertTypes")[latest.type] || latest.type) +
        " · " + esc(fmtDate(latest.date)) + "</div></div>"
      : "");

  const syncBannerHtml =
    (syncState === "offline"
      ? '<div class="notice notice-info" role="status">' + esc(t("offlineBanner")) +
        ' <button type="button" class="btn btn-secondary btn-small" data-action="retry-connection">' +
        esc(t("retryConnection")) + "</button></div>"
      : "") +
    (pendingSync
      ? '<div class="notice notice-warning" role="status">' + esc(t("saveFailed")) +
        ' <button type="button" class="btn btn-secondary btn-small" data-action="retry-save">' +
        esc(t("retrySave")) + "</button></div>"
      : "");

  const flashHtml = flash
    ? '<div class="notice notice-' + esc(flash.kind) + ' notice-flash" id="flashNotice" role="status">' +
      '<span class="notice-flash-text">' + esc(flash.text) + "</span>" +
      '<button type="button" class="icon-btn notice-flash-close" data-action="flash-dismiss" ' +
      'aria-label="' + esc(t("close")) + '">✕</button></div>'
    : "";
  flash = null;

  const views = {
    home: viewHome,
    today: viewToday,
    notices: viewNotices,
    alerts: viewAlerts,
    notifications: viewNotifications,
    deadlines: viewDeadlines,
    notes: viewNotes,
    panel: viewPanel,
  };
  document.getElementById("view").innerHTML = syncBannerHtml + flashHtml + views[view]();
  document.getElementById("appFooter").textContent = t("footer");
}

/* uu-color-copy-v1: calm info/success flashes dismiss themselves;
   only real failures stay (still dismissible) until the next render. */
let flashTimer = null;
function setFlash(kind, text) {
  flash = { kind, text };
  if (flashTimer) clearTimeout(flashTimer);
  if (kind !== "error") {
    flashTimer = setTimeout(() => {
      const el = document.getElementById("flashNotice");
      if (el) el.remove();
    }, 6000);
  }
}

/* ------------------------------------------------------------------ */
/* Data mutations                                                      */
/* ------------------------------------------------------------------ */

const BILINGUAL_BASES = ["title", "body", "teacher", "name", "note"];

async function upsert(collection, values) {
  if (!isUnlocked()) return false; // only the CR changes anything
  const sec = currentSection();
  if (!sec) return false;
  const editId = editing[collection];
  if (editId) {
    const item = data[collection].find((entry) => entry.id === editId);
    if (!item) return false;
    BILINGUAL_BASES.forEach((base) => {
      if (base in values) { delete item[base + "En"]; delete item[base + "Bn"]; }
    });
    Object.assign(item, values, { demo: false });
    editing[collection] = null;
  } else {
    data[collection].push(Object.assign(
      { id: uid(), sectionId: sec.id, demo: false }, values));
  }
  const shared = await commitChange(collection, editId ? "updated" : "added",
    values.title || values.name || values.code || "");
  if (shared) setFlash("success", t("savedShared"));
  return shared;
}

function formValues(form) {
  const values = {};
  new FormData(form).forEach((value, key) => { values[key] = String(value).trim(); });
  return values;
}

function validTimeRange(start, end) {
  return minutesOf(end) > minutesOf(start);
}

function validLink(link) {
  if (!link) return true;
  try {
    const url = new URL(link);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch (err) { return false; }
}

function syncPdfReviewFromDom() {
  if (!pdfReviewRows) pdfReviewRows = [];
  document.querySelectorAll(".pdf-row").forEach((rowEl, i) => {
    const get = (name) => {
      const input = rowEl.querySelector('[name="' + name + '"]');
      return input ? input.value.trim() : "";
    };
    pdfReviewRows[i] = {
      day: Number(get("day") || 0), code: get("code"), title: get("title"),
      teacher: get("teacher"), start: get("start") || "09:00",
      end: get("end") || "10:30", room: get("room"),
    };
  });
}

/* ------------------------------------------------------------------ */
/* Events                                                              */
/* ------------------------------------------------------------------ */

document.getElementById("langEn").addEventListener("click", () => setLanguage("en"));
document.getElementById("langBn").addEventListener("click", () => setLanguage("bn"));

function setLanguage(next) {
  lang = next;
  localStorage.setItem(LANG_KEY, lang);
  render();
}

document.getElementById("sectionSelect").addEventListener("change", (event) => {
  data.selectedSectionId = event.target.value;
  replyToId = null;
  pdfReviewRows = null;
  Object.keys(editing).forEach((key) => { editing[key] = null; });
  saveData();
  render();
});

document.getElementById("panelButton").addEventListener("click", () => {
  view = "panel";
  render();
});

document.getElementById("menuButton").addEventListener("click", (event) => {
  event.stopPropagation();
  setMenuOpen(!menuOpen);
});

/* Keep the fixed ⋮ menu anchored to its button across rotation,
   resize and page scroll (uu-menu-nav-update-v1). Scrolling inside the
   menu itself must not move it. */
window.addEventListener("resize", () => { if (menuOpen) positionMenu(); });
window.addEventListener("orientationchange", () => {
  if (menuOpen) setTimeout(positionMenu, 60);
});
window.addEventListener("scroll", (event) => {
  if (!menuOpen) return;
  const drop = document.getElementById("menuDropdown");
  if (drop && event.target && drop.contains &&
      event.target !== document && drop.contains(event.target)) return;
  positionMenu();
}, true);

document.getElementById("forumFab").addEventListener("click", () => openForum());
document.getElementById("profileButton").addEventListener("click", () => openAuth());

document.addEventListener("click", (event) => {
  if (menuOpen && !event.target.closest(".menu-wrap")) setMenuOpen(false);
  if (aboutOpen && event.target.id === "aboutOverlay") { aboutOpen = false; renderAbout(); }
  if (forumOpen && event.target.id === "forumOverlay") closeForum();
  if (authOpen && event.target.id === "authOverlay") closeAuth();
  if (pollCreateOpen && event.target.id === "pollOverlay") closePollCreate();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && event.target.id === "forumMessage" &&
      !event.shiftKey && !event.isComposing) {
    // Enter sends through the same submit path as the send button, so
    // postForumMessage clears the box the same way (uu-chat-clear-v2).
    event.preventDefault();
    const form = document.getElementById("forumForm");
    if (form) {
      if (form.requestSubmit) form.requestSubmit();
      else form.dispatchEvent(new Event("submit",
        { bubbles: true, cancelable: true }));
    }
    return;
  }
  if (event.key !== "Escape") return;
  if (forumPhotoLightboxUrl) {
    forumPhotoLightboxUrl = null;
    renderForum();
  } else if (forumAttachOpen) {
    forumAttachOpen = false;
    renderForum();
  } else if (menuOpen) setMenuOpen(false);
  else if (pollCreateOpen) closePollCreate();
  else if (authOpen) closeAuth();
  else if (aboutOpen) { aboutOpen = false; renderAbout(); }
  else if (forumOpen) closeForum();
});

document.addEventListener("input", (event) => {
  if (event.target.id === "forumMessage") {
    // Genuine typing after a send: whatever is in the box now is a new
    // draft and must never be swept away as a stale sent copy, even if
    // it is the same words again (uu-chat-clear-v2).
    forumTypedSinceSend = true;
    forumDraft.message = event.target.value;
  }
  if (event.target.id === "studentsBulk") {
    studentsBulkCount = parseStudentList(event.target.value).length;
    const preview = document.getElementById("studentsPreview");
    if (preview) {
      preview.textContent = studentsBulkCount
        ? num(studentsBulkCount) + " " + t("studentsPreview") : "";
    }
  }
  if (event.target.id === "notesSearch") {
    searchQuery = event.target.value;
    const results = document.getElementById("notesResults");
    if (results) results.innerHTML = notesListHtml();
  }
});

document.addEventListener("change", (event) => {
  const box = event.target.closest
    ? event.target.closest("[data-cleanup-key]") : null;
  if (!box || !isUnlocked()) return;
  cleanupSelection[box.dataset.cleanupKey] = !!box.checked;
  cleanupConfirmOpen = false; // selection changed: re-confirm
});

document.addEventListener("change", async (event) => {
  if (event.target.id === "forumPhotoInput" ||
      event.target.id === "forumFileInput") {
    const file = event.target.files && event.target.files[0];
    event.target.value = ""; // allow picking the same file again
    if (file) {
      await stageForumAttachment(
        event.target.id === "forumPhotoInput" ? "image" : "file", file);
    }
    return;
  }
  if (event.target.id === "studentsFile") {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const text = await file.text();
    const bulk = document.getElementById("studentsBulk");
    if (bulk) {
      bulk.value = text;
      bulk.dispatchEvent(new Event("input", { bubbles: true }));
    }
  }
});

document.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const action = button.dataset.action;

  if (action === "menu-lang") {
    setMenuOpen(false);
    setLanguage(button.dataset.lang);
  } else if (action === "menu-theme") {
    applyTheme(button.dataset.theme);
    renderMenu(); // stay open so the student sees the theme change
  } else if (action === "menu-update") {
    setMenuOpen(false);
    aboutOpen = false;
    renderAbout();
    const result = await checkForAppUpdates();
    if (result === "apk-checking") {
      setFlash("info", t("apkChecking"));
      render();
    } else if (result === "up-to-date" || result === "unsupported") {
      setFlash("success", t("upToDate"));
      render();
    }
    // "update-ready" auto-applies (or banners while typing);
    // "installing" will auto-apply when the worker is ready
  } else if (action === "update-refresh") {
    applyWaitingUpdate();
  } else if (action === "menu-update-notifications") {
    const result = await toggleUpdateNotifications();
    if (result === "pending") {
      /* Android permission dialog is showing; result flashes after. */
    } else if (result === "on") {
      setFlash("success", t("updateNotificationsEnabled"));
    }
    else if (result === "off") {
      setFlash("success", t("updateNotificationsDisabled"));
    } else if (result === "denied") {
      setFlash("info", t("updateNotificationsBlocked"));
    } else {
      setFlash("info", t("updateNotificationsNotSupported"));
    }
    render(); // menu stays open; state pill + flash both update
  } else if (action === "menu-instant-notifications") {
    const result = await toggleInstantNotifications();
    if (result === "pending") {
      /* Android permission dialog is showing; result flashes after. */
    } else if (result === "on") {
      setFlash("success", t("instantNotificationsEnabled"));
    } else if (result === "on-web") {
      setFlash("success", t("instantNotificationsEnabledWeb"));
    } else if (result === "off") {
      setFlash("success", t("instantNotificationsDisabled"));
    } else if (result === "denied") {
      setFlash("info", t("instantNotificationsBlocked"));
    } else {
      setFlash("info", t("instantNotificationsNotSupported"));
    }
    render(); // menu stays open; state pill + flash both update
  } else if (action === "notify-fix-permission") {
    const bridge = androidNotificationBridge();
    pendingNotificationToggle = "instant";
    if (bridge && typeof bridge.requestNotificationPermission ===
        "function") {
      try { bridge.requestNotificationPermission(); } catch (err) { /* ignore */ }
    }
  } else if (action === "notify-fix-instant" ||
      action === "notify-prompt-enable") {
    dismissNotifyPrompt();
    /* Prompt can show for battery/service even when ⚡ is already
       on — never toggle it off from the setup flow. */
    if (action === "notify-prompt-enable" &&
        instantNotificationsState() === "on") {
      const bridge = androidNotificationBridge();
      if (bridge && typeof bridge.restartBackground === "function") {
        try { bridge.restartBackground(); } catch (err) { /* ignore */ }
      }
      if (!guidedBatteryStep()) {
        setFlash("success", t("notifyRestarted"));
      }
      render();
      return;
    }
    const result = await toggleInstantNotifications();
    if (result === "on") {
      setFlash("success", t("instantNotificationsEnabled"));
    } else if (result === "denied") {
      setFlash("info", t("instantNotificationsBlocked"));
    } else if (result === "off") {
      setFlash("success", t("instantNotificationsDisabled"));
    }
    render();
  } else if (action === "notify-fix-battery") {
    setFlash("info", t("notifyBatteryHelp"));
    const bridge = androidNotificationBridge();
    if (bridge && typeof bridge.openBatterySettings === "function") {
      try { bridge.openBatterySettings(); } catch (err) { /* ignore */ }
    }
    render();
  } else if (action === "notify-fix-autostart") {
    setFlash("info", t("notifyAutostartHelp"));
    const bridge = androidNotificationBridge();
    if (bridge && typeof bridge.openAutostartSettings === "function") {
      try { bridge.openAutostartSettings(); } catch (err) { /* ignore */ }
    }
    render();
  } else if (action === "notify-fix-service") {
    const bridge = androidNotificationBridge();
    if (bridge && typeof bridge.restartBackground === "function") {
      try { bridge.restartBackground(); } catch (err) { /* ignore */ }
    }
    setFlash("success", t("notifyRestarted"));
    render();
    setTimeout(() => { if (menuOpen) renderMenu(); }, 2500);
  } else if (action === "notify-prompt-dismiss") {
    dismissNotifyPrompt();
  } else if (action === "flash-dismiss") {
    const el = document.getElementById("flashNotice");
    if (el) el.remove();
  } else if (action === "update-dismiss") {
    updateBannerDismissed = true;
    renderUpdateBanner();
    renderInstallBanner();
  } else if (action === "menu-panel") {
    setMenuOpen(false);
    view = "panel";
    render();
  } else if (action === "menu-notifications") {
    setMenuOpen(false);
    view = "notifications";
    render();
    syncFromServer().then((result) => { if (result.changed) render(); });
  } else if (action === "menu-forum") {
    openForum();
  } else if (action === "menu-install") {
    setMenuOpen(false);
    promptInstallApp();
  } else if (action === "install-banner") {
    promptInstallApp();
  } else if (action === "install-dismiss") {
    dismissInstallBanner();
  } else if (action === "menu-about") {
    setMenuOpen(false);
    aboutOpen = true;
    renderAbout();
  } else if (action === "close-about") {
    aboutOpen = false;
    renderAbout();
  } else if (action === "forum-close") {
    closeForum();
  } else if (action === "forum-retry") {
    forumLoadError = false;
    renderForum();
    refreshForum().then(() => { if (forumOpen) renderForum(); });
  } else if (action === "forum-attach-toggle") {
    forumAttachOpen = !forumAttachOpen;
    renderForum();
  } else if (action === "forum-attach-photo") {
    const input = document.getElementById("forumPhotoInput");
    if (input) input.click();
  } else if (action === "forum-attach-file") {
    const input = document.getElementById("forumFileInput");
    if (input) input.click();
  } else if (action === "forum-attach-remove") {
    pendingAttachment = null;
    renderForum();
  } else if (action === "forum-view-photo") {
    forumPhotoLightboxUrl = button.dataset.url || null;
    renderForum();
  } else if (action === "forum-photo-close") {
    forumPhotoLightboxUrl = null;
    renderForum();
  } else if (action === "forum-scroll-bottom") {
    forumUnreadWhileScrolled = 0;
    forumStickToBottom = true;
    forumScrollForce = true;
    renderForum();
  } else if (action === "forum-pin-toggle") {
    if (!isUnlocked()) return;
    const kind = button.dataset.kind || "message";
    const current = kind === "poll"
      ? (pollsServer || []).find((p) => p.id === button.dataset.id)
      : (forumMessagesServer || []).find((m) => m.id === button.dataset.id);
    await setForumPinned(kind, button.dataset.id,
      !(current && current.pinned));
  } else if (action === "forum-pin-jump") {
    const key = (button.dataset.kind || "message") + ":" + button.dataset.id;
    const el = document.querySelector(
      '[data-forum-item="' + key + '"]');
    if (el) {
      forumStickToBottom = false;
      el.scrollIntoView({ block: "center" });
      el.classList.add("chat-highlight");
      setTimeout(() => el.classList.remove("chat-highlight"), 1600);
    }
  } else if (action === "forum-delete-msg") {
    if (!isUnlocked()) return;
    if (!window.confirm(t("confirmDelete"))) return;
    await deleteForumMessage(button.dataset.id);
  } else if (action === "menu-student") {
    openAuth();
  } else if (action === "auth-close") {
    closeAuth();
  } else if (action === "student-logout") {
    studentLogout();
    closeAuth();
    render();
    if (forumOpen) renderForum();
  } else if (action === "student-delete") {
    if (!isUnlocked() || !window.confirm(t("confirmDeleteStudent"))) return;
    if (await crDeleteStudent(button.dataset.id)) {
      studentsList = (studentsList || [])
        .filter((st) => st.student_id !== button.dataset.id);
      setFlash("success", t("deleted"));
    } else {
      setFlash("error", t("studentsUploadFailed"));
    }
    render();
  } else if (action === "student-reset-pin") {
    if (!isUnlocked() || !window.confirm(t("confirmResetPin"))) return;
    if (await crResetStudentPin(button.dataset.id)) {
      const st = (studentsList || [])
        .find((entry) => entry.student_id === button.dataset.id);
      if (st) st.pin_hash = null;
      setFlash("success", t("pinResetDone"));
    } else {
      setFlash("error", t("studentsUploadFailed"));
    }
    render();
  } else if (action === "poll-create-open") {
    const location = button.dataset.location || "home";
    if (location === "forum" && !studentSession()) { openAuth(); return; }
    if (location === "home" && !isUnlocked()) return;
    forumAttachOpen = false;
    openPollCreate(location);
  } else if (action === "poll-create-close") {
    closePollCreate();
  } else if (action === "poll-option-add") {
    syncPollCreateFromDom();
    if (pollCreateState.options.length < 6) pollCreateState.options.push("");
    renderPollCreate();
  } else if (action === "poll-option-remove") {
    syncPollCreateFromDom();
    pollCreateState.options.splice(Number(button.dataset.index), 1);
    renderPollCreate();
  } else if (action === "poll-vote") {
    if (!studentSession()) {
      authNotice = { kind: "error", text: t("loginToVote") };
      openAuth();
      authNotice = { kind: "error", text: t("loginToVote") };
      renderAuth();
      return;
    }
    try {
      await votePoll(button.dataset.poll, Number(button.dataset.index));
    } catch (err) {
      setFlash("error", t("pollCreateFailed"));
    }
    render();
    if (forumOpen) renderForum();
  } else if (action === "poll-close") {
    if (!isUnlocked() || !window.confirm(t("confirmClosePoll"))) return;
    await crClosePoll(button.dataset.id);
    render();
    if (forumOpen) renderForum();
  } else if (action === "poll-delete") {
    if (!isUnlocked() || !window.confirm(t("confirmDeletePoll"))) return;
    await crDeletePoll(button.dataset.id);
    render();
    if (forumOpen) renderForum();
  } else if (action === "tab") {
    view = button.dataset.view;
    render();
    syncFromServer().then((result) => { if (result.changed) render(); });
  } else if (action === "retry-connection") {
    const result = await syncFromServer();
    if (result.online && !pendingSync) setFlash("success", t("savedShared"));
    render();
  } else if (action === "retry-save") {
    const result = await syncFromServer();
    if (result.online) await flushPendingSync();
    render();
  } else if (action === "edit") {
    if (!isUnlocked()) return;
    editing[button.dataset.collection] = button.dataset.id;
    render();
    const form = document.querySelector("#view form");
    if (form) form.scrollIntoView({ behavior: "smooth", block: "start" });
  } else if (action === "cancel-edit") {
    editing[button.dataset.collection] = null;
    render();
  } else if (action === "delete") {
    if (!isUnlocked()) return;
    if (!window.confirm(t("confirmDelete"))) return;
    const collection = button.dataset.collection;
    const doomed = data[collection].find((item) => item.id === button.dataset.id);
    data[collection] = data[collection].filter((item) => item.id !== button.dataset.id);
    if (editing[collection] === button.dataset.id) editing[collection] = null;
    const shared = await commitChange(collection, "deleted",
      doomed ? (pick(doomed, "title") || pick(doomed, "name") || doomed.code || "") : "");
    if (shared) setFlash("success", t("deleted"));
    render();
  } else if (action === "mark-notifications-read") {
    markAllNotificationsRead();
    render();
  } else if (action === "mark-notices-read") {
    markNoticesRead(sortedNotices().map((n) => n.id));
    render();
  } else if (action === "view-note-image") {
    lightboxResourceId = button.dataset.id;
    render();
  } else if (action === "close-lightbox") {
    lightboxResourceId = null;
    render();
  } else if (action === "forum-reply") {
    return; // forum removed from UI (dormant)
    replyToId = button.dataset.id;
    render();
    const box = document.getElementById("forumBody");
    if (box) box.focus();
  } else if (action === "forum-cancel-reply") {
    replyToId = null;
    render();
  } else if (action === "forum-pin") {
    if (!isUnlocked()) return;
    const msg = data.forumMessages.find((m) => m.id === button.dataset.id);
    if (msg) { msg.pinned = !msg.pinned; saveData(); render(); }
  } else if (action === "forum-delete") {
    const student = currentStudent();
    const msg = data.forumMessages.find((m) => m.id === button.dataset.id);
    if (!msg || !(isUnlocked() || (student && msg.authorId === student.universityId))) return;
    if (!window.confirm(t("confirmDelete"))) return;
    data.forumMessages = data.forumMessages.filter((m) => m.id !== msg.id);
    if (replyToId === msg.id) replyToId = null;
    saveData();
    setFlash("success", t("deleted"));
    render();
  } else if (action === "pdf-add-row") {
    if (!isUnlocked()) return;
    syncPdfReviewFromDom();
    pdfReviewRows.push({ day: 0, start: "09:00", end: "10:30", code: "", title: "", teacher: "", room: "" });
    render();
  } else if (action === "pdf-remove-row") {
    if (!isUnlocked()) return;
    syncPdfReviewFromDom();
    pdfReviewRows.splice(Number(button.dataset.index), 1);
    render();
  } else if (action === "lock") {
    await crLogout();
    render();
  } else if (action === "delete-section") {
    if (!isUnlocked()) return;
    const sec = currentSection();
    if (!sec || !window.confirm(t("confirmDeleteSection"))) return;
    ["classes", "alerts", "deadlines", "resources", "teachers", "notices", "forumMessages"]
      .forEach((collection) => {
        data[collection] = data[collection].filter((item) => item.sectionId !== sec.id);
      });
    data.sections = data.sections.filter((s) => s.id !== sec.id);
    data.selectedSectionId = data.sections.length ? data.sections[0].id : null;
    const shared = await commitChange("section", "deleted", sectionLabel(sec));
    if (shared) setFlash("success", t("deleted"));
    render();
  } else if (action === "cleanup-open") {
    if (!isUnlocked() || cleanupBusy) return;
    if (!cleanupSelectedKeys().length) {
      setFlash("info", t("cleanupNone"));
      render();
      return;
    }
    cleanupResults = null;
    cleanupConfirmOpen = true;
    refreshCleanupCounts();
    render();
  } else if (action === "cleanup-cancel") {
    cleanupConfirmOpen = false;
    render();
  } else if (action === "cleanup-confirm") {
    if (!isUnlocked() || cleanupBusy || !cleanupConfirmOpen) return;
    await runCleanup();
  } else if (action === "clear-demo") {
    if (!isUnlocked()) return;
    if (!window.confirm(t("confirmClearDemo"))) return;
    ["sections", "classes", "alerts", "deadlines", "resources", "teachers", "notices", "forumMessages"]
      .forEach((collection) => {
      data[collection] = data[collection].filter((item) => !item.demo);
    });
    data.demo = false;
    data.demoCleared = true;
    if (!data.sections.some((s) => s.id === data.selectedSectionId)) {
      data.selectedSectionId = data.sections.length ? data.sections[0].id : null;
    }
    Object.keys(editing).forEach((key) => { editing[key] = null; });
    const shared = await commitChange("demo", "deleted", "");
    if (shared) setFlash("success", t("demoCleared"));
    render();
  }
});

document.addEventListener("submit", async (event) => {
  const form = event.target;
  event.preventDefault();
  const values = formValues(form);

  try {
    if (form.id === "forumForm") {
      if (pendingAttachment) await sendForumAttachment(values.message);
      else await postForumMessage(values.message);
    } else if (form.id === "studentLoginForm") {
      try {
        const result = await studentLogin(values.studentId, values.pin);
        if (result.status === "setup-needed") {
          pendingStudentRow = result.row;
          authMode = "setup";
          authNotice = null;
          renderAuth();
        } else if (result.status === "ok") {
          authNotice = null;
          closeAuth();
          setFlash("success", t("welcomeStudent"));
          render();
          if (forumOpen) renderForum();
        } else {
          authNotice = { kind: "error", text: authErrorFor(result.status) };
          renderAuth();
        }
      } catch (err) {
        authNotice = { kind: "error", text: t("loginFailed") };
        renderAuth();
      }
    } else if (form.id === "studentSetupForm") {
      try {
        const result = await studentLogin(
          pendingStudentRow && pendingStudentRow.student_id, null,
          { name: values.name, pin: values.pin, confirm: values.confirm });
        if (result.status === "setup-complete") {
          pendingStudentRow = null;
          authNotice = null;
          closeAuth();
          setFlash("success", t("welcomeStudent"));
          render();
          if (forumOpen) renderForum();
        } else {
          authNotice = { kind: "error", text: authErrorFor(result.status) };
          renderAuth();
        }
      } catch (err) {
        authNotice = { kind: "error", text: t("loginFailed") };
        renderAuth();
      }
    } else if (form.id === "profilePhotoForm") {
      const fileInput = form.querySelector('input[name="photo"]');
      const file = fileInput && fileInput.files && fileInput.files[0];
      if (!file) { authNotice = { kind: "error", text: t("imageInvalid") }; renderAuth(); return; }
      try {
        const dataUrl = await processProfileImage(file);
        await uploadProfilePhoto(dataUrl);
        authNotice = { kind: "success", text: t("photoUpdated") };
      } catch (err) {
        authNotice = { kind: "error",
          text: err && err.message === "too-large"
            ? t("imageTooLarge") : t("photoUploadFailed") };
      }
      renderAuth();
      render();
      if (forumOpen) renderForum();
    } else if (form.id === "profileNameForm") {
      const session = studentSession();
      if (!session || !values.name) return;
      try {
        await updateStudentRow(session.student_id, { name: values.name });
        session.name = values.name;
        storeStudentSession(session);
        authNotice = { kind: "success", text: t("nameUpdated") };
      } catch (err) {
        authNotice = { kind: "error", text: t("loginFailed") };
      }
      renderAuth();
      render();
    } else if (form.id === "studentsUploadForm") {
      if (!isUnlocked()) return;
      const rows = parseStudentList(values.bulk);
      if (!rows.length) {
        setFlash("error", t("studentsEmpty"));
        render();
        return;
      }
      try {
        const inserted = await crUploadStudents(rows);
        studentsBulkCount = 0;
        studentsList = null;
        setFlash("success", num(inserted) + " " + t("studentsUploaded"));
        await refreshStudentsList();
      } catch (err) {
        setFlash("error", t("studentsUploadFailed"));
      }
      render();
    } else if (form.id === "pollCreateForm") {
      syncPollCreateFromDom();
      const optionInputs = form.querySelectorAll('input[name="option"]');
      const options = Array.from(optionInputs, (input) => input.value);
      try {
        const result = await createPoll(pollCreateState.location,
          values.question, options, values.showVoters === "show");
        if (result.status === "ok") {
          closePollCreate();
          setFlash("success", t("pollCreated"));
          if (pollCreateState.location === "forum") {
            forumStickToBottom = true;
            forumScrollForce = true;
          }
          render();
          if (forumOpen) renderForum();
        } else if (result.status === "login-required") {
          closePollCreate();
          openAuth();
        } else {
          pollNotice = { kind: "error", text: t("pollInvalid") };
          renderPollCreate();
        }
      } catch (err) {
        pollNotice = { kind: "error", text: t("pollCreateFailed") };
        renderPollCreate();
      }
    } else if (form.classList && form.classList.contains("quick-room")) {
      if (!isUnlocked()) return;
      const cls = data.classes.find((c) => c.id === form.dataset.classId);
      if (cls) {
        cls.roomOverride = { date: localISODate(new Date()), room: values.room };
        cls.demo = false;
        const shared = await commitChange("room", "updated",
          (cls.code || "") + (values.room ? " → " + values.room : ""));
        if (shared) setFlash("success", t("roomUpdated"));
      }
      render();
    } else if (form.id === "noticeForm") {
      if (!isUnlocked()) return; // CR only
      const existing = editingItem("notices");
      await upsert("notices", {
        date: values.date, title: values.title, body: values.body,
        createdAt: existing ? existing.createdAt : Date.now(),
      });
      render();
    } else if (form.id === "pdfImportForm") {
      if (!isUnlocked()) return; // CR only
      const fileInput = form.querySelector('input[name="pdf"]');
      const file = fileInput && fileInput.files && fileInput.files[0];
      if (!file) { setFlash("error", t("pdfNoFile")); render(); return; }
      setFlash("success", t("pdfReading")); render();
      try {
        const text = await extractPdfText(await file.arrayBuffer());
        const rows = parseRoutineText(text);
        pdfFileMeta = { name: file.name };
        pdfReviewRows = rows.length ? rows
          : [{ day: 0, start: "09:00", end: "10:30", code: "", title: "", teacher: "", room: "" }];
        setFlash(rows.length ? "success" : "error",
          rows.length ? num(rows.length) + " " + t("pdfRowsFound") : t("pdfParseFailed"));
      } catch (err) {
        pdfFileMeta = { name: file.name };
        pdfReviewRows = [{ day: 0, start: "09:00", end: "10:30", code: "", title: "", teacher: "", room: "" }];
        setFlash("error", t("pdfParseFailed"));
      }
      render();
    } else if (form.id === "pdfReviewForm") {
      if (!isUnlocked()) return; // CR only
      syncPdfReviewFromDom();
      const sec = currentSection();
      const rows = (pdfReviewRows || []).filter((r) => r.code && r.title);
      for (const row of rows) {
        if (!validTimeRange(row.start, row.end)) {
          setFlash("error", t("invalidTime")); render(); return;
        }
      }
      if (values.replace) {
        data.classes = data.classes.filter((c) => c.sectionId !== sec.id);
      }
      rows.forEach((row) => {
        data.classes.push({
          id: uid(), sectionId: sec.id, demo: false, day: row.day,
          start: row.start, end: row.end, code: row.code, title: row.title,
          teacher: row.teacher, room: row.room,
        });
      });
      if (pdfFileMeta) {
        sec.routinePdfName = pdfFileMeta.name;
        sec.routinePdfDate = localISODate(new Date());
      }
      pdfReviewRows = null;
      pdfFileMeta = null;
      const shared = await commitChange("routine", "updated", "");
      if (shared) setFlash("success", t("routineSaved"));
      render();
    } else if (form.id === "studentRegisterForm") {
      return; // forum/student login removed from UI (dormant)
      if (!cryptoAvailable()) { setFlash("error", t("authUnavailable")); render(); return; }
      const universityId = normalizeUniversityId(values.universityId);
      if (!validUniversityId(universityId)) { setFlash("error", t("idInvalid")); render(); return; }
      if (data.students.some((st) => st.universityId === universityId)) {
        setFlash("error", t("idExists")); render(); return;
      }
      if (values.password.length < 6) { setFlash("error", t("passwordTooShort")); render(); return; }
      if (values.password !== values.confirm) { setFlash("error", t("passwordMismatch")); render(); return; }
      const salt = randomSaltHex();
      const hash = await hashWithSalt(salt, values.password);
      data.students.push({
        universityId, name: values.name, sectionId: currentSection().id,
        salt, hash, createdAt: Date.now(),
      });
      if (!saveData()) { setFlash("error", t("storageFull")); render(); return; }
      sessionStorage.setItem(STUDENT_SESSION_KEY, universityId);
      setFlash("success", t("accountCreated"));
      render();
    } else if (form.id === "studentLoginForm") {
      return; // forum/student login removed from UI (dormant)
      if (!cryptoAvailable()) { setFlash("error", t("authUnavailable")); render(); return; }
      const universityId = normalizeUniversityId(values.universityId);
      const student = data.students.find((st) => st.universityId === universityId);
      const ok = student && (await hashWithSalt(student.salt, values.password)) === student.hash;
      if (!ok) { setFlash("error", t("wrongStudentLogin")); render(); return; }
      sessionStorage.setItem(STUDENT_SESSION_KEY, universityId);
      if (student.sectionId && data.sections.some((sec) => sec.id === student.sectionId)) {
        data.selectedSectionId = student.sectionId;
        saveData();
      }
      render();
    } else if (form.id === "forumPostForm") {
      return; // forum/student login removed from UI (dormant)
      const student = currentStudent();
      if (!student || !values.body) { render(); return; }
      data.forumMessages.push({
        id: uid(), sectionId: currentSection().id, demo: false,
        authorName: student.name, authorId: student.universityId,
        body: values.body, parentId: replyToId || null,
        pinned: false, createdAt: Date.now(),
      });
      replyToId = null;
      if (!saveData()) { setFlash("error", t("storageFull")); }
      render();
    } else if (form.id === "sectionForm") {
      if (!isUnlocked()) return; // CR only
      const duplicate = data.sections.some((s) =>
        s.department.toLowerCase() === values.department.toLowerCase() &&
        String(s.semester).toLowerCase() === values.semester.toLowerCase() &&
        String(s.section).toLowerCase() === values.section.toLowerCase());
      if (duplicate) { setFlash("error", t("sectionExists")); render(); return; }
      const sec = {
        id: uid(), department: values.department, semester: values.semester,
        section: values.section, demo: false,
      };
      data.sections.push(sec);
      data.selectedSectionId = sec.id;
      const shared = await commitChange("section", "added", sectionLabel(sec));
      if (shared) setFlash("success", t("savedShared"));
      render();
    } else if (form.id === "classForm") {
      if (!isUnlocked()) return; // CR only
      if (!validTimeRange(values.start, values.end)) {
        setFlash("error", t("invalidTime")); render(); return;
      }
      await upsert("classes", {
        code: values.code, title: values.title, teacher: values.teacher,
        room: values.room, day: Number(values.day), start: values.start, end: values.end,
      });
      render();
    } else if (form.id === "alertForm") {
      if (!isUnlocked()) return; // CR only
      const existing = editingItem("alerts");
      await upsert("alerts", {
        type: values.type, date: values.date, title: values.title, body: values.body,
        createdAt: existing ? existing.createdAt : Date.now(),
      });
      render();
    } else if (form.id === "deadlineForm") {
      if (!isUnlocked()) return; // deadlines are added by the CR only
      lastDeadlineType = values.type; // form stays ready to add the next one
      await upsert("deadlines", {
        title: values.title, course: values.course, type: values.type, due: values.due,
        done: !!values.done,
      });
      render();
      const titleInput = document.querySelector("#deadlineForm input[name='title']");
      if (titleInput) titleInput.focus();
    } else if (form.id === "resourceForm") {
      if (!isUnlocked()) return; // CR only
      if (!validLink(values.link)) {
        setFlash("error", t("invalidLink")); render(); return;
      }
      const existing = editingItem("resources");
      let image = existing ? existing.image || "" : "";
      if (values.removeImage) image = "";
      const fileInput = form.querySelector('input[name="image"]');
      const file = fileInput && fileInput.files && fileInput.files[0];
      if (file) {
        try {
          image = await processNoteImage(file);
        } catch (err) {
          setFlash("error", err && err.message === "too-large" ? t("imageTooLarge") : t("imageInvalid"));
          render(); return;
        }
        if (!noteImageFits(image)) {
          setFlash("error", t("imageTooLarge")); render(); return;
        }
        if (syncState === "online") {
          try {
            image = await uploadNotePicture(image); // shared public URL
          } catch (err) {
            setFlash("error", err && err.message === "session-expired"
              ? t("sessionExpired") : t("uploadFailed"));
            render(); return; // save nothing rather than a local-only picture
          }
        }
        // Offline: keep the data URL locally; it is not shared yet and
        // the pending-save banner says so after the commit attempt.
      }
      await upsert("resources", {
        title: values.title, course: values.course, type: values.type,
        link: values.link, date: values.date || "", image,
      });
      render();
    } else if (form.id === "teacherForm") {
      if (!isUnlocked()) return; // CR only
      if (!validTimeRange(values.start, values.end)) {
        setFlash("error", t("invalidTime")); render(); return;
      }
      await upsert("teachers", {
        name: values.name, room: values.room, day: Number(values.day),
        start: values.start, end: values.end, note: values.note,
      });
      render();
    } else if (form.id === "authCredentialLoginForm") {
      try {
        if (await crLogin(values.userId, values.password)) {
          syncState = "online";
          await syncFromServer();
          render();
        } else {
          setFlash("error", t("wrongCredential"));
          render();
        }
      } catch (err) {
        syncState = "offline";
        setFlash("error", t("loginNetworkError"));
        render();
      }
    }
  } catch (err) {
    setFlash("error", t("authUnavailable"));
    render();
  }
});

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    parseRoutineText, extractPdfText, extractTextFromContentStream,
    normalizeUniversityId, validUniversityId, noteImageFits,
    effectiveRoom, MAX_NOTE_IMAGE_CHARS, STRINGS, hashPassword, randomSaltHex,
    viewHome, viewDeadlines, viewPanel, viewNotifications, deadlineGroupHtml,
    TAB_KEYS, notificationMessages, unreadNotifications, markAllNotificationsRead,
    crEmailFor, crLogin, isUnlocked, commitChange, syncFromServer,
    menuHtml, renderMenu, openForum, closeForum, renderForum, renderAbout,
    fetchForumMessages, postForumMessage, deleteForumMessage, forumBubbleHtml,
    boardStateForServer, SUPABASE_URL, FEATURE_MARKER,
    studentLogin, studentSession, storeStudentSession, pinHashFor, validPin,
    parseStudentList, crUploadStudents, uploadProfilePhoto, processProfileImage,
    createPoll, votePoll, pollResults, pollCardHtml, homePollsHtml,
    forumPollsHtml: forumStreamHtml, forumStreamHtml, forumStreamItems,
    forumPinnedItem, forumPinnedBarHtml, setForumPinned, forumPollBubbleHtml,
    FORUM_UI_MARKER, POLL_HIGHLIGHT_MARKER, INAPP_UPDATE_MARKER,
    maybeAutoApplyUpdate, userIsTypingOrDirty, checkForAppUpdates,
    androidUpdateBridge, AUTO_UPDATE_ATTEMPT_KEY, forumNearBottom, pinForumToBottom,
    avatarHtml, studentsPanelHtml, renderAuth, openAuth,
    openPollCreate, renderPollCreate,
    formatCountdown, deadlineTargetMs, deadlineStatus, updateCountdowns,
    COUNTDOWN_MARKER, CHAT_CLEAR_MARKER, POLL_FINAL_MARKER,
    PWA_MARKER, isStandaloneApp, renderInstallBanner,
    MOBILE_THEME_UPDATE_MARKER, FORCE_UPDATE_MARKER,
    PROFESSIONAL_POLISH_MARKER, MENU_NAV_UPDATE_MARKER, COLOR_COPY_MARKER,
    APK_NOTIFICATION_MARKER, androidNotificationBridge, APP_VERSION,
    CLEANUP_MARKER, CLEANUP_DEFAULTS, cleanupPanelHtml, runCleanup,
    cleanupSelectedKeys, cleanupBoardCount, refreshCleanupCounts,
    getCleanupState: () => ({ selection: cleanupSelection,
      counts: cleanupCounts, confirmOpen: cleanupConfirmOpen,
      results: cleanupResults }),
    setCleanupSelectionForTest: (sel) => { cleanupSelection = sel; },
    setCleanupConfirmForTest: (open) => { cleanupConfirmOpen = open; },
    getDataForTest: () => data,
    TAB_ICONS, tabNavHtml, positionMenu,
    updateNotificationsState, toggleUpdateNotifications,
    maybeNotifyUpdateAvailable, pendingUpdateVersion,
    updateNotificationsMenuItem,
    applyTheme, effectiveTheme, checkForUpdates, applyWaitingUpdate,
    checkRemoteVersion, forceRefreshApp,
    renderUpdateBanner,
    getThemeChoice: () => themeChoice,
    setSwRegistrationForTest: (reg) => { swRegistration = reg; },
    setRemoteVersionForTest: (version) => {
      remoteVersion = version;
      remoteVersionMismatch = !!version;
    },
    setMenuOpenForTest: (open) => { menuOpen = open; },
    getRemoteVersionMismatch: () => remoteVersionMismatch,
    FORUM_NOTIFY_MARKER, NOTIFY_RELIABLE_MARKER, CRASH_FIX_MARKER,
    autoUpdateAttemptedRecently, notificationStatus,
    notifyStatusRows, notificationStatusHtml, notificationsSetUp,
    guidedBatteryStep, renderNotifyPromptBanner, dismissNotifyPrompt,
    notifyPromptDismissed, NOTIFY_PROMPT_DISMISSED_KEY,
    instantNotificationsState,
    toggleInstantNotifications, instantNotificationsMenuItem,
    phoneNotificationsConsented, showPhoneNotification,
    handleNewForumMessages, handleNewNoticeNotifications, handleNewPolls,
    collectNewNotifyItems, forumMessagePreview, syncIdentityToBridge,
    startRealtime, handleRealtimeMessage, handleRealtimeChange,
    getRealtimeStateForTest: () => ({
      joined: realtimeJoinedTables,
      unavailable: realtimeUnavailableTables,
      socket: realtimeSocket,
    }),
    encodeForumAttachment, parseForumAttachment, formatFileSize,
    forumFileExtension, forumAttachmentPath, uploadForumAttachment,
    stageForumAttachment, sendForumAttachment, forumNameColor,
    fmtClock, forumDateSeparatorLabel, forumListHtml,
    getForumAttachStateForTest: () => ({
      attachOpen: forumAttachOpen, pending: pendingAttachment,
      sending: forumAttachmentSending,
      unreadWhileScrolled: forumUnreadWhileScrolled,
      messages: forumMessagesServer,
    }),
    setForumMessagesForTest: (rows) => { forumMessagesServer = rows; },
    setPollsForTest: (rows) => { pollsServer = rows; },
    setForumStickForTest: (v) => { forumStickToBottom = v; },
    getForumStickForTest: () => forumStickToBottom,
    getPinSupportedForTest: () => ({
      forum: forumPinSupported, poll: pollPinSupported }),
    setForumOpenForTest: (open) => { forumOpen = open; },
    setForumDraftForTest: (msg) => { forumDraft = { name: "", message: msg }; },
    getAutoUpdateStateForTest: () => ({ inFlight: autoUpdateInFlight,
      deferred: autoUpdateDeferredVersion }),
    resetNotifiedIdsForTest: () => {
      notifiedIdsStore = { primed: {}, forum: [], notice: [], poll: [] };
    },
  };
}

/* Keep the "running now / next class" card fresh. */
setInterval(() => { if (view === "home" || view === "today") render(); }, 60000);

/* Tick deadline countdowns every second (uu-countdown-seconds-v1):
   updates only the countdown chips, paused while the tab is hidden. */
setInterval(() => { if (!document.hidden) updateCountdowns(); }, 1000);

/* Shared-board sync + instant delivery (uu-forum-notify-v1):
   Supabase Realtime websocket pushes new forum messages / notices /
   polls in about a second while the app is open; tight polling is
   the fallback (board/notices/polls every 10s, latest forum message
   every 10s, forum list every 3s while open) and everything also
   refreshes when the tab regains focus. */
setInterval(() => {
  syncFromServer().then((result) => { if (result.changed) render(); });
}, SYNC_POLL_MS);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    syncFromServer().then((result) => { if (result.changed) render(); });
    checkForumUnread();
    startRealtime();
  }
});
window.addEventListener("focus", () => {
  syncFromServer().then((result) => { if (result.changed) render(); });
});
window.addEventListener("online", () => {
  startRealtime();
  syncFromServer().then((result) => { if (result.changed) render(); });
  checkForumUnread();
});

/* Deep links from phone notifications: ./#forum opens the forum,
   ./#notifications opens the notifications tab. */
function handleNotificationDeepLink() {
  const hash = (window.location && window.location.hash) || "";
  if (hash === "#forum") {
    if (!forumOpen) openForum();
  } else if (hash === "#notifications") {
    view = "notifications";
    render();
  } else if (hash === "#app-update") {
    /* uu-inapp-update-v1: update-notification tap lands in the
       in-app updater, not just a banner. */
    checkForAppUpdates();
  }
}
window.addEventListener("hashchange", handleNotificationDeepLink);

/* uu-forum-ui-v2: keyboard opening / rotation shrinks the sheet —
   if the student is at the bottom, stay at the bottom. */
const forumViewportResize = () => {
  if (forumOpen && forumStickToBottom) {
    pinForumToBottom(document.getElementById("forumScroll"));
  }
};
window.addEventListener("resize", forumViewportResize);
if (window.visualViewport && window.visualViewport.addEventListener) {
  window.visualViewport.addEventListener("resize", forumViewportResize);
}

render(); // cached/demo board first paint
syncIdentityToBridge();
startRealtime();
syncFromServer().then(() => render());
checkForumUnread();
setInterval(checkForumUnread, 10000);
handleNotificationDeepLink();
