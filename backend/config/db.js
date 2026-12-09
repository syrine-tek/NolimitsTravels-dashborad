
const mongoose = require("mongoose");

const cacheKey = "__noLimitsMongoose";

const cached = global[cacheKey] || (global[cacheKey] = {
  connection: null,
  promise: null,
});

const connectDB = async () => {
  const uri = process.env.MONGO_URI || "";

  // Accepter mongodb:// et mongodb+srv://
  if (!/^mongodb(\+srv)?:\/\//.test(uri)) {
    const error = new Error(
      "MONGO_URI must use mongodb:// or mongodb+srv://"
    );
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
        console.log("MongoDB connected successfully");
        cached.connection = connection;
        return connection;
      },
      (error) => {
        cached.connection = null;
        cached.promise = null;

        error.status = error.status || 503;

        console.error("MongoDB connection failed:", error.message);

        throw error;
      }
    );
  }

  return cached.promise;
};

module.exports = connectDB;
