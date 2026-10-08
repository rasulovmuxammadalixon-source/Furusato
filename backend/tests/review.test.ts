import { describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "../src/app";

const app = createApp();
const someId = "64b7f0c2a1b2c3d4e5f60718";
const valid = { name: "Anna", rating: 5, comment: "Wonderful evening, the omakase was superb." };

describe("POST /api/reviews validation", () => {
  it("rejects a rating outside 1-5", async () => {
    const res = await request(app).post("/api/reviews").send({ ...valid, rating: 6 });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("VALIDATION_ERROR");
  });

  it("rejects a non-integer rating", async () => {
    const res = await request(app).post("/api/reviews").send({ ...valid, rating: 4.5 });
    expect(res.status).toBe(400);
  });

  it("rejects a too-short comment", async () => {
    const res = await request(app).post("/api/reviews").send({ ...valid, comment: "nice" });
    expect(res.status).toBe(400);
  });

  it("rejects a missing name", async () => {
    const res = await request(app).post("/api/reviews").send({ ...valid, name: "  " });
    expect(res.status).toBe(400);
  });

  it("silently accepts a honeypot hit without storing anything", async () => {
    // No DB needed: the service returns before touching Mongo.
    const res = await request(app)
      .post("/api/reviews")
      .send({ ...valid, website: "http://spam.example" });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBeNull();
  });
});

describe("Admin review routes require authentication", () => {
  it("GET /api/admin/reviews without a token returns 401", async () => {
    const res = await request(app).get("/api/admin/reviews");
    expect(res.status).toBe(401);
  });

  it("PATCH /api/admin/reviews/:id without a token returns 401", async () => {
    const res = await request(app).patch(`/api/admin/reviews/${someId}`).send({ status: "APPROVED" });
    expect(res.status).toBe(401);
  });

  it("DELETE /api/admin/reviews/:id without a token returns 401", async () => {
    const res = await request(app).delete(`/api/admin/reviews/${someId}`);
    expect(res.status).toBe(401);
  });
});
