/* UU ClassBondhu — Uttara University class board.
   Dependency-free static app: data lives in localStorage, the CR panel is
   locked with a salted SHA-256 password hash (WebCrypto). English / বাংলা. */

"use strict";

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
    demoBadge: "Prototype · demo data",
    demoNotice:
      "This board is showing clearly labelled demo data so you can try every feature. " +
      "When the CR enters the real routine, all demo data can be cleared from the CR panel.",
    footer:
      "UU ClassBondhu is a student-built prototype, not an official Uttara University service. " +
      "Data is stored only in this browser.",
    tabs: {
      today: "Today",
      alerts: "CR alerts",
      deadlines: "Deadlines",
      notes: "Notes",
      teachers: "Teachers",
      panel: "CR panel",
    },
    todayTitle: "Today's classes",
    nowRunning: "Running now",
    nextClass: "Next class",
    noClassToday: "No classes today. Enjoy the break!",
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
    dueToday: "Due today",
    overdue: "overdue",
    done: "Done",
    markDone: "Mark done",
    markUndone: "Mark not done",
    addDeadline: "Add a deadline",
    noDeadlines: "No deadlines for this section yet.",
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
      "The board is open for everyone to view. Only the CR can change the routine, " +
      "alerts, deadlines, notes and teacher hours from this panel.",
    setupTitle: "Set the CR password",
    setupHelp:
      "No CR password exists yet. The CR should set one now; it will be required " +
      "every time the panel is opened on this device.",
    loginTitle: "CR login",
    loginHelp: "Enter the CR password to unlock the entry panel.",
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
      "Prototype-grade protection only: the password is stored as a salted SHA-256 hash " +
      "in this browser, never in plain text, but anyone with full access to this device " +
      "could still tamper with local data. A real deployment needs a backend server with " +
      "proper accounts and authentication.",
    createSection: "Create a section",
    create: "Create section",
    deleteSection: "Delete this section",
    confirmDeleteSection:
      "Delete this section and all of its classes, alerts, deadlines, notes and teachers?",
    manageClasses: "Routine classes",
    manageAlerts: "CR alerts",
    manageDeadlines: "Deadlines",
    manageNotes: "Notes and previous questions",
    manageTeachers: "Teacher consultation hours",
    addClass: "Add a class",
    addAlert: "Post an alert",
    addResource: "Add notes / question",
    addTeacher: "Add a teacher",
    clearDemo: "Clear all demo data",
    clearDemoHelp:
      "Removes every demo entry and the prototype label. Data you entered yourself is kept, " +
      "and demo data will not come back.",
    confirmClearDemo: "Clear all demo data now?",
    demoCleared: "Demo data cleared. This board now shows only real entries.",
    emptyList: "Nothing here yet.",
  },
  bn: {
    skip: "মূল অংশে যান",
    subtitle: "উত্তরা ইউনিভার্সিটির ক্লাস বোর্ড",
    section: "সেকশন",
    semester: "সেমিস্টার",
    sectionWord: "সেকশন",
    panel: "সিআর প্যানেল",
    demoBadge: "প্রোটোটাইপ · ডেমো তথ্য",
    demoNotice:
      "সব ফিচার পরীক্ষা করে দেখার জন্য এই বোর্ডে স্পষ্টভাবে চিহ্নিত ডেমো তথ্য দেখানো হচ্ছে। " +
      "সিআর আসল রুটিন যোগ করার পর সিআর প্যানেল থেকে সব ডেমো তথ্য মুছে ফেলা যাবে।",
    footer:
      "ইউইউ ক্লাসবন্ধু শিক্ষার্থীর তৈরি একটি প্রোটোটাইপ, উত্তরা ইউনিভার্সিটির অফিসিয়াল সেবা নয়। " +
      "তথ্য শুধু এই ব্রাউজারেই সংরক্ষিত থাকে।",
    tabs: {
      today: "আজকে",
      alerts: "সিআর সতর্কবার্তা",
      deadlines: "সময়সীমা",
      notes: "নোট",
      teachers: "শিক্ষক",
      panel: "সিআর প্যানেল",
    },
    todayTitle: "আজকের ক্লাস",
    nowRunning: "এখন চলছে",
    nextClass: "পরের ক্লাস",
    noClassToday: "আজকে কোনো ক্লাস নেই। ছুটি উপভোগ করুন!",
    noUpcoming: "রুটিনে এখনো কোনো আসন্ন ক্লাস নেই।",
    upcomingDeadlines: "আসন্ন সময়সীমা",
    room: "কক্ষ",
    startsIn: "শুরু হতে বাকি",
    endsIn: "শেষ হতে বাকি",
    minutes: "মিনিট",
    hours: "ঘণ্টা",
    daysWord: "দিন",
    latestAlert: "সর্বশেষ সিআর সতর্কবার্তা",
    noAlerts: "এই সেকশনের জন্য এখনো কোনো সিআর সতর্কবার্তা নেই।",
    alertTypes: {
      cancel: "ক্লাস বাতিল",
      room: "কক্ষ পরিবর্তন",
      time: "সময় পরিবর্তন",
      info: "তথ্য",
    },
    deadlineTypes: {
      assignment: "অ্যাসাইনমেন্ট",
      quiz: "কুইজ",
      exam: "পরীক্ষা",
      presentation: "উপস্থাপনা",
    },
    resourceTypes: {
      note: "নোট",
      question: "বিগত প্রশ্ন",
      slides: "স্লাইড",
    },
    due: "জমা দেওয়ার তারিখ",
    daysLeft: "দিন বাকি",
    dayLeft: "দিন বাকি",
    dueToday: "আজকেই জমা দিতে হবে",
    overdue: "সময় পেরিয়ে গেছে",
    done: "সম্পন্ন",
    markDone: "সম্পন্ন হিসেবে চিহ্নিত করুন",
    markUndone: "সম্পন্ন নয় হিসেবে চিহ্নিত করুন",
    addDeadline: "সময়সীমা যোগ করুন",
    noDeadlines: "এই সেকশনের জন্য এখনো কোনো সময়সীমা নেই।",
    searchLabel: "কোর্স কোড বা শিরোনাম দিয়ে খুঁজুন",
    searchPlaceholder: "যেমন CSE 317",
    noNotes: "আপনার খোঁজের সঙ্গে মিলে এমন কোনো নোট বা বিগত প্রশ্ন নেই।",
    openLink: "লিংক খুলুন",
    consultation: "পরামর্শের সময়",
    noTeachers: "এখনো কোনো শিক্ষকের পরামর্শের সময় যোগ করা হয়নি।",
    noSection:
      "এখনো কোনো সেকশন নেই। সিআর প্যানেল থেকে সিআর প্রথম সেকশন তৈরি করতে পারবেন।",
    title: "শিরোনাম",
    courseCode: "কোর্স কোড",
    type: "ধরন",
    dueDate: "জমা দেওয়ার তারিখ",
    date: "তারিখ",
    day: "বার",
    startTime: "শুরুর সময়",
    endTime: "শেষের সময়",
    teacher: "শিক্ষক",
    message: "বার্তা",
    link: "লিংক (ঐচ্ছিক)",
    note: "মন্তব্য (ঐচ্ছিক)",
    department: "বিভাগ",
    add: "যোগ করুন",
    save: "পরিবর্তন সংরক্ষণ করুন",
    cancel: "বাতিল",
    edit: "সম্পাদনা",
    delete: "মুছুন",
    saved: "সংরক্ষিত হয়েছে।",
    deleted: "মুছে ফেলা হয়েছে।",
    confirmDelete: "এই তথ্যটি মুছে ফেলবেন?",
    invalidTime: "শেষের সময় শুরুর সময়ের পরে হতে হবে।",
    invalidLink: "সঠিক http(s) লিংক দিন, অথবা খালি রাখুন।",
    sectionExists: "এই বিভাগ, সেমিস্টার ও সেকশন ইতিমধ্যে আছে।",
    panelTitle: "সিআর তথ্য যোগের প্যানেল",
    panelIntro:
      "বোর্ডটি সবাই দেখতে পারবেন। শুধু সিআর এই প্যানেল থেকে রুটিন, সতর্কবার্তা, " +
      "সময়সীমা, নোট ও শিক্ষকের পরামর্শের সময় পরিবর্তন করতে পারবেন।",
    setupTitle: "সিআরের পাসওয়ার্ড নির্ধারণ করুন",
    setupHelp:
      "এখনো কোনো সিআর পাসওয়ার্ড নেই। সিআরের এখনই একটি পাসওয়ার্ড নির্ধারণ করা উচিত; " +
      "এই ডিভাইসে প্যানেল খুলতে প্রতিবার সেটি লাগবে।",
    loginTitle: "সিআর লগইন",
    loginHelp: "তথ্য যোগের প্যানেল খুলতে সিআরের পাসওয়ার্ড দিন।",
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
      "এটি শুধু প্রোটোটাইপ পর্যায়ের সুরক্ষা: পাসওয়ার্ড এই ব্রাউজারে লবণযুক্ত SHA-256 হ্যাশ " +
      "হিসেবে সংরক্ষিত থাকে, কখনোই সরাসরি লেখা হিসেবে নয়; তবে এই ডিভাইসে পূর্ণ প্রবেশাধিকার " +
      "থাকলে কেউ স্থানীয় তথ্য বদলে ফেলতে পারে। আসল ব্যবহারের জন্য যথাযথ অ্যাকাউন্ট ও " +
      "প্রমাণীকরণসহ একটি ব্যাকএন্ড সার্ভার প্রয়োজন।",
    createSection: "সেকশন তৈরি করুন",
    create: "সেকশন তৈরি করুন",
    deleteSection: "এই সেকশন মুছুন",
    confirmDeleteSection:
      "এই সেকশন এবং এর সব ক্লাস, সতর্কবার্তা, সময়সীমা, নোট ও শিক্ষকের তথ্য মুছে ফেলবেন?",
    manageClasses: "রুটিনের ক্লাস",
    manageAlerts: "সিআর সতর্কবার্তা",
    manageDeadlines: "সময়সীমা",
    manageNotes: "নোট ও বিগত প্রশ্ন",
    manageTeachers: "শিক্ষকের পরামর্শের সময়",
    addClass: "ক্লাস যোগ করুন",
    addAlert: "সতর্কবার্তা প্রকাশ করুন",
    addResource: "নোট / প্রশ্ন যোগ করুন",
    addTeacher: "শিক্ষক যোগ করুন",
    clearDemo: "সব ডেমো তথ্য মুছুন",
    clearDemoHelp:
      "সব ডেমো তথ্য ও প্রোটোটাইপ চিহ্ন সরিয়ে ফেলে। নিজের যোগ করা তথ্য থেকে যাবে, " +
      "এবং ডেমো তথ্য আর ফিরে আসবে না।",
    confirmClearDemo: "এখনই সব ডেমো তথ্য মুছে ফেলবেন?",
    demoCleared: "ডেমো তথ্য মুছে ফেলা হয়েছে। এই বোর্ডে এখন শুধু আসল তথ্য দেখা যাবে।",
    emptyList: "এখানে এখনো কিছু নেই।",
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

const DATA_KEY = "uu-classbondhu-data-v1";
const LANG_KEY = "uu-classbondhu-lang-v1";
const AUTH_KEY = "uu-classbondhu-auth-v1";
const SESSION_KEY = "uu-classbondhu-cr-unlocked";

let lang = localStorage.getItem(LANG_KEY) === "en" ? "en" : "bn"; // Bangla default
let view = "today";
let flash = null; // { kind: "success" | "error", text }
let searchQuery = "";
const editing = { classes: null, alerts: null, deadlines: null, resources: null, teachers: null };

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
        titleEn: "Room change: CSE 313", titleBn: "কক্ষ পরিবর্তন: CSE 313",
        bodyEn: "Tomorrow's Operating Systems class will be held in room 608 instead of 604.",
        bodyBn: "আগামীকালের অপারেটিং সিস্টেম ক্লাস ৬০৪-এর বদলে ৬০৮ নম্বর কক্ষে হবে।",
        createdAt: Date.now(),
      },
      {
        id: uid(), sectionId, type: "info", date: daysFromNow(-1), demo: true,
        titleEn: "Assignment submission reminder", titleBn: "অ্যাসাইনমেন্ট জমা দেওয়ার স্মরণিকা",
        bodyEn: "Please submit the Database Systems assignment before the deadline.",
        bodyBn: "সময়সীমার আগেই ডেটাবেস সিস্টেমের অ্যাসাইনমেন্ট জমা দিন।",
        createdAt: Date.now() - 86400000,
      },
    ],
    deadlines: [
      { id: uid(), sectionId, type: "assignment", course: "CSE 315", due: daysFromNow(2), done: false, demo: true,
        titleEn: "Database design assignment", titleBn: "ডেটাবেস নকশার অ্যাসাইনমেন্ট" },
      { id: uid(), sectionId, type: "quiz", course: "CSE 317", due: daysFromNow(4), done: false, demo: true,
        titleEn: "Quiz on routing protocols", titleBn: "রাউটিং প্রোটোকলের উপর কুইজ" },
      { id: uid(), sectionId, type: "presentation", course: "CSE 319", due: daysFromNow(7), done: false, demo: true,
        titleEn: "Project proposal presentation", titleBn: "প্রকল্প প্রস্তাবনার উপস্থাপনা" },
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
      if (parsed && Array.isArray(parsed.sections)) return parsed;
    }
  } catch (err) { /* fall through to seed */ }
  const seeded = seedDemoData();
  localStorage.setItem(DATA_KEY, JSON.stringify(seeded));
  return seeded;
}

