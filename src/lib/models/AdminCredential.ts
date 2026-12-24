import mongoose, { Schema, Model } from "mongoose";

export interface IAdminCredential {
  key: string;
  username: string;
  passwordHash: string;
  updatedAt: Date;
}

const AdminCredentialSchema = new Schema<IAdminCredential>(
  {
    key: { type: String, required: true, unique: true, default: "primary" },
    username: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);

if (process.env.NODE_ENV !== "production" && mongoose.models.AdminCredential) {
  delete mongoose.models.AdminCredential;
}

export const AdminCredential: Model<IAdminCredential> =
  mongoose.models.AdminCredential ||
  mongoose.model<IAdminCredential>("AdminCredential", AdminCredentialSchema);