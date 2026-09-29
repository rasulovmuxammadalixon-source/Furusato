import { Schema, model, Document } from "mongoose";
import { applyToJSON } from "./toJSON";

export interface IMenuCategory extends Document {
  slug: string;
  nameRu: string;
  nameEn: string;
  nameJa: string;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const menuCategorySchema = new Schema<IMenuCategory>(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    nameRu: { type: String, required: true },
    nameEn: { type: String, required: true },
    nameJa: { type: String, required: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

applyToJSON(menuCategorySchema);

export const MenuCategory = model<IMenuCategory>("MenuCategory", menuCategorySchema);