let data = loadData();

function saveData() {
  localStorage.setItem(DATA_KEY, JSON.stringify(data));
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
/* Board views                                                         */
/* ------------------------------------------------------------------ */

function classItemHtml(cls, showDay) {
  const dayText = showDay ? DAY_NAMES[lang][cls.day] + " · " : "";
  return '<li class="list-item">' +
    '<div class="time-chip">' + esc(fmtTime(cls.start)) + "<br>" + esc(fmtTime(cls.end)) + "</div>" +
    '<div class="grow"><div class="title">' + esc(num(cls.code)) + " — " + esc(pick(cls, "title")) + "</div>" +
    '<div class="meta">' + esc(dayText) + esc(pick(cls, "teacher")) +
    (cls.room ? " · " + esc(t("room")) + " " + esc(num(cls.room)) : "") + "</div></div></li>";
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

function deadlineStatus(dl) {
  if (dl.done) return '<span class="badge badge-done">' + esc(t("done")) + "</span>";
  const days = daysUntil(dl.due);
  if (days < 0) return '<span class="badge badge-cancel">' + esc(num(-days)) + " " +
    esc(days === -1 ? t("dayLeft") : t("daysLeft")) + " " + esc(t("overdue")) + "</span>";
  if (days === 0) return '<span class="badge badge-room">' + esc(t("dueToday")) + "</span>";
  return '<span class="badge badge-type">' + esc(num(days)) + " " +
    esc(days === 1 ? t("dayLeft") : t("daysLeft")) + "</span>";
}

function deadlineItemHtml(dl, withActions) {
  const titleClass = dl.done ? "title done-text" : "title";
  let actions = "";
  if (withActions) {
    actions = '<div class="row-actions">' +
      '<button type="button" class="btn btn-secondary btn-small" data-action="toggle-deadline" data-id="' +
      esc(dl.id) + '">' + esc(dl.done ? t("markUndone") : t("markDone")) + "</button></div>";
  }
  return '<li class="list-item"><div class="grow">' +
    '<div class="' + titleClass + '">' + esc(pick(dl, "title")) + "</div>" +
    '<div class="meta"><span class="badge badge-type">' + esc(t("deadlineTypes")[dl.type] || dl.type) +
    "</span> " + esc(num(dl.course)) + " · " + esc(t("due")) + ": " + esc(fmtDate(dl.due)) +
    " " + deadlineStatus(dl) + "</div></div>" + actions + "</li>";
}

function sortedDeadlines() {
  return itemsFor("deadlines").slice().sort((a, b) =>
    (a.done - b.done) || a.due.localeCompare(b.due));
}

function viewToday() {
  const sec = currentSection();
  if (!sec) return '<div class="card empty">' + esc(t("noSection")) + "</div>";
  const now = new Date();
  const info = nextClassInfo(now);
  let hero = "";
  if (info.running) {
    const cls = info.running.cls;
    hero = '<div class="card hero-card"><div class="meta">' + esc(t("nowRunning")) +
      " · " + esc(t("endsIn")) + " " + esc(fmtDuration((info.running.end - now) / 60000)) + "</div>" +
      '<div class="big">' + esc(num(cls.code)) + " — " + esc(pick(cls, "title")) + "</div>" +
      '<div class="meta">' + esc(fmtTime(cls.start)) + " – " + esc(fmtTime(cls.end)) +
      (cls.room ? " · " + esc(t("room")) + " " + esc(num(cls.room)) : "") +
      " · " + esc(pick(cls, "teacher")) + "</div></div>";
  } else if (info.upcoming) {
    const cls = info.upcoming.cls;
    const dayLabel = info.upcoming.start.toDateString() === now.toDateString()
      ? "" : DAY_NAMES[lang][cls.day] + " · ";
    hero = '<div class="card hero-card"><div class="meta">' + esc(t("nextClass")) +
      " · " + esc(t("startsIn")) + " " + esc(fmtDuration((info.upcoming.start - now) / 60000)) + "</div>" +
      '<div class="big">' + esc(num(cls.code)) + " — " + esc(pick(cls, "title")) + "</div>" +
      '<div class="meta">' + esc(dayLabel) + esc(fmtTime(cls.start)) + " – " + esc(fmtTime(cls.end)) +
      (cls.room ? " · " + esc(t("room")) + " " + esc(num(cls.room)) : "") +
      " · " + esc(pick(cls, "teacher")) + "</div></div>";
  } else {
    hero = '<div class="card empty">' + esc(t("noUpcoming")) + "</div>";
  }

  const todays = itemsFor("classes")
    .filter((c) => c.day === now.getDay())
    .sort((a, b) => minutesOf(a.start) - minutesOf(b.start));
  const todayHtml = todays.length
    ? '<ul class="list">' + todays.map((c) => classItemHtml(c, false)).join("") + "</ul>"
    : '<div class="empty">' + esc(t("noClassToday")) + "</div>";

  const upcoming = sortedDeadlines().filter((d) => !d.done).slice(0, 3);
  const deadlinesHtml = upcoming.length
    ? '<ul class="list">' + upcoming.map((d) => deadlineItemHtml(d, false)).join("") + "</ul>"
    : '<div class="empty">' + esc(t("noDeadlines")) + "</div>";

  return hero +
    '<div class="grid grid-2">' +
    '<div class="card"><h2>' + esc(t("todayTitle")) + " · " +
    esc(now.toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB",
      { weekday: "long", day: "numeric", month: "long" })) + "</h2>" + todayHtml + "</div>" +
    '<div class="card"><h2>' + esc(t("upcomingDeadlines")) + "</h2>" + deadlinesHtml + "</div>" +
    "</div>";
}

function alertItemHtml(alert) {
  return '<li class="list-item"><div class="grow">' +
    '<div class="title"><span class="badge badge-' + esc(alert.type) + '">' +
    esc(t("alertTypes")[alert.type] || alert.type) + "</span> " + esc(pick(alert, "title")) + "</div>" +
    (pick(alert, "body") ? "<div>" + esc(pick(alert, "body")) + "</div>" : "") +
    '<div class="meta">' + esc(fmtDate(alert.date)) + "</div></div></li>";
}

function sortedAlerts() {
  return itemsFor("alerts").slice().sort((a, b) =>
    b.date.localeCompare(a.date) || (b.createdAt || 0) - (a.createdAt || 0));
}

function viewAlerts() {
  const alerts = sortedAlerts();
  if (!currentSection()) return '<div class="card empty">' + esc(t("noSection")) + "</div>";
  return '<div class="card"><h2>' + esc(t("tabs").alerts) + "</h2>" +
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
  const deadlines = sortedDeadlines();
  return '<div class="card"><h2>' + esc(t("tabs").deadlines) + "</h2>" +
    (deadlines.length
      ? '<ul class="list">' + deadlines.map((d) => deadlineItemHtml(d, true)).join("") + "</ul>"
      : '<div class="empty">' + esc(t("noDeadlines")) + "</div>") + "</div>" +
    '<div class="card"><h2>' + esc(t("addDeadline")) + "</h2>" +
    '<form id="publicDeadlineForm"><div class="form-grid">' +
    '<div class="field full"><label for="pdTitle">' + esc(t("title")) + "</label>" +
    '<input id="pdTitle" name="title" required maxlength="160"></div>' +
    '<div class="field"><label for="pdCourse">' + esc(t("courseCode")) + "</label>" +
    '<input id="pdCourse" name="course" required maxlength="24" placeholder="CSE 317"></div>' +
    '<div class="field"><label for="pdType">' + esc(t("type")) + "</label>" +
    '<select id="pdType" name="type">' + typeOptions(t("deadlineTypes"), "assignment") + "</select></div>" +
    '<div class="field"><label for="pdDue">' + esc(t("dueDate")) + "</label>" +
    '<input id="pdDue" name="due" type="date" required value="' + esc(daysFromNow(3)) + '"></div>' +
    "</div>" +
    '<button type="submit" class="btn">' + esc(t("add")) + "</button></form></div>";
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
    esc(t("resourceTypes")[r.type] || r.type) + "</span> " + esc(num(r.course)) + "</div></div>" +
    (r.link
      ? '<a class="btn btn-secondary btn-small" href="' + esc(r.link) +
        '" target="_blank" rel="noopener noreferrer">' + esc(t("openLink")) + "</a>"
      : "") +
    "</li>").join("") + "</ul>";
}

