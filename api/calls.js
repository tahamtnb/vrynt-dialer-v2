const { getSupabase } = require('../lib/supabase');
const { verifyRequest } = require('../lib/auth');

module.exports = async (req, res) => {
  const auth = verifyRequest(req);
  if (!auth) return res.status(401).json({ error: 'Unauthorized' });

  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('calls')
      .select('id, to_number, status, duration_seconds, created_at')
      .eq('user_id', auth.sub)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) return res.status(500).json({ error: error.message });
    res.status(200).json({ calls: data || [] });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
