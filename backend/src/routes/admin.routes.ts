import { Router } from "express";
import { Role } from "../types";
import { authenticate, requireRole } from "../middleware/auth.middleware";
import { validate } from "../middleware/validation.middleware";
import { idParamSchema } from "../schemas/common.schema";

import {
  listReservationsHandler,
  updateReservationStatusHandler,
  deleteReservationHandler,
} from "../controllers/reservation.controller";
import {
  listReservationsQuerySchema,
  updateReservationStatusSchema,
} from "../schemas/reservation.schema";

import {
  listReviewsAdminHandler,
  updateReviewHandler,
  deleteReviewHandler,
} from "../controllers/review.controller";
import { listReviewsQuerySchema, updateReviewSchema } from "../schemas/review.schema";

import {
  listMenuItemsAdminHandler,
  listCategoriesAdminHandler,
  createMenuItemHandler,
  updateMenuItemHandler,
  deleteMenuItemHandler,
  createMenuCategoryHandler,
  updateMenuCategoryHandler,
  deleteMenuCategoryHandler,
} from "../controllers/menu.controller";
import {
  adminMenuListQuerySchema,
  createMenuItemSchema,
  updateMenuItemSchema,
  createMenuCategorySchema,
  updateMenuCategorySchema,
} from "../schemas/menu.schema";

import {
  listGalleryAdminHandler,
  createGalleryItemHandler,
  updateGalleryItemHandler,
  deleteGalleryItemHandler,
} from "../controllers/gallery.controller";
import {
  createGalleryItemSchema,
  updateGalleryItemSchema,
} from "../schemas/gallery.schema";

import {
  getRestaurantInfoAdminHandler,
  updateRestaurantInfoHandler,
} from "../controllers/restaurant.controller";
import { updateRestaurantInfoSchema } from "../schemas/restaurant.schema";

import { uploadImageHandler } from "../controllers/upload.controller";
import { imageUpload } from "../middleware/upload.middleware";

const router = Router();

// Every route below requires a valid JWT with the ADMIN role.
router.use(authenticate, requireRole(Role.ADMIN));

// Reservations
router.get(
  "/reservations",
  validate({ query: listReservationsQuerySchema }),
  listReservationsHandler
);
router.patch(
  "/reservations/:id",
  validate({ params: idParamSchema, body: updateReservationStatusSchema }),
  updateReservationStatusHandler
);

router.delete(
  "/reservations/:id",
  validate({ params: idParamSchema }),
  deleteReservationHandler
);

// Reviews
router.get("/reviews", validate({ query: listReviewsQuerySchema }), listReviewsAdminHandler);
router.patch(
  "/reviews/:id",
  validate({ params: idParamSchema, body: updateReviewSchema }),
  updateReviewHandler
);
router.delete("/reviews/:id", validate({ params: idParamSchema }), deleteReviewHandler);

// Menu items
router.get("/menu", validate({ query: adminMenuListQuerySchema }), listMenuItemsAdminHandler);
router.post("/menu", validate({ body: createMenuItemSchema }), createMenuItemHandler);
router.patch(
  "/menu/:id",
  validate({ params: idParamSchema, body: updateMenuItemSchema }),
  updateMenuItemHandler
);
router.delete("/menu/:id", validate({ params: idParamSchema }), deleteMenuItemHandler);

// Menu categories
router.get("/menu/categories", listCategoriesAdminHandler);
router.post(
  "/menu/categories",
  validate({ body: createMenuCategorySchema }),
  createMenuCategoryHandler
);
router.patch(
  "/menu/categories/:id",
  validate({ params: idParamSchema, body: updateMenuCategorySchema }),
  updateMenuCategoryHandler
);
router.delete(
  "/menu/categories/:id",
  validate({ params: idParamSchema }),
  deleteMenuCategoryHandler
);

// Gallery
router.get("/gallery", listGalleryAdminHandler);
router.post(
  "/gallery",
  validate({ body: createGalleryItemSchema }),
  createGalleryItemHandler
);
router.patch(
  "/gallery/:id",
  validate({ params: idParamSchema, body: updateGalleryItemSchema }),
  updateGalleryItemHandler
);
router.delete(
  "/gallery/:id",
  validate({ params: idParamSchema }),
  deleteGalleryItemHandler
);

// Restaurant info (singleton)
router.get("/restaurant", getRestaurantInfoAdminHandler);
router.patch(
  "/restaurant",
  validate({ body: updateRestaurantInfoSchema }),
  updateRestaurantInfoHandler
);

// Image upload -> Cloudinary. Send multipart/form-data with field "image";
// use the returned `url` in menu/gallery bodies.
router.post("/upload", imageUpload.single("image"), uploadImageHandler);

export default router;