function viewNotes() {
  if (!currentSection()) return '<div class="card empty">' + esc(t("noSection")) + "</div>";
  return '<div class="card"><h2>' + esc(t("tabs").notes) + "</h2>" +
    '<div class="search-box"><label for="notesSearch">' + esc(t("searchLabel")) + "</label>" +
    '<input id="notesSearch" type="search" value="' + esc(searchQuery) +
    '" placeholder="' + esc(t("searchPlaceholder")) + '"></div>' +
    '<div id="notesResults">' + notesListHtml() + "</div></div>";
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
/* CR login verification                                               */
/*                                                                     */
/* Prototype-grade, client-side only: the password is never stored.    */
/* Only a random salt and the SHA-256 hash of "salt:password" are      */
/* kept in localStorage. A real deployment needs a backend with        */
/* proper accounts and authentication (see README).                    */
/* ------------------------------------------------------------------ */

function getAuth() {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (err) { return null; }
}

function isUnlocked() {
  return sessionStorage.getItem(SESSION_KEY) === "1" && !!getAuth();
}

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

async function setCrPassword(password) {
  const salt = randomSaltHex();
  const hash = await hashPassword(salt, password);
  localStorage.setItem(AUTH_KEY, JSON.stringify({ salt, hash }));
}

async function verifyCrPassword(password) {
  const auth = getAuth();
  if (!auth) return false;
  const hash = await hashPassword(auth.salt, password);
  return hash === auth.hash;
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
    fieldHtml("dfTitle", t("title"), textInput("dfTitle", "title", pick(item, "title"), 'required maxlength="160"'), true) +
    fieldHtml("dfCourse", t("courseCode"), textInput("dfCourse", "course", item.course, 'required maxlength="24" placeholder="CSE 317"')) +
    fieldHtml("dfType", t("type"),
      '<select id="dfType" name="type">' + typeOptions(t("deadlineTypes"), item.type || "assignment") + "</select>") +
    fieldHtml("dfDue", t("dueDate"),
      textInput("dfDue", "due", item.due || daysFromNow(3), 'type="date" required')) +
    "</div>" + formButtons("deadlines") + "</form>";
}

function resourceFormHtml() {
  const item = editingItem("resources") || {};
  return '<form id="resourceForm"><div class="form-grid">' +
    fieldHtml("rfTitle", t("title"), textInput("rfTitle", "title", pick(item, "title"), 'required maxlength="160"'), true) +
    fieldHtml("rfCourse", t("courseCode"), textInput("rfCourse", "course", item.course, 'required maxlength="24" placeholder="CSE 317"')) +
    fieldHtml("rfType", t("type"),
      '<select id="rfType" name="type">' + typeOptions(t("resourceTypes"), item.type || "note") + "</select>") +
    fieldHtml("rfLink", t("link"), textInput("rfLink", "link", item.link, 'type="url" maxlength="500" placeholder="https://…"'), true) +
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

function lockedPanelHtml() {
  const hasAuth = !!getAuth();
  const form = hasAuth
    ? '<form id="authLoginForm"><div class="field"><label for="loginPassword">' + esc(t("password")) +
      '</label><input id="loginPassword" name="password" type="password" required autocomplete="current-password"></div>' +
      '<button type="submit" class="btn">' + esc(t("login")) + "</button></form>"
    : '<form id="authSetupForm">' +
      '<div class="field"><label for="setupPassword">' + esc(t("password")) +
      '</label><input id="setupPassword" name="password" type="password" required minlength="6" autocomplete="new-password"></div>' +
      '<div class="field"><label for="setupConfirm">' + esc(t("confirmPassword")) +
      '</label><input id="setupConfirm" name="confirm" type="password" required minlength="6" autocomplete="new-password"></div>' +
      '<button type="submit" class="btn">' + esc(t("setPassword")) + "</button></form>";
  return '<div class="card"><h2>' + esc(hasAuth ? t("loginTitle") : t("setupTitle")) + "</h2>" +
    "<p>" + esc(hasAuth ? t("loginHelp") : t("setupHelp")) + "</p>" + form + "</div>" +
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

  html += '<div class="panel-section card"><h2>' + esc(t("manageTeachers")) + "</h2>" +
    "<h3>" + esc(t("addTeacher")) + "</h3>" + teacherFormHtml() +
    panelListHtml("teachers", (teacher) => ({
      title: pick(teacher, "name"),
      meta: DAY_NAMES[lang][teacher.day] + " · " + fmtTime(teacher.start) + " – " +
        fmtTime(teacher.end) + (teacher.room ? " · " + t("room") + " " + num(teacher.room) : ""),
    })) + "</div>";

  if (data.demo) {
    html += '<div class="panel-section card"><h2>' + esc(t("clearDemo")) + "</h2>" +
      "<p>" + esc(t("clearDemoHelp")) + "</p>" +
      '<button type="button" class="btn btn-danger" data-action="clear-demo">' +
      esc(t("clearDemo")) + "</button></div>";
  }

  html += '<div class="panel-section card"><h2>' + esc(t("changePassword")) + "</h2>" +
    '<form id="changePasswordForm">' +
    '<div class="field"><label for="cpCurrent">' + esc(t("currentPassword")) +
    '</label><input id="cpCurrent" name="current" type="password" required autocomplete="current-password"></div>' +
    '<div class="field"><label for="cpNew">' + esc(t("newPassword")) +
    '</label><input id="cpNew" name="next" type="password" required minlength="6" autocomplete="new-password"></div>' +
    '<div class="field"><label for="cpConfirm">' + esc(t("confirmPassword")) +
    '</label><input id="cpConfirm" name="confirm" type="password" required minlength="6" autocomplete="new-password"></div>' +
    '<button type="submit" class="btn">' + esc(t("changePassword")) + "</button></form></div>";

  return html;
}

/* ------------------------------------------------------------------ */
/* Rendering                                                           */
/* ------------------------------------------------------------------ */

const TAB_KEYS = ["today", "alerts", "deadlines", "notes", "teachers", "panel"];

function render() {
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

  document.getElementById("tabNav").innerHTML = TAB_KEYS.map((key) =>
    '<button type="button" data-action="tab" data-view="' + key + '"' +
    (view === key ? ' aria-current="page"' : "") + ">" +
    esc(t("tabs")[key]) + (key === "panel" && !isUnlocked() ? " 🔒" : "") + "</button>").join("");

  const banner = document.getElementById("alertBanner");
  const latest = view === "today" ? sortedAlerts()[0] : null;
  banner.innerHTML = latest
    ? '<div class="alert-banner"><strong>' + esc(t("latestAlert")) + ": " +
      esc(pick(latest, "title")) + "</strong>" +
      (pick(latest, "body") ? "<div>" + esc(pick(latest, "body")) + "</div>" : "") +
      '<div class="meta">' + esc(t("alertTypes")[latest.type] || latest.type) +
      " · " + esc(fmtDate(latest.date)) + "</div></div>"
    : "";

  const flashHtml = flash
    ? '<div class="notice notice-' + esc(flash.kind) + '" role="status">' + esc(flash.text) + "</div>"
    : "";
  flash = null;

  const views = {
    today: viewToday,
    alerts: viewAlerts,
    deadlines: viewDeadlines,
    notes: viewNotes,
    teachers: viewTeachers,
    panel: viewPanel,
  };
  document.getElementById("view").innerHTML = flashHtml + views[view]();
  document.getElementById("appFooter").textContent = t("footer");
}

function setFlash(kind, text) { flash = { kind, text }; }

/* ------------------------------------------------------------------ */
/* Data mutations                                                      */
/* ------------------------------------------------------------------ */

const BILINGUAL_BASES = ["title", "body", "teacher", "name", "note"];

function upsert(collection, values) {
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
  saveData();
  return true;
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
  Object.keys(editing).forEach((key) => { editing[key] = null; });
  saveData();
  render();
});

document.getElementById("panelButton").addEventListener("click", () => {
  view = "panel";
  render();
});

document.addEventListener("input", (event) => {
  if (event.target.id === "notesSearch") {
    searchQuery = event.target.value;
    const results = document.getElementById("notesResults");
    if (results) results.innerHTML = notesListHtml();
  }
});

document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const action = button.dataset.action;

  if (action === "tab") {
    view = button.dataset.view;
    render();
  } else if (action === "toggle-deadline") {
    const dl = data.deadlines.find((d) => d.id === button.dataset.id);
    if (dl) { dl.done = !dl.done; saveData(); render(); }
  } else if (action === "edit") {
    editing[button.dataset.collection] = button.dataset.id;
    render();
    const form = document.querySelector("#view form");
    if (form) form.scrollIntoView({ behavior: "smooth", block: "start" });
  } else if (action === "cancel-edit") {
    editing[button.dataset.collection] = null;
    render();
  } else if (action === "delete") {
    if (!window.confirm(t("confirmDelete"))) return;
    const collection = button.dataset.collection;
    data[collection] = data[collection].filter((item) => item.id !== button.dataset.id);
    if (editing[collection] === button.dataset.id) editing[collection] = null;
    saveData();
    setFlash("success", t("deleted"));
    render();
  } else if (action === "lock") {
    sessionStorage.removeItem(SESSION_KEY);
    render();
  } else if (action === "delete-section") {
    const sec = currentSection();
    if (!sec || !window.confirm(t("confirmDeleteSection"))) return;
    ["classes", "alerts", "deadlines", "resources", "teachers"].forEach((collection) => {
      data[collection] = data[collection].filter((item) => item.sectionId !== sec.id);
    });
    data.sections = data.sections.filter((s) => s.id !== sec.id);
    data.selectedSectionId = data.sections.length ? data.sections[0].id : null;
    saveData();
    setFlash("success", t("deleted"));
    render();
  } else if (action === "clear-demo") {
    if (!window.confirm(t("confirmClearDemo"))) return;
    ["sections", "classes", "alerts", "deadlines", "resources", "teachers"].forEach((collection) => {
      data[collection] = data[collection].filter((item) => !item.demo);
    });
    data.demo = false;
    data.demoCleared = true;
    if (!data.sections.some((s) => s.id === data.selectedSectionId)) {
      data.selectedSectionId = data.sections.length ? data.sections[0].id : null;
    }
    Object.keys(editing).forEach((key) => { editing[key] = null; });
    saveData();
    setFlash("success", t("demoCleared"));
    render();
  }
});

