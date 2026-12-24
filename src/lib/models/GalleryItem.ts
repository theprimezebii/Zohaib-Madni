import mongoose, { Schema, type InferSchemaType } from "mongoose";

const GalleryItemSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    caption: { type: String, default: "", trim: true },
    imageUrl: { type: String, required: true, trim: true },
    category: {
      type: String,
      default: "EVENTS",
      trim: true,
      uppercase: true,
      index: true,
    },
    eventName: { type: String, default: "", trim: true, index: true },
    subEvent: { type: String, default: "", trim: true },
    eventDate: { type: String, default: "", trim: true },
    location: { type: String, default: "", trim: true },
    tags: { type: [String], default: [] },
    featured: { type: Boolean, default: false, index: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export type GalleryItemDoc = InferSchemaType<typeof GalleryItemSchema> & {
  _id: mongoose.Types.ObjectId;
};

if (process.env.NODE_ENV !== "production" && mongoose.models.GalleryItem) {
  delete mongoose.models.GalleryItem;
}

export const GalleryItem =
  mongoose.models.GalleryItem ||
  mongoose.model("GalleryItem", GalleryItemSchema);