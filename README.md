# UU ClassBondhu 🎓

**উত্তরা ইউনিভার্সিটির শিক্ষার্থীদের জন্য ক্লাস বোর্ড — আজকের ক্লাস, সিআর সতর্কবার্তা, সময়সীমা, নোট ও শিক্ষকের পরামর্শের সময়, ইংরেজি ও বাংলা দুই ভাষাতেই।**

A class board for **Uttara University** students: today's classes, CR alerts,
assignment/quiz/exam deadlines, notes and previous questions, and teacher
consultation hours — in **English and বাংলা**, with a language switch.
No Banglish in the UI.

🌐 **Live demo:** https://hassanshajjat.github.io/uu-classbondhu/

> Student-built prototype. Not an official Uttara University service.
> It complements (does not replace) the university's My UU portal and LMS:
> the gap it fills is the *live, section-level* information that usually gets
> lost in Messenger/Facebook groups — class cancellations, room changes,
> and deadlines.

## ✨ Features

- **Today's class board** — running class / next class with a live countdown,
  time and room, computed from the weekly routine
- **CR alerts** — class cancelled, room change, time change, information;
  the latest alert is pinned as a banner on the board
- **Deadline countdown** — assignments, quizzes, exams and presentations
  with days-left badges; students can add deadlines and mark them done
- **Notes & previous questions** — searchable by course code (e.g. `CSE 317`)
- **Teacher consultation hours** — day, time and room for every teacher
- **CR entry panel** — create a department–semester–section and
  add/edit/delete routine classes, alerts, deadlines, notes and teachers;
  clear all demo data in one click once real data is entered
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
- However, all data lives in one browser. Anyone with full access to that
  device/browser profile could tamper with local data, and different students
  on different devices do **not** share the same board yet.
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
app.js       Translations, demo seed, board views, CR panel, login, storage
```

## 🛣 Roadmap

- [ ] Backend with real accounts: verified CR role per section, shared data
- [ ] Push notifications for class cancellations and room changes
- [ ] File uploads for notes and previous questions
- [ ] Lost & found, club events and project-team finder
- [ ] Official read-only integration with university systems (with permission)
- [ ] Android app (PWA install prompt first)

## 📄 License

[MIT](LICENSE) — free to use, learn from and build on.
