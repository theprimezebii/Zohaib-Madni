import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const CertificateSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 48 },
    role: { type: String, default: "Guest Operator", trim: true, maxlength: 48 },
    // Stored purely for uniqueness tracking — never rendered on the certificate
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    serial: { type: String, required: true, unique: true, trim: true },
    issuedOn: { type: String, required: true },
  },
  { timestamps: true }
);

export type CertificateDoc = InferSchemaType<typeof CertificateSchema>;

export const Certificate: Model<CertificateDoc> =
  mongoose.models.Certificate ||
  mongoose.model<CertificateDoc>("Certificate", CertificateSchema);