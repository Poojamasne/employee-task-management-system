import bcrypt from "bcryptjs";
import { query } from "../config/db.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { isStrongPassword } from "../utils/password.js";

function mapEmployee(row) {
  return {
    id: row.id,
    name: row.full_name,
    email: row.email,
    department: row.department,
    designation: row.designation,
    createdAt: row.created_at
  };
}

export const listEmployees = asyncHandler(async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50);
  const offset = (page - 1) * limit;
  const search = `%${req.query.search || ""}%`;
  const sortBy = ["full_name", "email", "department", "designation", "created_at"].includes(req.query.sortBy)
    ? req.query.sortBy
    : "created_at";
  const order = req.query.order === "asc" ? "ASC" : "DESC";

  const employees = await query(
    `SELECT id, full_name, email, department, designation, created_at
     FROM users
     WHERE role = 'Employee'
       AND (full_name LIKE ? OR email LIKE ? OR department LIKE ? OR designation LIKE ?)
     ORDER BY ${sortBy} ${order}
     LIMIT ? OFFSET ?`,
    [search, search, search, search, limit, offset]
  );

  const totalRows = await query(
    `SELECT COUNT(*) AS total
     FROM users
     WHERE role = 'Employee'
       AND (full_name LIKE ? OR email LIKE ? OR department LIKE ? OR designation LIKE ?)`,
    [search, search, search, search]
  );

  res.json({
    employees: employees.map(mapEmployee),
    page,
    limit,
    total: totalRows[0].total
  });
});

export const createEmployee = asyncHandler(async (req, res) => {
  const { name, email, department, designation, password = "Employee@123" } = req.body;

  if (!name || !email || !department || !designation) {
    throw new AppError("Name, email, department and designation are required", 400);
  }

  if (!isStrongPassword(password)) {
    throw new AppError("Password must be strong. Default format: Employee@123", 400);
  }

  const existing = await query("SELECT id FROM users WHERE email = ?", [email]);
  if (existing.length) {
    throw new AppError("Email is already registered", 409);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const result = await query(
    `INSERT INTO users (full_name, email, password_hash, role, department, designation)
     VALUES (?, ?, ?, 'Employee', ?, ?)`,
    [name, email, passwordHash, department, designation]
  );

  const employee = await query(
    "SELECT id, full_name, email, department, designation, created_at FROM users WHERE id = ?",
    [result.insertId]
  );
  res.status(201).json({ employee: mapEmployee(employee[0]) });
});

export const updateEmployee = asyncHandler(async (req, res) => {
  const { name, email, department, designation } = req.body;
  const id = Number(req.params.id);

  const employees = await query("SELECT id FROM users WHERE id = ? AND role = 'Employee'", [id]);
  if (!employees.length) {
    throw new AppError("Employee not found", 404);
  }

  const duplicate = await query("SELECT id FROM users WHERE email = ? AND id <> ?", [email, id]);
  if (duplicate.length) {
    throw new AppError("Email is already used by another account", 409);
  }

  await query(
    `UPDATE users
     SET full_name = ?, email = ?, department = ?, designation = ?
     WHERE id = ? AND role = 'Employee'`,
    [name, email, department, designation, id]
  );

  const updated = await query(
    "SELECT id, full_name, email, department, designation, created_at FROM users WHERE id = ?",
    [id]
  );
  res.json({ employee: mapEmployee(updated[0]) });
});

export const deleteEmployee = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const result = await query("DELETE FROM users WHERE id = ? AND role = 'Employee'", [id]);

  if (!result.affectedRows) {
    throw new AppError("Employee not found", 404);
  }

  res.json({ message: "Employee deleted successfully" });
});
