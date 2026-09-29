import { z } from "zod";

export const updateRestaurantInfoSchema = z
  .object({
    nameRu: z.string().min(1),
    nameEn: z.string().min(1),
    nameJa: z.string().min(1),
    descriptionRu: z.string().max(2000),
    descriptionEn: z.string().max(2000),
    descriptionJa: z.string().max(2000),
    address: z.string().min(1),
    phone: z.string().min(7).max(20),
    email: z.string().email(),
    openingHours: z.record(z.string().min(1).max(30), z.string().min(1).max(30)),
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
    instagram: z.string().url(),
    telegram: z.string().url(),
  })
  .partial();

export type UpdateRestaurantInfoInput = z.infer<typeof updateRestaurantInfoSchema>;
