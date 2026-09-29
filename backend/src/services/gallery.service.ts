import { GalleryItem } from "../models/GalleryItem.model";
import { ApiError } from "../middleware/error.middleware";
import {
  CreateGalleryItemInput,
  UpdateGalleryItemInput,
} from "../schemas/gallery.schema";

export async function getPublishedGalleryItems() {
  return GalleryItem.find({ isPublished: true }).sort({ sortOrder: 1 });
}

export async function createGalleryItem(input: CreateGalleryItemInput) {
  return GalleryItem.create(input);
}

export async function updateGalleryItem(id: string, input: UpdateGalleryItemInput) {
  const updated = await GalleryItem.findByIdAndUpdate(id, input, { new: true });
  if (!updated) {
    throw new ApiError(404, "Gallery item not found", "NOT_FOUND");
  }
  return updated;
}

export async function deleteGalleryItem(id: string) {
  const deleted = await GalleryItem.findByIdAndDelete(id);
  if (!deleted) {
    throw new ApiError(404, "Gallery item not found", "NOT_FOUND");
  }
  return deleted;
}

export async function getAllGalleryItemsAdmin() {
  return GalleryItem.find().sort({ sortOrder: 1 });
}
