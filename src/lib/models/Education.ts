import mongoose, { Schema, type Document } from "mongoose";

export interface IEducation extends Document {
  degree: string;
  institution: string;
  period: string;
  grade: string;
  summary: string;
  highlights: string[];
  imageUrl: string;
  order: number;
}

const EducationSchema = new Schema<IEducation>(
  {
    degree: { type: String, required: true, trim: true },
    institution: { type: String, required: true, trim: true },
    period: { type: String, default: "", trim: true },
    grade: { type: String, default: "", trim: true },
    summary: { type: String, default: "", trim: true },
    highlights: { type: [String], default: [] },
    imageUrl: { type: String, default: "", trim: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

if (process.env.NODE_ENV !== "production" && mongoose.models.Education) {
  delete mongoose.models.Education;
}

export const Education =
  mongoose.models.Education || mongoose.model<IEducation>("Education", EducationSchema);