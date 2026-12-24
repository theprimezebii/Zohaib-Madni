import mongoose, { Schema, Model } from "mongoose";

export interface IMessage {
  name: string;
  email: string;
  subject: string;
  body: string;
  read: boolean;
}

const MessageSchema = new Schema<IMessage>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    subject: { type: String, default: "Portfolio Inquiry" },
    body: { type: String, required: true },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

if (process.env.NODE_ENV !== "production" && mongoose.models.Message) {
  delete mongoose.models.Message;
}

export const Message: Model<IMessage> =
  mongoose.models.Message || mongoose.model<IMessage>("Message", MessageSchema);