import { Router } from "express";
import {
  getMenuHandler,
  getCategoriesHandler,
  getCategoryBySlugHandler,
} from "../controllers/menu.controller";
import { validate } from "../middleware/validation.middleware";
import { slugParamSchema } from "../schemas/menu.schema";

const router = Router();

router.get("/", getMenuHandler);
router.get("/categories", getCategoriesHandler);
router.get(
  "/categories/:slug",
  validate({ params: slugParamSchema }),
  getCategoryBySlugHandler
);

export default router;
