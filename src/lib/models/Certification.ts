import mongoose, { Schema, Model } from "mongoose";

export interface ICertification {
  title: string;
  issuer: string;
  issueDate: string;
  credentialUrl: string;
  imageUrl?: string;
  category: string;
  order: number;
}

const CertificationSchema = new Schema<ICertification>(
  {
    title: { type: String, required: true },
    issuer: { type: String, required: true },
    issueDate: { type: String, required: true },
    credentialUrl: { type: String, default: "" },
    imageUrl: { type: String, default: "" },
    category: { type: String, default: "Cybersecurity" },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

if (process.env.NODE_ENV !== "production" && mongoose.models.Certification) {
  delete mongoose.models.Certification;
}

export const Certification: Model<ICertification> =
  mongoose.models.Certification ||
  mongoose.model<ICertification>("Certification", CertificationSchema);