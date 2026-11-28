/**
 * ============================================================
 * Mark Institute of Technology — Shared Logout Confirmation
 * ============================================================
 * One "Log out?" dialog for every student and admin page, instead of
 * a copy-pasted handler on each page.
 *
 * Needs auth.js, utils.js and modal.js on the page.
 *
 * Usage:
 *   bindLogoutButtons('student', ['sidebarLogoutBtn', 'footerLogoutBtn']);
 *   bindLogoutButtons('admin', ['logoutBtn']);
 * ============================================================
 */

// Dialog text and logout action for each role
const LOGOUT_OPTIONS = {
  student: {
    title: 'Log out of Student Portal?',
    message: 'Are you sure you want to log out? You will be redirected to the login page and will need to sign in again to access your student dashboard.',
    logout: (auth) => auth.logoutStudent()
  },
  admin: {
    title: 'Log out of Admin Portal?',
    message: 'Are you sure you want to log out of the administration portal? You will need to sign in again to manage applications, events, and faculty.',
    logout: (auth) => auth.logoutAdmin()
  }
};

// Shows the confirmation dialog, then logs out if the user confirms
function confirmLogout(role) {
  const options = LOGOUT_OPTIONS[role];
  Modal.confirm(
    options.title,
    options.message,
    () => options.logout(Auth.getInstance()),
    { confirmLabel: 'Log out', cancelLabel: 'Cancel', danger: true, kicker: 'confirm action' }
  );
}

// Connects every listed button (by id) to the logout dialog.
// Buttons that don't exist on the current page are skipped.
function bindLogoutButtons(role, buttonIds) {
  buttonIds.forEach(id => {
    const button = document.getElementById(id);
    if (button) {
      button.addEventListener('click', () => confirmLogout(role));
    }
  });
}
