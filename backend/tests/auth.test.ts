import { describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "../src/app";

const app = createApp();

describe("Auth & admin protection", () => {
  it("POST /api/auth/login rejects bad credentials", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "nobody@furusato.uz", password: "wrongpass" });
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it("GET /api/admin/reservations rejects requests without a token", async () => {
    const res = await request(app).get("/api/admin/reservations");
    expect(res.status).toBe(401);
    expect(res.body.error).toBe("UNAUTHORIZED");
  });

  it("GET /api/admin/reservations rejects an invalid token", async () => {
    const res = await request(app)
      .get("/api/admin/reservations")
      .set("Authorization", "Bearer not-a-real-token");
    expect(res.status).toBe(401);
  });

  it("POST /api/admin/upload rejects requests without a token", async () => {
    const res = await request(app).post("/api/admin/upload");
    expect(res.status).toBe(401);
  });

  it("PATCH /api/admin/restaurant rejects requests without a token", async () => {
    const res = await request(app).patch("/api/admin/restaurant").send({ phone: "+998901234567" });
    expect(res.status).toBe(401);
  });
});
