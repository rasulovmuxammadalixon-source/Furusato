import { FilterQuery } from "mongoose";
import { Review, IReview } from "../models/Review.model";
import { ReviewStatus } from "../types";
import { ApiError } from "../middleware/error.middleware";
import {
  CreateReviewInput,
  UpdateReviewInput,
  ListReviewsQuery,
  ListPublicReviewsQuery,
} from "../schemas/review.schema";
import { notifyNewReview } from "./telegram.service";

// Same reasoning as reservations: on serverless the function freezes after the
// response, so await the notification but never let it block or fail the request.
function withTimeout(promise: Promise<void>, ms: number): Promise<void> {
  return Promise.race([
    promise.catch(() => undefined),
    new Promise<void>((resolve) => setTimeout(resolve, ms)),
  ]);
}

const paginate = (page: number, limit: number, total: number) => ({
  page,
  limit,
  total,
  totalPages: Math.ceil(total / limit) || 1,
});

/** Score shown on the website - approved reviews only. */
export async function getApprovedSummary() {
  const rows = await Review.aggregate<{ _id: number; n: number }>([
    { $match: { status: ReviewStatus.APPROVED } },
    { $group: { _id: "$rating", n: { $sum: 1 } } },
  ]);

  const distribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let count = 0;
  let sum = 0;
  for (const { _id, n } of rows) {
    distribution[_id] = n;
    count += n;
    sum += _id * n;
  }
  return {
    average: count ? Math.round((sum / count) * 10) / 10 : 0,
    count,
    distribution,
  };
}

export async function createReview(input: CreateReviewInput): Promise<IReview | null> {
  // Honeypot filled in -> it's a bot. Pretend it worked, store nothing.
  if (input.website) return null;

  const review = await Review.create({
    name: input.name,
    rating: input.rating,
    comment: input.comment,
    status: ReviewStatus.PENDING,
  });

  await withTimeout(notifyNewReview(review), 4000);
  return review;
}

export async function listPublicReviews(query: ListPublicReviewsQuery) {
  const filter: FilterQuery<IReview> = { status: ReviewStatus.APPROVED };
  const [total, data, summary] = await Promise.all([
    Review.countDocuments(filter),
    Review.find(filter)
      .sort({ createdAt: -1 })
      .skip((query.page - 1) * query.limit)
      .limit(query.limit),
    getApprovedSummary(),
  ]);

  // The public site never needs the moderation status.
  const items = data.map((r) => {
    const json = r.toJSON() as unknown as Record<string, unknown>;
    delete json.status;
    delete json.updatedAt;
    return json;
  });

  return { data: items, pagination: paginate(query.page, query.limit, total), summary };
}

export async function listReviewsAdmin(query: ListReviewsQuery) {
  const filter: FilterQuery<IReview> = {};
  if (query.status) filter.status = query.status;
  if (query.rating) filter.rating = query.rating;

  const [total, data, byStatus, approved] = await Promise.all([
    Review.countDocuments(filter),
    Review.find(filter)
      .sort({ createdAt: -1 })
      .skip((query.page - 1) * query.limit)
      .limit(query.limit),
    Review.aggregate<{ _id: string; n: number }>([{ $group: { _id: "$status", n: { $sum: 1 } } }]),
    getApprovedSummary(),
  ]);

  const counts: Record<string, number> = { PENDING: 0, APPROVED: 0, HIDDEN: 0 };
  for (const { _id, n } of byStatus) counts[_id] = n;

  return {
    data,
    pagination: paginate(query.page, query.limit, total),
    summary: { counts, average: approved.average },
  };
}

export async function updateReview(id: string, patch: UpdateReviewInput) {
  if (patch.status === undefined && patch.reply === undefined) {
    throw new ApiError(400, "Provide status and/or reply", "VALIDATION_ERROR");
  }
  const update: Partial<Pick<IReview, "status" | "reply">> = {};
  if (patch.status !== undefined) update.status = patch.status;
  if (patch.reply !== undefined) update.reply = patch.reply;

  const updated = await Review.findByIdAndUpdate(id, update, { new: true });
  if (!updated) throw new ApiError(404, "Review not found", "NOT_FOUND");
  return updated;
}

export async function deleteReview(id: string) {
  const deleted = await Review.findByIdAndDelete(id);
  if (!deleted) throw new ApiError(404, "Review not found", "NOT_FOUND");
  return deleted;
}
