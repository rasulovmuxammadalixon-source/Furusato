import { Request, Response, NextFunction } from "express";
import * as reviewService from "../services/review.service";
import { sendSuccess } from "../utils/response";
import {
  ListReviewsQuery,
  ListPublicReviewsQuery,
} from "../schemas/review.schema";

export async function createReviewHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const review = await reviewService.createReview(req.body);
    // `review` is null for honeypot hits: answer exactly like a real success.
    sendSuccess(res, { id: review?.id ?? null }, 201);
  } catch (err) {
    next(err);
  }
}

export async function listPublicReviewsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { data, pagination, summary } = await reviewService.listPublicReviews(
      req.query as unknown as ListPublicReviewsQuery
    );
    res.json({ success: true, data, pagination, summary });
  } catch (err) {
    next(err);
  }
}

export async function listReviewsAdminHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { data, pagination, summary } = await reviewService.listReviewsAdmin(
      req.query as unknown as ListReviewsQuery
    );
    res.json({ success: true, data, pagination, summary });
  } catch (err) {
    next(err);
  }
}

export async function updateReviewHandler(req: Request, res: Response, next: NextFunction) {
  try {
    sendSuccess(res, await reviewService.updateReview(req.params.id, req.body));
  } catch (err) {
    next(err);
  }
}

export async function deleteReviewHandler(req: Request, res: Response, next: NextFunction) {
  try {
    await reviewService.deleteReview(req.params.id);
    sendSuccess(res, { id: req.params.id });
  } catch (err) {
    next(err);
  }
}
