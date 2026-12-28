import { User } from "../models/User";
import { ApiError } from "../utils/apiError";

type SessionToken = { id: string; role: "admin" | "customer"; iat?: number };

/** Rejects tokens issued before the last password change, so old logins stop working. */
export const assertActiveSession = async (decoded: SessionToken) => {
  const user = await User.findById(decoded.id).select("role +passwordChangedAt");
  if (!user) throw new ApiError(401, "Unauthorized");

  if (user.passwordChangedAt) {
    const changedAt = Math.floor(user.passwordChangedAt.getTime() / 1000);
    if ((decoded.iat ?? 0) < changedAt) throw new ApiError(401, "Session expired");
  }

  return { id: String(user._id), role: user.role };
};
