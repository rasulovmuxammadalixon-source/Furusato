import { Request, Response, NextFunction } from "express";
import { Role } from "../types";
import { verifyAccessToken } from "../utils/jwt";
import { ApiError } from "./error.middleware";

export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    next(new ApiError(401, "Authentication token missing", "UNAUTHORIZED"));
    return;
  }

  const token = header.slice("Bearer ".length);

  try {
    req.user = verifyAccessToken(token);
    next();
  } catch {
    next(new ApiError(401, "Invalid or expired token", "UNAUTHORIZED"));
  }
}

export function requireRole(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new ApiError(401, "Authentication required", "UNAUTHORIZED"));
      return;
    }
    if (!roles.includes(req.user.role)) {
      next(new ApiError(403, "Insufficient permissions", "FORBIDDEN"));
      return;
    }
    next();
  };
}
