import mongoose from 'mongoose';

/**
 * Establishes a connection to MongoDB using Mongoose.
 * @param {string} mongoUri - MongoDB connection string.
 */
export const connectDB = async (mongoUri) => {
  const conn = await mongoose.connect(mongoUri);
  console.log(`MongoDB connected: ${conn.connection.host}`);
  return conn;
};
