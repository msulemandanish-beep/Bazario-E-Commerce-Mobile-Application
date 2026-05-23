const mongoose = require('mongoose');

const getURI = () => {
  const provider = process.env.DB_PROVIDER;
  if (provider === 'mongo-atlas') {
    return process.env.MONGO_ATLAS_URI;
  }
  return process.env.MONGO_LOCAL_URI || 'mongodb://localhost:27017/bazario';
};

const connect = async () => {
  const uri = getURI();
  if (!uri) throw new Error('MongoDB URI not configured');

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 45000,
  });
};

const disconnect = async () => {
  await mongoose.disconnect();
};

module.exports = { connect, disconnect };
