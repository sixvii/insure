import mongoose, { Schema, Document } from "mongoose";

export type CarrierStatus = "active" | "inactive";

export interface CarrierDoc extends Document {
  name: string;
  productsAvailable: number;
  commissionsRate?: number;
  contact?: string;
  phone?: string;
  email?: string;
  website?: string;
  notes?: string;
  status: CarrierStatus;
  createdAt: Date;
  updatedAt: Date;
}

const CarrierSchema = new Schema<CarrierDoc>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    productsAvailable: { type: Number, required: true, default: 0, min: 0 },
    commissionsRate: { type: Number, min: 0, max: 100 },
    contact: { type: String, trim: true },
    phone: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    website: { type: String, trim: true },
    notes: { type: String, trim: true },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
  },
  { timestamps: true }
);

export const Carrier = mongoose.model<CarrierDoc>("Carrier", CarrierSchema);
