const jwt = require('jsonwebtoken');
const config = require('../config');

/**
 * Protects responder-only routes. Citizen-facing routes (submitting a
 * report, tracking by trackingId) stay public — this only guards dashboard
 * data and actions (listing all incidents, changing status, deleting).
 *
 * Without this, the API itself had no protection even after the UI gated
 * /dashboard — anyone could POST directly to e.g. PATCH /api/incidents/:id/status
 * with no token at all.
 */
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  try {
    const payload = jwt.verify(token, config.jwtSecret);
    req.responder = payload; // { id, email, role }
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

module.exports = { requireAuth };
