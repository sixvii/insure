import mongoose, { Schema, Document } from "mongoose";

export interface IMessage extends Document {
  senderId: mongoose.Types.ObjectId;
  recipientType: "user" | "client";
  recipientId?: mongoose.Types.ObjectId;
  recipientEmail?: string;
  subject: string;
  content: string;
  type: "email" | "sms" | "internal";
  status: "sent" | "read" | "archived";
  createdAt: Date;
  readAt?: Date;
}

const MessageSchema: Schema = new Schema(
  {
    senderId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    recipientType: {
      type: String,
      enum: ["user", "client"],
      required: true,
    },
    recipientId: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    recipientEmail: {
      type: String,
    },
    subject: {
      type: String,
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ["email", "sms", "internal"],
      default: "internal",
    },
    status: {
      type: String,
      enum: ["sent", "read", "archived"],
      default: "sent",
    },
    readAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<IMessage>("Message", MessageSchema);
