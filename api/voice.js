// Twilio's server calls this endpoint when the browser places a call.
// Returns TwiML that dials the number, and logs the call to the DB.

const twilio = require('twilio');
const { getSupabase } = require('../lib/supabase');

module.exports = async (req, res) => {
  const body = req.body || {};
  const query = req.query || {};
  const to = body.To || query.To;
  const from = body.From || query.From; // "client:username"

  const twiml = new twilio.twiml.VoiceResponse();
  const callerId = process.env.TWILIO_CALLER_ID;

  if (!to) {
    twiml.say('No destination number was provided.');
    res.setHeader('Content-Type', 'text/xml');
    return res.status(200).send(twiml.toString());
  }

  // Log the call attempt (fire and forget)
  try {
    const username = (from || '').replace(/^client:/, '').trim();
    if (username) {
      const supabase = getSupabase();
      const { data: user } = await supabase
        .from('users')
        .select('id')
        .eq('username', username)
        .maybeSingle();

      if (user) {
        // Build absolute URL for the status callback based on the request host
        const host = req.headers['x-forwarded-host'] || req.headers.host;
        const proto = req.headers['x-forwarded-proto'] || 'https';
        const statusCallbackUrl = `${proto}://${host}/api/call-status`;

        const { data: callRow } = await supabase
          .from('calls')
          .insert({
            user_id: user.id,
            to_number: to,
            status: 'initiated',
          })
          .select('id')
          .single();

        const cleanTo = to.replace(/[^\d+]/g, '');
        const dial = twiml.dial({
          callerId: callerId,
          answerOnBridge: true,
          action: statusCallbackUrl + '?call_row_id=' + (callRow ? callRow.id : ''),
          method: 'POST',
        });
        dial.number({
          statusCallback: statusCallbackUrl + '?call_row_id=' + (callRow ? callRow.id : ''),
          statusCallbackMethod: 'POST',
          statusCallbackEvent: 'completed',
        }, cleanTo);

        res.setHeader('Content-Type', 'text/xml');
        return res.status(200).send(twiml.toString());
      }
    }
  } catch (e) {
    // fall through to plain dial if logging fails
  }

  // Fallback: plain dial without logging
  const cleanTo = to.replace(/[^\d+]/g, '');
  twiml.dial({ callerId, answerOnBridge: true }).number(cleanTo);
  res.setHeader('Content-Type', 'text/xml');
  res.status(200).send(twiml.toString());
};
