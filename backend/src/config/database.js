const mongoose = require('mongoose');

// ─── Database Adapter Registry ────────────────────────────────────────────────
const adapters = {
  'mongo-local': require('../adapters/mongoAdapter'),
  'mongo-atlas': require('../adapters/mongoAdapter'),
  // 'firestore': require('../adapters/firestoreAdapter'), // Plug in when needed
};

let currentAdapter = null;

// ─── Connect to Database ──────────────────────────────────────────────────────
const connectDB = async () => {
  const provider = process.env.DB_PROVIDER || 'mongo-local';
  
  const adapter = adapters[provider];
  if (!adapter) {
    throw new Error(`Unknown DB_PROVIDER: "${provider}". Supported: ${Object.keys(adapters).join(', ')}`);
  }

  console.log(`[DB] Using provider: ${provider}`);
  await adapter.connect();
  currentAdapter = adapter;
  console.log(`[DB] Connected successfully via ${provider}`);
};

const disconnectDB = async () => {
  if (currentAdapter) {
    await currentAdapter.disconnect();
  }
};

module.exports = { connectDB, disconnectDB };
