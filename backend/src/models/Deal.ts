import mongoose, { Schema, Document } from "mongoose";

export type DealStage = "lead" | "appointment" | "consultation" | "proposal" | "closed";
export type DealPriority = "hot" | "warm" | "cold";

export interface DealDoc extends Document {
  clientId?: mongoose.Types.ObjectId;
  clientName: string;
  userId?: mongoose.Types.ObjectId;
  policyType: string;
  value: number;
  stage: DealStage;
  priority: DealPriority;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const DealSchema = new Schema<DealDoc>(
  {
    clientId: { type: Schema.Types.ObjectId, ref: "Client" },
    clientName: { type: String, required: true, trim: true },
    userId: { type: Schema.Types.ObjectId, ref: "User" },
    policyType: { type: String, required: true, trim: true },
    value: { type: Number, required: true, min: 0 },
    stage: { type: String, required: true, enum: ["lead", "appointment", "consultation", "proposal", "closed"], default: "lead" },
    priority: { type: String, required: true, enum: ["hot", "warm", "cold"], default: "warm" },
    notes: { type: String, trim: true },
  },
  { timestamps: true }
);

export const Deal = mongoose.model<DealDoc>("Deal", DealSchema);
