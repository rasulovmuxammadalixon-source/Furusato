import { z } from "zod";
import { ReservationStatus } from "../types";

export const createReservationSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  phone: z
    .string()
    .min(7, "Phone number is too short")
    .max(20, "Phone number is too long")
    .regex(/^[+\d][\d\s()-]{6,19}$/, "Invalid phone number format"),
  date: z.coerce.date({ errorMap: () => ({ message: "Invalid date" }) }),
  time: z
    .string()
    .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Time must be in HH:mm format"),
  guests: z
    .number()
    .int("Guests must be an integer")
    .min(1, "At least 1 guest is required")
    .max(50, "Please contact us directly for parties over 50"),
  comment: z.string().max(500, "Comment is too long").optional(),
});

export const updateReservationStatusSchema = z.object({
  status: z.nativeEnum(ReservationStatus),
});

export const listReservationsQuerySchema = z.object({
  status: z.nativeEnum(ReservationStatus).optional(),
  date: z.coerce.date().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type CreateReservationInput = z.infer<typeof createReservationSchema>;
export type UpdateReservationStatusInput = z.infer<typeof updateReservationStatusSchema>;
export type ListReservationsQuery = z.infer<typeof listReservationsQuerySchema>;
