// Twilio calls this endpoint when a call's status changes (completed, failed, etc).
// Updates the call row with the final duration and status.

const { getSupabase } = require('../lib/supabase');

module.exports = async (req, res) => {
  try {
    const body = req.body || {};
    const query = req.query || {};
    const callRowId = query.call_row_id;

    if (!callRowId) return res.status(200).send('OK');

    const status = body.CallStatus || body.DialCallStatus || 'unknown';
    const duration = parseInt(body.CallDuration || body.DialCallDuration || '0', 10);
    const twilioSid = body.CallSid || body.DialCallSid;

    const supabase = getSupabase();
    await supabase
      .from('calls')
      .update({
        status,
        duration_seconds: isNaN(duration) ? null : duration,
        twilio_call_sid: twilioSid,
      })
      .eq('id', callRowId);

    res.status(200).send('OK');
  } catch (e) {
    res.status(200).send('OK'); // Never fail Twilio callback
  }
};
