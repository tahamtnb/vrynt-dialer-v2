const { getSupabase } = require('../lib/supabase');
const { signToken, comparePassword } = require('../lib/auth');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { username, password } = req.body || {};
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password required' });
    }

    const supabase = getSupabase();
    const { data: user, error } = await supabase
      .from('users')
      .select('id, username, display_name, password_hash')
      .eq('username', username.toLowerCase().trim())
      .maybeSingle();

    if (error) return res.status(500).json({ error: error.message });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const ok = await comparePassword(password, user.password_hash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

    const token = signToken({
      sub: user.id,
      username: user.username,
      display_name: user.display_name || user.username,
    });

    res.status(200).json({
      token,
      user: {
        id: user.id,
        username: user.username,
        display_name: user.display_name || user.username,
      },
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
