import mongoose, { Schema, Document } from "mongoose";

export interface SystemSettingsDoc extends Document {
  applicationName: string;
  supportEmail: string;
  maxUploadSizeMb: number;
  sessionTimeoutMinutes: number;
  createdAt: Date;
  updatedAt: Date;
}

const SystemSettingsSchema = new Schema<SystemSettingsDoc>(
  {
    applicationName: { type: String, required: true },
    supportEmail: { type: String, required: true },
    maxUploadSizeMb: { type: Number, required: true },
    sessionTimeoutMinutes: { type: Number, required: true },
  },
  { timestamps: true }
);

export const SystemSettings = mongoose.model<SystemSettingsDoc>(
  "SystemSettings",
  SystemSettingsSchema
);
