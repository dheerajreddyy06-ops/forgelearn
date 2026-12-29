# ForgeLearn — Open Coding Practice & Performance Platform

ForgeLearn is a standalone, zero-backend, open-source coding practice and performance tracking platform built with React, TypeScript, Vite, Tailwind CSS, Recharts, `sql.js`, and Pyodide. Every feature runs locally in the browser so any student or study group can learn, run code, take quizzes, and share progress with zero accounts or server costs.

## What's Included

- **Student Performance Index Dashboard (`/`)** — transparent weighted score (`0.35×Completion + 0.25×Accuracy + 0.25×Difficulty + 0.15×Consistency`), KPI cards, 14-day mastery trend, 12-week practice heatmap, language mastery breakdown, and recent activity log.
- **6 Learning Tracks (`/tracks`) & 27 Original Challenges (`/practice`)**
  - **16 JavaScript** challenges executed inside an opaque-origin `<iframe sandbox="allow-scripts">` with a `2500ms` infinite-loop timeout.
  - **5 Python 3** challenges executed in WebAssembly via **Pyodide** (loaded on demand).
  - **6 SQL (SQLite)** challenges executed offline in WebAssembly via **`sql.js`** (`public/sql-wasm.wasm`) against a seeded 4-table learning database (`students`, `courses`, `enrollments`, `submissions`).
- **Interactive Study Guides (`/lessons`)** — 5 concise concept guides with runnable code snippets, tips, completion tracking (+15 XP each), and direct links to matching practice challenges.
- **Timed Assessments (`/assessments`)** — 4 self-graded quizzes (20 total questions) covering JavaScript, DSA, SQL, and Web Security with countdown timers, instant explanations, and attempt history (+10 XP per correct answer).
- **Polyglot Lab (`/playground`)** — 4-mode scratchpad for **JavaScript**, **Python 3**, **SQLite** (with live Schema Explorer & result table), and **HTML/CSS/JS** (with Desktop/Tablet/Mobile viewport toggles & standalone `.html` export).
- **Study Group Leaderboard & Printable Report Card (`/leaderboard`)** — import exported ForgeLearn JSON backups from classmates to compare progress privately with zero backend, plus a print-ready progress report.
- **Custom Problem Authoring & JSON Portability (`/settings`)** — create custom challenges, save local snippets, and export/import complete backups.

## Commands

```bash
npm install
npm run dev                # Start dev server
npm run verify:curriculum  # Run JS + SQLite WASM + quiz + lesson verification
npm run typecheck          # TypeScript check
npm run build              # Code-split production build
npm run preview            # Preview production build
```

Deploy `dist/` to any static host (Vercel, Netlify, Cloudflare Pages, or GitHub Pages).
