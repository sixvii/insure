import mongoose, { Schema, Document } from "mongoose";

export type SecurityEventSeverity = "info" | "warning" | "critical";

export interface SecurityEventDoc extends Document {
  title: string;
  severity: SecurityEventSeverity;
  createdAt: Date;
  updatedAt: Date;
}

const SecurityEventSchema = new Schema<SecurityEventDoc>(
  {
    title: { type: String, required: true, trim: true },
    severity: { type: String, required: true, enum: ["info", "warning", "critical"], default: "info" },
  },
  { timestamps: true }
);

export const SecurityEvent = mongoose.model<SecurityEventDoc>("SecurityEvent", SecurityEventSchema);
