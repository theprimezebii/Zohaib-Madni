import mongoose, { Schema, Model } from "mongoose";

export interface IProject {
  title: string;
  slug: string;
  category: string;
  summary: string;
  description: string;
  techStack: string[];
  liveUrl: string;
  repoUrl: string;
  coverImage: string;
  featured: boolean;
  status: "Live" | "Active" | "Archived";
  order: number;
}

const ProjectSchema = new Schema<IProject>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: { type: String, default: "Security" },
    summary: { type: String, required: true },
    description: { type: String, default: "" },
    techStack: { type: [String], default: [] },
    liveUrl: { type: String, default: "" },
    repoUrl: { type: String, default: "" },
    coverImage: { type: String, default: "" },
    featured: { type: Boolean, default: false },
    status: { type: String, enum: ["Live", "Active", "Archived"], default: "Live" },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

if (process.env.NODE_ENV !== "production" && mongoose.models.Project) {
  delete mongoose.models.Project;
}

export const Project: Model<IProject> =
  mongoose.models.Project || mongoose.model<IProject>("Project", ProjectSchema);