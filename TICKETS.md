# Project Checklist — Mark Institute of Technology (AP6)

**Stack:** HTML + CSS + JavaScript frontend · **Supabase** for the database and login · runs locally (`python -m http.server 8000`); no deployment needed — the repo link and the video are what get submitted.

Work through the phases in order. Check off a box (`- [x]`) when it's done, and put the ticket ID in the commit message (e.g. `T-01: add factory functions`).

| Phase | What | Why |
| :--- | :--- | :--- |
| 1 | Course checklist | Directly affects the grade. Do this first. |
| 2 | Quick fixes | Bugs that don't need Supabase |
| 3 | Supabase setup | Project, tables, security rules, starter data |
| 4 | Connect the site to Supabase | Real login, saved data, working forms |
| 5 | Finish and submit | Test, README, video (no deployment needed) |
| — | Optional improvements | Only if there's time |

---

## Phase 1 — Course checklist

Professor's topics: Arrays ✅ · Objects ✅ · Functions ✅ · Variables ✅ · **Factory** ✅ · **Singleton** ✅

### T-01 · Factory pattern
- [x] Create `assets/js/models.js` with `createEvent()`, `createApplication()`, `createFaculty()`, `createGroup()`, `createProgram()`
- [x] Each factory returns a new object with default values and at least one method (e.g. `event.isUpcoming()`, `program.totalTuition()`)
- [x] Replace the hand-written objects in `public/events.html:43`, `student/portal.html:167`, `admin/admin-portal.html:144`, `:195`, `:241`, `public/admissions.html:68`
- [x] Admin "Add event" and "Add faculty" buttons use the factories
- [x] Add a `// Factory pattern` comment that explains what it does

### T-02 · Singleton pattern
- [x] Create the Supabase client as a Singleton: `Db.getInstance()` always returns the same client (see S-05)
- [x] Make `Auth` a clear Singleton with `getInstance()` as well
- [x] Add a `// Singleton pattern` comment to each
- [x] Check in the browser console: `Auth.getInstance() === Auth.getInstance()` → `true`
- [x] Check in the browser console: `Db.getInstance() === Db.getInstance()` → `true`

### T-03 · Add Factory + Singleton to the learning pages
- [x] `student/lessons.html`: add a **Factory functions** lesson section
- [x] `student/lessons.html`: add a **Singleton pattern** lesson section
- [x] `student/playground.html`: add `factory` and `singleton` examples to the `examples` object (line 115)
- [x] `student/quiz.html`: add at least 1 question for each, and update the "Eight questions" text (line 66)

### T-04 · "Topics covered" map
- [x] Add a table to `README.md` that links each of the 6 topics to the exact file and line where it's used

---

## Phase 2 — Quick fixes (no Supabase needed)

### F-01 · Missing login check
- [x] `lessons.html`, `playground.html`, `quiz.html`: load `auth.js` before the page script and call the student guard. Right now anyone can open these pages without logging in.

### F-02 · Forms email the professor
- [x] `public/admissions.html:137` and `public/contact.html:50` open an email to `arve.baes@ctu.edu.ph`, so every test submission drafts an email to him. Use a placeholder address until S-09 replaces the `mailto:` completely.

### F-03 · HTML injection
- [x] Add an `escapeHtml(text)` helper
- [x] Use it everywhere user text goes into `innerHTML`: `admin/admin-portal.html:174`, `:210`, `:255`, and `Modal.detail()` / `Modal.form()` in `modal.js`
- [x] Also escaped on the pages that will show database data later: events, faculty, programs, home, student portal, and `Modal.confirm()`
- [x] Test: an event titled `<img src=x onerror=alert(1)>` shows as plain text and doesn't pop up an alert

> This one matters more once Supabase is connected, because then saved data is shown to every visitor.

### F-04 · Duplicate and unused code
- [x] Delete `assets/js/bg-video.js` (an unused copy of `tech-bg.js`)
- [x] `public/modal.html:74`: load `assets/js/modal.js` instead of keeping its own copy
- [x] Move the copy-pasted logout handler (in `lessons.html`, `playground.html`, `quiz.html`) into one shared function

### F-05 · Contact form validation
- [x] `public/contact.html:44`: check name, subject, and message the same way `admissions.html` does

