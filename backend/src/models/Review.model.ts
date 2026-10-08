import { Schema, model, Document } from "mongoose";
import { ReviewStatus } from "../types";
import { applyToJSON } from "./toJSON";

export interface IReview extends Document {
  name: string;
  rating: number;
  comment: string;
  reply: string;
  status: ReviewStatus;
  createdAt: Date;
  updatedAt: Date;
}

const reviewSchema = new Schema<IReview>(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true, maxlength: 600 },
    reply: { type: String, trim: true, maxlength: 500, default: "" },
    // New reviews are held for moderation: only APPROVED ones are public.
    status: {
      type: String,
      enum: Object.values(ReviewStatus),
      default: ReviewStatus.PENDING,
    },
  },
  { timestamps: true }
);

reviewSchema.index({ status: 1, createdAt: -1 });

applyToJSON(reviewSchema);

export const Review = model<IReview>("Review", reviewSchema);
