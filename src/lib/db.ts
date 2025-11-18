import mongoose from "mongoose";

let cached = (global as unknown as { mongoose?: typeof mongoose }).mongoose;

export async function connectDB() {
  if (cached && mongoose.connection.readyState === 1) return mongoose.connection;

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not set");
  }

  if (cached && mongoose.connection.readyState === 2) {
    // Connection is currently opening
    return mongoose.connection;
  }

  await mongoose.connect(uri, {
    dbName: process.env.MONGODB_DB || undefined,
  });

  cached = mongoose;
  (global as unknown as { mongoose?: typeof mongoose }).mongoose = mongoose;
  return mongoose.connection;
}
