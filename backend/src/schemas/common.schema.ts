import { z } from "zod";

// MongoDB ObjectId: 24 hex characters
export const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid id");

export const idParamSchema = z.object({
  id: objectIdSchema,
});
