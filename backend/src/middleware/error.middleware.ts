import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import mongoose from "mongoose";
import multer from "multer";
import { sendError } from "../utils/response";
import { env } from "../config/env";

export class ApiError extends Error {
  status: number;
  errorCode: string;

  constructor(status: number, message: string, errorCode = "ERROR") {
    super(message);
    this.status = status;
    this.errorCode = errorCode;
  }
}

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`, "NOT_FOUND"));
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof ApiError) {
    sendError(res, err.status, err.message, err.errorCode);
    return;
  }

  if (err instanceof multer.MulterError) {
    const tooBig = err.code === "LIMIT_FILE_SIZE";
    sendError(
      res,
      tooBig ? 413 : 400,
      tooBig ? "Image is too large (max 5 MB)" : err.message,
      tooBig ? "FILE_TOO_LARGE" : "VALIDATION_ERROR"
    );
    return;
  }

  if (err instanceof ZodError) {
    const message = err.errors.map((e) => `${e.path.join(".")}: ${e.message}`).join("; ");
    sendError(res, 400, message, "VALIDATION_ERROR");
    return;
  }

  if (err instanceof mongoose.Error.CastError) {
    sendError(res, 400, "Invalid id format", "VALIDATION_ERROR");
    return;
  }

  if (err instanceof mongoose.Error.ValidationError) {
    sendError(res, 400, err.message, "VALIDATION_ERROR");
    return;
  }

  // MongoDB duplicate key error (e.g. unique email or slug)
  if (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code?: number }).code === 11000
  ) {
    sendError(res, 409, "A record with this value already exists", "CONFLICT");
    return;
  }

  if (req.log) {
    req.log.error({ err }, "Unhandled error");
  } else {
    console.error(err);
  }

  const message = env.isProduction
    ? "Something went wrong"
    : err instanceof Error
      ? err.message
      : "Something went wrong";

  sendError(res, 500, message, "INTERNAL_ERROR");
}
