import { FilterQuery } from "mongoose";
import { Reservation, IReservation } from "../models/Reservation.model";
import { ReservationStatus } from "../types";
import { ApiError } from "../middleware/error.middleware";
import { env } from "../config/env";
import {
  CreateReservationInput,
  ListReservationsQuery,
} from "../schemas/reservation.schema";
import {
  notifyNewReservation,
  notifyReservationStatusChange,
} from "./telegram.service";

const MAX_DAYS_AHEAD = 180;

function withTimeout(promise: Promise<void>, ms: number): Promise<void> {
  return Promise.race([
    promise.catch(() => undefined),
    new Promise<void>((resolve) => setTimeout(resolve, ms)),
  ]);
}

export async function createReservation(input: CreateReservationInput) {
  // Store the calendar day as UTC midnight so the admin "date" filter matches.
  const day = new Date(input.date);
  day.setUTCHours(0, 0, 0, 0);

  // Reject reservations in the past (in the restaurant's local time) or too far ahead.
  const [hours, minutes] = input.time.split(":").map(Number);
  const localOffsetMs = env.utcOffsetHours * 3_600_000;
  const startsAt = day.getTime() + (hours * 60 + minutes) * 60_000 - localOffsetMs;
  const now = Date.now();

  if (startsAt < now) {
    throw new ApiError(400, "Reservation time is in the past", "PAST_RESERVATION");
  }
  if (startsAt > now + MAX_DAYS_AHEAD * 86_400_000) {
    throw new ApiError(
      400,
      `Reservations can be made up to ${MAX_DAYS_AHEAD} days ahead`,
      "TOO_FAR_AHEAD"
    );
  }

  const reservation = await Reservation.create({
    ...input,
    date: day,
    status: ReservationStatus.PENDING,
  });

  // On serverless (Vercel) the function is frozen right after the response is
  // sent, so a fire-and-forget request never finishes. Await it, but cap the
  // wait so a Telegram outage can never block or fail the reservation.
  await withTimeout(notifyNewReservation(reservation), 4000);

  return reservation;
}

export async function listReservations(query: ListReservationsQuery) {
  const filter: FilterQuery<IReservation> = {};

  if (query.status) filter.status = query.status;
  if (query.date) {
    const start = new Date(query.date);
    start.setUTCHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setUTCDate(end.getUTCDate() + 1);
    filter.date = { $gte: start, $lt: end };
  }

  const [total, data] = await Promise.all([
    Reservation.countDocuments(filter),
    Reservation.find(filter)
      .sort({ createdAt: -1 })
      .skip((query.page - 1) * query.limit)
      .limit(query.limit),
  ]);

  return {
    data,
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit) || 1,
    },
  };
}

export async function updateReservationStatus(id: string, status: ReservationStatus) {
  const updated = await Reservation.findByIdAndUpdate(id, { status }, { new: true });
  if (!updated) {
    throw new ApiError(404, "Reservation not found", "NOT_FOUND");
  }

  await withTimeout(notifyReservationStatusChange(updated), 4000);

  return updated;
}

export async function deleteReservation(id: string) {
  const deleted = await Reservation.findByIdAndDelete(id);
  if (!deleted) {
    throw new ApiError(404, "Reservation not found", "NOT_FOUND");
  }
  return deleted;
}
