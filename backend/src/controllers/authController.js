import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { query } from "../config/db.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { isStrongPassword } from "../utils/password.js";

function signToken(user, rememberMe = false) {
  return jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET || "dev_secret",
    {
      expiresIn: rememberMe
        ? process.env.JWT_REMEMBER_EXPIRES_IN || "30d"
        : process.env.JWT_EXPIRES_IN || "1d"
    }
  );
}

function publicUser(user) {
  return {
    id: user.id,
    fullName: user.full_name,
    email: user.email,
    role: user.role,
    department: user.department,
    designation: user.designation
  };
}

export const register = asyncHandler(async (req, res) => {
  const { fullName, email, password, confirmPassword, role, department, designation } = req.body;

  if (!fullName || !email || !password || !confirmPassword || !role) {
    throw new AppError("All required fields must be filled", 400);
  }

  if (!["Admin", "Employee"].includes(role)) {
    throw new AppError("Role must be Admin or Employee", 400);
  }

  if (password !== confirmPassword) {
    throw new AppError("Passwords do not match", 400);
  }

  if (!isStrongPassword(password)) {
    throw new AppError(
      "Password must be at least 8 characters and include uppercase, lowercase and a number",
      400
    );
  }

  const existing = await query("SELECT id FROM users WHERE email = ?", [email]);
  if (existing.length) {
    throw new AppError("Email is already registered", 409);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const result = await query(
    `INSERT INTO users (full_name, email, password_hash, role, department, designation)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [fullName, email, passwordHash, role, department || null, designation || null]
  );

  const users = await query(
    "SELECT id, full_name, email, role, department, designation FROM users WHERE id = ?",
    [result.insertId]
  );
  const token = signToken(users[0]);

  res.status(201).json({ user: publicUser(users[0]), token });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password, rememberMe } = req.body;

  if (!email || !password) {
    throw new AppError("Email and password are required", 400);
  }

  const users = await query("SELECT * FROM users WHERE email = ?", [email]);
  if (!users.length || !(await bcrypt.compare(password, users[0].password_hash))) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = signToken(users[0], Boolean(rememberMe));
  res.json({ user: publicUser(users[0]), token });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: publicUser(req.user) });
});

export const logout = asyncHandler(async (_req, res) => {
  res.json({ message: "Logged out successfully" });
});
