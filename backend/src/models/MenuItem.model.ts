import { Schema, model, Document, Types } from "mongoose";
import { applyToJSON } from "./toJSON";

export interface IMenuItem extends Document {
  nameRu: string;
  nameEn: string;
  nameJa: string;
  descriptionRu?: string;
  descriptionEn?: string;
  descriptionJa?: string;
  price: number;
  image?: string;
  rating: number;
  isSignature: boolean;
  categoryId: Types.ObjectId;
  isAvailable: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const menuItemSchema = new Schema<IMenuItem>(
  {
    nameRu: { type: String, required: true },
    nameEn: { type: String, required: true },
    nameJa: { type: String, required: true },
    descriptionRu: { type: String },
    descriptionEn: { type: String },
    descriptionJa: { type: String },
    price: { type: Number, required: true, min: 0 },
    image: { type: String },
    // 0 = not rated (the public site hides the star when rating is 0).
    rating: { type: Number, min: 0, max: 5, default: 0 },
    // Featured on the homepage "signature" section.
    isSignature: { type: Boolean, default: false },
    categoryId: { type: Schema.Types.ObjectId, ref: "MenuCategory", required: true },
    isAvailable: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

menuItemSchema.index({ categoryId: 1 });
menuItemSchema.index({ isAvailable: 1 });

applyToJSON(menuItemSchema);

export const MenuItem = model<IMenuItem>("MenuItem", menuItemSchema);
