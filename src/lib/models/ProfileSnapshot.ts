import mongoose, { Schema, Model } from "mongoose";

export interface IProfileSnapshot {
  name: string;
  data: Record<string, unknown>;
  createdAt?: Date;
}

const ProfileSnapshotSchema = new Schema<IProfileSnapshot>(
  {
    name: { type: String, required: true, trim: true },
    data: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

export const ProfileSnapshot: Model<IProfileSnapshot> =
  mongoose.models.ProfileSnapshot ||
  mongoose.model<IProfileSnapshot>("ProfileSnapshot", ProfileSnapshotSchema);
