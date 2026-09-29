import { Schema, model, Document } from "mongoose";
import { GALLERY_SIZES, GallerySize } from "../types";
import { applyToJSON } from "./toJSON";

export interface IGalleryItem extends Document {
  titleRu: string;
  titleEn: string;
  titleJa: string;
  image: string;
  size: GallerySize;
  sortOrder: number;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const galleryItemSchema = new Schema<IGalleryItem>(
  {
    titleRu: { type: String, required: true },
    titleEn: { type: String, required: true },
    titleJa: { type: String, required: true },
    image: { type: String, required: true },
    // Aspect ratio used by the masonry layout on the public gallery.
    size: { type: String, enum: [...GALLERY_SIZES], default: "large" },
    sortOrder: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

galleryItemSchema.index({ isPublished: 1 });

applyToJSON(galleryItemSchema);

export const GalleryItem = model<IGalleryItem>("GalleryItem", galleryItemSchema);
