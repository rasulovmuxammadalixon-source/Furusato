import { Router } from "express";
import { getRestaurantInfoHandler } from "../controllers/restaurant.controller";

const router = Router();

router.get("/", getRestaurantInfoHandler);

export default router;
