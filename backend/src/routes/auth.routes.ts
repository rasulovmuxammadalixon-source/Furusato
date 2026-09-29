import { Router } from "express";
import { loginHandler } from "../controllers/auth.controller";
import { validate } from "../middleware/validation.middleware";
import { loginSchema } from "../schemas/auth.schema";
import { loginRateLimiter } from "../middleware/rate-limit.middleware";

const router = Router();

router.post("/login", loginRateLimiter, validate({ body: loginSchema }), loginHandler);

export default router;
