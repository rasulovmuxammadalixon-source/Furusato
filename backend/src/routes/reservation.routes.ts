import { Router } from "express";
import { createReservationHandler } from "../controllers/reservation.controller";
import { validate } from "../middleware/validation.middleware";
import { createReservationSchema } from "../schemas/reservation.schema";
import { reservationRateLimiter } from "../middleware/rate-limit.middleware";

const router = Router();

router.post(
  "/",
  reservationRateLimiter,
  validate({ body: createReservationSchema }),
  createReservationHandler
);

export default router;
