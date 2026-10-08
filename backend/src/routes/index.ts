import { Router, Request, Response } from "express";
import menuRoutes from "./menu.routes";
import restaurantRoutes from "./restaurant.routes";
import galleryRoutes from "./gallery.routes";
import reservationRoutes from "./reservation.routes";
import reviewRoutes from "./review.routes";
import authRoutes from "./auth.routes";
import adminRoutes from "./admin.routes";
import { sendSuccess } from "../utils/response";

const router = Router();

router.get("/health", (_req: Request, res: Response) => {
  sendSuccess(res, { message: "FURUSATO API is running" });
});

router.use("/menu", menuRoutes);
router.use("/restaurant", restaurantRoutes);
router.use("/gallery", galleryRoutes);
router.use("/reservations", reservationRoutes);
router.use("/reviews", reviewRoutes);
router.use("/auth", authRoutes);
router.use("/admin", adminRoutes);

export default router;
