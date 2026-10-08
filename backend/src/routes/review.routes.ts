import { Router } from "express";
import {
  createReviewHandler,
  listPublicReviewsHandler,
} from "../controllers/review.controller";
import { validate } from "../middleware/validation.middleware";
import { createReviewSchema, listPublicReviewsQuerySchema } from "../schemas/review.schema";
import { reviewRateLimiter } from "../middleware/rate-limit.middleware";

const router = Router();

router.get("/", validate({ query: listPublicReviewsQuerySchema }), listPublicReviewsHandler);
router.post("/", reviewRateLimiter, validate({ body: createReviewSchema }), createReviewHandler);

export default router;
