import mongoose, { Schema, Model } from "mongoose";

export interface IExperience {
  role: string;
  organization: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  summary: string;
  highlights: string[];
  imageUrl?: string;
  order: number;
}

const ExperienceSchema = new Schema<IExperience>(
  {
    role: { type: String, required: true },
    organization: { type: String, required: true },
    location: { type: String, default: "Rawalpindi, Pakistan" },
    startDate: { type: String, required: true },
    endDate: { type: String, default: "" },
    current: { type: Boolean, default: false },
    summary: { type: String, default: "" },
    highlights: { type: [String], default: [] },
    imageUrl: { type: String, default: "" },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

if (process.env.NODE_ENV !== "production" && mongoose.models.Experience) {
  delete mongoose.models.Experience;
}

export const Experience: Model<IExperience> =
  mongoose.models.Experience || mongoose.model<IExperience>("Experience", ExperienceSchema);