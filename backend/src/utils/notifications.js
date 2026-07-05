import { query } from "../config/db.js";

export async function createNotification(userId, taskId, message) {
  await query(
    "INSERT INTO notifications (user_id, task_id, message) VALUES (?, ?, ?)",
    [userId, taskId, message]
  );
}

export async function createDueSoonNotifications() {
  const tasks = await query(`
    SELECT t.id, t.title, t.assigned_to
    FROM tasks t
    WHERE t.status <> 'Completed'
      AND t.due_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 1 DAY)
      AND NOT EXISTS (
        SELECT 1 FROM notifications n
        WHERE n.task_id = t.id AND n.message LIKE 'Task due soon:%'
      )
  `);

  await Promise.all(
    tasks.map((task) =>
      createNotification(task.assigned_to, task.id, `Task due soon: ${task.title}`)
    )
  );
}
