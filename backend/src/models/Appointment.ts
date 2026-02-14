import mongoose, { Schema, Document } from "mongoose";

export type AppointmentStatus = "scheduled" | "completed" | "cancelled";
export type AppointmentType = "consultation" | "review" | "follow-up" | "claim" | "other";

export interface AppointmentDoc extends Document {
  clientId?: mongoose.Types.ObjectId;
  clientName: string;
  userId?: mongoose.Types.ObjectId;
  type: AppointmentType;
  date: string;
  time: string;
  status: AppointmentStatus;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const AppointmentSchema = new Schema<AppointmentDoc>(
  {
    clientId: { type: Schema.Types.ObjectId, ref: "Client" },
    clientName: { type: String, required: true, trim: true },
    userId: { type: Schema.Types.ObjectId, ref: "User" },
    type: { type: String, required: true, enum: ["consultation", "review", "follow-up", "claim", "other"], default: "consultation" },
    date: { type: String, required: true },
    time: { type: String, required: true },
    status: { type: String, required: true, enum: ["scheduled", "completed", "cancelled"], default: "scheduled" },
    notes: { type: String, trim: true },
  },
  { timestamps: true }
);

export const Appointment = mongoose.model<AppointmentDoc>("Appointment", AppointmentSchema);
