/**
 * ============================================================
 * Mark Institute of Technology — Shared Helpers
 * ============================================================
 * Small functions used by many pages.
 *
 * Usage (load before any script that uses it):
 *   <script src="../assets/js/utils.js"></script>
 * ============================================================
 */

/**
 * Makes text safe to put inside innerHTML.
 *
 * Characters like < and > would otherwise be read as HTML, so text such as
 *   <img src=x onerror=alert(1)>
 * would run code. After escaping, it is shown on the page as plain text.
 *
 *   escapeHtml('<b>Hi</b>');   // "&lt;b&gt;Hi&lt;/b&gt;"
 */
function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Replaces a list's contents with one short message, e.g. while data
 * is loading or when it failed to load.
 *
 *   showMessage(list, 'Loading events…');
 */
function showMessage(container, text) {
  container.innerHTML = `<p class="empty-state">${escapeHtml(text)}</p>`;
}

/**
 * Shows a success or error line under a form.
 *   showFormStatus(statusEl, 'Message sent!', 'success');
 *   showFormStatus(statusEl, 'Could not send.', 'error');
 *   showFormStatus(statusEl, '');   // hide it
 */
function showFormStatus(element, text, type = 'success') {
  element.textContent = text;
  element.classList.toggle('show', text !== '');
  element.classList.toggle('success', type === 'success');
  element.classList.toggle('error', type === 'error');
}
