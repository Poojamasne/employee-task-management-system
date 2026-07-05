import { query } from "../config/db.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { toCsv, toWorkbook } from "../utils/reportExport.js";

function reportSql(type) {
  const base = `
    SELECT
      t.id,
      t.title,
      t.priority,
      t.status,
      t.start_date AS startDate,
      t.due_date AS dueDate,
      u.full_name AS employeeName,
      u.email AS employeeEmail,
      u.department,
      u.designation
    FROM tasks t
    JOIN users u ON u.id = t.assigned_to
  `;

  if (type === "completed") return `${base} WHERE t.status = 'Completed' ORDER BY t.due_date DESC`;
  if (type === "pending") return `${base} WHERE t.status <> 'Completed' ORDER BY t.due_date ASC`;
  if (type === "employee") return `${base} ORDER BY u.full_name ASC, t.due_date ASC`;

  throw new AppError("Report type must be completed, pending or employee", 400);
}

export const getReports = asyncHandler(async (req, res) => {
  const type = req.query.type || "completed";
  const format = req.query.format || "json";
  const rows = await query(reportSql(type));

  if (format === "csv") {
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", `attachment; filename=${type}-tasks.csv`);
    return res.send(toCsv(rows));
  }

  if (format === "xlsx") {
    const workbook = await toWorkbook(rows, `${type} tasks`);
    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("Content-Disposition", `attachment; filename=${type}-tasks.xlsx`);
    await workbook.xlsx.write(res);
    return res.end();
  }

  res.json({ report: rows });
});
