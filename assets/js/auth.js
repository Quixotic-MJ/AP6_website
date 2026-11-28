/**
 * ============================================================
 * Mark Institute of Technology — Centralized Auth Module
 * ============================================================
 * SINGLETON PATTERN
 *
 * The whole site must share ONE auth object: one place that knows
 * who is logged in and where to redirect them.
 * A singleton guarantees that:
 *   • the real object is kept in a private variable (`instance`)
 *     inside a closure, so no page can replace it;
 *   • Auth.getInstance() creates it the first time it is called,
 *     and returns that SAME object every time after that.
 *
 *   Auth.getInstance() === Auth.getInstance();   // true
 *
 * Login is real: Supabase Auth checks the email and password, and the
 * user's role ('student' or 'admin') comes from the profiles table.
 * Because it talks to Supabase, the functions below are ASYNC — use await.
 *
 * Needs, in this order: supabase-js, supabase-config.js, models.js, db.js, auth.js
 *
 * Protecting a page (put this in <head>; the page stays hidden until the
 * check passes, and everyone else is redirected):
 *   Auth.getInstance().protectPage('student');   // or 'admin'
 *
 * Then, in the page script:
 *   const auth = Auth.getInstance();
 *   const session = await auth.protectPage('student');   // { id, email, name, role }
 *
 * Login pages:
 *   auth.guardLogin('student')              — skip the form if already logged in
 *   await auth.loginAsStudent(email, pass)  — throws an Error with a friendly message
 *   await auth.loginAsAdmin(email, pass)
 *
 * Sign-up page (students):
 *   await auth.signUpStudent(name, email, pass)  — 'student' or 'pending'
 *   A new account is 'pending' until an admin enrolls an application
 *   with the same email; then it becomes 'student' automatically.
 *
 * Logout:
 *   auth.logoutStudent() / auth.logoutAdmin()
 * ============================================================
 */

