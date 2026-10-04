const jwt = require('jsonwebtoken');
const Responder = require('../models/Responder');
const config = require('../config');

// POST /api/auth/login
// No public registration endpoint on purpose — responders are provisioned
// via the seed script (npm run seed), not self-service signup. This is a
// closed set of verified responders, not an open platform.
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const responder = await Responder.findOne({ email: email.toLowerCase() });
    if (!responder) {
      // Same error for "no such user" and "wrong password" — don't leak
      // which one it was, that's an account-enumeration side channel.
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const valid = await responder.comparePassword(password);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { id: responder._id, email: responder.email, role: responder.role },
      config.jwtSecret,
      { expiresIn: '12h' }
    );

    res.json({
      token,
      responder: { id: responder._id, name: responder.name, email: responder.email, role: responder.role },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/auth/me — lets the frontend verify a stored token is still
// valid on page load, without needing to decode it client-side.
exports.me = async (req, res, next) => {
  try {
    const responder = await Responder.findById(req.responder.id).select('-passwordHash');
    if (!responder) return res.status(404).json({ error: 'Responder not found' });
    res.json(responder);
  } catch (err) {
    next(err);
  }
};
