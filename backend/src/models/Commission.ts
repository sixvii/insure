import mongoose, { Schema, Document } from "mongoose";

export type CommissionStatus = "pending" | "paid" | "cancelled";

export interface CommissionDoc extends Document {
  policyId?: mongoose.Types.ObjectId;
  userId?: mongoose.Types.ObjectId;
  clientName: string;
  policyNumber: string;
  policyType: string;
  premium: number;
  rate: number; // percentage
  amount: number; // calculated commission amount
  status: CommissionStatus;
  paidDate?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const CommissionSchema = new Schema<CommissionDoc>(
  {
    policyId: { type: Schema.Types.ObjectId, ref: "Policy" },
    userId: { type: Schema.Types.ObjectId, ref: "User" },
    clientName: { type: String, required: true, trim: true },
    policyNumber: { type: String, required: true, trim: true },
    policyType: { type: String, required: true, trim: true },
    premium: { type: Number, required: true, min: 0 },
    rate: { type: Number, required: true, min: 0, max: 100 }, // percentage
    amount: { type: Number, required: true, min: 0 },
    status: { type: String, required: true, enum: ["pending", "paid", "cancelled"], default: "pending" },
    paidDate: { type: String },
    notes: { type: String, trim: true },
  },
  { timestamps: true }
);

export const Commission = mongoose.model<CommissionDoc>("Commission", CommissionSchema);
