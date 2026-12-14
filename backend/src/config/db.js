const mongoose = require('mongoose');

/**
 * Connect to MongoDB Atlas using MONGODB_URI.
 */
const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri || uri.includes('your_mongodb_atlas_connection_string')) {
    throw new Error('MONGODB_URI is not configured in environment variables.');
  }

  const conn = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
  });

  console.log(`MongoDB connected: ${conn.connection.host}`);
  return conn;
};

module.exports = connectDB;
