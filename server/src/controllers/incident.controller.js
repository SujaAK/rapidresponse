const Incident = require('../models/Incident');
const priorityQueue = require('../services/priorityQueue');

// Sends an update to responders (the dashboard feed) AND to the citizen
// tracking this specific incident, instead of io.emit()'ing to every
// connected socket. A citizen on the Track page only ever receives
// updates for the one incident they explicitly joined via track:join.
function broadcastUpdate(io, incident) {
  if (!io) return;
  io.to('responders').emit('incident:updated', incident);
  io.to(`track:${incident.trackingId}`).emit('incident:updated', incident);
}

// GET /api/incidents
// Priority order now comes from Redis (priorityQueue.topN), not a JS
// recalculation on every request. If Redis is unavailable, falls back to
// sorting by createdAt so the endpoint still works (degraded, not down).
exports.getAll = async (req, res, next) => {
  try {
    const ranked = await priorityQueue.topN(500); // [id, score, id, score, ...]

    if (ranked.length > 0) {
      // ranked is a flat [id, score, id, score, ...] array from ZREVRANGE ... WITHSCORES
      const orderedIds = [];
      const scoreById = {};
      for (let i = 0; i < ranked.length; i += 2) {
        orderedIds.push(ranked[i]);
        scoreById[ranked[i]] = parseFloat(ranked[i + 1]);
      }

      const incidents = await Incident.find({ _id: { $in: orderedIds } }).lean();
      const byId = Object.fromEntries(incidents.map((inc) => [String(inc._id), inc]));

      const ordered = orderedIds
        .filter((id) => byId[id])
        .map((id) => ({ ...byId[id], priorityScore: scoreById[id] }));

      return res.json(ordered);
    }

    // Fallback: Redis empty or unavailable — serve newest-first
    const incidents = await Incident.find().sort({ createdAt: -1 }).lean();
    res.json(incidents);
  } catch (err) {
    next(err);
  }
};

// GET /api/incidents/:id
exports.getById = async (req, res, next) => {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) return res.status(404).json({ error: 'Incident not found' });
    res.json(incident);
  } catch (err) {
    next(err);
  }
};

// GET /api/incidents/track/:trackingId
exports.getByTrackingId = async (req, res, next) => {
  try {
    const incident = await Incident.findOne({ trackingId: req.params.trackingId });
    if (!incident) return res.status(404).json({ error: 'Tracking ID not found' });
    res.json(incident);
  } catch (err) {
    next(err);
  }
};

// POST /api/incidents
exports.create = async (req, res, next) => {
  try {
    const incident = await Incident.create(req.body);

    // Add to the Redis priority queue (severity × wait-time scoring)
    await priorityQueue.enqueue(String(incident._id), incident.severity, incident.createdAt);

    const io = req.app.get('io');
    if (io) io.to('responders').emit('incident:new', incident);
    res.status(201).json(incident);
  } catch (err) {
    next(err);
  }
};

// PUT /api/incidents/:id
exports.update = async (req, res, next) => {
  try {
    const incident = await Incident.findByIdAndUpdate(req.params.id, req.body, {
      returnDocument: 'after',
      runValidators: true,
    });
    if (!incident) return res.status(404).json({ error: 'Incident not found' });

    // Severity may have changed — refresh its queue score
    if (req.body.severity) {
      await priorityQueue.enqueue(String(incident._id), incident.severity, incident.createdAt);
    }

    broadcastUpdate(req.app.get('io'), incident);
    res.json(incident);
  } catch (err) {
    next(err);
  }
};

// PATCH /api/incidents/:id/status
exports.updateStatus = async (req, res, next) => {
  try {
    const { status, assignedTo } = req.body;
    const update = { status };
    if (assignedTo) update.assignedTo = assignedTo;
    const incident = await Incident.findByIdAndUpdate(req.params.id, update, {
      returnDocument: 'after',
      runValidators: true,
    });
    if (!incident) return res.status(404).json({ error: 'Incident not found' });

    // Resolved incidents leave the active priority queue
    if (status === 'resolved') {
      await priorityQueue.dequeue(String(incident._id));
    }

    broadcastUpdate(req.app.get('io'), incident);
    res.json(incident);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/incidents/:id
exports.remove = async (req, res, next) => {
  try {
    const incident = await Incident.findByIdAndDelete(req.params.id);
    if (!incident) return res.status(404).json({ error: 'Incident not found' });

    await priorityQueue.dequeue(req.params.id);

    const io = req.app.get('io');
    if (io) io.to('responders').emit('incident:removed', { id: req.params.id });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};
