// One-time user creation endpoint.
// Guarded by the SETUP_TOKEN env var. After you've created all users,
// remove SETUP_TOKEN from Vercel to disable this endpoint entirely.

const { getSupabase } = require('../lib/supabase');
const { hashPassword } = require('../lib/auth');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const setupToken = process.env.SETUP_TOKEN;
  if (!setupToken) {
    return res.status(403).json({ error: 'Setup endpoint is disabled. Set SETUP_TOKEN env var to enable.' });
  }

  try {
    const { token, username, password, display_name } = req.body || {};
    if (token !== setupToken) return res.status(403).json({ error: 'Invalid setup token' });
    if (!username || !password) return res.status(400).json({ error: 'Username and password required' });
    if (password.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters' });

    const supabase = getSupabase();
    const password_hash = await hashPassword(password);

    const { data, error } = await supabase
      .from('users')
      .insert({
        username: username.toLowerCase().trim(),
        password_hash,
        display_name: display_name || username,
      })
      .select('id, username, display_name')
      .single();

    if (error) {
      if (error.code === '23505') return res.status(400).json({ error: 'Username already exists' });
      return res.status(500).json({ error: error.message });
    }

    res.status(200).json({ user: data });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
