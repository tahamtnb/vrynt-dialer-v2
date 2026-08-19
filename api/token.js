const twilio = require('twilio');
const { verifyRequest } = require('../lib/auth');

module.exports = (req, res) => {
  const auth = verifyRequest(req);
  if (!auth) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const AccessToken = twilio.jwt.AccessToken;
    const VoiceGrant = AccessToken.VoiceGrant;

    const {
      TWILIO_ACCOUNT_SID,
      TWILIO_API_KEY,
      TWILIO_API_SECRET,
      TWIML_APP_SID,
    } = process.env;

    if (!TWILIO_ACCOUNT_SID || !TWILIO_API_KEY || !TWILIO_API_SECRET || !TWIML_APP_SID) {
      return res.status(500).json({ error: 'Missing Twilio env vars' });
    }

    // Identity is the username - used by voice.js to attribute the call
    const identity = auth.username;

    const token = new AccessToken(
      TWILIO_ACCOUNT_SID,
      TWILIO_API_KEY,
      TWILIO_API_SECRET,
      { identity, ttl: 3600 }
    );

    token.addGrant(new VoiceGrant({
      outgoingApplicationSid: TWIML_APP_SID,
      incomingAllow: false,
    }));

    res.status(200).json({ identity, token: token.toJwt() });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
