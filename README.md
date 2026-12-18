# UU ClassBondhu 🎓

**উত্তরা ইউনিভার্সিটির শিক্ষার্থীদের জন্য ক্লাস বোর্ড — হোম পেজে আজকের ক্লাস এবং অ্যাসাইনমেন্ট, ল্যাব রিপোর্ট ও উপস্থাপনার সময়সীমা, সঙ্গে সিআর সতর্কবার্তা ও নোট, ইংরেজি ও বাংলা দুই ভাষাতেই।**

A class board for **Uttara University** students: a **Home** front page with
today's classes and assignment, lab-report and presentation deadlines, CR
alerts, tomorrow/special notices, a per-section discussion forum and
class-note pictures — in **English and বাংলা**, with a language switch.
No Banglish in the UI.

🌐 **Live demo:** https://hassanshajjat.github.io/uu-classbondhu/

> Student-built prototype. Not an official Uttara University service.
> It complements (does not replace) the university's My UU portal and LMS:
> the gap it fills is the *live, section-level* information that usually gets
> lost in Messenger/Facebook groups — class cancellations, room changes,
> and deadlines.

## ✨ Features

- **Home front page** (first tab, default landing view) — everything
  important at a glance: running/next class, any special notice and the
  latest CR alert, a box with **today's classes and their times** (and room
  when set), and below it the **assignment, lab-report and presentation
  deadlines**. Notes and forum chat stay in their own tabs, off the front page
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
  (defaults to tomorrow); it appears as a banner, on the Today view, and in
  a notifications list with an unread indicator. These are in-app
  notifications only — true push notifications need a backend
- **Deadline notices with countdown** — assignments, **lab reports**,
  quizzes, exams and presentations are shown like notices with days-left
  countdown badges, grouped by type on the Home page and in the Deadlines
  tab. **Only the CR adds them**, from the unlocked CR panel, with **no
  limit** — e.g. three assignments from three subjects can all be added one
  after another (the form stays ready for the next entry), and the same
  goes for lab reports. **Presentations** carry a **topic and presentation
  date** (plus subject/course) and can also be added without limit.
  Students only view the notices — there is no add/edit/delete button for
  them; the CR adds, edits, marks done and deletes in the panel
- **Section discussion forum** — students create an account with their
  **university ID** plus a separate app password (never the My UU password),
  select their section, and chat in that section's forum: post, reply, pin
  and delete (CR moderation when the panel is unlocked)
- **Notes, previous questions & class-note pictures** — searchable by course
  code (e.g. `CSE 317`); the CR can upload a picture of the class notes for
  students who missed the class, tagged by course and class date. Pictures
  are resized/compressed in the browser with a size guard before storage,
  and students can view them enlarged or download them
- **CR entry panel** — create a department–semester–section, import the
  routine PDF, and add/edit/delete routine classes, alerts, special notices,
  deadlines and notes (with pictures); clear all demo data in one
  click once real data is entered
- **CR login verification** — the board is open for everyone to view, but the
  entry panel stays locked until the CR logs in (see the security note below)
- **English / বাংলা toggle** — every screen, form and demo label is translated;
  Bangla is the default, the choice is remembered, and the Bangla version uses
  Bengali numerals and day names
- **Mobile-first** — bottom navigation on small screens, accessible labels and
  focus states, works fully offline (no CDNs, no web fonts)

## 🚀 Run it locally

No build step and no dependencies — it is plain HTML, CSS and JavaScript.

```bash
# Option 1: just open the file
open index.html        # or double-click it

# Option 2: serve it (recommended, so WebCrypto login hashing is available)
python3 -m http.server 8000
# then visit http://localhost:8000
```

On first run the app seeds **clearly labelled demo data** so every feature can
be tried immediately. Data is stored in the browser's `localStorage`.

## 🌐 GitHub Pages

This repository is ready for GitHub Pages as-is: enable **Settings → Pages →
Deploy from a branch → `main` / root**, and `index.html` will be served.
HTTPS on Pages also means the CR password hashing (WebCrypto) works.

## 🔐 Security note (please read)

The CR login is **prototype-grade, client-side protection only**:

- There is **no default password**. On first use, the CR sets a password
  (minimum 6 characters, with confirmation).
- The password is **never stored in plain text**. Only a random salt and the
  SHA-256 hash of `salt:password` (via WebCrypto) are kept in `localStorage`.
  The unlocked session lives in `sessionStorage` and can be locked manually;
  the password can be changed from the panel.
- Student forum accounts follow the same model: university ID plus a
  separate app password stored only as a salted SHA-256 hash. The app warns
  in both languages **never to use the My UU password** here.
- However, all data lives in one browser's `localStorage`. Anyone with full
  access to that device/browser profile could tamper with local data, and
  different students on different devices do **not** share the same board,
  forum, notifications or note pictures yet. Cross-device chat does **not**
  work in this static copy.
- A real deployment needs a **backend server** with proper accounts,
  authentication, per-section CR roles and a shared database. University data
  should only ever be integrated with official permission from the university
  IT office — never by sharing My UU credentials or scraping the portal.
- Forgot the CR password? In this prototype, clearing the site's browser data
  resets the app (including all entered data). Another reason the backend
  version needs proper account recovery.

## 🗂 Project structure

```
index.html   Page skeleton and header
styles.css   Mobile-first styles, bottom navigation on small screens
app.js       Translations, demo seed, board/forum views, CR panel, PDF
             routine import, student + CR login, storage
```

## 🛣 Roadmap

- [ ] Backend with real accounts: verified CR role per section, shared data,
      so the forum, special notices and note pictures are the same for every
      student on every device
- [ ] True push notifications for class cancellations, room changes and
      tomorrow/special notices
- [ ] Server-side file storage for note pictures and previous questions
      (the static copy keeps resized pictures in `localStorage` only)
- [ ] Teacher consultation hours (removed from the UI for now; the data
      model is kept dormant so it can be re-added later)
- [ ] Lost & found, club events and project-team finder
- [ ] Official read-only integration with university systems (with permission)
- [ ] Android app (PWA install prompt first)

## 📄 License

[MIT](LICENSE) — free to use, learn from and build on.