### F-06 · Small issues
- [x] `assets/js/modal.js`: the Escape-key listener is added twice (lines 89 and 115)
- [x] `admin/admin-portal.html`: ask with `Modal.confirm()` before "Remove" deletes anything
- [x] `admin/admin-portal.html:294`: the label says "enrolled today", but it counts all enrolled students
- [x] `student/portal.html:239`: "3 courses available" is hard-coded

---

## Phase 3 — Supabase setup

### S-01 · Create the project
- [x] Create a free project at supabase.com (one teammate owns it and invites the others)
- [x] Copy the **Project URL** and **anon public key** (now called the *publishable* key) from *Project Settings → API Keys*
- [x] 👤 *Authentication → Sign In / Providers → Email*: turn off "Confirm email" so demo accounts work right away
- [x] ⚠️ Never put the **service_role** key in the frontend or the repo. Only the anon (publishable) key goes in the site.

### S-02 · Create the tables
- [x] Save the SQL in `supabase/schema.sql` in the repo
- [x] 👤 Run `supabase/schema.sql` in the *SQL Editor* (dashboard step)

| Table | Columns |
| :--- | :--- |
| `profiles` | id (uuid → `auth.users`), full_name, role (`student` / `admin`), created_at |
| `programs` | id, name, dept, track, description, years, per_year_fee |
| `faculty` | id, name, role, department, email |
| `events` | id, title, event_date, category |
| `announcements` | id, title, posted_on |
| `applications` | id, name, email, program_id → programs, status (`pending` / `enrolled` / `waitlisted`), created_at |
| `messages` | id, name, email, subject, body, created_at |
| `groups` | id, name, program, members (kept up to date by a trigger) |
| `group_members` | group_id → groups, user_id → profiles (primary key on both) |
| `event_rsvps` | event_id → events, user_id → profiles (primary key on both) |
| `quiz_attempts` | id, user_id → profiles, score, total, created_at |

- [x] Add a trigger that creates a `profiles` row (role `student`) whenever someone signs up
- [x] Add an `is_admin()` SQL function that checks `profiles.role` for the logged-in user

### S-03 · Security rules (Row Level Security)
The anon key is public, so these rules are the only thing protecting the data. **Turn on RLS for every table.**

