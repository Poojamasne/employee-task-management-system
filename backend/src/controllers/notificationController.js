import { query } from "../config/db.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { createDueSoonNotifications } from "../utils/notifications.js";

export const listNotifications = asyncHandler(async (req, res) => {
  await createDueSoonNotifications();

  const notifications = await query(
    `SELECT id, task_id AS taskId, message, is_read AS isRead, created_at AS createdAt
     FROM notifications
     WHERE user_id = ?
     ORDER BY created_at DESC
     LIMIT 30`,
    [req.user.id]
  );

  res.json({ notifications });
});

export const markNotificationRead = asyncHandler(async (req, res) => {
  await query("UPDATE notifications SET is_read = TRUE WHERE id = ? AND user_id = ?", [
    Number(req.params.id),
    req.user.id
  ]);
  res.json({ message: "Notification marked as read" });
});
