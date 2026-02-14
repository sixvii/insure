import mongoose, { Schema, Document } from "mongoose";

export type ClientType = "individual" | "business";
export type ClientStatus = "active" | "inactive";

export interface ClientDoc extends Document {
  name: string;
  email?: string;
  phone?: string;
  type: ClientType;
  status: ClientStatus;
  assignedTo?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const ClientSchema = new Schema<ClientDoc>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, trim: true },
    phone: { type: String, trim: true },
    type: { type: String, required: true, enum: ["individual", "business"], default: "individual" },
    status: { type: String, required: true, enum: ["active", "inactive"], default: "active" },
    assignedTo: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export const Client = mongoose.model<ClientDoc>("Client", ClientSchema);
