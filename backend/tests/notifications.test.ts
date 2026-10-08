// Verifies that a new reservation / review actually triggers a Telegram message.
// Mongo and the Telegram API are mocked, so this runs offline.
import { describe, it, expect, vi, beforeAll } from "vitest";
import request from "supertest";
import { isoDateFromNow } from "./helpers";

const sendMessage = vi.hoisted(() => vi.fn().mockResolvedValue({}));

vi.mock("node-telegram-bot-api", () => ({
  default: vi.fn().mockImplementation(() => ({ sendMessage })),
}));

vi.mock("../src/models/Reservation.model", () => ({
  Reservation: {
    create: vi.fn(async (doc: Record<string, unknown>) => ({ id: "res123", ...doc })),
  },
}));

vi.mock("../src/models/Review.model", () => ({
  Review: {
    create: vi.fn(async (doc: Record<string, unknown>) => ({ id: "rev123", ...doc })),
  },
}));

let app: import("express").Application;

beforeAll(async () => {
  process.env.TELEGRAM_BOT_TOKEN = "123456:TEST";
  process.env.TELEGRAM_ADMIN_CHAT_ID = "42";
  const { createApp } = await import("../src/app");
  app = createApp();
});

describe("Telegram notifications", () => {
  it("sends a message to the admin chat when a reservation is created", async () => {
    sendMessage.mockClear();
    const res = await request(app).post("/api/reservations").send({
      name: "John Smith",
      phone: "+998 90 123 4567",
      date: isoDateFromNow(3),
      time: "19:00",
      guests: 4,
      comment: "Window table",
    });
    expect(res.status).toBe(201);
    expect(sendMessage).toHaveBeenCalledTimes(1);
    const [chatId, text] = sendMessage.mock.calls[0];
    expect(chatId).toBe("42");
    expect(text).toContain("NEW RESERVATION");
    expect(text).toContain("John Smith");
    expect(text).toContain("+998 90 123 4567");
    expect(text).toContain("Guests: 4");
  });

  it("still creates the reservation when Telegram is down", async () => {
    sendMessage.mockRejectedValueOnce(new Error("telegram offline"));
    const res = await request(app).post("/api/reservations").send({
      name: "Jane Doe",
      phone: "+998 90 123 4567",
      date: isoDateFromNow(3),
      time: "20:00",
      guests: 2,
    });
    expect(res.status).toBe(201);
  });

  it("sends a message when a review is submitted", async () => {
    sendMessage.mockClear();
    const res = await request(app).post("/api/reviews").send({
      name: "Anna",
      rating: 5,
      comment: "Wonderful evening, the omakase was superb.",
    });
    expect(res.status).toBe(201);
    expect(sendMessage).toHaveBeenCalledTimes(1);
    expect(sendMessage.mock.calls[0][1]).toContain("NEW REVIEW");
    expect(sendMessage.mock.calls[0][1]).toContain("5/5");
  });
});
