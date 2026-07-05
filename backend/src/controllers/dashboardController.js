import { query } from "../config/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getDashboard = asyncHandler(async (req, res) => {
  if (req.user.role === "Admin") {
    const [employees] = await query("SELECT COUNT(*) AS total FROM users WHERE role = 'Employee'");
    const [tasks] = await query("SELECT COUNT(*) AS total FROM tasks");
    const [completed] = await query("SELECT COUNT(*) AS total FROM tasks WHERE status = 'Completed'");
    const [pending] = await query("SELECT COUNT(*) AS total FROM tasks WHERE status <> 'Completed'");

    return res.json({
      totalEmployees: employees.total,
      totalTasks: tasks.total,
      completedTasks: completed.total,
      pendingTasks: pending.total
    });
  }

  const [myTasks] = await query("SELECT COUNT(*) AS total FROM tasks WHERE assigned_to = ?", [req.user.id]);
  const [completed] = await query(
    "SELECT COUNT(*) AS total FROM tasks WHERE assigned_to = ? AND status = 'Completed'",
    [req.user.id]
  );
  const [pending] = await query(
    "SELECT COUNT(*) AS total FROM tasks WHERE assigned_to = ? AND status <> 'Completed'",
    [req.user.id]
  );
  const [overdue] = await query(
    "SELECT COUNT(*) AS total FROM tasks WHERE assigned_to = ? AND status <> 'Completed' AND due_date < CURDATE()",
    [req.user.id]
  );

  res.json({
    myTasks: myTasks.total,
    completedTasks: completed.total,
    pendingTasks: pending.total,
    overdueTasks: overdue.total
  });
});
