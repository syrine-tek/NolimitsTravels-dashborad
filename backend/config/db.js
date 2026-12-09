
const mongoose = require("mongoose");

const cacheKey = "__noLimitsMongoose";
const cached = global[cacheKey] || (global[cacheKey] = {
  connection: null,
  promise: null,
});

const connectDB = async () => {
  const uri = process.env.MONGO_URI || "";
  if (!uri.startsWith("mongodb://")) {
    const error = new Error("MONGO_URI must use the standard mongodb:// scheme");
    error.status = 503;
    throw error;
  }

  if (cached.connection && mongoose.connection.readyState === 1) {
    return cached.connection;
  }

  if (
    cached.connection &&
    mongoose.connection.readyState !== 1 &&
    mongoose.connection.readyState !== 2
  ) {
    cached.connection = null;
    cached.promise = null;
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(uri).then(
      (connection) => {
        cached.connection = connection;
        return connection;
      },
      (error) => {
        cached.connection = null;
        cached.promise = null;
        error.status = error.status || 503;
        console.error("MongoDB connection failed");
        throw error;
      }
    );
  }

  return cached.promise;
};

module.exports = connectDB;
