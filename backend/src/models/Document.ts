import mongoose, { Schema, Document as MongoDocument } from "mongoose";

export interface IDocument extends MongoDocument {
  userId: mongoose.Types.ObjectId;
  clientName: string;
  documentType: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  category: "policy" | "client" | "claim" | "other";
  description?: string;
  uploadedAt: Date;
  expiryDate?: Date;
  status: "active" | "archived" | "expired";
}

const DocumentSchema: Schema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    clientName: {
      type: String,
      required: true,
    },
    documentType: {
      type: String,
      required: true,
    },
    fileName: {
      type: String,
      required: true,
    },
    fileUrl: {
      type: String,
      required: true,
    },
    fileSize: {
      type: Number,
      required: true,
    },
    category: {
      type: String,
      enum: ["policy", "client", "claim", "other"],
      default: "other",
    },
    description: {
      type: String,
    },
    expiryDate: {
      type: Date,
    },
    status: {
      type: String,
      enum: ["active", "archived", "expired"],
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<IDocument>("Document", DocumentSchema);
