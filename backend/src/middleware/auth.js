import jwt from "jsonwebtoken";
import { query } from "../config/db.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const protect = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    throw new AppError("Authentication token is required", 401);
  }

  const token = header.split(" ")[1];
  const payload = jwt.verify(token, process.env.JWT_SECRET || "dev_secret");
  const users = await query(
    "SELECT id, full_name, email, role, department, designation FROM users WHERE id = ?",
    [payload.id]
  );

  if (!users.length) {
    throw new AppError("User no longer exists", 401);
  }

  req.user = users[0];
  next();
});

export function allowRoles(...roles) {
  return (req, _res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new AppError("You do not have permission for this action", 403));
    }
    next();
  };
}
