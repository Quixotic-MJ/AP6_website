-- ============================================================
-- Mark Institute of Technology — Database schema (Supabase / Postgres)
-- ============================================================
-- How to run: Supabase dashboard → SQL Editor → New query →
-- paste this whole file → Run. Then run seed.sql the same way.
--
-- Safe to run again: tables use "if not exists", and functions,
-- triggers and policies are dropped and re-created.
--
-- Security model:
--   The website connects with the PUBLIC publishable/anon key, so anyone
--   can call the API. Row Level Security (RLS) policies below decide what
--   each visitor may read or change:
--     • anon          = not logged in
--     • authenticated = logged in (student or admin)
--     • public.is_admin() = logged in AND profiles.role = 'admin'
-- ============================================================


-- ============================================================
-- 1. TABLES
-- ============================================================

-- One row per user account (auth.users is managed by Supabase Auth)
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text not null default '',
  role        text not null default 'student' check (role in ('student', 'admin')),
  created_at  timestamptz not null default now()
);

create table if not exists public.programs (
  id            bigint generated always as identity primary key,
  name          text not null unique,
  dept          text not null default 'Computing',
  track         text not null default '',
  description   text not null default '',
  years         int  not null check (years between 1 and 6),
  per_year_fee  int  not null default 0 check (per_year_fee >= 0)
);

create table if not exists public.faculty (
  id          bigint generated always as identity primary key,
  name        text not null check (char_length(name) between 1 and 100),
  role        text not null check (char_length(role) between 1 and 100),
  department  text not null default 'Computing',
  email       text unique
);

create table if not exists public.events (
  id          bigint generated always as identity primary key,
  title       text not null check (char_length(title) between 1 and 120),
  event_date  date not null,
  category    text not null default 'Academic' check (category in ('Academic', 'Sports', 'Holiday')),
  unique (title, event_date)
);

create table if not exists public.announcements (
  id         bigint generated always as identity primary key,
  title      text not null unique check (char_length(title) between 1 and 200),
  posted_on  date not null default current_date
);

-- Admissions form submissions (anyone can apply)
create table if not exists public.applications (
  id          bigint generated always as identity primary key,
  name        text not null check (char_length(name) between 1 and 100),
  email       text not null check (char_length(email) between 3 and 200 and email like '%@%'),
  program_id  bigint not null references public.programs (id),
  status      text not null default 'pending' check (status in ('pending', 'enrolled', 'waitlisted')),
  created_at  timestamptz not null default now()
);

-- Contact form submissions (anyone can send)
create table if not exists public.messages (
  id          bigint generated always as identity primary key,
  name        text not null check (char_length(name) between 1 and 100),
  email       text check (email is null or char_length(email) <= 200),
  subject     text not null check (char_length(subject) between 1 and 200),
  body        text not null check (char_length(body) between 1 and 5000),
  created_at  timestamptz not null default now()
);

-- Student groups. "members" is kept up to date by a trigger on group_members.
create table if not exists public.groups (
  id       bigint generated always as identity primary key,
  name     text not null unique,
  program  text not null default '',
  members  int  not null default 0 check (members >= 0)
);

create table if not exists public.group_members (
  group_id    bigint not null references public.groups (id) on delete cascade,
  user_id     uuid   not null default auth.uid() references public.profiles (id) on delete cascade,
  joined_at   timestamptz not null default now(),
  primary key (group_id, user_id)
);

create table if not exists public.event_rsvps (
  event_id    bigint not null references public.events (id) on delete cascade,
  user_id     uuid   not null default auth.uid() references public.profiles (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (event_id, user_id)
);

create table if not exists public.quiz_attempts (
  id          bigint generated always as identity primary key,
  user_id     uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  score       int  not null check (score >= 0),
  total       int  not null check (total > 0),
  created_at  timestamptz not null default now(),
  check (score <= total)
);


-- ============================================================
-- 2. FUNCTIONS & TRIGGERS
-- ============================================================

-- true when the logged-in user is an admin.
-- "security definer" lets it read profiles without being blocked by
-- the profiles RLS policies (which themselves call is_admin()).
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

-- Creates a profile (always role 'student') whenever someone signs up.
-- The role is never taken from sign-up data, so nobody can sign up as admin.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Keeps groups.members in sync when a student joins or leaves a group.
-- Students can't update the groups table themselves, so this runs as the owner.
create or replace function public.update_group_member_count()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    update public.groups set members = members + 1 where id = new.group_id;
    return new;
  else
    update public.groups set members = greatest(members - 1, 0) where id = old.group_id;
    return old;
  end if;
end;
$$;

drop trigger if exists on_group_member_change on public.group_members;
create trigger on_group_member_change
  after insert or delete on public.group_members
  for each row execute function public.update_group_member_count();


-- ============================================================
-- 3. ROW LEVEL SECURITY — turn it on for every table
-- ============================================================

alter table public.profiles       enable row level security;
alter table public.programs       enable row level security;
alter table public.faculty        enable row level security;
alter table public.events         enable row level security;
alter table public.announcements  enable row level security;
alter table public.applications   enable row level security;
alter table public.messages       enable row level security;
alter table public.groups         enable row level security;
alter table public.group_members  enable row level security;
alter table public.event_rsvps    enable row level security;
alter table public.quiz_attempts  enable row level security;


-- ============================================================
-- 4. POLICIES
-- ============================================================

-- ---- profiles: read your own; admins read all and change roles ----
drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or public.is_admin());

