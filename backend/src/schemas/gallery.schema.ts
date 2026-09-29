import { z } from "zod";
import { GALLERY_SIZES } from "../types";

export const createGalleryItemSchema = z.object({
  titleRu: z.string().min(1),
  titleEn: z.string().min(1),
  titleJa: z.string().min(1),
  image: z.string().url("A valid image URL is required"),
  size: z.enum(GALLERY_SIZES).optional().default("large"),
  sortOrder: z.number().int().optional().default(0),
  isPublished: z.boolean().optional().default(true),
});

export const updateGalleryItemSchema = createGalleryItemSchema.partial();

export type CreateGalleryItemInput = z.infer<typeof createGalleryItemSchema>;
export type UpdateGalleryItemInput = z.infer<typeof updateGalleryItemSchema>;
