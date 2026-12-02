import mongoose from 'mongoose';

// Setup connection listeners once
mongoose.connection.on('disconnected', () => {
  console.warn('⚠️  MongoDB connection lost / disconnected.');
});

mongoose.connection.on('error', (err) => {
  console.error('❌ MongoDB connection error:', err.message);
  if (err.message.includes('SSL') || err.message.includes('alert') || err.message.includes('whitelist')) {
    console.error(
      '💡 Tip: This usually means your current IP address is not whitelisted in MongoDB Atlas Network Access.\n' +
      '   In MongoDB Atlas -> Network Access -> Add IP Address -> Add "0.0.0.0/0" (Allow Access from Anywhere).'
    );
  }
});

mongoose.connection.on('reconnected', () => {
  console.log('🔄 MongoDB reconnected successfully.');
});

/**
 * Connects to MongoDB database using Mongoose.
 * Reusable across the backend application.
 */
export const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.warn(
      '⚠️  MONGODB_URI is not defined in your environment variables (.env).\n' +
      '   Database connection skipped. Please configure MONGODB_URI to connect to MongoDB.'
    );
    return null;
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000, // Fail fast (5 seconds) instead of hanging for 30s
    });

    console.log(`✅ MongoDB Connected successfully: ${conn.connection.host}`);
    console.log(`📦 Database Name: ${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message);
    if (error.message.includes('SSL') || error.message.includes('alert') || error.message.includes('whitelist') || error.message.includes('buffering')) {
      console.error(
        '💡 Tip: Connection rejected by MongoDB Atlas. Your current IP address is likely not in the Atlas IP Access List.\n' +
        '   Go to MongoDB Atlas -> Network Access -> Add IP Address -> choose "Allow Access From Anywhere" (0.0.0.0/0).'
      );
    }
    return null;
  }
};

/**
 * Helper to get human-readable connection status
 * 0: disconnected, 1: connected, 2: connecting, 3: disconnecting
 */
export const getDatabaseStatus = () => {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  const stateCode = mongoose.connection.readyState;
  return {
    stateCode,
    status: states[stateCode] || 'unknown',
    host: mongoose.connection.host || null,
    name: mongoose.connection.name || null,
  };
};

export default connectDB;
