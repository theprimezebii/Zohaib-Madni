import mongoose, { Schema, Model } from "mongoose";

export interface IBlog {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  category: string;
  folderPath: string;
  folderOrders?: Record<string, number>;
  tags: string[];
  readTime: string;
  published: boolean;
  publishedAt: Date | null;
  seoTitle: string;
  seoDescription: string;
}

const BlogSchema = new Schema<IBlog>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    excerpt: { type: String, required: true },
    content: { type: String, required: true },
    coverImage: { type: String, default: "" },
    category: { type: String, default: "CYBERSECURITY", trim: true, uppercase: true },
    folderPath: { type: String, default: "", trim: true },
    folderOrders: { type: Map, of: Number, default: {} },
    tags: { type: [String], default: [] },
    readTime: { type: String, default: "5 min read" },
    published: { type: Boolean, default: false },
    publishedAt: { type: Date, default: null },
    seoTitle: { type: String, default: "" },
    seoDescription: { type: String, default: "" },
  },
  { timestamps: true }
);

if (process.env.NODE_ENV !== "production" && mongoose.models.Blog) {
  delete mongoose.models.Blog;
}

export const Blog: Model<IBlog> =
  mongoose.models.Blog || mongoose.model<IBlog>("Blog", BlogSchema);