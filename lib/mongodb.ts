import mongoose from 'mongoose';

type MongooseCache = {
  conn: mongoose.Mongoose | null;
  promise: Promise<mongoose.Mongoose> | null;
};

// Extend global
declare global {
  var _mongooseCache: MongooseCache | undefined;
}

const MONGODB_URI = process.env.MONGODB_URI!;
if (!MONGODB_URI) throw new Error("Please define MONGODB_URI");

const cache = global._mongooseCache || { conn: null, promise: null };
if (!global._mongooseCache) global._mongooseCache = cache;

async function dbConnect(): Promise<mongoose.Mongoose> {
  if (cache.conn) return cache.conn;

  if (!cache.promise) {
    cache.promise = mongoose.connect(MONGODB_URI, { bufferCommands: false });
  }
  cache.conn = await cache.promise;
  return cache.conn;
}

export default dbConnect;
