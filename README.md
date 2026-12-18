# 2027 Engineering Training Calendar · Full-Stack & DSA Dashboard

An interactive, static-first **27-week engineering training planner and progress tracker** covering **Java DSA (Weeks 1–10)** and **Full-Stack Development, Databases, Cloud, DevOps & System Design (Weeks 11–27)** from **11 January 2027 to 16 July 2027**.

Built with zero build steps or external runtime dependencies (pure HTML, CSS, Vanilla JS, inline SVG charts, `localStorage`, and `IndexedDB`) for instant deployment on **Vercel** or **Netlify**.

---

## Key Features

- **Interactive Training Calendar & Holiday Rescheduling**
  - **135 active study days** across **27 weeks** (5 study days/week, `6–6.5 hrs/day` with break slots) and **14 scheduled holidays** shifted onto Working Saturdays/Sundays so weekly syllabi stay on track.
  - Mark any date as a **Holiday / Event / Function / Personal** skip, **Shift Week Forward**, **Move Only This Day**, **Observe as Study Day** (reclaim a holiday), or **Undo Last Shift / Move**.
  - Add or edit custom study plans on any open/rest date, plus automatic **Sunday Exam Prep** mock blueprints and weak-topic checklists.

- **Daily Checklist & Rich Workspace**
  - **Side Checklist Panel**: Synchronized height with the calendar, tracking daily study blocks and task completion (`0–100%`).
  - **LeetCode Practice (`245` unique problems)**: Tracked across Weeks 1–10 with direct problem links and deduplicated counting.
  - **Full-Stack Assignment & Deliverable Uploads**: Save GitHub repo URLs, live demo URLs, review notes, and file/screenshot attachments stored in **IndexedDB** (`engTrainingFiles_v1`) to avoid the `localStorage` ~5 MB quota limit.
  - **Voice Dictation Notes**: Built-in `Speak Note` (Web Speech API, `en-IN` / `en-US`) alongside `Hours studied` and an explicit **`Save Note`** button.

- **1,000-Point Developer Ranking System (`Ranking system` tab)**
  - **Score Analytics**: Inline SVG **Score Weight Pie & Earned Ring** + **Earned vs. Target Cap Bar Graph**.
  - **5-Tier Rank Ladder**: Progress from **Bronze** (`0–199`) → **Silver** (`200–399`) → **Gold** (`400–599`) → **Platinum** (`600–799`) → **Diamond** (`800–1,000`) with enforced **Gold / Platinum / Diamond Gates** (points alone cannot unlock higher ranks without working full-stack, deployed/tested, and capstone defence milestones).
  - **Weighted Categories**: Practical Projects (`300`), Technical Assessments (`250`), Verified Certificates (`200`), DSA Challenges (`150`), and GitHub/Docs/Consistency (`100`).

- **Free Verified Certifications & Resources (`Resources & certificates` tab)**
  - **55 free, verifiable credentials** (including the **13 Core Priority** targets across `freeCodeCamp`, `HackerRank`, `AWS Skill Builder`, `Microsoft Applied Skills`, `MongoDB`, `Linux Foundation`, and `Saylor Academy`, plus `Harvard CS50`, `University of Helsinki Full Stack Open`, `Cisco NetAcad`, `Kaggle Learn`, `Redis University`, `IBM SkillsBuild`, `Anthropic Claude Academy`, `Google Skills`, `HCL GUVI`, and `Simplilearn SkillUp`).
  - Each card includes an explicit **`Save`** button, `Score / ID`, `Verification URL` + `Verify ↗` link, and point weights, alongside **Paid-Exam Trap warnings** and practical-only alternatives for TypeScript, Next.js, Docker, Terraform, and System Design.

- **Multi-Profile Persistence & JSON Backup**
  - Switch or create multiple local profiles in the **User Profile & Progress** drawer (`engTrainingProfiles_v1` in `localStorage`).
  - Optional profile PINs are stored as salted client-side hashes (`pinSalt` + `pinHash`) and excluded from **`Export JSON`** backups.
  - Automatic `Save Warning` banner with one-click **`Export JSON Backup Now`** if browser storage ever fails or reaches quota.

---

## Project Structure

```text
FULLSTACK_ROADMAP/
├── index.html              # App shell, top navigation, tabs, and profile drawer/modal
├── vercel.json             # Vercel static deployment configuration
├── netlify.toml            # Netlify static deployment configuration
├── styles/
│   ├── tokens.css          # Theme color tokens, radii, shadows, typography
│   ├── layout.css          # Responsive navbar, KPI bar, calendar & panel grids
│   └── components.css      # Calendar cells, cards, accordions, SVG chart & ranking styles
├── data/
│   ├── config.js           # Roadmap dates, title, and header badge metadata
│   ├── holidays.js         # 2027 holiday definitions
│   ├── curriculum.js       # 27-week daily schedule, sessions, checklists, LeetCode & links
│   ├── tests.js            # Weekly 70-mark assessments & Week 27 capstone evaluation
│   └── resources.js        # 55 free certifications, ranking rubric/rules, warnings & templates
└── js/
    ├── storage.js          # localStorage profiles, IndexedDB uploads, rescheduling, ranking math
    ├── speech.js           # Web Speech API voice-to-text wrapper
    ├── calendar.js         # Monthly calendar grid renderer (IST/local date safe)
    ├── detailPanel.js      # Side checklist, holiday/shift controls, Sunday prep, custom forms
    ├── workspacePanel.js   # Resources, LeetCode list, uploads, cert targets, voice notes
    ├── profilePanel.js     # Profile drawer, switcher, PIN modal, JSON export/import
    ├── views.js            # Curriculum, Tests, Progress Tracker, Ranking & Certifications views
    └── app.js              # App bootstrap, live clock, KPI updates, tab routing
```

---

## Running Locally

Because the app uses plain HTML, CSS, and JavaScript, no `npm install` or build step is required:

1. Clone or download this folder.
2. Open `index.html` directly in Chrome/Edge/Safari, or serve it locally with any static server:
   ```bash
   npx serve .
   ```
   *(Serving over `http://localhost` is recommended if using Web Speech API voice dictation.)*

## Deploying (Vercel / Netlify)

- **Vercel**: Import the repository (uses [`vercel.json`](vercel.json)) and deploy with zero build command and `.` as output directory.
- **Netlify**: Import the repository or drag-and-drop the folder (uses [`netlify.toml`](netlify.toml)).

> **Note on Persistence:** User data is stored per browser/origin in `localStorage` and `IndexedDB`. Use **`Export JSON`** / **`Import JSON`** in the Profile Drawer to back up or transfer your progress across devices or domains.
