import { isValidObjectId } from "mongoose";
import { Review } from "../models/Review";
import { Product } from "../models/Product";
import { Order } from "../models/Order";
import { ApiError } from "../utils/apiError";
import { parsePagination } from "../utils/pagination";

const MAX_COMMENT_LENGTH = 1000;
const visible = { hidden: { $ne: true } };

const assertId = (id: unknown, label: string) => {
  if (typeof id !== "string" || !isValidObjectId(id)) throw new ApiError(400, `Invalid ${label}`);
};

const cleanInput = (rating: unknown, comment: unknown) => {
  const value = Number(rating);
  if (!Number.isInteger(value) || value < 1 || value > 5) {
    throw new ApiError(400, "Rating must be between 1 and 5");
  }

  const text = typeof comment === "string" ? comment.trim() : "";
  if (text.length > MAX_COMMENT_LENGTH) {
    throw new ApiError(400, `Feedback can be at most ${MAX_COMMENT_LENGTH} characters`);
  }

  return { rating: value, comment: text };
};

// Only the first name and an initial are ever shown publicly.
const publicName = (name?: string) => {
  const [first, ...rest] = (name || "").trim().split(/\s+/).filter(Boolean);
  if (!first) return "Customer";
  const last = rest[rest.length - 1];
  return last ? `${first} ${last[0].toUpperCase()}.` : first;
};

const recalcRating = async (productId: string) => {
  const reviews = await Review.find({ product: productId, ...visible });
  const rating = reviews.length
    ? Math.round((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length) * 10) / 10
    : 0;

  await Product.findByIdAndUpdate(productId, { rating, reviews: reviews.map((r) => r._id) });
};

const hasReceivedProduct = async (userId: string, productId: string) =>
  Boolean(
    await Order.exists({
      user: userId,
      "orderedProducts.product": productId,
      orderStatus: { $ne: "cancelled" },
      $or: [{ orderStatus: "delivered" }, { shipmentStatus: "delivered" }]
    })
  );

export const listProductReviews = async (productId: string, query: any) => {
  assertId(productId, "product");
  const { page, limit, skip } = parsePagination(query);
  const filter = { product: productId, ...visible };

  const [reviews, total] = await Promise.all([
    Review.find(filter).populate("user", "name").sort({ createdAt: -1 }).skip(skip).limit(limit),
    Review.countDocuments(filter)
  ]);

  const items = reviews.map((r) => ({
    id: String(r._id),
    name: publicName((r.user as any)?.name),
    rating: r.rating,
    comment: r.comment || "",
    createdAt: r.createdAt
  }));

  return { items, total, page, limit };
};

export const listMyReviews = async (userId: string) => {
  const reviews = await Review.find({ user: userId }).sort({ createdAt: -1 });
  return reviews.map((r) => ({
    id: String(r._id),
    productId: String(r.product),
    rating: r.rating,
    comment: r.comment || ""
  }));
};

export const addReview = async (userId: string, productId: string, rating: unknown, comment?: unknown) => {
  assertId(productId, "product");
  const input = cleanInput(rating, comment);

  if (!(await Product.exists({ _id: productId }))) throw new ApiError(404, "Product not found");
  if (!(await hasReceivedProduct(userId, productId))) {
    throw new ApiError(403, "You can review a product after it has been delivered to you");
  }
  if (await Review.exists({ user: userId, product: productId })) {
    throw new ApiError(409, "You have already reviewed this product");
  }

  const review = await Review.create({ user: userId, product: productId, ...input });
  await recalcRating(productId);
  return review;
};

export const updateReview = async (id: string, userId: string, rating: unknown, comment?: unknown) => {
  assertId(id, "review");
  const input = cleanInput(rating, comment);
  const review = await Review.findOne({ _id: id, user: userId });
  if (!review) throw new ApiError(404, "Review not found");

  review.rating = input.rating;
  review.comment = input.comment;
  await review.save();

  await recalcRating(String(review.product));
  return review;
};

export const deleteReview = async (id: string, userId: string) => {
  assertId(id, "review");
  const review = await Review.findOneAndDelete({ _id: id, user: userId });
  if (!review) throw new ApiError(404, "Review not found");

  await recalcRating(String(review.product));
};

export const listAllReviews = async (query: any) => {
  const { page, limit, skip } = parsePagination(query);

  const [reviews, total] = await Promise.all([
    Review.find()
      .populate("user", "name email")
      .populate("product", "name")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Review.countDocuments()
  ]);

  const items = reviews.map((r) => ({
    id: String(r._id),
    product: (r.product as any)?.name || "Deleted product",
    customer: (r.user as any)?.name || "Deleted customer",
    email: (r.user as any)?.email || "",
    rating: r.rating,
    comment: r.comment || "",
    hidden: Boolean(r.hidden),
    createdAt: r.createdAt
  }));

  return { items, total, page, limit };
};

export const setReviewHidden = async (id: string, hidden: unknown) => {
  assertId(id, "review");
  if (typeof hidden !== "boolean") throw new ApiError(400, "hidden must be true or false");

  const review = await Review.findByIdAndUpdate(id, { hidden }, { new: true });
  if (!review) throw new ApiError(404, "Review not found");

  await recalcRating(String(review.product));
  return review;
};
