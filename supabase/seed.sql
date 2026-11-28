-- ============================================================
-- Mark Institute of Technology — Starter data
-- ============================================================
-- Run AFTER schema.sql: Supabase → SQL Editor → New query → paste → Run.
-- Safe to run again: rows that already exist are skipped.
--
-- This is the same data that is hard-coded in the pages today, so the
-- site looks the same once it reads from the database (Phase 4).
-- ============================================================

-- ---- Programs (public/programs.html + tuition from public/admissions.html) ----
insert into public.programs (name, dept, track, description, years, per_year_fee) values
  ('BS Computer Science',         'Computing',   'Software Engineering Track', 'Algorithms, software design, and full-stack development.',          4, 65000),
  ('BS Information Technology',   'Computing',   'Network & Systems Track',    'Infrastructure, systems administration, and IT support.',           4, 60000),
  ('BS Data Science',             'Computing',   'Analytics Track',            'Statistics, machine learning, and data-driven decision making.',    4, 68000),
  ('Diploma in Web Development',  'Computing',   'Front-End & Back-End Track', 'A fast-track program focused on building real websites and apps.',  2, 55000),
  ('BS Computer Engineering',     'Engineering', 'Embedded Systems Track',     'Hardware, embedded programming, and systems integration.',          5, 72000)
on conflict (name) do nothing;

-- ---- Faculty (public/faculty.html) ----
insert into public.faculty (name, role, department, email) values
  ('Dr. Elena Cruz',     'Dean, College of Computing', 'Computing',   'elena.cruz@mark.edu'),
  ('Prof. Marcus Reyes', 'Software Engineering',       'Computing',   'marcus.reyes@mark.edu'),
  ('Dr. Priya Santos',   'Data Science',               'Computing',   'priya.santos@mark.edu'),
  ('Prof. James Uy',     'Computer Engineering',       'Engineering', 'james.uy@mark.edu'),
  ('Dr. Lena Fields',    'Cybersecurity',              'Computing',   'lena.fields@mark.edu'),
  ('Prof. Noah Dizon',   'Web Development',            'Computing',   'noah.dizon@mark.edu')
on conflict (email) do nothing;

-- ---- Events (public/events.html) — AY 2026-2027 ----
insert into public.events (title, event_date, category) values
  ('Freshmen Orientation',          '2026-08-15', 'Academic'),
  ('Hackathon Weekend',             '2026-09-20', 'Academic'),
  ('Intramurals Basketball Finals', '2026-10-05', 'Sports'),
  ('Foundation Day',                '2026-11-02', 'Holiday'),
  ('Career Fair',                   '2026-11-18', 'Academic'),
  ('Semestral Break',               '2026-12-20', 'Holiday')
on conflict (title, event_date) do nothing;

-- ---- Announcements (public/home.html) ----
insert into public.announcements (title, posted_on) values
  ('Enrollment for AY 2026-2027 is now open',          '2026-09-01'),
  ('Hackathon Weekend registration opens next week',   '2026-09-05'),
  ('Library extends hours during finals week',         '2026-09-10')
on conflict (title) do nothing;

-- ---- Student groups (student/portal.html) — starting member counts ----
insert into public.groups (name, program, members) values
  ('BSCS Study Group',          'Computer Science',     24),
  ('Web Dev Circle',            'Web Development',      15),
  ('Data Science Club',         'Data Science',         19),
  ('Robotics & Embedded Group', 'Computer Engineering', 12)
on conflict (name) do nothing;

-- ---- Sample applications (admin/admin-portal.html) ----
insert into public.applications (name, email, program_id)
select a.name, a.email, p.id
from (values
  ('Juana Dela Cruz', 'juana.delacruz@example.com', 'BS Computer Science'),
  ('Miguel Santos',   'miguel.santos@example.com',  'BS Information Technology'),
  ('Alyssa Reyes',    'alyssa.reyes@example.com',   'BS Data Science'),
  ('Diego Cruz',      'diego.cruz@example.com',     'Diploma in Web Development')
) as a(name, email, program)
join public.programs p on p.name = a.program
where not exists (select 1 from public.applications x where x.email = a.email);


-- ============================================================
-- FIRST ADMIN (one time only — run separately)
-- ============================================================
-- New accounts start as 'pending' and become 'student' when an admin
-- enrolls their application, so the very first admin has to be made by hand:
--
-- 1. Authentication → Users → Add user → Create new user
--    (tick "Auto Confirm User"). Keep the password private — not in this repo.
-- 2. Replace the email below with that account's email and run just this:
--
-- update public.profiles
-- set role = 'admin'
-- where id = (select id from auth.users where email = 'YOUR-ADMIN-EMAIL@example.com');
--
-- After that, admins create more admins in the admin portal (Admins page),
-- and students create their own accounts on student/signup.html.
