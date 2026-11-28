# Mark Institute of Technology — JavaScript Basic Course Website

A school website for a fictional college, built for the **JavaScript Basic Course (AP6)** final project.
It has a public site (home, programs, faculty, admissions, events, contact), a student zone (lessons, playground, quiz, portal), and an admin portal. Everything runs in the browser with plain HTML, CSS, and JavaScript.

## How to run

Serve the folder locally (the pages load data from Supabase, so use a web server rather than opening the files directly):

```powershell
python -m http.server 8000
```

Then go to `http://localhost:8000`.

**Data and login** come from [Supabase](https://supabase.com) (database + authentication):
- Tables, security rules and starter data: run [supabase/schema.sql](supabase/schema.sql), then [supabase/seed.sql](supabase/seed.sql), in the Supabase SQL Editor.
- Connection settings: [assets/js/supabase-config.js](assets/js/supabase-config.js) (the public publishable key only).
- **Students** create their own account on `student/signup.html` with the email they applied with. The account becomes active (role `student`) once an admin **enrolls** that application; until then it is `pending`.
- **Admins** create other admin accounts in the admin portal (**Admins** page). The very first admin is made once with the SQL at the bottom of `seed.sql`.
- Student login: `student/login.html` · Admin login: `admin/admin-login.html`

## Course topics covered

Where each topic from the course checklist is used in the code. Line numbers are clickable on GitHub.

| # | Topic | Used in the site's code | Taught on the site |
| :--- | :--- | :--- | :--- |
| 1 | **Arrays** | [events.html:50](public/events.html#L50) array of events from the database · [events.html:58](public/events.html#L58) `filter` · [faculty.html:55](public/faculty.html#L55) `filter` · [db.js:140](assets/js/db.js#L140) `map` · [portal.html:188](student/portal.html#L188) `includes` · [portal.html:213](student/portal.html#L213) `push` · [admin-portal.html:300](admin/admin-portal.html#L300) `splice` · [quiz.html:230](student/quiz.html#L230) `reduce` · [admin-portal.html:509](admin/admin-portal.html#L509) array destructuring with `Promise.all` | [lessons.html:188](student/lessons.html#L188) · [playground.html:148](student/playground.html#L148) · [quiz.html:108](student/quiz.html#L108) |
| 2 | **Objects** | [nav.js:12](assets/js/nav.js#L12) `NAV_CONFIG` · [supabase-config.js:13](assets/js/supabase-config.js#L13) `SUPABASE_CONFIG` · [quiz.html:92](student/quiz.html#L92) question objects · [auth.js:96](assets/js/auth.js#L96) session object · [admissions.html:92](public/admissions.html#L92) returning an object · [admissions.html:96](public/admissions.html#L96) destructuring | [lessons.html:214](student/lessons.html#L214) · [playground.html:154](student/playground.html#L154) · [quiz.html:122](student/quiz.html#L122) |
| 3 | **Functions** | [admissions.html:85](public/admissions.html#L85) `formatPeso` · [admissions.html:89](public/admissions.html#L89) `calculateTuition` · [admissions.html:126](public/admissions.html#L126) `isValidEmail` · [logout.js:21](assets/js/logout.js#L21) arrow function · [modal.js:200](assets/js/modal.js#L200) callback parameter | [lessons.html:160](student/lessons.html#L160) · [playground.html:140](student/playground.html#L140) · [quiz.html:129](student/quiz.html#L129) |
| 4 | **Factory** | [models.js](assets/js/models.js) — [createEvent:29](assets/js/models.js#L29) · [createProgram:52](assets/js/models.js#L52) · [createFaculty:75](assets/js/models.js#L75) · [createApplication:95](assets/js/models.js#L95) · [createGroup:117](assets/js/models.js#L117). Every database row is turned into a factory object in db.js: [db.js:86](assets/js/db.js#L86) events · [db.js:148](assets/js/db.js#L148) programs · [db.js:89](assets/js/db.js#L89) faculty · [db.js:210](assets/js/db.js#L210) applications · [db.js:180](assets/js/db.js#L180) groups. Pages then use the factory methods: [events.html:58](public/events.html#L58) `isInCategory()` · [admissions.html:91](public/admissions.html#L91) `totalTuition()` · [portal.html:254](student/portal.html#L254) `join()` · [admin-portal.html:233](admin/admin-portal.html#L233) `enroll()` | [lessons.html:241](student/lessons.html#L241) · [playground.html:163](student/playground.html#L163) · [quiz.html:150](student/quiz.html#L150) |
| 5 | **Variables** (`let` / `const` / `var`) | [auth.js:49](assets/js/auth.js#L49) `let instance` · [auth.js:87](assets/js/auth.js#L87) `let sessionPromise` · [supabase-config.js:13](assets/js/supabase-config.js#L13) `const` · [quiz.html:170](student/quiz.html#L170) `let score` · [tech-bg.js:8](assets/js/tech-bg.js#L8) | [lessons.html:108](student/lessons.html#L108) · [playground.html:129](student/playground.html#L129) · [quiz.html:94](student/quiz.html#L94) |
| 6 | **Singleton** | [auth.js:46](assets/js/auth.js#L46) `Auth` with a private instance and [getInstance():310](assets/js/auth.js#L310). Used in [login.html:64](student/login.html#L64) · [admin-login.html:74](admin/admin-login.html#L74) · [portal.html:137](student/portal.html#L137) · [admin-portal.html:148](admin/admin-portal.html#L148). `Db` ([db.js:33](assets/js/db.js#L33)) shares one Supabase connection through [getInstance():46](assets/js/db.js#L46). `Modal` ([modal.js:12](assets/js/modal.js#L12)) is also a single shared module. | [lessons.html:282](student/lessons.html#L282) · [playground.html:187](student/playground.html#L187) · [quiz.html:162](student/quiz.html#L162) |

## Project structure

```
AP6/
├── index.html          # Redirects to public/home.html
├── public/             # Public pages: home, about, programs, faculty, admissions, events, contact, resources
├── student/            # Student zone: login, portal, lessons, playground, quiz
├── admin/              # Admin zone: login, portal (applications, events, faculty)
├── supabase/           # schema.sql (tables + security rules) and seed.sql (starter data)
└── assets/
    ├── css/            # Stylesheets (style.css imports the rest)
    └── js/
        ├── auth.js     # Login/session — Singleton
        ├── db.js       # Supabase queries, Db.getInstance() — Singleton
        ├── models.js   # createEvent, createProgram, … — Factory functions
        ├── logout.js   # Shared "Log out?" dialog
        ├── modal.js    # Reusable dialog component
        ├── nav.js      # Shared top navigation
        ├── supabase-config.js  # Supabase project URL + publishable key
        ├── tech-bg.js  # Animated background
        └── utils.js    # escapeHtml helper
```

See [PROJECT_MAP.md](PROJECT_MAP.md) for a page-by-page breakdown and [TICKETS.md](TICKETS.md) for the work checklist.
