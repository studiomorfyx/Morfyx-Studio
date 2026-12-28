import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { sendSuccess } from "../utils/response";
import {
  addReview,
  deleteReview,
  listAllReviews,
  listMyReviews,
  listProductReviews,
  setReviewHidden,
  updateReview
} from "../services/reviewService";

export const listForProduct = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, await listProductReviews(req.params.productId, req.query));
});

export const listMine = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, { items: await listMyReviews(req.user?.id as string) });
});

export const listAll = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, await listAllReviews(req.query));
});

export const setHidden = asyncHandler(async (req: Request, res: Response) => {
  const review = await setReviewHidden(req.params.id, req.body.hidden);
  sendSuccess(res, { review }, review.hidden ? "Review hidden" : "Review visible");
});

export const add = asyncHandler(async (req: Request, res: Response) => {
  const review = await addReview(
    req.user?.id as string,
    req.body.productId,
    req.body.rating,
    req.body.comment
  );

  sendSuccess(res, { review }, "Review added");
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const review = await updateReview(
    req.params.id,
    req.user?.id as string,
    req.body.rating,
    req.body.comment
  );

  sendSuccess(res, { review }, "Review updated");
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  await deleteReview(req.params.id, req.user?.id as string);
  sendSuccess(res, {}, "Review deleted");
});
