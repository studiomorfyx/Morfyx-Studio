import { Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/apiError";
import { verifyAccessToken } from "../utils/token";
import { assertActiveSession } from "../services/sessionService";
import { asyncHandler } from "../utils/asyncHandler";

export const requireAuth = asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  const tokenFromHeader = header?.startsWith("Bearer ") ? header.split(" ")[1] : undefined;
  const token = tokenFromHeader || req.cookies?.access_token;

  if (!token) {
    throw new ApiError(401, "Unauthorized");
  }

  let decoded: { id: string; role: "admin" | "customer"; iat?: number };
  try {
    decoded = verifyAccessToken(token) as typeof decoded;
  } catch {
    throw new ApiError(401, "Unauthorized");
  }

  req.user = await assertActiveSession(decoded);
  next();
});
