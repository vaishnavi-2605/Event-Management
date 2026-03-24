const mongoose = require("mongoose");

async function connectDatabase() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new Error("Missing MONGODB_URI. Add it in server/.env.");
  }

  await mongoose.connect(mongoUri);
  return mongoose.connection;
}

module.exports = { connectDatabase };
