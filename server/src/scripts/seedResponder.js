/**
 * Creates (or updates) a default responder account so there's something
 * to log in with. There's no public registration endpoint on purpose —
 * responders are provisioned this way, not via self-service signup.
 *
 * Usage: npm run seed
 * Override the defaults with env vars:
 *   SEED_RESPONDER_EMAIL, SEED_RESPONDER_PASSWORD, SEED_RESPONDER_NAME
 */
require('dotenv').config();
const mongoose = require('mongoose');
const config = require('../config');
const Responder = require('../models/Responder');

const EMAIL = process.env.SEED_RESPONDER_EMAIL || 'responder@rapidresponse.local';
const PASSWORD = process.env.SEED_RESPONDER_PASSWORD || 'ChangeMe123!';
const NAME = process.env.SEED_RESPONDER_NAME || 'Demo Responder';

async function seed() {
  await mongoose.connect(config.mongoUri);
  console.log('🗄️  Connected to MongoDB');

  const passwordHash = await Responder.hashPassword(PASSWORD);

  const responder = await Responder.findOneAndUpdate(
    { email: EMAIL.toLowerCase() },
    { name: NAME, email: EMAIL.toLowerCase(), passwordHash, role: 'responder' },
    { upsert: true, returnDocument: 'after' }
  );

  console.log('✅ Responder ready:');
  console.log(`   Email:    ${responder.email}`);
  console.log(`   Password: ${PASSWORD}`);
  console.log('   (change this password in a real deployment — this is a demo default)');

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err.message);
  process.exit(1);
});
