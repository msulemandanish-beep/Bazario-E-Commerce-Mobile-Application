/**
 * Firestore Adapter (Stub)
 * 
 * To use Firestore:
 * 1. npm install firebase-admin
 * 2. Download your Firebase service account key JSON
 * 3. Set GOOGLE_APPLICATION_CREDENTIALS=/path/to/key.json
 * 4. Set DB_PROVIDER=firestore in .env
 * 5. Implement the methods below and replace Mongoose models
 *    with Firestore collection references in your controllers
 */

const connect = async () => {
  // const admin = require('firebase-admin');
  // const serviceAccount = require(process.env.FIREBASE_SERVICE_ACCOUNT_PATH);
  // admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
  // global.firestoreDb = admin.firestore();
  throw new Error('Firestore adapter not yet implemented. See src/adapters/firestoreAdapter.js for instructions.');
};

const disconnect = async () => {
  // No-op for Firestore
};

module.exports = { connect, disconnect };
