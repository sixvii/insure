import mongoose, { Schema, Document } from "mongoose";

export type PolicyStatus = "active" | "pending" | "expired" | "cancelled";

export interface PolicyDoc extends Document {
  clientId?: mongoose.Types.ObjectId;
  clientName: string;
  userId?: mongoose.Types.ObjectId;
  policyNumber: string;
  type: string;
  carrier: string;
  coverageAmount: number;
  premium: number;
  renewalDate: string;
  status: PolicyStatus;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const PolicySchema = new Schema<PolicyDoc>(
  {
    clientId: { type: Schema.Types.ObjectId, ref: "Client" },
    clientName: { type: String, required: true, trim: true },
    userId: { type: Schema.Types.ObjectId, ref: "User" },
    policyNumber: { type: String, required: true, trim: true, unique: true },
    type: { type: String, required: true, trim: true },
    carrier: { type: String, required: true, trim: true },
    coverageAmount: { type: Number, required: true, min: 0 },
    premium: { type: Number, required: true, min: 0 },
    renewalDate: { type: String, required: true },
    status: { type: String, required: true, enum: ["active", "pending", "expired", "cancelled"], default: "active" },
    notes: { type: String, trim: true },
  },
  { timestamps: true }
);

export const Policy = mongoose.model<PolicyDoc>("Policy", PolicySchema);
