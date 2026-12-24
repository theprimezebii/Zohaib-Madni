import mongoose, { Schema, Model } from "mongoose";

export interface IAnalyticsEvent {
  scope: "PAGE_VIEW" | "BLOG_READ";
  targetKey: string;
  visitorHash: string;
  day: string;
  path: string;
  createdAt: Date;
}

const AnalyticsEventSchema = new Schema<IAnalyticsEvent>(
  {
    scope: { type: String, enum: ["PAGE_VIEW", "BLOG_READ"], required: true, index: true },
    targetKey: { type: String, required: true, trim: true, index: true },
    visitorHash: { type: String, required: true, trim: true },
    day: { type: String, required: true, trim: true, index: true },
    path: { type: String, default: "/", trim: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

AnalyticsEventSchema.index(
  { scope: 1, targetKey: 1, visitorHash: 1, day: 1 },
  { unique: true }
);

if (process.env.NODE_ENV !== "production" && mongoose.models.AnalyticsEvent) {
  delete mongoose.models.AnalyticsEvent;
}

export const AnalyticsEvent: Model<IAnalyticsEvent> =
  mongoose.models.AnalyticsEvent ||
  mongoose.model<IAnalyticsEvent>("AnalyticsEvent", AnalyticsEventSchema);