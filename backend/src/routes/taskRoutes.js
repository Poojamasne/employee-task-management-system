import { Router } from "express";
import { createTask, deleteTask, getTask, listTasks, updateTask } from "../controllers/taskController.js";
import { protect } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

const router = Router();

router.use(protect);
router.get("/", listTasks);
router.get("/:id", getTask);
router.post("/", upload.single("attachment"), createTask);
router.put("/:id", upload.single("attachment"), updateTask);
router.delete("/:id", deleteTask);

export default router;
