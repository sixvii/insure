import mongoose, { Schema, Document } from "mongoose";

export type UserRole = "agent" | "manager" | "admin";

export interface UserDoc extends Document {
  name: string;
  email: string;
  role: UserRole;
  status: "active" | "inactive";
  passwordHash: string;
  profileImageUrl?: string;
  phone?: string;
  department?: string;
  bio?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<UserDoc>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    role: { type: String, required: true, enum: ["agent", "manager", "admin"], default: "agent" },
    status: { type: String, required: true, enum: ["active", "inactive"], default: "active" },
    passwordHash: { type: String, required: true },
    profileImageUrl: { type: String, default: "" },
    phone: { type: String, default: "" },
    department: { type: String, default: "" },
    bio: { type: String, default: "" },
  },
  { timestamps: true }
);

export const User = mongoose.model<UserDoc>("User", UserSchema);
