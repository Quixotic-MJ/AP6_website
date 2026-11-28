/**
 * ============================================================
 * Mark Institute of Technology — Database access (Supabase)
 * ============================================================
 * SINGLETON PATTERN
 *
 * The whole site should share ONE connection to Supabase. Db keeps the
 * client in a private variable (`instance`) and Db.getInstance() creates
 * it the first time, then returns that same client every time after:
 *
 *   Db.getInstance() === Db.getInstance();   // true
 *
 * Every query lives in this file, so pages never write SQL or Supabase
 * calls themselves. Rows are passed through the FACTORY functions in
 * models.js, so pages get the same objects (with the same methods) they
 * used before the database existed.
 *
 * Who may do what is decided by the Row Level Security rules in
 * supabase/schema.sql — e.g. only admins can add events, and students
 * only ever see their own RSVPs.
 *
 * Load these on a page, in this order:
 *   <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.0/dist/umd/supabase.js"></script>
 *   <script src="../assets/js/supabase-config.js"></script>
 *   <script src="../assets/js/models.js"></script>
 *   <script src="../assets/js/db.js"></script>
 *
 * All query functions are async — use them with await:
 *   const events = await Db.getEvents();
 * ============================================================
 */

const Db = (function () {

  // The one and only Supabase client. Private: only getInstance() can reach it.
  let instance = null;

  function createInstance() {
    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
      throw new Error('supabase-js is not loaded. Add its <script> tag before db.js.');
    }
    return window.supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.publishableKey);
  }

  // Singleton access point: create on first call, reuse afterwards.
  function getInstance() {
    if (instance === null) {
      instance = createInstance();
    }
    return instance;
  }

  // ---- Helpers ----

  // Supabase returns { data, error }. Throw the error so pages can catch it
  // and show a message; otherwise hand back the data.
  function unwrap(result) {
    if (result.error) throw result.error;
    return result.data;
  }

  // An update or delete that RLS blocks doesn't return an error — it just
  // changes 0 rows. This turns that into a clear error instead.
  function expectRows(rows, action) {
    if (!rows || rows.length === 0) {
      throw new Error(`You don't have permission to ${action}, or it no longer exists.`);
    }
    return rows;
  }

  // "2026-09-20" → "Sep 20" (the format the pages already use)
  function formatDate(isoDate) {
    const date = new Date(isoDate + 'T00:00:00');
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  // "2026-11-28T09:15:00Z" → "Nov 28, 5:15 PM" (in the viewer's time zone)
  function formatDateTime(timestamp) {
    return new Date(timestamp).toLocaleString('en-US', {
      month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'
    });
  }

  // Database row → factory object
  function toEvent(row) {
    return createEvent(row.title, formatDate(row.event_date), row.category, row.id);
  }
  function toFaculty(row) {
    return createFaculty(row.name, row.role, row.email ?? '', row.department, row.id);
  }

  // ============================================================
  // Login (Supabase Auth)
  // ============================================================

  // Throws an error for a wrong email or password
  async function signIn(email, password) {
    return unwrap(await getInstance().auth.signInWithPassword({ email: email, password: password }));
  }

  async function signOut() {
    const { error } = await getInstance().auth.signOut();
    if (error) throw error;
  }

  // The logged-in user, or null. Reads the saved session, so it's quick.
  async function getCurrentUser() {
    const { data } = await getInstance().auth.getSession();
    return data.session ? data.session.user : null;
  }

  // { id, full_name, email, role } for the given user, or null
  async function getProfile(userId) {
    return unwrap(await getInstance()
      .from('profiles')
      .select('id, full_name, email, role')
      .eq('id', userId)
      .maybeSingle());
  }

  // Creates a new account and logs it in. The database decides the role:
  // 'student' if this email has an enrolled application, otherwise 'pending'.
  async function signUp(email, password, fullName) {
    return unwrap(await getInstance().auth.signUp({
      email: email,
      password: password,
      options: { data: { full_name: fullName } }
    }));
  }

  // ============================================================
  // Public content (anyone can read)
  // ============================================================

  async function getEvents() {
    const rows = unwrap(await getInstance()
      .from('events')
      .select('id, title, event_date, category')
      .order('event_date'));
    return rows.map(toEvent);
  }

  async function getPrograms() {
    const rows = unwrap(await getInstance()
      .from('programs')
      .select('id, name, dept, track, description, years, per_year_fee')
      .order('id'));
    return rows.map(row => createProgram({
      id: row.id,
      name: row.name,
      dept: row.dept,
      track: row.track,
      desc: row.description,
      years: row.years,
      perYear: row.per_year_fee
    }));
  }

  async function getFaculty() {
    const rows = unwrap(await getInstance()
      .from('faculty')
      .select('id, name, role, department, email')
      .order('id'));
    return rows.map(toFaculty);
  }

  async function getAnnouncements() {
    const rows = unwrap(await getInstance()
      .from('announcements')
      .select('id, title, posted_on')
      .order('posted_on'));
    return rows.map(row => ({ id: row.id, title: row.title, date: formatDate(row.posted_on) }));
  }

  async function getGroups() {
    const rows = unwrap(await getInstance()
      .from('groups')
      .select('id, name, program, members')
      .order('id'));
    return rows.map(row => createGroup(row.name, row.program, row.members, row.id));
  }

  // ============================================================
  // Forms (anyone can submit)
  // ============================================================
  // No .select() after these inserts: visitors are allowed to ADD rows,
  // but RLS doesn't let them read applications or messages back.

  async function submitApplication(name, email, programId) {
    unwrap(await getInstance()
      .from('applications')
      .insert({ name: name, email: email, program_id: programId }));
  }

  async function sendMessage(name, subject, body, email = null) {
    unwrap(await getInstance()
      .from('messages')
      .insert({ name: name, email: email, subject: subject, body: body }));
  }

  // ============================================================
  // Admin only (RLS blocks everyone else)
  // ============================================================

  async function getApplications() {
    const rows = unwrap(await getInstance()
      .from('applications')
      .select('id, name, email, status, created_at, programs ( name )')
      .order('created_at'));
    return rows.map(row => createApplication(
      row.name, row.email, row.programs ? row.programs.name : '', row.status, row.id
    ));
  }

  // status: 'pending' | 'enrolled' | 'waitlisted'
  async function updateApplicationStatus(id, status) {
    expectRows(unwrap(await getInstance()
      .from('applications')
      .update({ status: status })
      .eq('id', id)
      .select('id')), 'update this application');
  }

  // isoDate: "2026-12-05" (the value of an <input type="date">)
  async function addEvent(title, isoDate, category) {
    const row = unwrap(await getInstance()
      .from('events')
      .insert({ title: title, event_date: isoDate, category: category })
      .select('id, title, event_date, category')
      .single());
    return toEvent(row);
  }

  async function removeEvent(id) {
    expectRows(unwrap(await getInstance()
      .from('events')
      .delete()
      .eq('id', id)
      .select('id')), 'remove this event');
  }

  async function addFaculty(name, role, email) {
    const row = unwrap(await getInstance()
      .from('faculty')
      .insert({ name: name, role: role, email: email || null })
      .select('id, name, role, department, email')
      .single());
    return toFaculty(row);
  }

  async function removeFaculty(id) {
    expectRows(unwrap(await getInstance()
      .from('faculty')
      .delete()
      .eq('id', id)
      .select('id')), 'remove this faculty member');
  }

  // Newest first
  async function getMessages() {
    const rows = unwrap(await getInstance()
      .from('messages')
      .select('id, name, email, subject, body, created_at')
      .order('created_at', { ascending: false }));
    return rows.map(row => ({
      id: row.id,
      name: row.name,
      email: row.email ?? '',
      subject: row.subject,
      body: row.body,
      sentAt: formatDateTime(row.created_at)
    }));
  }

  async function removeMessage(id) {
    expectRows(unwrap(await getInstance()
      .from('messages')
      .delete()
      .eq('id', id)
      .select('id')), 'delete this message');
  }

  // [{ name, email }] of every admin account
  async function getAdmins() {
    const rows = unwrap(await getInstance()
      .from('profiles')
      .select('full_name, email')
      .eq('role', 'admin')
      .order('created_at'));
    return rows.map(row => ({ name: row.full_name, email: row.email ?? '' }));
  }

  // Creates a new admin account, or promotes the account that already
  // uses this email. Returns 'promoted' or 'created'.
  async function createAdminAccount(fullName, email, password) {
    // 1. Email already has an account? Just make it an admin.
    const promoted = unwrap(await getInstance().rpc('promote_to_admin', { target_email: email }));
    if (promoted) return 'promoted';

    // 2. Otherwise create the account. This uses a SEPARATE, temporary client
    //    that doesn't save its session — signing up through the shared
    //    Db.getInstance() client would log the admin out and the new user in.
    const accountClient = window.supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.publishableKey, {
      auth: { persistSession: false, autoRefreshToken: false, storageKey: 'mark-account-creator' }
    });
    unwrap(await accountClient.auth.signUp({
      email: email,
      password: password,
      options: { data: { full_name: fullName } }
    }));

    // 3. The new account starts as 'pending' — promote it.
    const created = unwrap(await getInstance().rpc('promote_to_admin', { target_email: email }));
    if (!created) throw new Error('The account was created but could not be made an admin.');
    return 'created';
  }

  // ============================================================
  // Student activity (each student only sees their own rows)
  // ============================================================
  // user_id is filled in by the database (default auth.uid()), so it
  // is never sent from the browser.

  // [3, 5] — ids of the events the logged-in student is going to
  async function getMyRsvpEventIds() {
    const rows = unwrap(await getInstance().from('event_rsvps').select('event_id'));
    return rows.map(row => row.event_id);
  }

  async function addRsvp(eventId) {
    unwrap(await getInstance().from('event_rsvps').insert({ event_id: eventId }));
  }

  async function removeRsvp(eventId) {
    expectRows(unwrap(await getInstance()
      .from('event_rsvps')
      .delete()
      .eq('event_id', eventId)
      .select('event_id')), 'cancel this RSVP');
  }

  // [1, 4] — ids of the groups the logged-in student has joined
  async function getMyGroupIds() {
    const rows = unwrap(await getInstance().from('group_members').select('group_id'));
    return rows.map(row => row.group_id);
  }

  // The database trigger adds 1 to groups.members
  async function joinGroup(groupId) {
    unwrap(await getInstance().from('group_members').insert({ group_id: groupId }));
  }

  async function saveQuizAttempt(score, total) {
    unwrap(await getInstance().from('quiz_attempts').insert({ score: score, total: total }));
  }

  // { score, total } of the student's best attempt, or null if none yet
  async function getMyBestQuizScore() {
    const rows = unwrap(await getInstance()
      .from('quiz_attempts')
      .select('score, total')
      .order('score', { ascending: false })
      .limit(1));
    return rows.length > 0 ? rows[0] : null;
  }

  // ---- Public API ----
  // Object.freeze stops any page from overwriting these functions.
  return Object.freeze({
    getInstance,
    // login & accounts
    signIn, signOut, getCurrentUser, getProfile, signUp,
    // public content
    getEvents, getPrograms, getFaculty, getAnnouncements, getGroups,
    // forms
    submitApplication, sendMessage,
    // admin
    getApplications, updateApplicationStatus,
    addEvent, removeEvent, addFaculty, removeFaculty,
    getMessages, removeMessage,
    getAdmins, createAdminAccount,
    // student
    getMyRsvpEventIds, addRsvp, removeRsvp,
    getMyGroupIds, joinGroup,
    saveQuizAttempt, getMyBestQuizScore
  });

})();
