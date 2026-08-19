const { getSupabase } = require('../lib/supabase');
const { verifyRequest } = require('../lib/auth');

module.exports = async (req, res) => {
  const auth = verifyRequest(req);
  if (!auth) return res.status(401).json({ error: 'Unauthorized' });

  const supabase = getSupabase();

  if (req.method === 'GET') {
    const { data, error } = await supabase
      .from('contacts')
      .select('id, name, phone_number, created_at')
      .eq('user_id', auth.sub)
      .order('name', { ascending: true });
    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json({ contacts: data || [] });
  }

  if (req.method === 'POST') {
    const { name, phone_number } = req.body || {};
    if (!name || !phone_number) return res.status(400).json({ error: 'Name and phone number required' });
    const { data, error } = await supabase
      .from('contacts')
      .insert({ user_id: auth.sub, name: name.trim(), phone_number: phone_number.trim() })
      .select('id, name, phone_number, created_at')
      .single();
    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json({ contact: data });
  }

  if (req.method === 'DELETE') {
    const id = (req.query && req.query.id) || (req.body && req.body.id);
    if (!id) return res.status(400).json({ error: 'Contact ID required' });
    const { error } = await supabase
      .from('contacts')
      .delete()
      .eq('id', id)
      .eq('user_id', auth.sub);
    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json({ ok: true });
  }

  res.status(405).json({ error: 'Method not allowed' });
};
