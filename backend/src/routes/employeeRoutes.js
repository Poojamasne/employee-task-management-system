import { Router } from "express";
import {
  createEmployee,
  deleteEmployee,
  listEmployees,
  updateEmployee
} from "../controllers/employeeController.js";
import { allowRoles, protect } from "../middleware/auth.js";

const router = Router();

router.use(protect, allowRoles("Admin"));
router.get("/", listEmployees);
router.post("/", createEmployee);
router.put("/:id", updateEmployee);
router.delete("/:id", deleteEmployee);

export default router;