const Auth = (function () {

  // The one and only instance. Private: only getInstance() can reach it.
  let instance = null;

  // Builds the auth object. Called once, the first time getInstance() runs.
  function createInstance() {

    // ---- Path helpers ----
    // Resolve a path relative to the current page's folder depth.
    // Pages live in /student/, /admin/, or /public/ — always one level deep.
    function resolvePath(target) {
      const path = window.location.pathname.replace(/\\/g, '/');
      const inStudent = path.includes('/student/');
      const inAdmin   = path.includes('/admin/');
      const inPublic  = path.includes('/public/');
      const atRoot    = !inStudent && !inAdmin && !inPublic;

      const routes = {
        studentLogin:  'student/login.html',
        studentPortal: 'student/portal.html',
        adminLogin:    'admin/admin-login.html',
        adminPortal:   'admin/admin-portal.html',
      };

      const raw = routes[target];
      if (!raw) return raw;

      if (atRoot)    return raw;                       // root → student/login.html
      if (inStudent) return raw.replace('student/', '').replace('admin/', '../admin/');
      if (inAdmin)   return raw.replace('admin/', '').replace('student/', '../student/');
      if (inPublic)  return '../' + raw;
      return raw;
    }

    function redirect(target) {
      window.location.href = resolvePath(target);
    }

    // ---- Session ----
    // Loaded from Supabase once per page, then reused (same Promise).
    let sessionPromise = null;

    async function loadSession() {
      const user = await Db.getCurrentUser();
      if (!user) return null;

      const profile = await Db.getProfile(user.id);
      if (!profile) return null;

      return Object.freeze({
        id:    user.id,
        email: user.email,
        name:  profile.full_name || user.email.split('@')[0],
        role:  profile.role            // 'student' | 'admin'
      });
    }

    // { id, email, name, role } for the logged-in user, or null
    function getSession() {
      if (sessionPromise === null) {
        sessionPromise = loadSession();
      }
      return sessionPromise;
    }

    async function getStudent() {
      const s = await getSession();
      return s && s.role === 'student' ? s : null;
    }

    async function getAdmin() {
      const s = await getSession();
      return s && s.role === 'admin' ? s : null;
    }

    // ---- Login ----

    const PENDING_MESSAGE =
      'Your account is waiting for your application to be approved. ' +
      'You can log in as soon as an admin enrolls you.';

    // Turns Supabase errors into a message a user understands
    function loginErrorMessage(err) {
      const text = String(err && err.message ? err.message : err);
      if (text.includes('Invalid login credentials')) return 'Wrong email or password.';
      if (text.includes('Email not confirmed'))       return 'This account has not been confirmed yet.';
      if (text.includes('already registered'))        return 'An account with this email already exists. Try logging in instead.';
      if (text.includes('Failed to fetch'))           return 'Could not reach the server. Check your internet connection.';
      return text;
    }

    async function login(email, password, role) {
      try {
        await Db.signIn(email.trim(), password);
      } catch (err) {
        throw new Error(loginErrorMessage(err));
      }

      sessionPromise = null;               // forget any old session
      const session = await getSession();

      if (!session || session.role !== role) {
        await Db.signOut();
        sessionPromise = null;

        // Signed up, but the application isn't enrolled yet
        if (session && session.role === 'pending' && role === 'student') {
          throw new Error(PENDING_MESSAGE);
        }
        // Right password, wrong door (e.g. a student on the admin login)
        throw new Error(role === 'admin'
          ? 'This is not an admin account. Students log in on the student login page.'
          : 'This is an admin account. Please use the admin login page.');
      }

      redirect(role === 'admin' ? 'adminPortal' : 'studentPortal');
      return session;
    }

    function loginAsStudent(email, password) {
      return login(email, password, 'student');
    }

    function loginAsAdmin(email, password) {
      return login(email, password, 'admin');
    }

    // ---- Sign-up (students) ----
    // Creates the account. The database makes it a 'student' if this email
    // has an enrolled application, otherwise 'pending'.
    // Returns 'student' (logged in and redirected to the portal) or
    // 'pending' (account saved; they can log in once they're enrolled).
    async function signUpStudent(fullName, email, password) {
      try {
        await Db.signUp(email.trim(), password, fullName.trim());
      } catch (err) {
        throw new Error(loginErrorMessage(err));
      }

      sessionPromise = null;
      const session = await getSession();
      if (session && session.role === 'student') {
        redirect('studentPortal');
        return 'student';
      }

      // Not enrolled yet: don't stay logged in
      await Db.signOut();
      sessionPromise = null;
      return 'pending';
    }

    // ---- Logout ----
    async function logout(target) {
      try {
        await Db.signOut();
      } finally {
        sessionPromise = null;
        redirect(target);
      }
    }

    function logoutStudent() {
      return logout('studentLogin');
    }

    function logoutAdmin() {
      return logout('adminLogin');
    }

    // ---- Page guards ----

    /**
     * Guard for STUDENT pages.
     * • Logged in as a student → returns the session.
     * • Logged in as an admin  → redirect to the admin portal.
     * • Anyone else (not logged in, or still pending) → student login.
     */
    async function guardStudent() {
      const s = await getSession();
      if (s && s.role === 'student') return s;
      redirect(s && s.role === 'admin' ? 'adminPortal' : 'studentLogin');
      return null;
    }

    /**
     * Guard for ADMIN pages.
     * • Logged in as an admin  → returns the session.
     * • Logged in as a student → redirect to the student portal.
     * • Anyone else (not logged in, or still pending) → admin login.
     */
    async function guardAdmin() {
      const s = await getSession();
      if (s && s.role === 'admin') return s;
      redirect(s && s.role === 'student' ? 'studentPortal' : 'adminLogin');
      return null;
    }

    /**
     * Guard for LOGIN pages: if already logged in with that role,
     * skip the form and go straight to the portal.
     * @param {'student'|'admin'} role
     */
    async function guardLogin(role) {
      try {
        const s = await getSession();
        if (s && s.role === role) {
          redirect(role === 'admin' ? 'adminPortal' : 'studentPortal');
        }
      } catch (err) {
        console.error(err);   // just show the login form
      }
    }

    /**
     * Hides the whole page until the guard passes, so nobody sees a
     * protected page "flash" before being redirected.
     * Safe to call more than once on a page — the check only runs once.
     * @param {'student'|'admin'} role
     */
    const protectedPages = {};

    function protectPage(role) {
      if (!protectedPages[role]) {
        protectedPages[role] = runProtect(role);
      }
      return protectedPages[role];
    }

    async function runProtect(role) {
      const root = document.documentElement;
      root.style.visibility = 'hidden';
      try {
        const session = role === 'admin' ? await guardAdmin() : await guardStudent();
        if (session) root.style.visibility = '';
        return session;
      } catch (err) {
        console.error(err);
        redirect(role === 'admin' ? 'adminLogin' : 'studentLogin');
        return null;
      }
    }

    // ---- Public API of the single instance ----
    // Object.freeze stops any page from overwriting these methods.
    return Object.freeze({
      getSession,
      getStudent,
      getAdmin,
      loginAsStudent,
      loginAsAdmin,
      signUpStudent,
      logoutStudent,
      logoutAdmin,
      guardStudent,
      guardAdmin,
      guardLogin,
      protectPage,
    });
  }

  return {
    // Singleton access point: create on first call, reuse afterwards.
    getInstance() {
      if (instance === null) {
        instance = createInstance();
      }
      return instance;
    }
  };

})();