- [x] `programs`, `faculty`, `events`, `announcements`, `groups`: everyone can read · only admins can add, edit, or delete
- [x] `applications`, `messages`: anyone can add (insert) · only admins can read or update
- [x] `event_rsvps`, `group_members`, `quiz_attempts`: logged-in users can read, add, and delete **only their own rows**
- [x] `profiles`: users can read their own profile · only admins can change roles
- [x] Test while logged out: adding an event fails, but submitting the contact form works (also: adding faculty, self-enrolling, and making yourself admin all fail; applications and messages can't be read back)
- [ ] 👤 Test as a student: reading `applications` returns nothing — *needs the demo student account*

### S-04 · Starter data
- [x] `supabase/seed.sql`: add the events, faculty, programs, announcements, and groups that are hard-coded in the pages today
- [x] 👤 Run `supabase/seed.sql` in the *SQL Editor* (dashboard step)
- [ ] 👤 Create 1 demo student and 1 demo admin in *Authentication → Users*, then set the admin's `profiles.role` to `admin` (SQL at the bottom of `seed.sql`)
- [ ] Write down the demo logins somewhere private for the video (not in the repo)

### S-05 · Supabase client (Singleton)
- [x] Add supabase-js from a CDN with a fixed version: `@supabase/supabase-js@2.119.0` (script tags listed at the top of `db.js`)
- [x] `assets/js/supabase-config.js`: project URL + publishable key
- [x] `assets/js/db.js`: `Db.getInstance()` creates the client once and reuses it (this also counts for T-02)
- [x] Put all queries in `db.js` (e.g. `Db.getEvents()`, `Db.addEvent()`), and pass each row through the T-01 factories before returning it — read queries and form inserts done; admin and student queries get added in Phase 4

---

## Phase 4 — Connect the site to Supabase

### S-06 · Real login (replaces the fake login)
- [x] `auth.js`: log in with `signInWithPassword`, log out with `signOut`, check the session with `getSession`
- [x] Guards check `profiles.role`, so a student can't open the admin portal
- [x] Supabase login is **async**: update the guards and every page that calls them to use `await` (protected pages stay hidden until the check passes)
- [x] Show a clear message for a wrong email or password
- [x] Student sign-up page (`student/signup.html`): new accounts are `pending` until an admin enrolls an application with the same email, then become `student` automatically (database triggers)
- [x] Login explains when an account is still waiting for enrollment
- [x] Test: a wrong password fails (shows "Wrong email or password.") · logged-out visitors are sent to the login page
- [ ] 👤 Test with the demo accounts: a student is redirected away from `admin-portal.html`, and an admin away from the student portal

### S-07 · Load public content from the database
- [x] `home.html` (announcements), `events.html`, `faculty.html`, `programs.html`, and `admissions.html` (programs + tuition) load data with `Db.*`
- [x] Show a "Loading…" message while waiting, and an error message if the request fails

### S-08 · Admin portal saves to the database
- [x] Add and remove events → `events` table (the date field is now a date picker)
- [x] Add and remove faculty → `faculty` table
- [x] Applications list → read from `applications`, and Enroll / Waitlist update `status`
- [x] Stats cards are calculated from the database data
- [ ] 👤 Test with the demo admin: an event added by the admin shows up on `public/events.html` after a refresh

### S-09 · Forms save to the database (replaces `mailto:`)
- [x] Admissions form → insert into `applications`
- [x] Contact form → insert into `messages` (the form now also asks for an email to reply to)
- [x] Show a success message and clear the form afterwards

### S-10 · Student activity is saved
- [x] "I'm going" on events → `event_rsvps` (click again to cancel)
- [x] "Join" on groups → `group_members` (a database trigger keeps the member count up to date)
- [x] Quiz score → `quiz_attempts` · show the best score on the portal
- [ ] 👤 Test with the demo student: the choices are still there after logging out and back in

### S-12 · Admin accounts
- [x] "Admins" page in the admin portal: create an admin (name, email, temporary password), or promote an existing account; lists all admins
- [x] Only admins can do this — checked in the database by `promote_to_admin()`
- [ ] 👤 Re-run `supabase/schema.sql` in the SQL Editor to add the new role, triggers and function
- [ ] 👤 Make the first admin with the SQL at the bottom of `seed.sql`
- [ ] 👤 Test: apply → admin enrolls → sign up with that email → log in as a student
- [ ] 👤 Test: sign up before being enrolled → login says the account is waiting → admin enrolls → login works
- [ ] 👤 Test: create a second admin from the Admins page and log in with it

### S-11 · Admin inbox
- [x] New "Messages" view in the admin portal that lists rows from `messages` (with Delete)

---

## Phase 5 — Finish and submit

- [x] ~~Deploy to GitHub Pages~~ — **not needed**: the project is submitted as a repo link + video, and runs locally
- [x] ~~Add the live site URL in Supabase~~ — **not needed** without a deployment
- [ ] For the video, run the site locally: `python -m http.server 8000` → http://localhost:8000
- [ ] **Full test pass**: every page, both roles, logged out, and at phone width
- [ ] Check the browser console has no errors on any page
- [x] **README**: project summary, the "Topics covered" map (T-04), demo login instructions, and how to set up Supabase
- [ ] ⚠️ Free Supabase projects **pause after about a week of no activity**. Open the dashboard before recording the video and before the professor checks the site.
- [ ] Record the video. Grading: Design 25% · Presentation 25% · Code Execution 25% · Q&A 25%. Be ready to explain the Factory and Singleton code.
- [ ] Commit, push, and send the repo link

---

## Optional improvements

- [ ] **Quiz:** show which answers were wrong and why, and shuffle the questions
- [ ] **Lesson progress:** a "Mark as done" button on each lesson, saved in Supabase, with a progress bar on the portal
- [ ] **Safer playground:** run code in a sandboxed `<iframe>` instead of `new Function()` (`student/playground.html:169`), and stop endless loops from freezing the tab
- [ ] **Shared layout:** render the student sidebar and footer from one JS file, like `nav.js` does for the top bar
- [ ] **Accessibility:** keep keyboard focus inside the modal while it's open, add `role="dialog"` / `aria-modal`, and give every input a `<label>`
- [ ] **Live updates:** use Supabase Realtime so new events and applications show up without a refresh
