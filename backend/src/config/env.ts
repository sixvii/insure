import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: process.env.PORT || "4000",
  mongoUri: process.env.MONGODB_URI || "",
  jwtSecret: process.env.JWT_SECRET || "",
  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME || "",
  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY || "",
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET || "",
  logFilePath: process.env.LOG_FILE_PATH || "",
  backupDir: process.env.BACKUP_DIR || "",
};

export const requireEnv = () => {
  if (!env.mongoUri) {
    throw new Error("MONGODB_URI is required");
  }
  if (!env.jwtSecret) {
    throw new Error("JWT_SECRET is required");
  }
};
