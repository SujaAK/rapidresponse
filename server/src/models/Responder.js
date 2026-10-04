const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const responderSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['responder', 'admin'], default: 'responder' },
  },
  { timestamps: true }
);

// Never serialize the hash, even accidentally (e.g. if a controller ever
// does res.json(responder) directly instead of picking fields).
responderSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.passwordHash;
    return ret;
  },
});

responderSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.passwordHash);
};

responderSchema.statics.hashPassword = function (plain) {
  return bcrypt.hash(plain, 10);
};

module.exports = mongoose.model('Responder', responderSchema);
