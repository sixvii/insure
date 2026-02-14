import mongoose, { Schema, Document } from "mongoose";

export type ProductType = "Life" | "Auto" | "Health" | "Business" | "Workers Comp";
export type ProductStatus = "active" | "inactive";

export interface ProductDoc extends Document {
  name: string;
  carrierId?: mongoose.Types.ObjectId;
  carrierName: string;
  type: ProductType;
  description?: string;
  monthlyPremium?: number;
  annualPremium?: number;
  commissionRate?: number;
  coverageDetails?: string;
  status: ProductStatus;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<ProductDoc>(
  {
    name: { type: String, required: true, trim: true },
    carrierId: { type: Schema.Types.ObjectId, ref: "Carrier" },
    carrierName: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ["Life", "Auto", "Health", "Business", "Workers Comp"],
      required: true,
    },
    description: { type: String, trim: true },
    monthlyPremium: { type: Number, min: 0 },
    annualPremium: { type: Number, min: 0 },
    commissionRate: { type: Number, min: 0, max: 100 },
    coverageDetails: { type: String, trim: true },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
  },
  { timestamps: true }
);

export const Product = mongoose.model<ProductDoc>("Product", ProductSchema);
