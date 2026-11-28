# Mark Institute of Technology — JavaScript Basic Course Website

A school website for a fictional college, built for the **JavaScript Basic Course (AP6)** final project.
It has a public site (home, programs, faculty, admissions, events, contact), a student zone (lessons, playground, quiz, portal), and an admin portal. Everything runs in the browser with plain HTML, CSS, and JavaScript.

## How to run

Open `index.html` in a browser, or serve the folder locally:

```powershell
python -m http.server 8000
```

Then go to `http://localhost:8000`.

**Demo login:** any email and password works for now (see `TICKETS.md` → S-06 for the planned real login).
- Student: `student/login.html`
- Admin: `admin/admin-login.html`

## Course topics covered

Where each topic from the course checklist is used in the code. Line numbers are clickable on GitHub.

| # | Topic | Used in the site's code | Taught on the site |
| :--- | :--- | :--- | :--- |
| 1 | **Arrays** | [events.html:46](public/events.html#L46) (array of events) · [events.html:59](public/events.html#L59) `filter` · [faculty.html:58](public/faculty.html#L58) `filter` · [quiz.html:224](student/quiz.html#L224) `reduce` · [nav.js:53](assets/js/nav.js#L53) `map` · [admin-portal.html:227](admin/admin-portal.html#L227) `push` · [admin-portal.html:241](admin/admin-portal.html#L241) `splice` | [lessons.html:184](student/lessons.html#L184) · [playground.html:144](student/playground.html#L144) · [quiz.html:104](student/quiz.html#L104) |
| 2 | **Objects** | [nav.js:12](assets/js/nav.js#L12) `NAV_CONFIG` · [quiz.html:88](student/quiz.html#L88) question objects · [auth.js:92](assets/js/auth.js#L92) session object · [admissions.html:89](public/admissions.html#L89) returning an object · [admissions.html:93](public/admissions.html#L93) destructuring | [lessons.html:210](student/lessons.html#L210) · [playground.html:150](student/playground.html#L150) · [quiz.html:118](student/quiz.html#L118) |
| 3 | **Functions** | [admissions.html:82](public/admissions.html#L82) `formatPeso` · [admissions.html:86](public/admissions.html#L86) `calculateTuition` · [admissions.html:107](public/admissions.html#L107) `isValidEmail` · [logout.js:21](assets/js/logout.js#L21) arrow function · [modal.js:200](assets/js/modal.js#L200) callback parameter | [lessons.html:156](student/lessons.html#L156) · [playground.html:136](student/playground.html#L136) · [quiz.html:125](student/quiz.html#L125) |
| 4 | **Factory** | [models.js](assets/js/models.js) — [createEvent:26](assets/js/models.js#L26) · [createProgram:48](assets/js/models.js#L48) · [createFaculty:70](assets/js/models.js#L70) · [createApplication:89](assets/js/models.js#L89) · [createGroup:110](assets/js/models.js#L110). Used in [events.html:45](public/events.html#L45) · [faculty.html:43](public/faculty.html#L43) · [programs.html:44](public/programs.html#L44) · [admissions.html:69](public/admissions.html#L69) · [portal.html:193](student/portal.html#L193) · [admin-portal.html:142](admin/admin-portal.html#L142) · [admin-portal.html:227](admin/admin-portal.html#L227) | [lessons.html:237](student/lessons.html#L237) · [playground.html:159](student/playground.html#L159) · [quiz.html:146](student/quiz.html#L146) |
| 5 | **Variables** (`let` / `const` / `var`) | [auth.js:42](assets/js/auth.js#L42) `let` · [auth.js:48](assets/js/auth.js#L48) `const` · [quiz.html:166](student/quiz.html#L166) `let score` · [tech-bg.js:8](assets/js/tech-bg.js#L8) | [lessons.html:104](student/lessons.html#L104) · [playground.html:125](student/playground.html#L125) · [quiz.html:90](student/quiz.html#L90) |
| 6 | **Singleton** | [auth.js:39](assets/js/auth.js#L39) `Auth` with a private instance and [getInstance():199](assets/js/auth.js#L199). Used in [login.html:59](student/login.html#L59) · [admin-login.html:69](admin/admin-login.html#L69) · [portal.html:130](student/portal.html#L130) · [admin-portal.html:113](admin/admin-portal.html#L113). `Modal` ([modal.js:12](assets/js/modal.js#L12)) is also a single shared module. | [lessons.html:278](student/lessons.html#L278) · [playground.html:183](student/playground.html#L183) · [quiz.html:158](student/quiz.html#L158) |

## Project structure

```
AP6/
├── index.html          # Redirects to public/home.html
├── public/             # Public pages: home, about, programs, faculty, admissions, events, contact, resources
├── student/            # Student zone: login, portal, lessons, playground, quiz
├── admin/              # Admin zone: login, portal (applications, events, faculty)
└── assets/
    ├── css/            # Stylesheets (style.css imports the rest)
    └── js/
        ├── auth.js     # Login/session — Singleton
        ├── models.js   # createEvent, createProgram, … — Factory functions
        ├── logout.js   # Shared "Log out?" dialog
        ├── modal.js    # Reusable dialog component
        ├── nav.js      # Shared top navigation
        ├── tech-bg.js  # Animated background
        └── utils.js    # escapeHtml helper
```

See [PROJECT_MAP.md](PROJECT_MAP.md) for a page-by-page breakdown and [TICKETS.md](TICKETS.md) for the work checklist.
