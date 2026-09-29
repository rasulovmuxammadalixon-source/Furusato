import { Request, Response, NextFunction } from "express";
import { ApiError } from "../middleware/error.middleware";
import { isCloudinaryConfigured, uploadImageBuffer } from "../services/cloudinary.service";
import { sendSuccess } from "../utils/response";

export async function uploadImageHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!isCloudinaryConfigured()) {
      throw new ApiError(503, "Image storage is not configured", "STORAGE_NOT_CONFIGURED");
    }
    if (!req.file) {
      throw new ApiError(400, 'Send an image as multipart field "image"', "VALIDATION_ERROR");
    }
    const result = await uploadImageBuffer(req.file.buffer);
    sendSuccess(res, result, 201);
  } catch (err) {
    next(err);
  }
}
