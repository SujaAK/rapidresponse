const express = require('express');
const router = express.Router();
const ic = require('../controllers/incident.controller');
const { requireAuth } = require('../middleware/auth');

// Public — a citizen submitting a report, or checking a single incident
// they already know the ID for, needs no login.
router.post('/', ic.create);
router.get('/:id', ic.getById);

// Responder-only — this is the real boundary (not just hiding the
// Dashboard link in the UI). Listing every incident, changing status, and
// deleting are all responder actions.
router.get('/', requireAuth, ic.getAll);
router.put('/:id', requireAuth, ic.update);
router.patch('/:id/status', requireAuth, ic.updateStatus);
router.delete('/:id', requireAuth, ic.remove);

module.exports = router;
