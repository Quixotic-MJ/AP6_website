/**
 * ============================================================
 * Mark Institute of Technology — Centralized Auth Module
 * ============================================================
 * SINGLETON PATTERN
 *
 * The whole site must share ONE auth object: one place that knows
 * the storage keys, who is logged in, and where to redirect.
 * A singleton guarantees that:
 *   • the real object is kept in a private variable (`instance`)
 *     inside a closure, so no page can replace it;
 *   • Auth.getInstance() creates it the first time it is called,
 *     and returns that SAME object every time after that.
 *
 *   Auth.getInstance() === Auth.getInstance();   // true
 *
 * Usage on any page:
 *   <script src="../assets/js/auth.js"></script>
 *   const auth = Auth.getInstance();
 *
 * Then call ONE of the guard functions at the top of your page script:
 *   auth.guardStudent()        — use on student portal pages
 *   auth.guardAdmin()          — use on admin portal pages
 *   auth.guardLogin('student') — use on the student login page
 *   auth.guardLogin('admin')   — use on the admin login page
 *
 * Login / Logout:
 *   auth.loginAsStudent(email)  — saves student session, clears admin, redirects
 *   auth.loginAsAdmin(email)    — saves admin session, clears student, redirects
 *   auth.logoutStudent()        — clears student session, redirects to student login
 *   auth.logoutAdmin()          — clears admin session, redirects to admin login
 *
 * Session data:
 *   auth.getStudent()  — returns the student session object or null
 *   auth.getAdmin()    — returns the admin session object or null
 * ============================================================
 */

const Auth = (function () {

  // The one and only instance. Private: only getInstance() can reach it.
  let instance = null;

  // Builds the auth object. Called once, the first time getInstance() runs.
  function createInstance() {

    // ---- LocalStorage keys (never duplicated anywhere else) ----
    const STUDENT_KEY = 'markDemoStudent';
    const ADMIN_KEY   = 'markDemoAdmin';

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

    // ---- Getters ----
    function getStudent() {
      try { return JSON.parse(localStorage.getItem(STUDENT_KEY)); } catch { return null; }
    }
    function getAdmin() {
      try { return JSON.parse(localStorage.getItem(ADMIN_KEY)); } catch { return null; }
    }

    // ---- Login actions ----
    function loginAsStudent(email) {
      // Always clear the OTHER role first → mutual exclusivity
      localStorage.removeItem(ADMIN_KEY);

      const name = email.split('@')[0];
      localStorage.setItem(STUDENT_KEY, JSON.stringify({
        name:       name,
        email:      email.trim(),
        role:       'student',
        loggedInAt: new Date().toISOString()
      }));
      window.location.href = resolvePath('studentPortal');
    }

    function loginAsAdmin(email) {
      localStorage.removeItem(STUDENT_KEY);

      const name = email.split('@')[0];
      localStorage.setItem(ADMIN_KEY, JSON.stringify({
        name:       name,
        email:      email.trim(),
        role:       'admin',
        loggedInAt: new Date().toISOString()
      }));
      window.location.href = resolvePath('adminPortal');
    }

    // ---- Logout actions ----
    function logoutStudent() {
      localStorage.removeItem(STUDENT_KEY);
      window.location.href = resolvePath('studentLogin');
    }

    function logoutAdmin() {
      localStorage.removeItem(ADMIN_KEY);
      window.location.href = resolvePath('adminLogin');
    }

    // ---- Page guards ----
    // Call at the top of your page script. If the check fails the page
    // immediately redirects — no further code on the page should run.

    /**
     * Guard for STUDENT portal pages.
     * • Has student session → returns the session (page loads normally).
     * • No student session but has admin session → redirect to admin portal.
     * • No session at all → redirect to student login.
     */
    function guardStudent() {
      const s = getStudent();
      if (s) return s;  // Authorised

      // Wrong role or no session
      if (getAdmin()) {
        window.location.href = resolvePath('adminPortal');
      } else {
        window.location.href = resolvePath('studentLogin');
      }
      return null;  // Page should stop rendering
    }

    /**
     * Guard for ADMIN portal pages.
     * • Has admin session → returns the session.
     * • No admin session but has student session → redirect to student portal.
     * • No session at all → redirect to admin login.
     */
    function guardAdmin() {
      const a = getAdmin();
      if (a) return a;

      if (getStudent()) {
        window.location.href = resolvePath('studentPortal');
      } else {
        window.location.href = resolvePath('adminLogin');
      }
      return null;
    }

    /**
     * Guard for LOGIN pages.
     * If the user is already logged in with the matching role, skip the
     * login form and go straight to their portal.
     *
     * @param {'student'|'admin'} role
     */
    function guardLogin(role) {
      if (role === 'student' && getStudent()) {
        window.location.href = resolvePath('studentPortal');
      }
      if (role === 'admin' && getAdmin()) {
        window.location.href = resolvePath('adminPortal');
      }
    }

    // ---- Public API of the single instance ----
    // Object.freeze stops any page from overwriting these methods.
    return Object.freeze({
      getStudent,
      getAdmin,
      loginAsStudent,
      loginAsAdmin,
      logoutStudent,
      logoutAdmin,
      guardStudent,
      guardAdmin,
      guardLogin,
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
