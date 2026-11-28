/**
 * ============================================================
 * Mark Institute of Technology — Supabase connection settings
 * ============================================================
 * The publishable key (Supabase's newer name for the "anon" key) is
 * MEANT to be public: it ships to every visitor's browser. What keeps
 * the data safe is Row Level Security (see supabase/schema.sql).
 *
 * ⚠️ NEVER put the service_role / secret key in this file or anywhere
 *    in the website — it skips every security rule.
 * ============================================================
 */
const SUPABASE_CONFIG = Object.freeze({
  url: 'https://dfkyunaczccflzcogedp.supabase.co',
  publishableKey: 'sb_publishable_4ouQ8RyAro2TMXXPZyrgGA_wW6G8Ozt'
});