document.addEventListener("submit", async (event) => {
  const form = event.target;
  event.preventDefault();
  const values = formValues(form);

  try {
    if (form.id === "publicDeadlineForm") {
      if (upsert("deadlines", {
        title: values.title, course: values.course, type: values.type,
        due: values.due, done: false,
      })) setFlash("success", t("saved"));
      render();
    } else if (form.id === "sectionForm") {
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
      saveData();
      setFlash("success", t("saved"));
      render();
    } else if (form.id === "classForm") {
      if (!validTimeRange(values.start, values.end)) {
        setFlash("error", t("invalidTime")); render(); return;
      }
      upsert("classes", {
        code: values.code, title: values.title, teacher: values.teacher,
        room: values.room, day: Number(values.day), start: values.start, end: values.end,
      });
      setFlash("success", t("saved")); render();
    } else if (form.id === "alertForm") {
      const existing = editingItem("alerts");
      upsert("alerts", {
        type: values.type, date: values.date, title: values.title, body: values.body,
        createdAt: existing ? existing.createdAt : Date.now(),
      });
      setFlash("success", t("saved")); render();
    } else if (form.id === "deadlineForm") {
      const existing = editingItem("deadlines");
      upsert("deadlines", {
        title: values.title, course: values.course, type: values.type, due: values.due,
        done: existing ? existing.done : false,
      });
      setFlash("success", t("saved")); render();
    } else if (form.id === "resourceForm") {
      if (!validLink(values.link)) {
        setFlash("error", t("invalidLink")); render(); return;
      }
      upsert("resources", {
        title: values.title, course: values.course, type: values.type, link: values.link,
      });
      setFlash("success", t("saved")); render();
    } else if (form.id === "teacherForm") {
      if (!validTimeRange(values.start, values.end)) {
        setFlash("error", t("invalidTime")); render(); return;
      }
      upsert("teachers", {
        name: values.name, room: values.room, day: Number(values.day),
        start: values.start, end: values.end, note: values.note,
      });
      setFlash("success", t("saved")); render();
    } else if (form.id === "authSetupForm") {
      if (!cryptoAvailable()) { setFlash("error", t("authUnavailable")); render(); return; }
      if (values.password.length < 6) { setFlash("error", t("passwordTooShort")); render(); return; }
      if (values.password !== values.confirm) { setFlash("error", t("passwordMismatch")); render(); return; }
      await setCrPassword(values.password);
      sessionStorage.setItem(SESSION_KEY, "1");
      setFlash("success", t("passwordSet"));
      render();
    } else if (form.id === "authLoginForm") {
      if (!cryptoAvailable()) { setFlash("error", t("authUnavailable")); render(); return; }
      if (await verifyCrPassword(values.password)) {
        sessionStorage.setItem(SESSION_KEY, "1");
        render();
      } else {
        setFlash("error", t("wrongPassword"));
        render();
      }
    } else if (form.id === "changePasswordForm") {
      if (!cryptoAvailable()) { setFlash("error", t("authUnavailable")); render(); return; }
      if (!(await verifyCrPassword(values.current))) {
        setFlash("error", t("wrongPassword")); render(); return;
      }
      if (values.next.length < 6) { setFlash("error", t("passwordTooShort")); render(); return; }
      if (values.next !== values.confirm) { setFlash("error", t("passwordMismatch")); render(); return; }
      await setCrPassword(values.next);
      setFlash("success", t("passwordChanged"));
      render();
    }
  } catch (err) {
    setFlash("error", t("authUnavailable"));
    render();
  }
});

/* Keep the "running now / next class" card fresh. */
setInterval(() => { if (view === "today") render(); }, 60000);

render();
