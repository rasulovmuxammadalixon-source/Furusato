import { z } from "zod";
import { objectIdSchema } from "./common.schema";

export const slugParamSchema = z.object({
  slug: z.string().min(1),
});

export const adminMenuListQuerySchema = z.object({
  categoryId: objectIdSchema.optional(),
});

export const createMenuItemSchema = z.object({
  nameRu: z.string().min(1),
  nameEn: z.string().min(1),
  nameJa: z.string().min(1),
  descriptionRu: z.string().max(1000).optional(),
  descriptionEn: z.string().max(1000).optional(),
  descriptionJa: z.string().max(1000).optional(),
  price: z.number().positive("Price must be greater than 0"),
  // "" clears the image (the admin panel sends it when a photo is removed).
  image: z.union([z.string().url(), z.literal("")]).optional(),
  rating: z.number().min(0).max(5).optional(),
  isSignature: z.boolean().optional().default(false),
  categoryId: objectIdSchema,
  isAvailable: z.boolean().optional().default(true),
  sortOrder: z.number().int().optional().default(0),
});

export const updateMenuItemSchema = createMenuItemSchema.partial();

export const createMenuCategorySchema = z.object({
  slug: z
    .string()
    .min(1)
    .regex(/^[a-z0-9_-]+$/, "Slug must be lowercase letters, numbers, - or _"),
  nameRu: z.string().min(1),
  nameEn: z.string().min(1),
  nameJa: z.string().min(1),
  sortOrder: z.number().int().optional().default(0),
});

export const updateMenuCategorySchema = createMenuCategorySchema.partial();

export type CreateMenuItemInput = z.infer<typeof createMenuItemSchema>;
export type UpdateMenuItemInput = z.infer<typeof updateMenuItemSchema>;
export type CreateMenuCategoryInput = z.infer<typeof createMenuCategorySchema>;
export type UpdateMenuCategoryInput = z.infer<typeof updateMenuCategorySchema>;
