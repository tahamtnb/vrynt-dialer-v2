// Shared auth helpers used by the API functions.

const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const SECRET = process.env.JWT_SECRET;

function signToken(payload) {
  return jwt.sign(payload, SECRET, { expiresIn: '7d' });
}

function verifyRequest(req) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return null;
  try {
    return jwt.verify(token, SECRET);
  } catch (e) {
    return null;
  }
}

async function hashPassword(pw) {
  return bcrypt.hash(pw, 10);
}

async function comparePassword(pw, hash) {
  return bcrypt.compare(pw, hash);
}

module.exports = { signToken, verifyRequest, hashPassword, comparePassword };
