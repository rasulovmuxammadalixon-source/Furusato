import { Router } from "express";
import { getGalleryHandler } from "../controllers/gallery.controller";

const router = Router();

router.get("/", getGalleryHandler);

export default router;
