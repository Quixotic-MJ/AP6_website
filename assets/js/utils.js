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
