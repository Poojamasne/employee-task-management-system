import { query } from "../config/db.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { createDueSoonNotifications, createNotification } from "../utils/notifications.js";

function taskSelect() {
  return `
    SELECT t.*, u.full_name AS assigned_employee, u.email AS assigned_email
    FROM tasks t
    JOIN users u ON u.id = t.assigned_to
  `;
}

function mapTask(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    priority: row.priority,
    status: row.status,
    startDate: row.start_date,
    dueDate: row.due_date,
    assignedTo: row.assigned_to,
    assignedEmployee: row.assigned_employee,
    assignedEmail: row.assigned_email,
    attachmentPath: row.attachment_path,
    createdAt: row.created_at
  };
}

function validateDates(startDate, dueDate) {
  if (new Date(dueDate) < new Date(startDate)) {
    throw new AppError("Due date must not be earlier than start date", 400);
  }
}

async function findVisibleTask(id, user) {
  const params = [id];
  let sql = `${taskSelect()} WHERE t.id = ?`;

  if (user.role === "Employee") {
    sql += " AND t.assigned_to = ?";
    params.push(user.id);
  }

  const tasks = await query(sql, params);
  return tasks[0];
}

export const listTasks = asyncHandler(async (req, res) => {
  await createDueSoonNotifications();

  const params = [];
  let sql = taskSelect();

  if (req.user.role === "Employee") {
    sql += " WHERE t.assigned_to = ?";
    params.push(req.user.id);
  }

  sql += " ORDER BY t.due_date ASC, t.created_at DESC";
  const tasks = await query(sql, params);
  res.json({ tasks: tasks.map(mapTask) });
});

export const getTask = asyncHandler(async (req, res) => {
  const task = await findVisibleTask(Number(req.params.id), req.user);
  if (!task) {
    throw new AppError("Task not found", 404);
  }
  res.json({ task: mapTask(task) });
});

export const createTask = asyncHandler(async (req, res) => {
  const { title, description, priority, status = "Pending", startDate, dueDate, assignedTo } = req.body;

  if (!title || !startDate || !dueDate || !assignedTo) {
    throw new AppError("Title, start date, due date and assigned employee are required", 400);
  }

  validateDates(startDate, dueDate);

  const employees = await query("SELECT id FROM users WHERE id = ? AND role = 'Employee'", [assignedTo]);
  if (!employees.length) {
    throw new AppError("Assigned employee not found", 404);
  }

  const attachmentPath = req.file ? `/uploads/${req.file.filename}` : null;
  const result = await query(
    `INSERT INTO tasks
       (title, description, priority, status, start_date, due_date, assigned_to, attachment_path, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [title, description || null, priority || "Medium", status, startDate, dueDate, assignedTo, attachmentPath, req.user.id]
  );

  await createNotification(assignedTo, result.insertId, `New task assigned: ${title}`);
  const task = await findVisibleTask(result.insertId, { ...req.user, role: "Admin" });
  res.status(201).json({ task: mapTask(task) });
});

export const updateTask = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = await findVisibleTask(id, req.user);

  if (!existing) {
    throw new AppError("Task not found", 404);
  }

  if (existing.status === "Completed") {
    throw new AppError("Completed tasks cannot be edited", 400);
  }

  const next = {
    title: req.body.title ?? existing.title,
    description: req.body.description ?? existing.description,
    priority: req.body.priority ?? existing.priority,
    status: req.body.status ?? existing.status,
    startDate: req.body.startDate ?? existing.start_date,
    dueDate: req.body.dueDate ?? existing.due_date,
    assignedTo: req.body.assignedTo ?? existing.assigned_to,
    attachmentPath: req.file ? `/uploads/${req.file.filename}` : existing.attachment_path
  };

  validateDates(next.startDate, next.dueDate);

  if (req.user.role === "Employee") {
    next.assignedTo = existing.assigned_to;
  }

  await query(
    `UPDATE tasks
     SET title = ?, description = ?, priority = ?, status = ?, start_date = ?, due_date = ?,
         assigned_to = ?, attachment_path = ?
     WHERE id = ?`,
    [
      next.title,
      next.description,
      next.priority,
      next.status,
      next.startDate,
      next.dueDate,
      next.assignedTo,
      next.attachmentPath,
      id
    ]
  );

  if (next.status === "Completed") {
    await createNotification(existing.assigned_to, id, `Task completed: ${next.title}`);
  }

  const updated = await findVisibleTask(id, req.user);
  res.json({ task: mapTask(updated) });
});

export const deleteTask = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = await findVisibleTask(id, req.user);

  if (!existing) {
    throw new AppError("Task not found", 404);
  }

  if (req.user.role !== "Admin") {
    throw new AppError("Only admins can delete tasks", 403);
  }

  await query("DELETE FROM tasks WHERE id = ?", [id]);
  res.json({ message: "Task deleted successfully" });
});
