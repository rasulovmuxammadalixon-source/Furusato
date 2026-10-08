import { z } from "zod";
import { ReviewStatus } from "../types";

export const createReviewSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(60, "Name is too long"),
  rating: z.number().int("Rating must be a whole number").min(1).max(5),
  comment: z
    .string()
    .trim()
    .min(10, "Review must be at least 10 characters")
    .max(600, "Review is too long (max 600 characters)"),
  // Honeypot: real users never see this field. Any value = bot.
  website: z.string().max(200).optional(),
});

export const updateReviewSchema = z.object({
  status: z.nativeEnum(ReviewStatus).optional(),
  reply: z.string().trim().max(500, "Reply is too long (max 500 characters)").optional(),
});

export const listReviewsQuerySchema = z.object({
  status: z.nativeEnum(ReviewStatus).optional(),
  rating: z.coerce.number().int().min(1).max(5).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const listPublicReviewsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(24).default(6),
});

export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type UpdateReviewInput = z.infer<typeof updateReviewSchema>;
export type ListReviewsQuery = z.infer<typeof listReviewsQuerySchema>;
export type ListPublicReviewsQuery = z.infer<typeof listPublicReviewsQuerySchema>;
