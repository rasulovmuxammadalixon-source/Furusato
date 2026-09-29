import { describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "../src/app";
import { isoDateFromNow } from "./helpers";

const app = createApp();

describe("POST /api/reservations", () => {
  it("rejects a reservation with a missing name", async () => {
    const res = await request(app).post("/api/reservations").send({
      phone: "+998901234567",
      date: isoDateFromNow(3),
      time: "19:00",
      guests: 2,
    });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toBe("VALIDATION_ERROR");
  });

  it("rejects an invalid time format", async () => {
    const res = await request(app).post("/api/reservations").send({
      name: "John",
      phone: "+998901234567",
      date: isoDateFromNow(3),
      time: "7pm",
      guests: 2,
    });
    expect(res.status).toBe(400);
  });

  it("rejects a reservation in the past", async () => {
    const res = await request(app).post("/api/reservations").send({
      name: "John Smith",
      phone: "+998901234567",
      date: isoDateFromNow(-2),
      time: "19:00",
      guests: 2,
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("PAST_RESERVATION");
  });

  it("rejects a reservation too far ahead", async () => {
    const res = await request(app).post("/api/reservations").send({
      name: "John Smith",
      phone: "+998901234567",
      date: isoDateFromNow(400),
      time: "19:00",
      guests: 2,
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("TOO_FAR_AHEAD");
  });

  // Needs a real MongoDB (MONGODB_URI) — use a disposable test database.
  it("creates a reservation with valid data", async () => {
    const res = await request(app).post("/api/reservations").send({
      name: "John Smith",
      phone: "+998901234567",
      date: isoDateFromNow(3),
      time: "19:00",
      guests: 4,
      comment: "Window table",
    });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe("PENDING");
  });
});
