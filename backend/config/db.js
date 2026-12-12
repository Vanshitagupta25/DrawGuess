const dns = require('dns');
const mongoose = require('mongoose');

const RETRY_MS = 10000;
let retryTimer = null;

async function connectDB(onConnected) {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/drawguess';
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
    console.log(`[mongo] connected -> ${mongoose.connection.name}`);
    if (onConnected) await onConnected();
  } catch (err) {
    console.warn(`[mongo] connection failed: ${err.name}: ${err.message}`);
    console.warn(`[mongo] using ${maskUri(uri)}`);
    const tip = hint(err);
    if (tip) console.warn(`[mongo] hint: ${tip}`);
    console.warn(`[mongo] retrying in ${RETRY_MS / 1000}s. The game runs with the built-in word list meanwhile.`);
    clearTimeout(retryTimer);
    retryTimer = setTimeout(() => connectDB(onConnected), RETRY_MS);
  }
}

const isDbReady = () => mongoose.connection.readyState === 1;

module.exports = { connectDB, isDbReady };
