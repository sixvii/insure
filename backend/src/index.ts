import mongoose from "mongoose";
import app from "./app";
import { env, requireEnv } from "./config/env";

try {
  requireEnv();
} catch (error) {
  console.error(error instanceof Error ? error.message : "Missing environment variables");
  process.exit(1);
}

mongoose
  .connect(env.mongoUri)
  .then(() => {
    app.listen(env.port, () => {
      console.log(`Server running on port ${env.port}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error", err);
    process.exit(1);
  });
