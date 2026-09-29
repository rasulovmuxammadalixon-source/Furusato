import { Response } from "express";

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export function sendSuccess<T>(res: Response, data: T, status = 200): Response {
  return res.status(status).json({ success: true, data });
}

export function sendSuccessPaginated<T>(
  res: Response,
  data: T,
  pagination: PaginationMeta,
  status = 200
): Response {
  return res.status(status).json({ success: true, data, pagination });
}

export function sendError(
  res: Response,
  status: number,
  message: string,
  error = "ERROR"
): Response {
  return res.status(status).json({ success: false, message, error });
}
