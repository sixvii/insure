import mongoose, { Schema, Document } from "mongoose";

export interface SecuritySettingsDoc extends Document {
  passwordPolicy: string;
  failedLoginAttemptsBeforeLock: number;
  accountLockDurationMinutes: number;
  createdAt: Date;
  updatedAt: Date;
}

const SecuritySettingsSchema = new Schema<SecuritySettingsDoc>(
  {
    passwordPolicy: { type: String, required: true },
    failedLoginAttemptsBeforeLock: { type: Number, required: true },
    accountLockDurationMinutes: { type: Number, required: true },
  },
  { timestamps: true }
);

export const SecuritySettings = mongoose.model<SecuritySettingsDoc>(
  "SecuritySettings",
  SecuritySettingsSchema
);
