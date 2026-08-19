// Supabase client. Uses the service role key so serverless functions
// can write on behalf of any user, bypassing row-level security.

const { createClient } = require('@supabase/supabase-js');

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_KEY;

let cached = null;
function getSupabase() {
  if (!cached) {
    if (!url || !key) throw new Error('Supabase env vars missing');
    cached = createClient(url, key, {
      auth: { persistSession: false },
    });
  }
  return cached;
}

module.exports = { getSupabase };
