import { describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "../src/app";

const app = createApp();
const someId = "64b7f0c2a1b2c3d4e5f60718";

describe("Admin routes require authentication", () => {
  it("DELETE /api/admin/reservations/:id without a token returns 401", async () => {
    const res = await request(app).delete(`/api/admin/reservations/${someId}`);
    expect(res.status).toBe(401);
    expect(res.body.error).toBe("UNAUTHORIZED");
  });

  it("GET /api/admin/menu without a token returns 401", async () => {
    const res = await request(app).get("/api/admin/menu");
    expect(res.status).toBe(401);
  });
});

describe("CORS", () => {
  it("allows the configured frontend origin and rejects others", async () => {
    const allowed = await request(app).get("/api/health").set("Origin", "http://localhost:3000");
    expect(allowed.headers["access-control-allow-origin"]).toBe("http://localhost:3000");

    const denied = await request(app).get("/api/health").set("Origin", "https://evil.example");
    expect(denied.headers["access-control-allow-origin"]).toBeUndefined();
  });
});
