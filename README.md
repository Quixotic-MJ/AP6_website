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
| 1 | **Arrays** | [events.html:45](public/events.html#L45) (array of events) · [events.html:58](public/events.html#L58) `filter` · [faculty.html:57](public/faculty.html#L57) `filter` · [quiz.html:219](student/quiz.html#L219) `reduce` · [nav.js:53](assets/js/nav.js#L53) `map` · [admin-portal.html:232](admin/admin-portal.html#L232) `push` · [admin-portal.html:241](admin/admin-portal.html#L241) `splice` | [lessons.html:179](student/lessons.html#L179) · [playground.html:139](student/playground.html#L139) · [quiz.html:99](student/quiz.html#L99) |
| 2 | **Objects** | [nav.js:12](assets/js/nav.js#L12) `NAV_CONFIG` · [quiz.html:83](student/quiz.html#L83) question objects · [auth.js:92](assets/js/auth.js#L92) session object · [admissions.html:89](public/admissions.html#L89) returning an object · [admissions.html:93](public/admissions.html#L93) destructuring | [lessons.html:205](student/lessons.html#L205) · [playground.html:145](student/playground.html#L145) · [quiz.html:113](student/quiz.html#L113) |
| 3 | **Functions** | [admissions.html:82](public/admissions.html#L82) `formatPeso` · [admissions.html:86](public/admissions.html#L86) `calculateTuition` · [admissions.html:107](public/admissions.html#L107) `isValidEmail` · [admin-portal.html:119](admin/admin-portal.html#L119) arrow function · [modal.js:199](assets/js/modal.js#L199) callback parameter | [lessons.html:151](student/lessons.html#L151) · [playground.html:131](student/playground.html#L131) · [quiz.html:120](student/quiz.html#L120) |
| 4 | **Factory** | [models.js](assets/js/models.js) — [createEvent:26](assets/js/models.js#L26) · [createProgram:48](assets/js/models.js#L48) · [createFaculty:70](assets/js/models.js#L70) · [createApplication:89](assets/js/models.js#L89) · [createGroup:110](assets/js/models.js#L110). Used in [events.html:44](public/events.html#L44) · [faculty.html:42](public/faculty.html#L42) · [programs.html:43](public/programs.html#L43) · [admissions.html:69](public/admissions.html#L69) · [portal.html:200](student/portal.html#L200) · [admin-portal.html:147](admin/admin-portal.html#L147) · [admin-portal.html:232](admin/admin-portal.html#L232) | [lessons.html:232](student/lessons.html#L232) · [playground.html:154](student/playground.html#L154) · [quiz.html:141](student/quiz.html#L141) |
| 5 | **Variables** (`let` / `const` / `var`) | [auth.js:42](assets/js/auth.js#L42) `let` · [auth.js:48](assets/js/auth.js#L48) `const` · [quiz.html:161](student/quiz.html#L161) `let score` · [tech-bg.js:8](assets/js/tech-bg.js#L8) | [lessons.html:99](student/lessons.html#L99) · [playground.html:120](student/playground.html#L120) · [quiz.html:85](student/quiz.html#L85) |
| 6 | **Singleton** | [auth.js:39](assets/js/auth.js#L39) `Auth` with a private instance and [getInstance():199](assets/js/auth.js#L199). Used in [login.html:59](student/login.html#L59) · [admin-login.html:69](admin/admin-login.html#L69) · [portal.html:128](student/portal.html#L128) · [admin-portal.html:111](admin/admin-portal.html#L111). `Modal` ([modal.js:9](assets/js/modal.js#L9)) is also a single shared module. | [lessons.html:273](student/lessons.html#L273) · [playground.html:178](student/playground.html#L178) · [quiz.html:153](student/quiz.html#L153) |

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
        ├── modal.js    # Reusable dialog component
        ├── nav.js      # Shared top navigation
        └── tech-bg.js  # Animated background
```

See [PROJECT_MAP.md](PROJECT_MAP.md) for a page-by-page breakdown and [TICKETS.md](TICKETS.md) for the work checklist.
