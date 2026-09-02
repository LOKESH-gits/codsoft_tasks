const mongoose = require('mongoose');

/**
 * Connects to MongoDB using the URI provided in environment variables.
 * Exits the process on failure in non-test environments so that the
 * application never runs against a broken data layer.
 */
const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.error('[database] MONGODB_URI is not defined in the environment.');
    if (process.env.NODE_ENV !== 'test') process.exit(1);
    throw new Error('MONGODB_URI is not defined');
  }

  try {
    mongoose.set('strictQuery', true);
    const conn = await mongoose.connect(uri);
    console.log(`[database] MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);

    mongoose.connection.on('error', (err) => {
      console.error(`[database] MongoDB connection error: ${err.message}`);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('[database] MongoDB disconnected.');
    });

    return conn;
  } catch (err) {
    console.error(`[database] Failed to connect to MongoDB: ${err.message}`);
    if (process.env.NODE_ENV !== 'test') process.exit(1);
    throw err;
  }
};

module.exports = connectDB;
