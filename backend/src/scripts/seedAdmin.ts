import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { env, requireEnv } from "../config/env";
import { User } from "../models/User";

const seedAdmin = async () => {
  requireEnv();

  const name = process.env.ADMIN_SEED_NAME || "Admin";
  const email = process.env.ADMIN_SEED_EMAIL || "admin@example.com";
  const password = process.env.ADMIN_SEED_PASSWORD || "change_me";

  await mongoose.connect(env.mongoUri);

  try {
    await User.deleteMany({}).exec();

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      role: "admin",
      status: "active",
      passwordHash,
    });

    console.log(`Seeded admin: ${user.email}`);
  } finally {
    await mongoose.disconnect();
  }
};

seedAdmin().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
