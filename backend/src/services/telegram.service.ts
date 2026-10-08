import TelegramBot from "node-telegram-bot-api";
import { env } from "../config/env";
import { logger } from "../config/logger";
import { IReservation } from "../models/Reservation.model";
import { IReview } from "../models/Review.model";

let bot: TelegramBot | null = null;

function getBot(): TelegramBot | null {
  if (!env.telegramBotToken) return null;
  if (!bot) {
    // polling: false — this service only sends messages, it doesn't listen.
    bot = new TelegramBot(env.telegramBotToken, { polling: false });
  }
  return bot;
}

export async function notifyNewReservation(reservation: IReservation): Promise<void> {
  const instance = getBot();
  if (!instance || !env.telegramAdminChatId) {
    // Telegram isn't configured — skip so reservations still succeed, but say so in the logs.
    logger.warn("Telegram not configured (TELEGRAM_BOT_TOKEN / TELEGRAM_ADMIN_CHAT_ID missing) - skipping notification");
    return;
  }

  const dateStr = reservation.date.toISOString().split("T")[0];

  const text = [
    "🔔 NEW RESERVATION",
    "",
    `Name: ${reservation.name}`,
    `Phone: ${reservation.phone}`,
    `Date: ${dateStr}`,
    `Time: ${reservation.time}`,
    `Guests: ${reservation.guests}`,
    `Comment: ${reservation.comment ?? "-"}`,
    "",
    `Reservation ID: ${reservation.id}`,
  ].join("\n");

  try {
    await instance.sendMessage(env.telegramAdminChatId, text);
  } catch (err) {
    // A failed Telegram notification should never fail the reservation itself.
    logger.error({ err }, "Failed to send Telegram notification");
  }
}

export async function notifyReservationStatusChange(
  reservation: IReservation
): Promise<void> {
  const instance = getBot();
  if (!instance || !env.telegramAdminChatId) return;

  const text = [
    "ℹ️ RESERVATION UPDATED",
    "",
    `Reservation ID: ${reservation.id}`,
    `New status: ${reservation.status}`,
  ].join("\n");

  try {
    await instance.sendMessage(env.telegramAdminChatId, text);
  } catch (err) {
    logger.error({ err }, "Failed to send Telegram status update");
  }
}

export async function notifyNewReview(review: IReview): Promise<void> {
  const instance = getBot();
  if (!instance || !env.telegramAdminChatId) {
    logger.warn("Telegram not configured - skipping review notification");
    return;
  }

  const text = [
    "⭐ NEW REVIEW (waiting for approval)",
    "",
    `Name: ${review.name}`,
    `Rating: ${"★".repeat(review.rating)}${"☆".repeat(5 - review.rating)} (${review.rating}/5)`,
    `Comment: ${review.comment}`,
    "",
    "Approve or hide it in the admin panel -> Reviews.",
  ].join("\n");

  try {
    await instance.sendMessage(env.telegramAdminChatId, text);
  } catch (err) {
    logger.error({ err }, "Failed to send Telegram review notification");
  }
}
