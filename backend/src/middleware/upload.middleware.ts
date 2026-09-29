import multer from "multer";
import { ApiError } from "./error.middleware";

const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);

export const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 }, // 5 MB
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME.has(file.mimetype)) {
      cb(new ApiError(400, "Only JPEG, PNG, WebP or AVIF images are allowed", "INVALID_FILE_TYPE"));
      return;
    }
    cb(null, true);
  },
});
