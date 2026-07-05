import { Router } from "express";
import { getReports } from "../controllers/reportController.js";
import { allowRoles, protect } from "../middleware/auth.js";

const router = Router();

router.get("/", protect, allowRoles("Admin"), getReports);

export default router;
