const mongoose = require('mongoose');

const incidentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: '' },
    type: {
      type: String,
      enum: ['flood', 'earthquake', 'fire', 'medical', 'infrastructure', 'other'],
      default: 'other',
    },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium',
    },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], default: [0, 0] }, // [lng, lat]
      address: { type: String, default: '' },
    },
    status: {
      type: String,
      enum: ['open', 'dispatched', 'in_progress', 'resolved'],
      default: 'open',
    },
    reporterName: { type: String, default: 'Anonymous' },
    reporterPhone: { type: String, default: '' },
    assignedTo: { type: String, default: null },
    priorityScore: { type: Number, default: 0 },
    trackingId: { type: String, unique: true },
  },
  { timestamps: true }
);

// Geo-index for proximity queries
incidentSchema.index({ location: '2dsphere' });

// Generate a short tracking ID before save
incidentSchema.pre('save', function () {
  if (!this.trackingId) {
    this.trackingId = 'RR-' + Date.now().toString(36).toUpperCase();
  }
});

module.exports = mongoose.model('Incident', incidentSchema);
