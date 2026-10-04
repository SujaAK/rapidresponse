const express = require('express');
const router = express.Router();

const incidentRoutes = require('./incident.routes');
const authRoutes = require('./auth.routes');

// Track endpoint (by tracking ID — separate from CRUD, stays public so
// citizens can check their own report's status)
const ic = require('../controllers/incident.controller');
router.get('/track/:trackingId', ic.getByTrackingId);

router.use('/incidents', incidentRoutes);
router.use('/auth', authRoutes);

module.exports = router;