drop policy if exists "Admins update profiles" on public.profiles;
create policy "Admins update profiles" on public.profiles
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---- public content: everyone reads, only admins change ----
drop policy if exists "Anyone reads programs" on public.programs;
create policy "Anyone reads programs" on public.programs
  for select to anon, authenticated using (true);
drop policy if exists "Admins manage programs" on public.programs;
create policy "Admins manage programs" on public.programs
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Anyone reads faculty" on public.faculty;
create policy "Anyone reads faculty" on public.faculty
  for select to anon, authenticated using (true);
drop policy if exists "Admins manage faculty" on public.faculty;
create policy "Admins manage faculty" on public.faculty
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Anyone reads events" on public.events;
create policy "Anyone reads events" on public.events
  for select to anon, authenticated using (true);
drop policy if exists "Admins manage events" on public.events;
create policy "Admins manage events" on public.events
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Anyone reads announcements" on public.announcements;
create policy "Anyone reads announcements" on public.announcements
  for select to anon, authenticated using (true);
drop policy if exists "Admins manage announcements" on public.announcements;
create policy "Admins manage announcements" on public.announcements
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Anyone reads groups" on public.groups;
create policy "Anyone reads groups" on public.groups
  for select to anon, authenticated using (true);
drop policy if exists "Admins manage groups" on public.groups;
create policy "Admins manage groups" on public.groups
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---- applications: anyone applies (always as 'pending'); only admins read/update ----
drop policy if exists "Anyone submits an application" on public.applications;
create policy "Anyone submits an application" on public.applications
  for insert to anon, authenticated
  with check (status = 'pending');

drop policy if exists "Admins read applications" on public.applications;
create policy "Admins read applications" on public.applications
  for select to authenticated using (public.is_admin());

drop policy if exists "Admins update applications" on public.applications;
create policy "Admins update applications" on public.applications
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins delete applications" on public.applications;
create policy "Admins delete applications" on public.applications
  for delete to authenticated using (public.is_admin());

-- ---- messages: anyone sends; only admins read/delete ----
drop policy if exists "Anyone sends a message" on public.messages;
create policy "Anyone sends a message" on public.messages
  for insert to anon, authenticated
  with check (true);  -- length limits are enforced by the table's check constraints

drop policy if exists "Admins read messages" on public.messages;
create policy "Admins read messages" on public.messages
  for select to authenticated using (public.is_admin());

drop policy if exists "Admins delete messages" on public.messages;
create policy "Admins delete messages" on public.messages
  for delete to authenticated using (public.is_admin());

-- ---- student activity: each user sees and changes only their own rows ----
drop policy if exists "Users read own group memberships" on public.group_members;
create policy "Users read own group memberships" on public.group_members
  for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "Users join groups" on public.group_members;
create policy "Users join groups" on public.group_members
  for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "Users leave groups" on public.group_members;
create policy "Users leave groups" on public.group_members
  for delete to authenticated using (user_id = (select auth.uid()));

drop policy if exists "Users read own RSVPs" on public.event_rsvps;
create policy "Users read own RSVPs" on public.event_rsvps
  for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "Users add RSVPs" on public.event_rsvps;
create policy "Users add RSVPs" on public.event_rsvps
  for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "Users remove RSVPs" on public.event_rsvps;
create policy "Users remove RSVPs" on public.event_rsvps
  for delete to authenticated using (user_id = (select auth.uid()));

drop policy if exists "Users read own quiz attempts" on public.quiz_attempts;
create policy "Users read own quiz attempts" on public.quiz_attempts
  for select to authenticated using (user_id = (select auth.uid()) or public.is_admin());
drop policy if exists "Users save quiz attempts" on public.quiz_attempts;
create policy "Users save quiz attempts" on public.quiz_attempts
  for insert to authenticated with check (user_id = (select auth.uid()));


-- ============================================================
-- 5. API ACCESS (table privileges)
-- ============================================================
-- These say which tables the API roles may touch at all;
-- the RLS policies above then decide which ROWS they get.

grant usage on schema public to anon, authenticated;

grant select on public.programs, public.faculty, public.events,
                public.announcements, public.groups
  to anon, authenticated;

grant insert on public.applications, public.messages to anon, authenticated;

grant select, insert, update, delete on all tables in schema public to authenticated;

grant execute on function public.is_admin() to anon, authenticated;
