import mongoose, { Schema, type InferSchemaType } from "mongoose";

const CategorySchema = new Schema(
  {
    scope: {
      type: String,
      enum: ["gallery", "projects", "blogs"],
      default: "gallery",
      index: true,
    },
    kind: {
      type: String,
      enum: ["category", "event", "subevent"],
      default: "category",
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true }
);

CategorySchema.index({ scope: 1, kind: 1, name: 1 }, { unique: true });

export type CategoryDoc = InferSchemaType<typeof CategorySchema> & {
  _id: mongoose.Types.ObjectId;
};

if (mongoose.models.Category) {
  delete mongoose.models.Category;
}
export const Category = mongoose.model("Category", CategorySchema);
